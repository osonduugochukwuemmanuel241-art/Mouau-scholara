import React, { useMemo } from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Bot,
  Calculator,
  CalendarDays,
  ChevronRight,
  ClipboardCheck,
  FileText,
  Flame,
  Layers,
  Megaphone,
  QrCode,
  Users,
} from 'lucide-react';
import { ALL_MOUAU_COURSES } from '../data/mouauCatalog';
import {
  AttendanceSession,
  CbtAttempt,
  ClassAnnouncement,
  CourseEnrollment,
  CourseLecture,
  CourseRepVerification,
  GpaRecord,
  StudentAssignment,
  StudentProfile,
  TimetableItem,
} from '../types/academic';
import { FocusAndExamsWidget } from './FocusAndExamsWidget';

interface DashboardOverviewProps {
  profile: StudentProfile;
  enrollments: CourseEnrollment[];
  lectures: CourseLecture[];
  assignments: StudentAssignment[];
  cbtAttempts: CbtAttempt[];
  gpaRecords: GpaRecord[];
  timetableItems: TimetableItem[];
  attendanceSessions: AttendanceSession[];
  announcements?: ClassAnnouncement[];
  isAttendanceAdmin: boolean;
  courseRepRecord: CourseRepVerification | null;
  currentStreak: number;
  studiedToday: boolean;
  onNavigateView: (
    view: 'dashboard' | 'teachings' | 'notes' | 'announcements' | 'ai' | 'hub' | 'solver' | 'assignments' | 'attendance',
    hubTab?: 'cbt' | 'gpa' | 'flashcards' | 'timetable'
  ) => void;
  onOpenCoursesDrawer: () => void;
  onOpenAssignment: (assignment: StudentAssignment) => void;
  onStartModuleLesson: (
    courseCode: string,
    courseTitle: string,
    moduleIndex: number,
    topic: string
  ) => void;
  onFocusComplete?: () => void;
}

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function toDateFromUnknown(val: unknown): Date | null {
  if (!val) return null;
  if (typeof val === 'object' && val !== null && 'toDate' in val) {
    try {
      return (val as { toDate: () => Date }).toDate();
    } catch {
      return null;
    }
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    return new Date(val);
  }
  return null;
}

