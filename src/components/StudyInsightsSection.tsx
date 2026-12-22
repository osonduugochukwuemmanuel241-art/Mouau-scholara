import React, { useMemo } from 'react';
import { AlertTriangle, ArrowRight, BookOpen, CheckCircle2 } from 'lucide-react';
import { ALL_MOUAU_COURSES } from '../data/mouauCatalog';
import {
  CbtAttempt,
  CourseEnrollment,
  CourseLecture,
  FlashcardDeck,
  StudentAssignment,
} from '../types/academic';

interface StudyInsightsSectionProps {
  currentStreak: number;
  enrollments: CourseEnrollment[];
  lectures: CourseLecture[];
  cbtAttempts: CbtAttempt[];
  flashcardDecks: FlashcardDeck[];
  assignments: StudentAssignment[];
  onStudyModule: (courseCode: string, courseTitle: string, topic: string) => void;
  onPracticeCbt: (courseCode: string, courseTitle: string) => void;
}

export const StudyInsightsSection: React.FC<StudyInsightsSectionProps> = ({
  currentStreak,
  enrollments,
  lectures,
  cbtAttempts,
  flashcardDecks,
  assignments,
  onStudyModule,
  onPracticeCbt,
}) => {
  const avgCbtScore = useMemo(() => {
    if (cbtAttempts.length === 0) return null;
    const sum = cbtAttempts.reduce((acc, a) => acc + a.scorePercent, 0);
    return Math.round(sum / cbtAttempts.length);
  }, [cbtAttempts]);

  const masteredCardsTotal = useMemo(
    () => flashcardDecks.reduce((acc, d) => acc + (d.masteredCount || 0), 0),
    [flashcardDecks]
  );

  const submittedCount = useMemo(
    () => assignments.filter((a) => a.status === 'submitted').length,
    [assignments]
  );

  // Syllabus coverage for enrolled courses (or first 4 catalog courses if none registered)
  const syllabusProgress = useMemo(() => {
    const targetCodes =
      enrollments.length > 0
        ? enrollments.map((e) => e.courseCode.toUpperCase())
        : ALL_MOUAU_COURSES.slice(0, 4).map((c) => c.code.toUpperCase());

    return targetCodes.map((code) => {
      const cat = ALL_MOUAU_COURSES.find((c) => c.code.toUpperCase() === code);
      const enr = enrollments.find((e) => e.courseCode.toUpperCase() === code);
      const title = cat?.title || enr?.courseTitle || code;
      const topics = cat?.topics || ['Module 1: Core Foundations'];
      const courseLectures = lectures.filter((l) => l.courseCode.toUpperCase() === code);
      const studiedSet = new Set(courseLectures.map((l) => l.topic.toLowerCase()));
      const completedCount = topics.filter((t) => studiedSet.has(t.toLowerCase())).length;
      const nextModule = topics.find((t) => !studiedSet.has(t.toLowerCase())) || topics[0];
      const pct = topics.length > 0 ? Math.min(100, Math.round((completedCount / topics.length) * 100)) : 0;

      return {
        code,
        title,
        completedCount,
        totalTopics: topics.length,
        pct,
        nextModule,
      };
    });
  }, [enrollments, lectures]);

  // Weak-topic aggregation across CBT attempts
  const weakTopicInsights = useMemo(() => {
    const map = new Map<
      string,
      { topic: string; courseCode: string; courseTitle: string; misses: number }
    >();
    cbtAttempts.forEach((att) => {
      att.weakTopics.forEach((wt) => {
        const key = `${att.courseCode.toUpperCase()}::${wt.toLowerCase()}`;
        const prev = map.get(key);
        if (prev) {
          prev.misses += 1;
        } else {
          map.set(key, {
            topic: wt,
            courseCode: att.courseCode,
            courseTitle: att.courseTitle,
            misses: 1,
          });
        }
      });
    });
    return Array.from(map.values())
      .sort((a, b) => b.misses - a.misses)
      .slice(0, 8);
  }, [cbtAttempts]);

  return (
    <div className="space-y-6">
      {/* KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Modules Studied</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1.5">
            {lectures.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {currentStreak}-day study streak
          </div>
        </div>

        <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Average CBT Score</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-[#1B5832] dark:text-[#4ADE80] mt-1.5">
            {avgCbtScore !== null ? `${avgCbtScore}%` : '--'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            {cbtAttempts.length} exam attempt{cbtAttempts.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Flashcards Mastered</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1.5">
            {masteredCardsTotal}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1 tabular-nums">
            Across {flashcardDecks.length} deck{flashcardDecks.length === 1 ? '' : 's'}
          </div>
        </div>

        <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Assignments Completed</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1.5">
            {submittedCount}/{assignments.length}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Submitted vs tracked</div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Syllabus Coverage */}
        <section className="lg:col-span-7 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1F2E25]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Course Syllabus Mastery
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Tracks which MOUAU syllabus modules you have covered in Course Teachings.
            </p>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {syllabusProgress.map((item) => (
              <div key={item.code} className="p-4 sm:px-5 space-y-2.5">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-mono font-semibold text-slate-800 dark:text-slate-200">
                      {item.code} · {item.completedCount}/{item.totalTopics} modules
                    </div>
                    <div className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </div>
                  </div>
                  <span className="text-xs font-mono tabular-nums font-semibold text-[#1B5832] dark:text-[#4ADE80] shrink-0">
                    {item.pct}%
                  </span>
                </div>

                <div className="w-full h-1.5 bg-[#EEF8F1] dark:bg-[#17291E] rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#309255] transition-all"
                    style={{ width: `${item.pct}%` }}
                  />
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                  <span className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {item.pct === 100 ? (
                      <span className="inline-flex items-center gap-1 text-[#1B5832] dark:text-[#86EFAC] font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>All modules studied</span>
                      </span>
                    ) : (
                      `Next: ${item.nextModule}`
                    )}
                  </span>
                  <button
                    type="button"
                    onClick={() => onStudyModule(item.code, item.title, item.nextModule)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors"
                  >
                    <BookOpen className="w-3 h-3" />
                    <span>{item.pct === 100 ? 'Review Module' : 'Study Next Module'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Weak-Topic Diagnostics */}
        <section className="lg:col-span-5 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden h-fit">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1F2E25]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Weak-Topic Revision Queue
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Topics flagged automatically from missed CBT questions.
            </p>
          </div>
          {weakTopicInsights.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No weak topics recorded yet. Complete a timed CBT mock exam to detect knowledge gaps.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
              {weakTopicInsights.map((wt) => (
                <div key={`${wt.courseCode}-${wt.topic}`} className="p-4 sm:px-5 space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-[11px] font-mono text-amber-800 dark:text-amber-300 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 shrink-0" />
                        <span>
                          {wt.courseCode} · Flagged {wt.misses}x
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{wt.topic}</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onStudyModule(wt.courseCode, wt.courseTitle, wt.topic)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg shadow-xs transition-colors"
                    >
                      <span>Teach Me</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onPracticeCbt(wt.courseCode, wt.courseTitle)}
                      className="px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#16221B] hover:bg-slate-200 dark:hover:bg-[#1C2A22] rounded-lg transition-colors"
                    >
                      Retake CBT
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
