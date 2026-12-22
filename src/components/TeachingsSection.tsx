import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Copy,
  FileText,
  GraduationCap,
  Image as ImageIcon,
  Layers,
  Library,
  MessageSquare,
  Printer,
  RefreshCw,
  Search,
  Send,
  SlidersHorizontal,
  Sparkles,
  Square,
  Trash2,
} from 'lucide-react';
import {
  CourseAssignmentSheet,
  getCourseAssignmentsForCode,
} from '../data/courseAssignments';
import { ALL_MOUAU_COURSES, MOUAU_COLLEGES } from '../data/mouauCatalog';
import { getBuiltInModuleTeaching } from '../data/moduleTeachings';
import { AcademicLevel, CourseEnrollment, CourseLecture } from '../types/academic';
import { toUserFriendlyError } from '../lib/firebase';
import { MarkdownMath } from './MarkdownMath';
import { ModernLoader } from './ModernLoader';

type CourseWorkspaceTab = 'syllabus' | 'reader' | 'sheets' | 'library';

interface TeachingsSectionProps {
  courseCode: string;
  courseTitle: string;
  collegeId: string;
  department: string;
  level: AcademicLevel;
  enrollments: CourseEnrollment[];
  lectures: CourseLecture[];
  activeLectureId: string | null;
  isGenerating: boolean;
  teachError: string | null;
  onChangeCourse: (next: {
    courseCode: string;
    courseTitle: string;
    collegeId: string;
    department: string;
    level: AcademicLevel;
  }) => void;
  onGenerateLecture: (topic: string, preserveExactTopic?: boolean) => Promise<void>;
  onGenerateAllModules?: (topics: string[]) => Promise<void>;
  onCancelBatchLectures?: () => void;
  batchProgress?: {
    active: boolean;
    currentIndex: number;
    total: number;
    currentTopic: string;
    completedCount: number;
  } | null;
  onSelectLecture: (lectureId: string) => void;
  onDeleteLecture: (lectureId: string) => Promise<void>;
  onPracticeInSolver: (lecture: CourseLecture) => void;
  onAskModuleQuestion: (lecture: CourseLecture, question: string) => Promise<string>;
  onSaveCourseAssignment?: (sheet: CourseAssignmentSheet) => Promise<void>;
  onOpenCourseAssignmentInSolver?: (sheet: CourseAssignmentSheet) => void;
  requestedModuleJump?: { courseCode: string; moduleIndex: number; nonce: number } | null;
}