export const DashboardOverview: React.FC<DashboardOverviewProps> = ({
  profile,
  enrollments,
  lectures,
  assignments,
  cbtAttempts,
  gpaRecords,
  timetableItems,
  attendanceSessions,
  announcements = [],
  isAttendanceAdmin,
  courseRepRecord,
  currentStreak,
  studiedToday,
  onNavigateView,
  onOpenCoursesDrawer,
  onOpenAssignment,
  onStartModuleLesson,
  onFocusComplete,
}) => {
  const now = new Date();
  const todayName = WEEKDAYS[now.getDay()];

  const topAnnouncement = useMemo(() => {
    if (announcements.length === 0) return null;
    return [...announcements].sort((a, b) => (a.isPinned === b.isPinned ? 0 : a.isPinned ? -1 : 1))[0];
  }, [announcements]);

  const pendingAssignments = useMemo(
    () => assignments.filter((a) => a.status === 'pending'),
    [assignments]
  );

  const solvedAssignmentsCount = useMemo(
    () => assignments.filter((a) => a.status === 'solved' || a.status === 'submitted').length,
    [assignments]
  );

  const totalCheckIns = useMemo(
    () => attendanceSessions.reduce((sum, s) => sum + (s.attendeeCount || 0), 0),
    [attendanceSessions]
  );

  // Rolling 6-month activity trend from real recorded records
  const activityTrend = useMemo(() => {
    const buckets: Array<{ key: string; label: string; count: number; isCurrent: boolean }> = [];
    for (let offset = 5; offset >= 0; offset -= 1) {
      const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
      buckets.push({
        key: `${d.getFullYear()}-${d.getMonth()}`,
        label: SHORT_MONTHS[d.getMonth()],
        count: 0,
        isCurrent: offset === 0,
      });
    }
    const bucketMap = new Map(buckets.map((b) => [b.key, b]));
    const addDate = (d: Date | null) => {
      if (!d || Number.isNaN(d.getTime())) return;
      const b = bucketMap.get(`${d.getFullYear()}-${d.getMonth()}`);
      if (b) b.count += 1;
    };
    lectures.forEach((l) => addDate(toDateFromUnknown(l.createdAt)));
    assignments.forEach((a) => addDate(toDateFromUnknown(a.createdAt)));
    cbtAttempts.forEach((c) => addDate(toDateFromUnknown(c.createdAt)));
    attendanceSessions.forEach((s) => addDate(toDateFromUnknown(s.createdAt)));

    const maxCount = Math.max(...buckets.map((b) => b.count), 4);
    const total = buckets.reduce((sum, b) => sum + b.count, 0);
    return { buckets, maxCount, total };
  }, [lectures, assignments, cbtAttempts, attendanceSessions, now.getFullYear(), now.getMonth()]);

  // Real CGPA (5.0 scale) or null when empty
  const cumulativeGpa = useMemo(() => {
    let totalPoints = 0;
    let totalUnits = 0;
    for (const rec of gpaRecords) {
      totalPoints += (rec.gpa || 0) * (rec.totalUnits || 0);
      totalUnits += rec.totalUnits || 0;
    }
    if (totalUnits === 0) return null;
    return Number((totalPoints / totalUnits).toFixed(2));
  }, [gpaRecords]);

  // Real best CBT score or null when empty
  const bestCbtAttempt = useMemo(() => {
    if (cbtAttempts.length === 0) return null;
    return cbtAttempts.reduce((best, cur) =>
      cur.scorePercent > best.scorePercent ? cur : best
    );
  }, [cbtAttempts]);

  // Clean upcoming & next-up rows (no filler)
  const activityRows = useMemo(() => {
    const rows: Array<{
      id: string;
      title: string;
      meta: string;
      actionLabel: string;
      onClick: () => void;
    }> = [];

    const todayClasses = timetableItems
      .filter((t) => t.dayOfWeek === todayName)
      .slice(0, 2);

    for (const slot of todayClasses) {
      rows.push({
        id: `tt-${slot.id}`,
        title: `${slot.courseCode} — ${slot.title}`,
        meta: `${slot.startTime || 'Today'}${slot.venue ? ` · ${slot.venue}` : ''}`,
        actionLabel: 'Timetable',
        onClick: () => onNavigateView('hub', 'timetable'),
      });
    }

    for (const pending of pendingAssignments.slice(0, 2)) {
      rows.push({
        id: `asg-${pending.id}`,
        title: `${pending.courseCode} — ${pending.title}`,
        meta: pending.dueDate ? `Due ${pending.dueDate}` : 'Pending',
        actionLabel: 'Solve',
        onClick: () => onOpenAssignment(pending),
      });
    }

    if (rows.length < 4) {
      const targetCourses =
        enrollments.length > 0
          ? enrollments.map((e) => {
              const cat = ALL_MOUAU_COURSES.find(
                (c) => c.code.toUpperCase() === e.courseCode.toUpperCase()
              );
              return {
                code: e.courseCode,
                title: e.courseTitle,
                topic: cat?.topics[0] || `Core Foundations of ${e.courseCode}`,
              };
            })
          : ALL_MOUAU_COURSES.filter(
              (c) => c.collegeId === profile.collegeId || c.collegeId === 'SGS'
            )
              .slice(0, 3)
              .map((c) => ({
                code: c.code,
                title: c.title,
                topic: c.topics[0] || c.title,
              }));

      for (const c of targetCourses) {
        if (rows.length >= 4) break;
        if (rows.some((r) => r.title.startsWith(c.code))) continue;
        rows.push({
          id: `mod-${c.code}`,
          title: `${c.code} — ${c.topic}`,
          meta: `${c.title} · Study module`,
          actionLabel: 'Open',
          onClick: () => onStartModuleLesson(c.code, c.title, 0, c.topic),
        });
      }
    }

    return rows.slice(0, 4);
  }, [
    timetableItems,
    pendingAssignments,
    enrollments,
    profile.collegeId,
    todayName,
    onNavigateView,
    onOpenAssignment,
    onStartModuleLesson,
  ]);

  const progressBars = useMemo(() => {
    const items = [
      { label: 'Courses', value: enrollments.length },
      { label: 'Lectures', value: lectures.length },
      { label: 'Solved', value: solvedAssignmentsCount + cbtAttempts.length },
    ];
    const max = Math.max(...items.map((i) => i.value), 5);
    return items.map((item) => ({
      ...item,
      widthPct: item.value > 0 ? Math.max(8, Math.round((item.value / max) * 100)) : 0,
    }));
  }, [enrollments.length, lectures.length, solvedAssignmentsCount, cbtAttempts.length]);

  const firstName = (profile.fullName || 'Student').trim().split(/\s+/)[0];
  const greetingLabel =
    now.getHours() < 12 ? 'Good morning' : now.getHours() < 17 ? 'Good afternoon' : 'Good evening';
  const shortDateLabel = now.toLocaleDateString('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
  });

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Editorial Greeting & Play Store Quick-Action Strip */}
      <section className="rounded-3xl sm:rounded-2xl bg-gradient-to-br from-[#1B5832] via-[#1B5832] to-[#144426] dark:from-[#153322] dark:via-[#132C1E] dark:to-[#0E2217] border border-[#144426] dark:border-[#244732] text-white p-5 sm:p-6 shadow-[0_10px_28px_-14px_rgba(27,88,50,0.45)] dark:shadow-none">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-5">
          <div className="space-y-1 min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-[#CBE6D4]">
              {shortDateLabel} · {profile.semester}
            </p>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
              {greetingLabel}, {firstName}
            </h2>
          </div>

          {/* Mobile 4-Icon Native App Launcher Grid */}
          <div className="grid grid-cols-4 gap-2 sm:hidden">
            <button
              type="button"
              onClick={() => onNavigateView('attendance')}
              className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-2xl bg-white text-[#1B5832] font-semibold app-press min-h-[68px]"
            >
              <QrCode className="w-5 h-5 shrink-0" />
              <span className="text-[11px] leading-none whitespace-nowrap">
                {isAttendanceAdmin ? 'Manage' : 'Scan QR'}
              </span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('notes')}
              className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-2xl bg-white/14 hover:bg-white/20 text-white border border-white/15 font-medium app-press min-h-[68px]"
            >
              <FileText className="w-5 h-5 shrink-0" />
              <span className="text-[11px] leading-none whitespace-nowrap">Notes</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('hub', 'cbt')}
              className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-2xl bg-white/14 hover:bg-white/20 text-white border border-white/15 font-medium app-press min-h-[68px]"
            >
              <ClipboardCheck className="w-5 h-5 shrink-0" />
              <span className="text-[11px] leading-none whitespace-nowrap">CBT</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('announcements')}
              className="flex flex-col items-center justify-center gap-1.5 py-2.5 px-1 rounded-2xl bg-white/14 hover:bg-white/20 text-white border border-white/15 font-medium app-press min-h-[68px]"
            >
              <Megaphone className="w-5 h-5 shrink-0" />
              <span className="text-[11px] leading-none whitespace-nowrap">Updates</span>
            </button>
          </div>

          {/* Desktop Inline Action Strip */}
          <div className="hidden sm:flex sm:flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onNavigateView('attendance')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 text-xs font-semibold bg-white text-[#1B5832] hover:bg-[#EEF8F1] rounded-xl transition-colors whitespace-nowrap app-press"
            >
              <QrCode className="w-4 h-4 shrink-0" />
              <span>{isAttendanceAdmin ? 'Manage QR' : 'Scan QR'}</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('notes')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 text-xs font-semibold bg-white/12 hover:bg-white/20 text-white border border-white/15 rounded-xl transition-colors whitespace-nowrap app-press"
            >
              <FileText className="w-4 h-4 shrink-0" />
              <span>Class Notes</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('hub', 'cbt')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 text-xs font-semibold bg-white/12 hover:bg-white/20 text-white border border-white/15 rounded-xl transition-colors whitespace-nowrap app-press"
            >
              <ClipboardCheck className="w-4 h-4 shrink-0" />
              <span>Practice CBT</span>
            </button>
            <button
              type="button"
              onClick={() => onNavigateView('announcements')}
              className="inline-flex items-center justify-center gap-2 min-h-[42px] px-4 text-xs font-semibold bg-white/12 hover:bg-white/20 text-white border border-white/15 rounded-xl transition-colors whitespace-nowrap app-press"
            >
              <Megaphone className="w-4 h-4 shrink-0" />
              <span>Updates</span>
            </button>
          </div>
        </div>
      </section>

      {/* Mobile Swipeable Tools Carousel (Play Store Home Feed Feel) */}
      <section className="lg:hidden -mx-3.5 px-3.5">
        <div className="flex items-center justify-between mb-2 px-0.5">
          <h3 className="text-xs font-semibold text-slate-500 dark:text-slate-400">
            Quick Tools
          </h3>
          <button
            type="button"
            onClick={onOpenCoursesDrawer}
            className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] inline-flex items-center gap-0.5"
          >
            <span>Courses</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div className="flex gap-2.5 overflow-x-auto no-scrollbar snap-x snap-mandatory pb-1">
          {[
            {
              id: 'cbt',
              label: 'CBT Mock',
              sub: 'Timed practice',
              icon: ClipboardCheck,
              onClick: () => onNavigateView('hub', 'cbt'),
            },
            {
              id: 'gpa',
              label: 'GPA Calc',
              sub: '5.0 scale',
              icon: Calculator,
              onClick: () => onNavigateView('hub', 'gpa'),
            },
            {
              id: 'flashcards',
              label: 'Flashcards',
              sub: 'Flip & revise',
              icon: Layers,
              onClick: () => onNavigateView('hub', 'flashcards'),
            },
            {
              id: 'timetable',
              label: 'Timetable',
              sub: 'Daily schedule',
              icon: CalendarDays,
              onClick: () => onNavigateView('hub', 'timetable'),
            },
            {
              id: 'ai',
              label: 'Study Tutor',
              sub: 'Ask questions',
              icon: Bot,
              onClick: () => onNavigateView('ai'),
            },
            {
              id: 'assignments',
              label: 'Assignments',
              sub: pendingAssignments.length > 0 ? `${pendingAssignments.length} pending` : 'Track tasks',
              icon: FileText,
              onClick: () => onNavigateView('assignments'),
            },
          ].map((tool) => {
            const Icon = tool.icon;
            return (
              <button
                key={tool.id}
                type="button"
                onClick={tool.onClick}
                className="snap-start shrink-0 w-[132px] p-3.5 rounded-2xl bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] text-left app-press flex flex-col gap-2"
              >
                <span className="w-9 h-9 rounded-xl bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] flex items-center justify-center">
                  <Icon className="w-[18px] h-[18px]" />
                </span>
                <div className="min-w-0">
                  <p className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate">
                    {tool.label}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                    {tool.sub}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Latest Class Announcement Strip */}
      {topAnnouncement && (
        <button
          type="button"
          onClick={() => onNavigateView('announcements')}
          className="w-full flex items-center justify-between gap-3 px-3.5 sm:px-4 py-3 rounded-2xl bg-[#EEF8F1] dark:bg-[#14231A] border border-[#CBE6D4] dark:border-[#2C4736] text-left hover:bg-[#E4F4E9] dark:hover:bg-[#192D21] app-press"
        >
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-white dark:bg-[#1D3526] text-[#1B5832] dark:text-[#86EFAC] flex items-center justify-center shrink-0">
              <Megaphone className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                {topAnnouncement.isPinned ? 'Pinned · ' : ''}
                {topAnnouncement.title}
              </p>
              <p className="text-[11px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                {topAnnouncement.courseCode ? `${topAnnouncement.courseCode} · ` : ''}
                {topAnnouncement.createdByName} ({topAnnouncement.createdByRole})
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] whitespace-nowrap shrink-0">
            <span className="hidden sm:inline">View Board</span>
            <ChevronRight className="w-4 h-4" />
          </span>
        </button>
      )}

      {/* KPI Row — 4 Crisp Single-Elevation Cards */}
      <section className="grid grid-cols-2 xl:grid-cols-4 gap-3 sm:gap-4">
        <button
          type="button"
          onClick={onOpenCoursesDrawer}
          className="group app-press bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] hover:border-[#226E3F]/50 dark:hover:border-[#4ADE80]/45 rounded-2xl p-4 sm:p-5 text-left sm:hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Courses</span>
            <BookOpen className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-[#1B5832] dark:group-hover:text-[#86EFAC] transition-colors" />
          </div>
          <p className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums mt-2 leading-none">
            {enrollments.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            {enrollments.length === 0 ? 'Add courses' : 'Registered'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('teachings')}
          className="group app-press bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] hover:border-[#226E3F]/50 dark:hover:border-[#4ADE80]/45 rounded-2xl p-4 sm:p-5 text-left sm:hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Lectures</span>
            <ClipboardCheck className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-[#1B5832] dark:group-hover:text-[#86EFAC] transition-colors" />
          </div>
          <p className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums mt-2 leading-none">
            {lectures.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            {lectures.length === 0 ? 'Start a module' : 'Saved notes'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('assignments')}
          className="group app-press bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] hover:border-[#226E3F]/50 dark:hover:border-[#4ADE80]/45 rounded-2xl p-4 sm:p-5 text-left sm:hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">Assignments</span>
            <FileText className="w-4 h-4 text-slate-400 dark:text-slate-500 group-hover:text-[#1B5832] dark:group-hover:text-[#86EFAC] transition-colors" />
          </div>
          <p className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums mt-2 leading-none">
            {assignments.length}
          </p>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1.5">
            {pendingAssignments.length > 0
              ? `${pendingAssignments.length} pending`
              : solvedAssignmentsCount > 0
              ? `${solvedAssignmentsCount} solved`
              : 'None yet'}
          </p>
        </button>

        <button
          type="button"
          onClick={() => onNavigateView('attendance')}
          className="group app-press bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] hover:border-[#226E3F]/50 dark:hover:border-[#4ADE80]/45 rounded-2xl p-4 sm:p-5 text-left sm:hover:-translate-y-0.5"
        >
          <div className="flex items-center justify-between gap-2 text-slate-500 dark:text-slate-400">
            <span className="text-xs font-medium">
              {isAttendanceAdmin ? 'Attendance' : 'Check-In'}
            </span>
            {isAttendanceAdmin ? (
              <Users className="w-4 h-4 text-[#1B5832] dark:text-[#86EFAC]" />
            ) : (
              <QrCode className="w-4 h-4 text-[#1B5832] dark:text-[#86EFAC]" />
            )}
          </div>
          <p className="text-2xl sm:text-[28px] font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums mt-2 leading-none">
            {isAttendanceAdmin
              ? courseRepRecord
                ? attendanceSessions.length
                : totalCheckIns
              : `${currentStreak}d`}
          </p>
          <p className="text-[11px] text-[#1B5832] dark:text-[#86EFAC] font-medium mt-1.5">
            {isAttendanceAdmin
              ? courseRepRecord
                ? 'Active QR sessions'
                : 'Total check-ins'
              : studiedToday
              ? 'Checked in today'
              : 'Scan class QR'}
          </p>
        </button>
      </section>

      {/* Exam Countdown & Pomodoro Focus Timer */}
      <FocusAndExamsWidget
        timetableItems={timetableItems}
        pendingAssignments={pendingAssignments}
        onOpenTimetable={() => onNavigateView('hub', 'timetable')}
        onStartRevision={(code, titleText, topicText) =>
          onStartModuleLesson(code, titleText, 0, topicText)
        }
        onFocusComplete={() => onFocusComplete?.()}
      />

      {/* Main 2-Column Workspace Grid */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Activity Trend + Progress */}
        <div className="lg:col-span-7 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-6">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Study Activity</h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
                Last 6 months
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateView('teachings')}
              className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] hover:underline underline-offset-4 inline-flex items-center gap-1 whitespace-nowrap shrink-0"
            >
              <span>Open Courses</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="relative">
            <div
              aria-hidden="true"
              className="absolute inset-x-0 top-0 bottom-2 flex flex-col justify-between pointer-events-none"
            >
              <div className="border-t border-dashed border-slate-100 dark:border-[#1E2B23]" />
              <div className="border-t border-dashed border-slate-100 dark:border-[#1E2B23]" />
              <div className="border-t border-slate-200/70 dark:border-[#24342B]" />
            </div>
            <div className="relative grid grid-cols-6 gap-2.5 sm:gap-4 items-end h-44 pt-2 pb-2">
              {activityTrend.buckets.map((bucket) => {
                const heightPct =
                  bucket.count > 0
                    ? Math.max(12, Math.round((bucket.count / activityTrend.maxCount) * 100))
                    : 4;
                return (
                  <div key={bucket.key} className="flex flex-col items-center justify-end h-full gap-1.5 group">
                    <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400 tabular-nums">
                      {bucket.count > 0 ? bucket.count : ''}
                    </span>
                    <div className="w-full max-w-[46px] flex-1 flex items-end justify-center">
                      <div
                        style={{ height: `${heightPct}%` }}
                        className={`w-full rounded-t-lg transition-all duration-200 ${
                          bucket.count === 0
                            ? 'bg-slate-100 dark:bg-[#1B2820]'
                            : bucket.isCurrent
                            ? 'bg-[#1B5832] dark:bg-[#4ADE80] group-hover:brightness-110'
                            : 'bg-[#1B5832]/30 dark:bg-[#4ADE80]/35 group-hover:bg-[#1B5832]/50 dark:group-hover:bg-[#4ADE80]/55'
                        }`}
                        title={`${bucket.label}: ${bucket.count}`}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          <div className="grid grid-cols-6 gap-2.5 sm:gap-4 -mt-4 text-center text-[11px] font-medium text-slate-500 dark:text-slate-400">
            {activityTrend.buckets.map((bucket) => (
              <span
                key={`lbl-${bucket.key}`}
                className={bucket.isCurrent ? 'text-[#1B5832] dark:text-[#86EFAC] font-semibold' : ''}
              >
                {bucket.label}
              </span>
            ))}
          </div>

          {/* Inline Progress Breakdown */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-3.5 border-t border-slate-100 dark:border-[#1F2E25]">
            {progressBars.map((item) => (
              <div key={item.label} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-slate-500 dark:text-slate-400">{item.label}</span>
                  <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{item.value}</span>
                </div>
                <div className="h-1.5 w-full bg-slate-100 dark:bg-[#1B2820] rounded-full overflow-hidden">
                  <div
                    style={{ width: `${item.widthPct}%` }}
                    className="h-full bg-[#1B5832] dark:bg-[#4ADE80] rounded-full transition-all duration-300"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Upcoming & Next Up */}
        <div className="lg:col-span-5 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 flex flex-col">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1F2E25]">
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Next Up</h2>
            <button
              type="button"
              onClick={() => onNavigateView('hub', 'timetable')}
              className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Timetable
            </button>
          </div>

          {activityRows.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8 gap-3">
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-xs leading-relaxed">
                No classes or pending assignments yet. Add courses or build your timetable to stay on track.
              </p>
              <button
                type="button"
                onClick={onOpenCoursesDrawer}
                className="min-h-[40px] px-4 py-2 text-xs font-semibold text-white bg-[#1B5832] hover:bg-[#144426] rounded-xl transition-colors"
              >
                Add Courses
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#1F2E25] flex-1">
              {activityRows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={row.onClick}
                  className="w-full min-h-[60px] py-3.5 flex items-center justify-between gap-3 text-left hover:bg-[#F8FBF9] dark:hover:bg-[#18251D] px-2.5 -mx-2.5 rounded-xl app-press group"
                >
                  <div className="min-w-0">
                    <p className="text-[13px] font-medium text-slate-900 dark:text-slate-100 truncate group-hover:text-[#1B5832] dark:group-hover:text-[#86EFAC] transition-colors">
                      {row.title}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">{row.meta}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] inline-flex items-center gap-0.5 whitespace-nowrap shrink-0">
                    <span className="hidden sm:inline">{row.actionLabel}</span>
                    <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Unified Academic Snapshot Strip */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-slate-100 dark:divide-[#1F2E25] overflow-hidden">
        <div className="p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Award className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span>Cumulative GPA</span>
            </div>
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums mt-1.5 leading-none">
              {cumulativeGpa !== null ? cumulativeGpa.toFixed(2) : '—'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {cumulativeGpa !== null ? 'Out of 5.00 scale' : 'No GPA records yet'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('hub', 'gpa')}
            className="min-h-[38px] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#19261E] hover:bg-slate-100 dark:hover:bg-[#223229] border border-slate-200/90 dark:border-[#2C4134] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {cumulativeGpa !== null ? 'Open' : 'Add GPA'}
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <ClipboardCheck className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
              <span>Best CBT Score</span>
            </div>
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums mt-1.5 leading-none">
              {bestCbtAttempt ? `${bestCbtAttempt.scorePercent}%` : '—'}
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 truncate">
              {bestCbtAttempt ? bestCbtAttempt.courseCode : 'Take a practice quiz'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView('hub', 'cbt')}
            className="min-h-[38px] px-3.5 py-2 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#19261E] hover:bg-slate-100 dark:hover:bg-[#223229] border border-slate-200/90 dark:border-[#2C4134] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            Start CBT
          </button>
        </div>

        <div className="p-5 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
              <Flame className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#4ADE80]" />
              <span>Study Streak</span>
            </div>
            <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100 tabular-nums mt-1.5 leading-none">
              {currentStreak}d
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
              {studiedToday ? 'Active today' : 'Read 1 lesson today'}
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigateView(isAttendanceAdmin ? 'attendance' : 'teachings')}
            className="min-h-[38px] px-3.5 py-2 text-xs font-semibold text-white bg-[#1B5832] hover:bg-[#144426] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            {isAttendanceAdmin ? 'Manage QR' : 'Study'}
          </button>
        </div>
      </section>
    </div>
  );
};
