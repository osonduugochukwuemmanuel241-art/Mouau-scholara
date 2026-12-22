import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Clock,
  Flag,
  Play,
  RotateCcw,
  Trash2,
  XCircle,
} from 'lucide-react';
import { ALL_MOUAU_COURSES, MOUAU_COLLEGES } from '../data/mouauCatalog';
import { AcademicLevel, CbtAttempt, CbtQuestion, CourseEnrollment } from '../types/academic';
import { MarkdownMath } from './MarkdownMath';
import { ModernLoader } from './ModernLoader';

interface CbtSimulatorSectionProps {
  courseCode: string;
  courseTitle: string;
  collegeId: string;
  level: AcademicLevel;
  enrollments: CourseEnrollment[];
  attempts: CbtAttempt[];
  onGenerateQuiz: (params: {
    courseCode: string;
    courseTitle: string;
    collegeName: string;
    level: string;
    topic: string;
    questionCount: number;
  }) => Promise<CbtQuestion[]>;
  onSaveAttempt: (attempt: {
    courseCode: string;
    courseTitle: string;
    topic: string;
    totalQuestions: number;
    correctCount: number;
    scorePercent: number;
    durationSeconds: number;
    weakTopics: string[];
  }) => Promise<void>;
  onDeleteAttempt: (attemptId: string) => Promise<void>;
  onStudyTopic: (courseCode: string, courseTitle: string, topic: string) => void;
}

