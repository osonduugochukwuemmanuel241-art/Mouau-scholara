import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ClipboardCheck,
  Clock,
  FileWarning,
} from 'lucide-react';
import { ALL_MOUAU_COURSES } from '../data/mouauCatalog';
import {
  CourseEnrollment,
  CourseLecture,
  StudentAssignment,
  StudentProfile,
  TimetableItem,
} from '../types/academic';

interface TodayLearningPlanCardProps {
  profile: StudentProfile;
  enrollments: CourseEnrollment[];
  lectures: CourseLecture[];
  timetableItems: TimetableItem[];
  assignments: StudentAssignment[];
  studiedToday: boolean;
  onStartModuleLesson: (courseCode: string, courseTitle: string, moduleIndex: number, topic: string) => void;
  onPracticeCbt: (courseCode: string, courseTitle: string) => void;
  onOpenTimetable: () => void;
  onOpenAssignment: (assignment: StudentAssignment) => void;
}

interface DailyPlanItem {
  key: string;
  courseCode: string;
  courseTitle: string;
  moduleIndex: number;
  moduleTopic: string;
  scheduleLabel: string;
  isScheduledToday: boolean;
  alreadySaved: boolean;
}

const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDayOfYear(date: Date): number {
  const start = new Date(date.getFullYear(), 0, 0);
  const diff = date.getTime() - start.getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

function getDaysUntil(dateStr: string): number | null {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export const TodayLearningPlanCard: React.FC<TodayLearningPlanCardProps> = ({
  profile,
  enrollments,
  lectures,
  timetableItems,
  assignments,
  studiedToday,
  onStartModuleLesson,
  onPracticeCbt,
  onOpenTimetable,
  onOpenAssignment,
}) => {
  const [collapsed, setCollapsed] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth < 1024 : false
  );

  const now = new Date();
  const todayName = WEEKDAYS[now.getDay()];
  const formattedDate = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });
  const daySeed = getDayOfYear(now);

  const dailyPlan = useMemo(() => {
    const items: DailyPlanItem[] = [];
    const seenCourses = new Set<string>();

    const findNextModuleForCourse = (code: string, titleFallback: string) => {
      const normCode = code.trim().toUpperCase();
      const cat = ALL_MOUAU_COURSES.find((c) => c.code.toUpperCase() === normCode);
      const topics = cat?.topics || [`Core Foundations of ${normCode}`];
      const studiedTopics = new Set(
        lectures
          .filter((l) => l.courseCode.toUpperCase() === normCode)
          .map((l) => l.topic.toLowerCase())
      );

      let nextIdx = topics.findIndex((t) => !studiedTopics.has(t.toLowerCase()));
      let alreadySaved = false;
      if (nextIdx === -1) {
        nextIdx = daySeed % topics.length;
        alreadySaved = true;
      }

      return {
        courseCode: cat?.code || normCode,
        courseTitle: cat?.title || titleFallback,
        moduleIndex: nextIdx,
        moduleTopic: topics[nextIdx],
        alreadySaved,
      };
    };

    // 1. Prioritize classes scheduled for today on the student's timetable
    const todaysSlots = timetableItems
      .filter((t) => t.kind === 'class' && t.dayOfWeek === todayName)
      .sort((a, b) => a.startTime.localeCompare(b.startTime));

    for (const slot of todaysSlots) {
      const codeKey = slot.courseCode.trim().toUpperCase();
      if (seenCourses.has(codeKey)) continue;
      seenCourses.add(codeKey);
      const resolved = findNextModuleForCourse(slot.courseCode, slot.title);
      items.push({
        key: `tt-${slot.id}`,
        ...resolved,
        scheduleLabel: `${slot.startTime || 'Scheduled'}${slot.endTime ? `–${slot.endTime}` : ''} · ${
          slot.venue || slot.slotType || 'Class'
        }`,
        isScheduledToday: true,
      });
      if (items.length >= 3) break;
    }

    // 2. Fill remaining daily slots from Registered Courses (enrollments)
    if (items.length < 3 && enrollments.length > 0) {
      const rotated = enrollments.map(
        (_, i) => enrollments[(i + daySeed) % enrollments.length]
      );
      for (const enr of rotated) {
        const codeKey = enr.courseCode.trim().toUpperCase();
        if (seenCourses.has(codeKey)) continue;
        seenCourses.add(codeKey);
        const resolved = findNextModuleForCourse(enr.courseCode, enr.courseTitle);
        items.push({
          key: `enr-${enr.id}`,
          ...resolved,
          scheduleLabel: 'From My Registered Courses',
          isScheduledToday: false,
        });
        if (items.length >= 3) break;
      }
    }

    // 3. Fallback tailored by Student Profile (College + Department + Level + SGS) if fewer than 3
    if (items.length < 3) {
      const collegeCourses = ALL_MOUAU_COURSES.filter(
        (c) => c.collegeId === profile.collegeId || c.collegeId === 'SGS'
      );
      const deptAndLevelMatches = collegeCourses.filter(
        (c) => c.department === profile.department || c.level === profile.level
      );
      const pool = deptAndLevelMatches.length >= 3 ? deptAndLevelMatches : collegeCourses;
      const rotatedPool = pool.map((_, i) => pool[(i + daySeed) % pool.length]);

      for (const course of rotatedPool) {
        const codeKey = course.code.toUpperCase();
        if (seenCourses.has(codeKey)) continue;
        seenCourses.add(codeKey);
        const resolved = findNextModuleForCourse(course.code, course.title);
        items.push({
          key: `rec-${course.code}`,
          ...resolved,
          scheduleLabel:
            course.department === profile.department
              ? `${profile.level} Department Focus`
              : `${course.collegeId} · Daily Curriculum Pick`,
          isScheduledToday: false,
        });
        if (items.length >= 3) break;
      }
    }

    return items;
  }, [timetableItems, todayName, enrollments, lectures, profile.collegeId, profile.department, profile.level, daySeed]);

  const urgentAssignment = useMemo(() => {
    const pending = assignments.filter((a) => a.status === 'pending');
    if (pending.length > 0) return pending[0];
    const dueSoon = assignments.find((a) => {
      if (a.status === 'submitted' || !a.dueDate) return false;
      const days = getDaysUntil(a.dueDate);
      return days !== null && days <= 3;
    });
    return dueSoon ?? null;
  }, [assignments]);

  const upcomingExam = useMemo(() => {
    const exams = timetableItems
      .filter((t) => t.kind === 'exam' && t.examDate)
      .map((t) => ({ ...t, daysLeft: getDaysUntil(t.examDate) }))
      .filter((t) => t.daysLeft !== null && t.daysLeft >= 0 && t.daysLeft <= 14)
      .sort((a, b) => (a.daysLeft ?? 99) - (b.daysLeft ?? 99));
    return exams[0] ?? null;
  }, [timetableItems]);

  const hasTimetableToday = dailyPlan.some((i) => i.isScheduledToday);

  return (
    <section className="no-print bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl overflow-hidden">
      <div className="px-4 py-3.5 sm:px-6 border-b border-slate-100 dark:border-[#1F2E25] flex flex-wrap items-center justify-between gap-3 bg-[#EEF8F1]/80 dark:bg-[#14231A]">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Today&apos;s Study Plan · {formattedDate}
            </h2>
            <span className="text-slate-300 dark:text-slate-600 hidden sm:inline" aria-hidden="true">
              ·
            </span>
            {studiedToday ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Daily Goal Checked</span>
              </span>
            ) : (
              <span className="text-xs font-medium text-amber-700 dark:text-amber-300">
                Goal: Complete 1 Module Lesson
              </span>
            )}
          </div>
          {!collapsed && (
            <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5 leading-relaxed sm:truncate">
              {hasTimetableToday
                ? `Pulled from your ${todayName} timetable, ${profile.department} (${profile.level}) courses, and deadlines.`
                : enrollments.length > 0
                ? `Personalized from your ${enrollments.length} registered courses for ${todayName}. Add timetable slots to customize.`
                : `Curated for ${profile.collegeId} · ${profile.department} (${profile.level}). Register courses or set a timetable anytime.`}
            </p>
          )}
        </div>

        <div className="flex items-center gap-2 shrink-0 w-full sm:w-auto justify-end">
          <button
            type="button"
            onClick={onOpenTimetable}
            className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#19261E] hover:bg-slate-50 dark:hover:bg-[#223229] border border-slate-200/90 dark:border-[#2C4134] rounded-xl transition-colors whitespace-nowrap"
          >
            <Calendar className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#86EFAC]" />
            <span>{hasTimetableToday ? 'Edit Schedule' : 'Set Timetable'}</span>
          </button>
          <button
            type="button"
            onClick={() => setCollapsed((v) => !v)}
            className="inline-flex items-center gap-1 min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 bg-white dark:bg-[#19261E] border border-slate-200/90 dark:border-[#2C4134] rounded-xl transition-colors whitespace-nowrap"
          >
            <span>{collapsed ? 'Show Plan' : 'Hide'}</span>
            {collapsed ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>

      {!collapsed && (
        <div className="p-4 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {dailyPlan.map((item, idx) => (
              <div
                key={item.key}
                className="p-4 rounded-xl bg-[#F6F9F7] dark:bg-[#16221B] hover:bg-[#EEF8F1]/80 dark:hover:bg-[#1A2B21] transition-colors flex flex-col justify-between gap-3.5"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[11px]">
                    <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                      Lesson {idx + 1} · {item.courseCode}
                    </span>
                    <span className="text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                      Module {item.moduleIndex + 1}
                    </span>
                  </div>
                  <div className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 leading-snug">
                    {item.moduleTopic}
                  </div>
                  <div className="text-[11px] text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                    <Clock className="w-3 h-3 shrink-0 text-slate-400 dark:text-slate-500" />
                    <span className="truncate">{item.scheduleLabel}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 pt-2.5 border-t border-slate-200/70 dark:border-[#24342B]">
                  <button
                    type="button"
                    onClick={() =>
                      onStartModuleLesson(
                        item.courseCode,
                        item.courseTitle,
                        item.moduleIndex,
                        item.moduleTopic
                      )
                    }
                    className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[38px] px-3 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors whitespace-nowrap"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>{item.alreadySaved ? 'Review Lesson' : 'Learn Now'}</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    onClick={() => onPracticeCbt(item.courseCode, item.courseTitle)}
                    title={`Take CBT quiz on ${item.courseCode}`}
                    aria-label={`Take CBT quiz on ${item.courseCode}`}
                    className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center px-2.5 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-white dark:bg-[#121C16] hover:bg-[#EEF8F1] dark:hover:bg-[#1F3126] border border-slate-200/90 dark:border-[#2C4134] rounded-xl transition-colors whitespace-nowrap"
                  >
                    <ClipboardCheck className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {(urgentAssignment || upcomingExam) && (
            <div className="flex flex-wrap items-center gap-3 pt-1">
              {urgentAssignment && (
                <div className="w-full sm:flex-1 sm:min-w-[260px] px-3.5 py-2.5 bg-amber-50/80 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-800/60 rounded-xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 min-w-0 text-xs flex-1">
                    <FileWarning className="w-4 h-4 text-amber-700 dark:text-amber-300 shrink-0" />
                    <span className="truncate text-slate-800 dark:text-amber-100">
                      <strong className="font-mono">{urgentAssignment.courseCode}:</strong>{' '}
                      {urgentAssignment.title}
                      {urgentAssignment.dueDate ? ` (Due ${urgentAssignment.dueDate})` : ''}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenAssignment(urgentAssignment)}
                    className="min-h-[34px] px-3 py-1.5 text-[11px] font-semibold bg-amber-700 hover:bg-amber-800 text-white rounded-lg whitespace-nowrap shrink-0"
                  >
                    Open Assignment
                  </button>
                </div>
              )}

              {upcomingExam && (
                <div className="w-full sm:flex-1 sm:min-w-[260px] px-3.5 py-2.5 bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl flex flex-wrap sm:flex-nowrap items-center justify-between gap-3 text-xs">
                  <span className="truncate text-slate-800 dark:text-slate-200 flex-1 min-w-0">
                    <strong className="font-mono">{upcomingExam.courseCode}</strong>{' '}
                    {upcomingExam.slotType}: {upcomingExam.title} ·{' '}
                    <strong className="text-[#1B5832] dark:text-[#86EFAC]">
                      {upcomingExam.daysLeft === 0
                        ? 'Today'
                        : `${upcomingExam.daysLeft}d left`}
                    </strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => onPracticeCbt(upcomingExam.courseCode, upcomingExam.title)}
                    className="min-h-[34px] px-3 py-1.5 text-[11px] font-semibold bg-white dark:bg-[#121C16] hover:bg-slate-100 dark:hover:bg-[#1E2E24] border border-slate-200 dark:border-[#2C4134] text-slate-800 dark:text-slate-200 rounded-lg whitespace-nowrap shrink-0"
                  >
                    Drill CBT
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </section>
  );
};