export const TeachingsSection: React.FC<TeachingsSectionProps> = ({
  courseCode,
  courseTitle,
  collegeId,
  department,
  level,
  enrollments,
  lectures,
  activeLectureId,
  isGenerating,
  teachError,
  onChangeCourse,
  onGenerateLecture,
  onGenerateAllModules,
  onCancelBatchLectures,
  batchProgress,
  onSelectLecture,
  onDeleteLecture,
  onPracticeInSolver,
  onAskModuleQuestion,
  onSaveCourseAssignment,
  onOpenCourseAssignmentInSolver,
  requestedModuleJump,
}) => {
  const [workspaceTab, setWorkspaceTab] = useState<CourseWorkspaceTab>('syllabus');
  const [showCourseEditor, setShowCourseEditor] = useState(false);
  const [topicInput, setTopicInput] = useState('');
  const [librarySearch, setLibrarySearch] = useState('');
  const [copied, setCopied] = useState(false);
  const [revealedAnswers, setRevealedAnswers] = useState<Record<number, boolean>>({});
  const [openSheetSolutions, setOpenSheetSolutions] = useState<Record<string, boolean>>({});
  const [openSheetPhotos, setOpenSheetPhotos] = useState<Record<string, boolean>>({});
  const [savingSheetId, setSavingSheetId] = useState<string | null>(null);
  const [savedSheetIds, setSavedSheetIds] = useState<Record<string, boolean>>({});
  const [sheetActionError, setSheetActionError] = useState<string | null>(null);
  const [libraryError, setLibraryError] = useState<string | null>(null);
  const [quickCheckOpen, setQuickCheckOpen] = useState(false);
  const [selectedModuleIndex, setSelectedModuleIndex] = useState<number>(0);

  const prevCourseCodeRef = useRef<string>(courseCode.trim().toUpperCase());
  const lastHandledJumpNonceRef = useRef<number | null>(null);
  const prevIsGeneratingRef = useRef<boolean>(isGenerating);
  const selectedModuleGuideRef = useRef<HTMLDivElement | null>(null);

  // In-session module Q&A
  const [qaInput, setQaInput] = useState('');
  const [qaAsking, setQaAsking] = useState(false);
  const [qaError, setQaError] = useState<string | null>(null);
  const [qaThreadByLecture, setQaThreadByLecture] = useState<
    Record<string, Array<{ role: 'user' | 'tutor'; text: string }>>
  >({});

  const matchedCatalogCourse = useMemo(() => {
    const norm = courseCode.trim().toUpperCase();
    return ALL_MOUAU_COURSES.find((c) => c.code.toUpperCase() === norm) ?? null;
  }, [courseCode]);

  const activeLecture = useMemo(
    () => lectures.find((l) => l.id === activeLectureId) ?? null,
    [lectures, activeLectureId]
  );

  const filteredLectures = useMemo(() => {
    const q = librarySearch.trim().toLowerCase();
    if (!q) return lectures;
    return lectures.filter(
      (l) =>
        l.courseCode.toLowerCase().includes(q) ||
        l.courseTitle.toLowerCase().includes(q) ||
        l.topic.toLowerCase().includes(q)
    );
  }, [lectures, librarySearch]);

  const activeCollege = useMemo(
    () => MOUAU_COLLEGES.find((c) => c.id === collegeId) ?? MOUAU_COLLEGES[0],
    [collegeId]
  );

  const syllabusTopics = useMemo(() => {
    if (matchedCatalogCourse) return matchedCatalogCourse.topics;
    return [
      `Foundations & Core Principles of ${courseCode || 'the Course'}`,
      `Key Theories, Mathematical Models & Derivations in ${courseCode || 'the Course'}`,
      `Practical Applications & Nigerian Field Context`,
      `Exam Revision Summary & Common Problem Patterns`,
    ];
  }, [matchedCatalogCourse, courseCode]);

  const courseAssignments = useMemo(
    () => getCourseAssignmentsForCode(courseCode),
    [courseCode]
  );

  // Keep sheets tab valid if user switches to a course with no attached sheets
  useEffect(() => {
    if (workspaceTab === 'sheets' && courseAssignments.length === 0) {
      setWorkspaceTab('syllabus');
    }
  }, [courseAssignments.length, workspaceTab]);

  // Switch cleanly to reader when a single-module generation completes
  useEffect(() => {
    const justFinishedSingle =
      prevIsGeneratingRef.current && !isGenerating && !batchProgress?.active && Boolean(activeLectureId);
    prevIsGeneratingRef.current = isGenerating;
    if (justFinishedSingle && !teachError) {
      setWorkspaceTab('reader');
    }
  }, [activeLectureId, batchProgress?.active, isGenerating, teachError]);

  // Sync selected module index on course change or explicit daily-plan module jump
  useEffect(() => {
    const normCourse = courseCode.trim().toUpperCase();
    if (
      requestedModuleJump &&
      requestedModuleJump.nonce !== lastHandledJumpNonceRef.current &&
      requestedModuleJump.courseCode.trim().toUpperCase() === normCourse
    ) {
      lastHandledJumpNonceRef.current = requestedModuleJump.nonce;
      prevCourseCodeRef.current = normCourse;
      const clampedIdx = Math.max(
        0,
        Math.min(syllabusTopics.length - 1, requestedModuleJump.moduleIndex)
      );
      setSelectedModuleIndex(clampedIdx);
      setRevealedAnswers({});
      setWorkspaceTab('syllabus');
      const jumpTopic = syllabusTopics[clampedIdx] ?? '';
      if (jumpTopic) setTopicInput(jumpTopic);
      requestAnimationFrame(() => {
        selectedModuleGuideRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
      return;
    }

    if (prevCourseCodeRef.current !== normCourse) {
      prevCourseCodeRef.current = normCourse;
      setSelectedModuleIndex(0);
      setRevealedAnswers({});
    }
  }, [courseCode, requestedModuleJump, syllabusTopics]);

  const selectedModuleTopic = syllabusTopics[selectedModuleIndex] ?? syllabusTopics[0];

  const findSavedLectureForTopic = (topic: string) => {
    const normCode = courseCode.trim().toUpperCase();
    const normTopic = topic.trim().toLowerCase();
    return (
      lectures.find(
        (l) =>
          l.courseCode.toUpperCase() === normCode &&
          (l.topic.toLowerCase() === normTopic ||
            l.topic.toLowerCase().includes(normTopic) ||
            normTopic.includes(l.topic.toLowerCase()))
      ) ?? null
    );
  };

  const missingTopics = useMemo(() => {
    const normCode = courseCode.trim().toUpperCase();
    return syllabusTopics.filter((topic) => {
      const normTopic = topic.trim().toLowerCase();
      return !lectures.some(
        (l) =>
          l.courseCode.toUpperCase() === normCode &&
          (l.topic.toLowerCase() === normTopic ||
            l.topic.toLowerCase().includes(normTopic) ||
            normTopic.includes(l.topic.toLowerCase()))
      );
    });
  }, [syllabusTopics, lectures, courseCode]);

  const savedCount = syllabusTopics.length - missingTopics.length;
  const progressPercent =
    syllabusTopics.length > 0 ? Math.round((savedCount / syllabusTopics.length) * 100) : 0;

  const savedForSelectedModule = useMemo(() => {
    if (!selectedModuleTopic) return null;
    const normCode = courseCode.trim().toUpperCase();
    const normTopic = selectedModuleTopic.toLowerCase();
    return (
      lectures.find(
        (l) =>
          l.courseCode.toUpperCase() === normCode &&
          (l.topic.toLowerCase() === normTopic ||
            l.topic.toLowerCase().includes(normTopic) ||
            normTopic.includes(l.topic.toLowerCase()))
      ) ?? null
    );
  }, [lectures, courseCode, selectedModuleTopic]);

  const builtInTeaching = useMemo(() => {
    const topic = selectedModuleTopic || courseTitle;
    return getBuiltInModuleTeaching(
      courseCode,
      courseTitle,
      department,
      level,
      selectedModuleIndex,
      topic
    );
  }, [courseCode, courseTitle, department, level, selectedModuleIndex, selectedModuleTopic]);

  useEffect(() => {
    setQuickCheckOpen(false);
  }, [courseCode, selectedModuleIndex]);

  const handleTeachTopic = async (topicText: string, preserveExactTopic = false) => {
    const clean = topicText.trim();
    if (!clean || isGenerating) return;
    setTopicInput(clean);
    setRevealedAnswers({});
    await onGenerateLecture(clean, preserveExactTopic);
  };

  const handleOpenSavedLecture = (lectureId: string) => {
    setRevealedAnswers({});
    onSelectLecture(lectureId);
    setWorkspaceTab('reader');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectModuleCard = (idx: number, topic: string) => {
    setSelectedModuleIndex(idx);
    setTopicInput(topic);
    setRevealedAnswers({});
    const existing = findSavedLectureForTopic(topic);
    if (existing) {
      onSelectLecture(existing.id);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await handleTeachTopic(topicInput, false);
  };

  const handleCopyLecture = async () => {
    if (!activeLecture) return;
    const md = [
      `# ${activeLecture.courseCode}: ${activeLecture.topic}`,
      `${activeLecture.courseTitle} · ${activeLecture.level}`,
      '',
      '## Overview',
      activeLecture.overview,
      '',
      '## Learning Objectives',
      ...activeLecture.learningObjectives.map((obj) => `- ${obj}`),
      '',
      '## Detailed Lecture Notes',
      activeLecture.lectureNotes,
      '',
      '## Worked Classroom Examples',
      activeLecture.workedExamples,
      '',
      '## Self-Check Practice Questions',
      ...activeLecture.practiceQuestions.flatMap((pq, i) => [
        `### Question ${i + 1}`,
        pq.question,
        `**Model Answer:** ${pq.answer}`,
        '',
      ]),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const toggleAnswer = (idx: number) => {
    setRevealedAnswers((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  const handleAskModuleFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeLecture || !qaInput.trim() || qaAsking) return;
    const questionText = qaInput.trim();
    const lecId = activeLecture.id;
    setQaInput('');
    setQaAsking(true);
    setQaError(null);

    setQaThreadByLecture((prev) => ({
      ...prev,
      [lecId]: [...(prev[lecId] || []), { role: 'user', text: questionText }],
    }));

    try {
      const reply = await onAskModuleQuestion(activeLecture, questionText);
      setQaThreadByLecture((prev) => ({
        ...prev,
        [lecId]: [...(prev[lecId] || []), { role: 'tutor', text: reply }],
      }));
    } catch (err: unknown) {
      setQaError(err instanceof Error ? err.message : 'Unable to answer module question.');
    } finally {
      setQaAsking(false);
    }
  };

  const currentQaThread = activeLecture ? qaThreadByLecture[activeLecture.id] || [] : [];

  const workspaceTabs: Array<{
    id: CourseWorkspaceTab;
    label: string;
    count?: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'syllabus',
      label: 'Syllabus & Modules',
      count: syllabusTopics.length,
      icon: <Layers className="w-3.5 h-3.5 shrink-0" />,
    },
    {
      id: 'reader',
      label: 'Lecture Reader',
      icon: <BookOpen className="w-3.5 h-3.5 shrink-0" />,
    },
    ...(courseAssignments.length > 0
      ? [
          {
            id: 'sheets' as CourseWorkspaceTab,
            label: 'Course Sheets',
            count: courseAssignments.length,
            icon: <FileText className="w-3.5 h-3.5 shrink-0" />,
          },
        ]
      : []),
    {
      id: 'library',
      label: 'Saved Library',
      count: lectures.length,
      icon: <Library className="w-3.5 h-3.5 shrink-0" />,
    },
  ];

  return (
    <div className="space-y-5">
      {/* Focused Course Hero Card */}
      <section className="no-print bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl overflow-hidden shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
        <div className="p-5 sm:p-6 space-y-5">
          {/* Course Identity + Primary Action */}
          <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
            <div className="min-w-0 space-y-1.5">
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                  {courseCode || 'COURSE'}
                </span>
                <span aria-hidden="true">·</span>
                <span>{activeCollege.acronym}</span>
                <span aria-hidden="true">·</span>
                <span>{level}</span>
                {matchedCatalogCourse && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="tabular-nums">{matchedCatalogCourse.units} Units</span>
                  </>
                )}
              </div>
              <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-snug">
                {courseTitle || 'Select a MOUAU Course'}
              </h1>
              <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 truncate">
                Department of {department}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowCourseEditor((v) => !v)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[40px] text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                  showCourseEditor
                    ? 'bg-[#EEF8F1] dark:bg-[#17291E] border-[#CBE6D4] dark:border-[#2C4736] text-[#1B5832] dark:text-[#86EFAC]'
                    : 'bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1D2D24] border-slate-200 dark:border-[#24342B] text-slate-700 dark:text-slate-200'
                }`}
              >
                <SlidersHorizontal className="w-3.5 h-3.5 shrink-0" />
                <span>{showCourseEditor ? 'Hide Selector' : 'Switch Course'}</span>
              </button>

              {batchProgress?.active ? (
                <button
                  type="button"
                  onClick={() => onCancelBatchLectures?.()}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold bg-rose-50 dark:bg-rose-950/40 hover:bg-rose-100 dark:hover:bg-rose-950/60 text-rose-800 dark:text-rose-200 border border-rose-200 dark:border-rose-900/60 rounded-xl transition-colors whitespace-nowrap"
                >
                  <Square className="w-3 h-3 fill-current" />
                  <span>Stop Generation</span>
                </button>
              ) : missingTopics.length > 0 && onGenerateAllModules ? (
                <button
                  type="button"
                  disabled={isGenerating}
                  onClick={() => onGenerateAllModules(missingTopics)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>
                    Generate {missingTopics.length === syllabusTopics.length ? 'All ' : 'Remaining '}
                    {missingTopics.length}
                  </span>
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC]">
                  <CheckCircle2 className="w-4 h-4 text-[#226E3F] dark:text-[#4ADE80]" />
                  <span>All {syllabusTopics.length} saved</span>
                </span>
              )}
            </div>
          </div>

          {/* Clean Course Switcher (collapsible so reading stays uncluttered) */}
          {showCourseEditor && (
            <div className="pt-4 border-t border-slate-100 dark:border-[#1F2E25] grid grid-cols-1 md:grid-cols-12 gap-3.5">
              <div className="md:col-span-5">
                <label
                  htmlFor="teach-course-select"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Quick Select MOUAU Course
                </label>
                <select
                  id="teach-course-select"
                  value={matchedCatalogCourse ? matchedCatalogCourse.code : ''}
                  onChange={(e) => {
                    const selected = ALL_MOUAU_COURSES.find((c) => c.code === e.target.value);
                    if (selected) {
                      onChangeCourse({
                        courseCode: selected.code,
                        courseTitle: selected.title,
                        collegeId: selected.collegeId,
                        department: selected.department,
                        level: selected.level,
                      });
                      setShowCourseEditor(false);
                    }
                  }}
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 dark:bg-[#19261E] border border-slate-200 dark:border-[#2C4134] rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#226E3F] focus:ring-2 focus:ring-[#226E3F]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                >
                  <option value="">Custom or Registered Course ({courseCode})</option>
                  {enrollments.length > 0 && (
                    <optgroup label="My Registered Courses">
                      {enrollments.map((enr) => (
                        <option key={`enr-${enr.id}`} value={enr.courseCode}>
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

              <div className="md:col-span-2">
                <label
                  htmlFor="teach-code-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Course Code
                </label>
                <input
                  id="teach-code-input"
                  type="text"
                  maxLength={30}
                  value={courseCode}
                  onChange={(e) =>
                    onChangeCourse({
                      courseCode: e.target.value,
                      courseTitle,
                      collegeId,
                      department,
                      level,
                    })
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-sm font-mono bg-slate-50 dark:bg-[#19261E] border border-slate-200 dark:border-[#2C4134] rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#226E3F] focus:ring-2 focus:ring-[#226E3F]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                />
              </div>

              <div className="md:col-span-5">
                <label
                  htmlFor="teach-title-input"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1.5"
                >
                  Course Title
                </label>
                <input
                  id="teach-title-input"
                  type="text"
                  maxLength={160}
                  value={courseTitle}
                  onChange={(e) =>
                    onChangeCourse({
                      courseCode,
                      courseTitle: e.target.value,
                      collegeId,
                      department,
                      level,
                    })
                  }
                  className="w-full min-h-[42px] px-3 py-2 text-sm bg-slate-50 dark:bg-[#19261E] border border-slate-200 dark:border-[#2C4134] rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#226E3F] focus:ring-2 focus:ring-[#226E3F]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                />
              </div>
            </div>
          )}

          {/* Subtle Progress Bar */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-600 dark:text-slate-300 font-medium">
                {batchProgress?.active
                  ? `Writing module ${batchProgress.currentIndex} of ${batchProgress.total}: ${batchProgress.currentTopic}`
                  : 'Syllabus completion'}
              </span>
              <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400 tabular-nums shrink-0 ml-2">
                {savedCount}/{syllabusTopics.length} saved · {progressPercent}%
              </span>
            </div>
            <div className="h-1.5 w-full bg-slate-100 dark:bg-[#1C2A22] rounded-full overflow-hidden">
              <div
                className="h-full bg-[#226E3F] dark:bg-[#4ADE80] rounded-full transition-all duration-300"
                style={{
                  width: `${
                    batchProgress?.active
                      ? Math.max(
                          6,
                          Math.round((batchProgress.completedCount / batchProgress.total) * 100)
                        )
                      : Math.max(savedCount > 0 ? 4 : 0, progressPercent)
                  }%`,
                }}
              />
            </div>
          </div>

          {teachError && (
            <div
              role="alert"
              className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl"
            >
              <strong>Unable to generate lecture:</strong> {teachError}
            </div>
          )}
        </div>

        {/* Clean Workspace Tabs */}
        <div className="px-4 sm:px-6 border-t border-slate-100 dark:border-[#1F2E25] bg-slate-50/50 dark:bg-[#0F1813] flex items-center gap-1 overflow-x-auto no-scrollbar py-2">
          {workspaceTabs.map((tab) => {
            const active = workspaceTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setWorkspaceTab(tab.id)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-2xs ring-1 ring-[#D4ECDC] dark:ring-[#2C4736]'
                    : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-[#19261E]'
                }`}
              >
                <span className={active ? 'text-[#226E3F] dark:text-[#4ADE80]' : 'text-slate-400 dark:text-slate-500'}>{tab.icon}</span>
                <span>{tab.label}</span>
                {typeof tab.count === 'number' && (
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? 'text-[#226E3F] dark:text-[#4ADE80]' : 'text-slate-400 dark:text-slate-500'
                    }`}
                  >
                    {tab.count}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* TAB 1: Syllabus & Modules */}
      {workspaceTab === 'syllabus' && (
        <div className="space-y-5">
          {/* Module Grid */}
          <section className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {syllabusTopics.map((topic, idx) => {
              const isSelected = selectedModuleIndex === idx;
              const savedMatch = findSavedLectureForTopic(topic);
              const isCurrentlyGeneratingThis =
                Boolean(batchProgress?.active) &&
                batchProgress?.currentTopic.toLowerCase() === topic.toLowerCase();
              const isQueuedInBatch =
                Boolean(batchProgress?.active) && !savedMatch && !isCurrentlyGeneratingThis;

              return (
                <div
                  key={idx}
                  role="button"
                  tabIndex={0}
                  onClick={() => handleSelectModuleCard(idx, topic)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectModuleCard(idx, topic);
                    }
                  }}
                  className={`p-4 rounded-2xl border flex items-center justify-between gap-3 cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-[#EEF8F1]/80 dark:bg-[#17291E] border-[#226E3F]/60 dark:border-[#2C4736] shadow-[0_1px_2px_rgba(34,110,63,0.08)]'
                      : 'bg-white dark:bg-[#121C16] border-slate-200/90 dark:border-[#24342B] hover:border-[#226E3F]/35 dark:hover:border-[#3A5A46]'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    <span
                      className={`w-8 h-8 rounded-xl font-mono text-xs font-semibold flex items-center justify-center shrink-0 tabular-nums ${
                        savedMatch
                          ? 'bg-[#1B5832] text-white'
                          : isSelected
                          ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] border border-[#CBE6D4] dark:border-[#2C4736]'
                          : 'bg-slate-100 dark:bg-[#19261E] text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {savedMatch ? <Check className="w-4 h-4" /> : idx + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                        <span>Module {idx + 1}</span>
                        {savedMatch && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#1B5832] dark:text-[#86EFAC] font-semibold">Saved</span>
                          </>
                        )}
                        {isCurrentlyGeneratingThis && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 dark:text-amber-300 font-semibold">Writing...</span>
                          </>
                        )}
                        {isQueuedInBatch && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-slate-400 dark:text-slate-500">Queued</span>
                          </>
                        )}
                      </p>
                      <h3 className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug mt-0.5 line-clamp-2">
                        {topic}
                      </h3>
                    </div>
                  </div>

                  {savedMatch ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedModuleIndex(idx);
                        handleOpenSavedLecture(savedMatch.id);
                      }}
                      className="px-3 py-1.5 min-h-[36px] text-xs font-semibold bg-white dark:bg-[#19261E] hover:bg-[#EEF8F1] dark:hover:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg whitespace-nowrap shrink-0 transition-colors"
                    >
                      Read
                    </button>
                  ) : isCurrentlyGeneratingThis ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-amber-50 dark:bg-amber-950/40 text-amber-800 dark:text-amber-200 border border-amber-200 dark:border-amber-900/60 rounded-lg whitespace-nowrap shrink-0">
                      <ModernLoader className="w-3 h-3" />
                      <span>Writing</span>
                    </span>
                  ) : (
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedModuleIndex(idx);
                        handleTeachTopic(topic, true);
                      }}
                      className="px-3 py-1.5 min-h-[36px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg disabled:opacity-50 whitespace-nowrap shrink-0 transition-colors"
                    >
                      Teach
                    </button>
                  )}
                </div>
              );
            })}
          </section>

          {/* Selected Module Study Guide */}
          {selectedModuleTopic && (
            <section
              ref={selectedModuleGuideRef}
              className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 space-y-6 scroll-mt-20 shadow-[0_1px_2px_rgba(15,23,42,0.03)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#1F2E25]">
                <div className="min-w-0">
                  <p className="text-[11px] font-mono font-semibold text-[#226E3F] dark:text-[#86EFAC]">
                    Module {selectedModuleIndex + 1} Guide · {courseCode}
                  </p>
                  <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-slate-100 mt-1 leading-snug">
                    {selectedModuleTopic}
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  {savedForSelectedModule ? (
                    <>
                      <button
                        type="button"
                        onClick={() => handleOpenSavedLecture(savedForSelectedModule.id)}
                        className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Open Full Lecture</span>
                      </button>
                      <button
                        type="button"
                        disabled={isGenerating}
                        onClick={() => handleTeachTopic(selectedModuleTopic, true)}
                        className="inline-flex items-center justify-center gap-1.5 px-3 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1D2D24] border border-slate-200 dark:border-[#24342B] rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Regenerate</span>
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isGenerating}
                      onClick={() => handleTeachTopic(selectedModuleTopic, true)}
                      className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 min-h-[40px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap"
                    >
                      {isGenerating ? (
                        <>
                          <ModernLoader className="w-3.5 h-3.5" />
                          <span>Preparing Lecture...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>Generate Full Teaching</span>
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>

              <div className="p-4 bg-[#EEF8F1]/80 dark:bg-[#14231A] rounded-xl text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed">
                <p className="font-semibold text-[#1B5832] dark:text-[#86EFAC] mb-1">Summary</p>
                {builtInTeaching.summary}
              </div>

              <div className="max-w-[75ch]">
                <MarkdownMath content={builtInTeaching.coreTeaching} />
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-[#1F2E25]">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-2">
                  Key Formulas, Laws &amp; Rules
                </h3>
                <ul className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
                  {builtInTeaching.keyFormulasOrRules.map((rule, rIdx) => (
                    <li key={rIdx} className="py-2.5 text-xs text-slate-700 dark:text-slate-200">
                      <MarkdownMath content={rule} />
                    </li>
                  ))}
                </ul>
              </div>

              <div className="pt-4 border-t border-slate-100 dark:border-[#1F2E25] space-y-3">
                <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                  Worked Examples
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  {builtInTeaching.workedExamples.map((ex, exIdx) => (
                    <div
                      key={exIdx}
                      className="p-4 bg-slate-50/80 dark:bg-[#16221B] border border-slate-200/80 dark:border-[#24342B] rounded-xl space-y-2.5"
                    >
                      <p className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC]">{ex.title}</p>
                      <div className="text-xs text-slate-900 dark:text-slate-100 pb-2 border-b border-slate-200/70 dark:border-[#24342B]">
                        <MarkdownMath content={`**Problem:** ${ex.problem}`} />
                      </div>
                      <div className="text-xs text-slate-800 dark:text-slate-200">
                        <MarkdownMath content={`**Solution:**\n\n${ex.solution}`} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 pt-4 border-t border-slate-100 dark:border-[#1F2E25]">
                <div className="lg:col-span-7 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      Quick Self-Check
                    </span>
                    <button
                      type="button"
                      onClick={() => setQuickCheckOpen((prev) => !prev)}
                      className="px-3 py-1.5 min-h-[34px] text-[11px] font-semibold bg-slate-100 dark:bg-[#19261E] hover:bg-slate-200 dark:hover:bg-[#22352A] text-slate-800 dark:text-slate-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
                    >
                      {quickCheckOpen ? 'Hide Answer' : 'Show Answer'}
                    </button>
                  </div>
                  <div className="text-xs text-slate-800 dark:text-slate-200">
                    <MarkdownMath content={builtInTeaching.quickCheck.question} />
                  </div>
                  {quickCheckOpen && (
                    <div className="p-3.5 bg-[#EEF8F1]/70 dark:bg-[#14231A] border border-[#CBE6D4] dark:border-[#2C4736] rounded-xl text-xs text-slate-900 dark:text-slate-100">
                      <MarkdownMath content={`**Answer:** ${builtInTeaching.quickCheck.answer}`} />
                    </div>
                  )}
                </div>
                <div className="lg:col-span-5 pt-4 lg:pt-0 border-t lg:border-t-0 lg:border-l border-slate-100 dark:border-[#1F2E25] lg:pl-5">
                  <p className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] mb-1">
                    MOUAU &amp; Nigerian Context
                  </p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {builtInTeaching.nigerianContext}
                  </p>
                </div>
              </div>
            </section>
          )}

          {/* Custom Topic Generator Bar */}
          <section className="no-print bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5">
            <form onSubmit={handleFormSubmit} className="space-y-2.5">
              <label
                htmlFor="custom-topic-input"
                className="block text-xs font-semibold text-slate-800 dark:text-slate-100"
              >
                Teach a Custom Topic or Chapter
              </label>
              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  id="custom-topic-input"
                  type="text"
                  maxLength={200}
                  value={topicInput}
                  onChange={(e) => setTopicInput(e.target.value)}
                  placeholder={`e.g., Derivations and past questions for ${courseCode || 'this course'}...`}
                  className="flex-1 min-h-[42px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#19261E] border border-slate-200 dark:border-[#2C4134] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#226E3F] focus:ring-2 focus:ring-[#226E3F]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                />
                <button
                  type="submit"
                  disabled={isGenerating || !topicInput.trim()}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2 min-h-[42px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                >
                  {isGenerating ? (
                    <>
                      <ModernLoader className="w-4 h-4" />
                      <span>Preparing...</span>
                    </>
                  ) : (
                    <>
                      <BookOpen className="w-4 h-4" />
                      <span>Teach &amp; Save</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </section>
        </div>
      )}

      {/* TAB 2: Lecture Reader */}
      {workspaceTab === 'reader' && (
        <div className="space-y-5">
          {isGenerating && !batchProgress?.active ? (
            <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-6 space-y-4 animate-pulse">
              <div className="h-5 w-1/2 bg-slate-200 dark:bg-[#1C2A22] rounded-lg" />
              <div className="h-16 w-full bg-slate-100 dark:bg-[#19261E] rounded-xl" />
              <div className="space-y-2.5 pt-2">
                <div className="h-3.5 w-full bg-slate-100 dark:bg-[#19261E] rounded" />
                <div className="h-3.5 w-11/12 bg-slate-100 dark:bg-[#19261E] rounded" />
                <div className="h-3.5 w-4/5 bg-slate-100 dark:bg-[#19261E] rounded" />
              </div>
            </div>
          ) : !activeLecture ? (
            <div className="bg-white dark:bg-[#121C16] border border-dashed border-slate-300 dark:border-[#2C4134] rounded-2xl p-10 text-center space-y-3">
              <GraduationCap className="w-9 h-9 text-slate-300 dark:text-slate-600 mx-auto" />
              <div className="space-y-1">
                <p className="text-sm font-semibold text-slate-800 dark:text-slate-100">No lecture open yet</p>
                <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                  Select a module in Syllabus &amp; Modules to generate full lecture notes, or open a previously saved lecture from your library.
                </p>
              </div>
              <div className="flex flex-wrap items-center justify-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => setWorkspaceTab('syllabus')}
                  className="px-4 py-2 min-h-[38px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors"
                >
                  Browse Modules
                </button>
                {lectures.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setWorkspaceTab('library')}
                    className="px-4 py-2 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#19261E] hover:bg-slate-200 dark:hover:bg-[#22352A] rounded-xl transition-colors"
                  >
                    Open Saved Library ({lectures.length})
                  </button>
                )}
              </div>
            </div>
          ) : (
            <article className="space-y-5">
              <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 border-b border-slate-100 dark:border-[#1F2E25] pb-5">
                  <div className="min-w-0 flex-1">
                    <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                      <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                        {activeLecture.courseCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{activeLecture.courseTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{activeLecture.level}</span>
                    </p>
                    <h2 className="mt-1.5 text-lg sm:text-xl font-bold text-slate-900 dark:text-slate-100 leading-snug">
                      {activeLecture.topic}
                    </h2>
                  </div>

                  <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onPracticeInSolver(activeLecture)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 min-h-[38px] text-xs font-semibold text-white bg-[#1B5832] hover:bg-[#144426] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <span>Practice</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={handleCopyLecture}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1D2D24] border border-slate-200 dark:border-[#24342B] rounded-xl transition-colors whitespace-nowrap"
                    >
                      {copied ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-[#226E3F] dark:text-[#4ADE80]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => window.print()}
                      className="inline-flex items-center gap-1.5 px-3 py-2 min-h-[38px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1D2D24] border border-slate-200 dark:border-[#24342B] rounded-xl transition-colors whitespace-nowrap"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Print</span>
                    </button>
                  </div>
                </div>

                {/* Overview */}
                <div className="mt-5 p-4 bg-[#EEF8F1]/80 dark:bg-[#14231A] rounded-xl">
                  <p className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] mb-1">
                    Module Overview
                  </p>
                  <MarkdownMath content={activeLecture.overview} className="text-slate-900 dark:text-slate-100" />
                </div>

                {/* Learning Objectives */}
                {activeLecture.learningObjectives.length > 0 && (
                  <div className="mt-6 pb-5 border-b border-slate-100 dark:border-[#1F2E25]">
                    <h3 className="text-xs font-semibold text-slate-900 dark:text-slate-100 mb-3">
                      Learning Objectives
                    </h3>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
                      {activeLecture.learningObjectives.map((obj, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200 leading-relaxed"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#226E3F] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                          <span>{obj}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Main Lecture Notes */}
                <div className="mt-6 max-w-[75ch]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Lecture Notes
                  </h3>
                  <MarkdownMath content={activeLecture.lectureNotes} />
                </div>

                {/* Worked Examples */}
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-[#1F2E25]">
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
                    Worked Examples
                  </h3>
                  <div className="p-4 sm:p-5 bg-slate-50/80 dark:bg-[#16221B] border border-slate-200/80 dark:border-[#24342B] rounded-xl">
                    <MarkdownMath content={activeLecture.workedExamples} />
                  </div>
                </div>
              </div>

              {/* Self-Check Practice Questions */}
              {activeLecture.practiceQuestions.length > 0 && (
                <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)]">
                  <div className="pb-3 border-b border-slate-100 dark:border-[#1F2E25]">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Self-Check Questions ({activeLecture.practiceQuestions.length})
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                      Attempt each question before revealing the model answer.
                    </p>
                  </div>
                  <div className="divide-y divide-slate-100 dark:divide-[#1F2E25] mt-1">
                    {activeLecture.practiceQuestions.map((pq, idx) => {
                      const open = Boolean(revealedAnswers[idx]);
                      return (
                        <div key={idx} className="py-4 first:pt-3 last:pb-0">
                          <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                            <div className="min-w-0 flex-1">
                              <p className="text-[11px] font-mono font-semibold text-slate-500 dark:text-slate-400 mb-1">
                                Question {idx + 1}
                              </p>
                              <MarkdownMath content={pq.question} />
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleAnswer(idx)}
                              className="no-print self-start inline-flex items-center gap-1 px-3 py-1.5 min-h-[34px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1D2D24] border border-slate-200 dark:border-[#24342B] rounded-lg shrink-0 whitespace-nowrap"
                            >
                              <span>{open ? 'Hide Answer' : 'Show Answer'}</span>
                              {open ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>

                          {open && (
                            <div className="mt-3 p-3.5 bg-[#EEF8F1]/60 dark:bg-[#14231A] border border-[#CBE6D4] dark:border-[#2C4736] rounded-xl">
                              <p className="text-[11px] font-semibold text-[#1B5832] dark:text-[#86EFAC] mb-1">
                                Model Answer
                              </p>
                              <MarkdownMath content={pq.answer} />
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Ask Lecturer About This Module */}
              <section className="no-print bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-4">
                <div className="pb-3 border-b border-slate-100 dark:border-[#1F2E25] flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#EEF8F1] dark:bg-[#17291E] text-[#226E3F] dark:text-[#4ADE80] flex items-center justify-center shrink-0">
                    <MessageSquare className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Ask About This Module
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      Clarify any derivation, definition, or exam example from {activeLecture.topic}.
                    </p>
                  </div>
                </div>

                {currentQaThread.length > 0 && (
                  <div className="space-y-3">
                    {currentQaThread.map((msg, i) => (
                      <div
                        key={i}
                        className={`p-3.5 rounded-xl border ${
                          msg.role === 'user'
                            ? 'bg-slate-50 dark:bg-[#16221B] border-slate-200 dark:border-[#24342B]'
                            : 'bg-[#F6FBF8] dark:bg-[#14231A] border-[#CBE6D4] dark:border-[#2C4736]'
                        }`}
                      >
                        <p className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 mb-1">
                          {msg.role === 'user' ? 'Your Question' : 'Explanation'}
                        </p>
                        {msg.role === 'user' ? (
                          <p className="text-sm text-slate-900 dark:text-slate-100">{msg.text}</p>
                        ) : (
                          <MarkdownMath content={msg.text} />
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {qaError && (
                  <div className="p-3 text-xs text-rose-700 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl">
                    {qaError}
                  </div>
                )}

                <form onSubmit={handleAskModuleFollowUp} className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    maxLength={2000}
                    value={qaInput}
                    onChange={(e) => setQaInput(e.target.value)}
                    disabled={qaAsking}
                    placeholder="e.g., Give another worked example or explain step 2..."
                    className="flex-1 min-h-[42px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#19261E] border border-slate-200 dark:border-[#2C4134] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#226E3F] focus:ring-2 focus:ring-[#226E3F]/15 focus:bg-white dark:focus:bg-[#19261E] disabled:opacity-60"
                  />
                  <button
                    type="submit"
                    disabled={qaAsking || !qaInput.trim()}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2 min-h-[42px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                  >
                    <Send className="w-3.5 h-3.5" />
                    <span>{qaAsking ? 'Explaining...' : 'Ask'}</span>
                  </button>
                </form>
              </section>
            </article>
          )}
        </div>
      )}

      {/* TAB 3: Course Assignment Sheets */}
      {workspaceTab === 'sheets' && courseAssignments.length > 0 && (
        <section className="no-print bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="p-5 border-b border-slate-100 dark:border-[#1F2E25]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Assignment Sheets for {courseCode.trim().toUpperCase()} ({courseAssignments.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Inspect original photos, review worked solutions, or send any sheet to your tracker.
            </p>
          </div>

          {sheetActionError && (
            <div className="mx-5 mt-4 p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl">
              {sheetActionError}
            </div>
          )}

          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {courseAssignments.map((sheet) => {
              const isSolOpen = Boolean(openSheetSolutions[sheet.id]);
              const isPhotoOpen = Boolean(openSheetPhotos[sheet.id]);
              const isSaved = Boolean(savedSheetIds[sheet.id]);
              const isSaving = savingSheetId === sheet.id;

              return (
                <div key={sheet.id} className="p-5 space-y-3.5">
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                          {sheet.courseCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{sheet.sourceNote}</span>
                        {sheet.dueDate && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono text-[11px] text-amber-700 dark:text-amber-300 font-medium tabular-nums">
                              Dated {sheet.dueDate}
                            </span>
                          </>
                        )}
                      </p>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{sheet.title}</h3>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                      {onSaveCourseAssignment && (
                        <button
                          type="button"
                          disabled={isSaved || isSaving}
                          onClick={async () => {
                            setSavingSheetId(sheet.id);
                            setSheetActionError(null);
                            try {
                              await onSaveCourseAssignment(sheet);
                              setSavedSheetIds((prev) => ({ ...prev, [sheet.id]: true }));
                            } catch (err: unknown) {
                              setSheetActionError(
                                toUserFriendlyError(
                                  err,
                                  'Unable to save assignment to your tracker.'
                                )
                              );
                            } finally {
                              setSavingSheetId(null);
                            }
                          }}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium rounded-lg border transition-colors whitespace-nowrap ${
                            isSaved
                              ? 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] border-[#CBE6D4] dark:border-[#2C4736]'
                              : 'bg-white dark:bg-[#16221B] hover:bg-slate-50 dark:hover:bg-[#1D2D24] text-slate-800 dark:text-slate-200 border-slate-200 dark:border-[#24342B]'
                          }`}
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>
                            {isSaved
                              ? 'Added'
                              : isSaving
                              ? 'Saving...'
                              : 'Add to Tracker'}
                          </span>
                        </button>
                      )}

                      {onOpenCourseAssignmentInSolver && (
                        <button
                          type="button"
                          onClick={() => onOpenCourseAssignmentInSolver(sheet)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors whitespace-nowrap"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>Open in Solver</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <pre className="p-4 bg-slate-50 dark:bg-[#16221B] border border-slate-200/80 dark:border-[#24342B] rounded-xl text-xs text-slate-800 dark:text-slate-200 font-sans whitespace-pre-wrap leading-relaxed overflow-x-auto">
                    {sheet.questionText}
                  </pre>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        setOpenSheetSolutions((prev) => ({ ...prev, [sheet.id]: !prev[sheet.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors"
                    >
                      {isSolOpen ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                      <span>{isSolOpen ? 'Hide Worked Answers' : 'View Worked Answers'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setOpenSheetPhotos((prev) => ({ ...prev, [sheet.id]: !prev[sheet.id] }))
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 min-h-[36px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#19261E] hover:bg-slate-200 dark:hover:bg-[#22352A] rounded-lg transition-colors"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span>
                        {isPhotoOpen ? 'Hide Original Photo' : 'View Original Photo'}
                      </span>
                    </button>
                  </div>

                  {isPhotoOpen && (
                    <div className="border border-slate-200 dark:border-[#24342B] rounded-xl p-2 bg-slate-50 dark:bg-[#16221B]">
                      <img
                        src={sheet.imageUrl}
                        alt={`${sheet.courseCode} — ${sheet.title}`}
                        className="max-h-[480px] w-auto mx-auto rounded-lg object-contain"
                      />
                    </div>
                  )}

                  {isSolOpen && (
                    <div className="border border-[#CBE6D4] dark:border-[#2C4736] bg-[#EEF8F1]/40 dark:bg-[#14231A] rounded-xl p-4">
                      <MarkdownMath content={sheet.workedSolution} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* TAB 4: Saved Lectures Library */}
      {workspaceTab === 'library' && (
        <section className="no-print bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.03)] overflow-hidden">
          <div className="p-4 sm:p-5 border-b border-slate-100 dark:border-[#1F2E25] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Saved Lecture Library ({lectures.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Every lecture module you generate is saved here for quick revision.
              </p>
            </div>
            <div className="relative w-full sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={librarySearch}
                onChange={(e) => setLibrarySearch(e.target.value)}
                placeholder="Search saved lectures..."
                className="w-full pl-9 pr-3 py-2 min-h-[38px] text-xs bg-slate-50 dark:bg-[#19261E] border border-slate-200 dark:border-[#2C4134] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#226E3F] focus:bg-white dark:focus:bg-[#19261E]"
              />
            </div>
          </div>

          {libraryError && (
            <div className="mx-5 mt-3 p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/60 rounded-xl">
              {libraryError}
            </div>
          )}

          {filteredLectures.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <BookOpen className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No saved lectures found</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Open Syllabus &amp; Modules and tap &ldquo;Teach&rdquo; on any topic to build your personal revision library.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
              {filteredLectures.map((lec) => {
                const isActive = lec.id === activeLectureId;
                return (
                  <div
                    key={lec.id}
                    className={`p-4 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition-colors ${
                      isActive ? 'bg-[#EEF8F1]/60 dark:bg-[#17291E]' : 'hover:bg-slate-50/70 dark:hover:bg-[#16221B]'
                    }`}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
                        <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                          {lec.courseCode}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{lec.courseTitle}</span>
                        <span aria-hidden="true">·</span>
                        <span>{lec.level}</span>
                      </p>
                      <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5 truncate">
                        {lec.topic}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenSavedLecture(lec.id)}
                        className="px-3.5 py-1.5 min-h-[36px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors whitespace-nowrap"
                      >
                        Read
                      </button>
                      <button
                        type="button"
                        onClick={async () => {
                          setLibraryError(null);
                          try {
                            await onDeleteLecture(lec.id);
                          } catch (err: unknown) {
                            setLibraryError(
                              toUserFriendlyError(err, 'Unable to delete saved lecture note.')
                            );
                          }
                        }}
                        aria-label={`Delete ${lec.topic}`}
                        className="p-2 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 rounded-lg transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