function formatTimer(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

function getNucGrade(percent: number): string {
  if (percent >= 70) return 'A';
  if (percent >= 60) return 'B';
  if (percent >= 50) return 'C';
  if (percent >= 45) return 'D';
  if (percent >= 40) return 'E';
  return 'F';
}

export const CbtSimulatorSection: React.FC<CbtSimulatorSectionProps> = ({
  courseCode,
  courseTitle,
  collegeId,
  level,
  enrollments,
  attempts,
  onGenerateQuiz,
  onSaveAttempt,
  onDeleteAttempt,
  onStudyTopic,
}) => {
  const [quizCode, setQuizCode] = useState(courseCode);
  const [quizTitle, setQuizTitle] = useState(courseTitle);
  const [quizCollegeId, setQuizCollegeId] = useState(collegeId);
  const [quizLevel, setQuizLevel] = useState<string>(level);
  const [topic, setTopic] = useState('Comprehensive Course Syllabus');
  const [questionCount, setQuestionCount] = useState<number>(10);
  const [minutes, setMinutes] = useState<number>(10);

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [questions, setQuestions] = useState<CbtQuestion[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [flagged, setFlagged] = useState<Record<number, boolean>>({});
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [totalAllowedSeconds, setTotalAllowedSeconds] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const isSubmittingRef = useRef(false);

  const matchedCourse = useMemo(
    () => ALL_MOUAU_COURSES.find((c) => c.code.toUpperCase() === quizCode.trim().toUpperCase()) ?? null,
    [quizCode]
  );

  // Sync when parent active course changes while not in an active test
  useEffect(() => {
    if (questions.length === 0) {
      setQuizCode(courseCode);
      setQuizTitle(courseTitle);
      setQuizCollegeId(collegeId);
      setQuizLevel(level);
    }
  }, [courseCode, courseTitle, collegeId, level, questions.length]);

  const finishQuiz = async (finalAnswers: Record<number, number>, elapsedSec: number) => {
    if (submitted || isSubmittingRef.current) return;
    isSubmittingRef.current = true;
    setSubmitted(true);
    let correct = 0;
    const missedTags = new Set<string>();
    questions.forEach((q, idx) => {
      if (finalAnswers[idx] === q.correctIndex) {
        correct++;
      } else if (q.topicTag) {
        missedTags.add(q.topicTag.slice(0, 60));
      }
    });
    const total = questions.length;
    const scorePercent = total > 0 ? Math.round((correct / total) * 100) : 0;

    try {
      await onSaveAttempt({
        courseCode: quizCode.trim().toUpperCase().slice(0, 30) || 'GST 111',
        courseTitle: quizTitle.trim().slice(0, 160) || 'Course CBT',
        topic: topic.trim().slice(0, 200) || 'Comprehensive Course Syllabus',
        totalQuestions: total,
        correctCount: correct,
        scorePercent,
        durationSeconds: Math.max(0, elapsedSec),
        weakTopics: Array.from(missedTags).slice(0, 15),
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        msg.startsWith('{')
          ? 'Quiz graded, but your attempt could not be saved to history right now.'
          : msg || 'Quiz graded, but could not save attempt.'
      );
    }
  };

  const handleDeleteSafe = async (attemptId: string) => {
    setError(null);
    try {
      await onDeleteAttempt(attemptId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        msg.startsWith('{') ? 'Could not delete CBT attempt right now.' : msg || 'Delete failed.'
      );
    }
  };

  // Countdown timer
  useEffect(() => {
    if (questions.length === 0 || submitted) return;
    if (secondsLeft <= 0) {
      finishQuiz(answers, totalAllowedSeconds);
      return;
    }
    const timer = setTimeout(() => {
      setSecondsLeft((s) => s - 1);
    }, 1000);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, questions.length, submitted]);

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLoading) return;
    setIsLoading(true);
    setError(null);

    try {
      const col = MOUAU_COLLEGES.find((c) => c.id === quizCollegeId) ?? MOUAU_COLLEGES[0];
      const generated = await onGenerateQuiz({
        courseCode: quizCode,
        courseTitle: quizTitle,
        collegeName: col.name,
        level: quizLevel,
        topic,
        questionCount,
      });

      if (!generated || generated.length === 0) {
        throw new Error('Could not generate CBT questions. Please try again.');
      }

      const durationSec = minutes * 60;
      setQuestions(generated);
      setCurrentIndex(0);
      setAnswers({});
      setFlagged({});
      setTotalAllowedSeconds(durationSec);
      setSecondsLeft(durationSec);
      isSubmittingRef.current = false;
      setSubmitted(false);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to start CBT exam.');
    } finally {
      setIsLoading(false);
    }
  };

  const resetExam = () => {
    isSubmittingRef.current = false;
    setQuestions([]);
    setAnswers({});
    setFlagged({});
    setSubmitted(false);
    setSecondsLeft(0);
  };

  const results = useMemo(() => {
    if (!submitted || questions.length === 0) return null;
    let correct = 0;
    const weakSet = new Set<string>();
    questions.forEach((q, idx) => {
      if (answers[idx] === q.correctIndex) correct++;
      else if (q.topicTag) weakSet.add(q.topicTag);
    });
    const percent = Math.round((correct / questions.length) * 100);
    return {
      correct,
      total: questions.length,
      percent,
      grade: getNucGrade(percent),
      weakTopics: Array.from(weakSet),
    };
  }, [submitted, questions, answers]);

  return (
    <div className="space-y-6">
      {error && (
        <div className="p-3.5 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-start justify-between gap-3">
          <span>{error}</span>
          <button
            type="button"
            onClick={() => setError(null)}
            className="text-rose-600 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-100 font-semibold shrink-0"
          >
            Dismiss
          </button>
        </div>
      )}

      {questions.length === 0 ? (
        <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
          <div className="border-b border-slate-100 dark:border-[#1F2E25] pb-4">
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Timed CBT &amp; Past-Question Exam Simulator
            </h2>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
              Simulate MOUAU Computer-Based Tests with live countdown timing, NUC grading, and automatic weak-topic diagnosis.
            </p>
          </div>

          <form onSubmit={handleStart} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Select Course
                </label>
                <select
                  value={matchedCourse ? matchedCourse.code : ''}
                  onChange={(e) => {
                    const found = ALL_MOUAU_COURSES.find((c) => c.code === e.target.value);
                    if (found) {
                      setQuizCode(found.code);
                      setQuizTitle(found.title);
                      setQuizCollegeId(found.collegeId);
                      setQuizLevel(found.level);
                      setTopic('Comprehensive Course Syllabus');
                    }
                  }}
                  className="w-full px-3.5 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                >
                  <option value="">Current / Custom Course ({quizCode})</option>
                  {enrollments.length > 0 && (
                    <optgroup label="My Registered Courses">
                      {enrollments.map((enr) => (
                        <option key={`cbt-${enr.id}`} value={enr.courseCode}>
                          {enr.courseCode} — {enr.courseTitle}
                        </option>
                      ))}
                    </optgroup>
                  )}
                  {MOUAU_COLLEGES.map((col) => (
                    <optgroup key={col.id} label={`${col.acronym} — ${col.name}`}>
                      {col.courses.map((c) => (
                        <option key={c.code} value={c.code}>
                          {c.code} — {c.title}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div className="md:col-span-4">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                  Syllabus Focus / Topic
                </label>
                {matchedCourse ? (
                  <select
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  >
                    <option value="Comprehensive Course Syllabus">
                      All Syllabus Modules (Mixed Exam)
                    </option>
                    {matchedCourse.topics.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    maxLength={200}
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    placeholder="e.g., Comprehensive Course Syllabus"
                    className="w-full px-3.5 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  />
                )}
              </div>

              <div className="md:col-span-3 grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Questions
                  </label>
                  <select
                    value={questionCount}
                    onChange={(e) => setQuestionCount(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-sm font-mono bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  >
                    <option value={5}>5 Qs</option>
                    <option value={10}>10 Qs</option>
                    <option value={15}>15 Qs</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                    Timer
                  </label>
                  <select
                    value={minutes}
                    onChange={(e) => setMinutes(Number(e.target.value))}
                    className="w-full px-3 py-2.5 text-sm font-mono bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  >
                    <option value={5}>5 min</option>
                    <option value={10}>10 min</option>
                    <option value={15}>15 min</option>
                    <option value={20}>20 min</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={isLoading}
                className="inline-flex items-center gap-2 min-h-[42px] px-5 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs transition-colors disabled:opacity-50"
              >
                {isLoading ? (
                  <>
                    <ModernLoader className="w-4 h-4" />
                    <span>Preparing CBT Questions...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    <span>Start Timed CBT Exam</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>
      ) : !submitted ? (
        <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
          {/* Active Exam Header */}
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-[#1F2E25] pb-4">
            <div>
              <div className="text-xs font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                {quizCode} · {quizTitle}
              </div>
              <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{topic}</div>
            </div>

            <div className="flex items-center gap-3">
              <div
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border font-mono text-sm font-semibold tabular-nums ${
                  secondsLeft < 60
                    ? 'bg-rose-50 dark:bg-rose-950/50 border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300'
                    : 'bg-slate-50 dark:bg-[#16221B] border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100'
                }`}
              >
                <Clock className="w-4 h-4" />
                <span>{formatTimer(secondsLeft)}</span>
              </div>

              <button
                type="button"
                onClick={() => finishQuiz(answers, totalAllowedSeconds - secondsLeft)}
                className="min-h-[38px] px-4 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs transition-colors whitespace-nowrap"
              >
                Submit Exam
              </button>
            </div>
          </div>

          {/* Question Navigator */}
          <div className="flex flex-wrap gap-1.5">
            {questions.map((_, idx) => {
              const isCurrent = idx === currentIndex;
              const isAnswered = answers[idx] !== undefined;
              const isFlagged = Boolean(flagged[idx]);
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setCurrentIndex(idx)}
                  className={`w-9 h-9 text-xs font-mono font-semibold rounded-lg border transition-colors relative ${
                    isCurrent
                      ? 'bg-[#1B5832] text-white border-[#1B5832]'
                      : isAnswered
                      ? 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] border-[#CBE6D4] dark:border-[#2C4736]'
                      : 'bg-slate-50 dark:bg-[#16221B] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#24342B] hover:bg-slate-100 dark:hover:bg-[#1C2A22]'
                  }`}
                >
                  {idx + 1}
                  {isFlagged && (
                    <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-amber-500" />
                  )}
                </button>
              );
            })}
          </div>

          {/* Active Question Card */}
          {questions[currentIndex] && (
            <div className="p-5 bg-[#F6F9F7] dark:bg-[#16221B] border border-[#DCEAE0] dark:border-[#24342B] rounded-xl space-y-4">
              <div className="flex items-center justify-between gap-3">
                <span className="text-xs font-mono font-semibold text-slate-500 dark:text-slate-400">
                  Question {currentIndex + 1} of {questions.length} · {questions[currentIndex].topicTag}
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setFlagged((prev) => ({ ...prev, [currentIndex]: !prev[currentIndex] }))
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs rounded-lg border ${
                    flagged[currentIndex]
                      ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-300 dark:border-amber-800/60 text-amber-800 dark:text-amber-200'
                      : 'bg-white dark:bg-[#121C16] border-slate-200 dark:border-[#24342B] text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Flag className="w-3 h-3" />
                  <span>{flagged[currentIndex] ? 'Flagged' : 'Flag'}</span>
                </button>
              </div>

              <div className="text-slate-900 dark:text-slate-100">
                <MarkdownMath content={questions[currentIndex].question} />
              </div>

              <div className="space-y-2.5 pt-1">
                {questions[currentIndex].options.map((opt, optIdx) => {
                  const chosen = answers[currentIndex] === optIdx;
                  const letter = String.fromCharCode(65 + optIdx);
                  return (
                    <button
                      key={optIdx}
                      type="button"
                      onClick={() =>
                        setAnswers((prev) => ({ ...prev, [currentIndex]: optIdx }))
                      }
                      className={`w-full text-left p-3.5 rounded-xl border flex items-start gap-3 transition-colors ${
                        chosen
                          ? 'bg-[#EEF8F1] dark:bg-[#17291E] border-[#1B5832] dark:border-[#4ADE80]/60 text-slate-900 dark:text-slate-100'
                          : 'bg-white dark:bg-[#121C16] border-slate-200 dark:border-[#24342B] hover:border-[#309255]/45 text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      <span
                        className={`w-6 h-6 rounded-md text-xs font-mono font-semibold flex items-center justify-center shrink-0 ${
                          chosen
                            ? 'bg-[#1B5832] text-white'
                            : 'bg-slate-100 dark:bg-[#1C2A22] text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {letter}
                      </span>
                      <div className="flex-1 text-sm">
                        <MarkdownMath content={opt} />
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-slate-200 dark:border-[#24342B]">
                <button
                  type="button"
                  disabled={currentIndex === 0}
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#121C16] hover:bg-slate-50 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded-lg disabled:opacity-40"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Previous</span>
                </button>
                <button
                  type="button"
                  disabled={currentIndex === questions.length - 1}
                  onClick={() =>
                    setCurrentIndex((i) => Math.min(questions.length - 1, i + 1))
                  }
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#121C16] hover:bg-slate-50 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded-lg disabled:opacity-40"
                >
                  <span>Next</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}
        </section>
      ) : (
        /* CBT Results & Full Explanations */
        results && (
          <section className="space-y-6">
            <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-[#1F2E25] pb-4">
                <div>
                  <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                    {quizCode} · {quizTitle} · {topic}
                  </div>
                  <h2 className="text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 mt-1">
                    CBT Performance Summary
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={resetExam}
                  className="inline-flex items-center gap-1.5 min-h-[38px] px-4 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>New CBT Session</span>
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Score</div>
                  <div className="text-2xl font-semibold font-mono tabular-nums text-[#1B5832] dark:text-[#4ADE80]">
                    {results.percent}%
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Correct Answers</div>
                  <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {results.correct}/{results.total}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">NUC Letter Grade</div>
                  <div className="text-2xl font-semibold font-mono text-slate-900 dark:text-slate-100">
                    {results.grade}
                  </div>
                </div>
                <div>
                  <div className="text-xs text-slate-500 dark:text-slate-400">Time Used</div>
                  <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100">
                    {formatTimer(Math.max(0, totalAllowedSeconds - secondsLeft))}
                  </div>
                </div>
              </div>

              {results.weakTopics.length > 0 && (
                <div className="p-4 bg-amber-50/70 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/50 rounded-xl space-y-2">
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-amber-900 dark:text-amber-200">
                    <AlertCircle className="w-4 h-4" />
                    <span>Weak Topics Identified for Revision</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {results.weakTopics.map((wt) => (
                      <button
                        key={wt}
                        type="button"
                        onClick={() => onStudyTopic(quizCode, quizTitle, wt)}
                        className="px-3 py-1.5 text-xs font-medium bg-white dark:bg-[#121C16] hover:bg-amber-100 dark:hover:bg-amber-950/60 text-amber-900 dark:text-amber-200 border border-amber-300 dark:border-amber-800/60 rounded-lg transition-colors"
                      >
                        Study &ldquo;{wt}&rdquo; in Teachings
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] divide-y divide-slate-100 dark:divide-[#1F2E25]">
              {questions.map((q, idx) => {
                const chosen = answers[idx];
                const isCorrect = chosen === q.correctIndex;
                return (
                  <div key={idx} className="p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 text-xs">
                      <span className="font-mono font-semibold text-slate-500 dark:text-slate-400">
                        Q{idx + 1} · {q.topicTag}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          isCorrect ? 'text-[#1B5832] dark:text-[#4ADE80]' : 'text-rose-700 dark:text-rose-400'
                        }`}
                      >
                        {isCorrect ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <XCircle className="w-3.5 h-3.5" />
                        )}
                        <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
                      </span>
                    </div>

                    <MarkdownMath content={q.question} />

                    <div className="text-xs space-y-1">
                      <div>
                        <span className="text-slate-500 dark:text-slate-400">Your Answer: </span>
                        <span className={isCorrect ? 'text-[#1B5832] dark:text-[#86EFAC] font-medium' : 'text-rose-700 dark:text-rose-400 font-medium'}>
                          {chosen !== undefined
                            ? `${String.fromCharCode(65 + chosen)}. ${q.options[chosen]}`
                            : 'Not answered'}
                        </span>
                      </div>
                      {!isCorrect && (
                        <div>
                          <span className="text-slate-500 dark:text-slate-400">Correct Answer: </span>
                          <span className="text-[#1B5832] dark:text-[#86EFAC] font-medium">
                            {String.fromCharCode(65 + q.correctIndex)}. {q.options[q.correctIndex]}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="p-3.5 bg-[#F6F9F7] dark:bg-[#16221B] border border-[#DCEAE0] dark:border-[#24342B] rounded-xl text-xs">
                      <div className="font-semibold text-slate-700 dark:text-slate-200 mb-1">Lecturer Explanation</div>
                      <MarkdownMath content={q.explanation} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )
      )}

      {/* Past CBT Attempts History */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1F2E25]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            CBT Attempt History ({attempts.length})
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Track your mock exam progress and weak areas across courses.
          </p>
        </div>
        {attempts.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No CBT attempts recorded yet. Start a timed practice exam above.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {attempts.map((att) => (
              <div
                key={att.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                    <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{att.courseCode}</span>
                    <span aria-hidden="true">·</span>
                    <span>{att.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span className="font-mono tabular-nums">
                      {att.correctCount}/{att.totalQuestions} ({att.scorePercent}%)
                    </span>
                  </div>
                  {att.weakTopics.length > 0 && (
                    <div className="text-[11px] text-amber-800 dark:text-amber-300 mt-1">
                      Review: {att.weakTopics.join(', ')}
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {att.weakTopics[0] && (
                    <button
                      type="button"
                      onClick={() =>
                        onStudyTopic(att.courseCode, att.courseTitle, att.weakTopics[0])
                      }
                      className="px-2.5 py-1.5 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors"
                    >
                      Revise Weak Topic
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDeleteSafe(att.id)}
                    title="Delete attempt"
                    className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
