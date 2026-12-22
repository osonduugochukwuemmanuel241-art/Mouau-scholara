import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  Check,
  ChevronDown,
  ChevronRight,
  Flame,
  GraduationCap,
  LogOut,
  Plus,
  Search,
  Settings2,
  Trash2,
} from 'lucide-react';
import {
  MOUAU_COLLEGES,
  MouauCollege,
  MouauCourse,
} from '../data/mouauCatalog';
import { CourseEnrollment, StudentProfile } from '../types/academic';

interface CourseSidebarProps {
  profile: StudentProfile;
  currentStreak: number;
  longestStreak: number;
  studiedToday: boolean;
  isCheckingIn?: boolean;
  onDailyCheckIn?: () => void;
  onEditProfile: () => void;
  onSignOut: () => void;
  selectedCourseCode: string;
  onSelectCatalogCourse: (college: MouauCollege, course: MouauCourse) => void;
  enrollments: CourseEnrollment[];
  onEnrollCourse: (course: {
    courseCode: string;
    courseTitle: string;
    collegeId: string;
    department: string;
    level: string;
    units: number;
  }) => Promise<void>;
  onSelectEnrollment: (enrollment: CourseEnrollment) => void;
  onDropEnrollment: (enrollmentId: string) => Promise<void>;
  forceOpenCatalog?: boolean;
}

export const CourseSidebar: React.FC<CourseSidebarProps> = ({
  profile,
  currentStreak,
  longestStreak,
  studiedToday,
  isCheckingIn,
  onDailyCheckIn,
  onEditProfile,
  onSignOut,
  selectedCourseCode,
  onSelectCatalogCourse,
  enrollments,
  onEnrollCourse,
  onSelectEnrollment,
  onDropEnrollment,
  forceOpenCatalog = false,
}) => {
  const [tab, setTab] = useState<'catalog' | 'enrolled'>('catalog');
  const [mobileCatalogOpen, setMobileCatalogOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedColleges, setExpandedColleges] = useState<Record<string, boolean>>({
    [profile.collegeId]: true,
    SGS: true,
    COLPAS: true,
    COLNAS: true,
  });

  const [showCustomForm, setShowCustomForm] = useState(false);
  const [customCode, setCustomCode] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [customUnits, setCustomUnits] = useState(3);
  const [isEnrolling, setIsEnrolling] = useState(false);
  const [courseError, setCourseError] = useState<string | null>(null);

  const enrolledCodes = useMemo(
    () => new Set(enrollments.map((e) => e.courseCode.toUpperCase())),
    [enrollments]
  );

  const totalUnits = useMemo(
    () => enrollments.reduce((sum, e) => sum + (e.units || 0), 0),
    [enrollments]
  );

  const filteredColleges = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return MOUAU_COLLEGES;

    const aliasMap: Record<string, string[]> = {
      physics: ['phy'],
      phys: ['phy'],
      statistics: ['sta'],
      statistic: ['sta'],
      stat: ['sta'],
      stats: ['sta'],
      mathematics: ['mth', 'maths'],
      maths: ['mth'],
      math: ['mth'],
      chemistry: ['chm'],
      chem: ['chm'],
      biology: ['bio'],
      biol: ['bio'],
      computer: ['csc'],
      comp: ['csc'],
      english: ['gst'],
      igbo: ['igb'],
      geology: ['gly'],
      accounting: ['acc'],
      economics: ['eco'],
      business: ['bus'],
      engineering: ['eng'],
      entrepreneurship: ['ent'],
    };

    const rawTokens = q.split(/\s+/).filter(Boolean);
    const compactQuery = q.replace(/[\s-]+/g, '');

    return MOUAU_COLLEGES.map((col) => ({
      ...col,
      courses: col.courses.filter((c) => {
        const compactCode = c.code.toLowerCase().replace(/[\s-]+/g, '');
        const haystack = [
          c.code,
          compactCode,
          c.title,
          c.department,
          c.level,
          c.semester,
          col.acronym,
          col.name,
          ...c.topics,
        ]
          .join(' ')
          .toLowerCase();

        if (compactCode.includes(compactQuery)) return true;

        return rawTokens.every((tok) => {
          if (haystack.includes(tok)) return true;
          const aliases = aliasMap[tok];
          if (aliases && aliases.some((a) => haystack.includes(a))) return true;
          return false;
        });
      }),
    })).filter((col) => col.courses.length > 0);
  }, [searchQuery]);

  const allExpanded = useMemo(
    () => MOUAU_COLLEGES.every((col) => !!expandedColleges[col.id]),
    [expandedColleges]
  );

  const toggleAllColleges = () => {
    if (allExpanded) {
      setExpandedColleges({ [profile.collegeId]: true });
    } else {
      const next: Record<string, boolean> = {};
      MOUAU_COLLEGES.forEach((col) => {
        next[col.id] = true;
      });
      setExpandedColleges(next);
    }
  };

  const toggleCollege = (id: string) => {
    setExpandedColleges((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleEnrollSafe = async (course: {
    courseCode: string;
    courseTitle: string;
    collegeId: string;
    department: string;
    level: string;
    units: number;
  }) => {
    setCourseError(null);
    setIsEnrolling(true);
    try {
      await onEnrollCourse(course);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setCourseError(
        msg.startsWith('{')
          ? 'Could not register this course. Ensure the course code has at least 3 characters and try again.'
          : msg || 'Could not register this course.'
      );
    } finally {
      setIsEnrolling(false);
    }
  };

  const handleDropSafe = async (enrollmentId: string) => {
    setCourseError(null);
    try {
      await onDropEnrollment(enrollmentId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setCourseError(
        msg.startsWith('{') ? 'Could not remove course right now.' : msg || 'Could not remove course.'
      );
    }
  };

  const handleAddCustomCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = customCode.trim().toUpperCase().slice(0, 24);
    const cleanTitle = customTitle.trim().slice(0, 160);
    if (cleanCode.length < 3) {
      setCourseError('Course code must be at least 3 characters (e.g., CSC 312).');
      return;
    }
    if (cleanTitle.length < 2) {
      setCourseError('Course title must be at least 2 characters.');
      return;
    }
    if (isEnrolling) return;
    setCourseError(null);
    setIsEnrolling(true);
    try {
      await onEnrollCourse({
        courseCode: cleanCode,
        courseTitle: cleanTitle,
        collegeId: profile.collegeId,
        department: profile.department,
        level: profile.level,
        units: Math.max(0, Math.min(12, Number(customUnits) || 2)),
      });
      setCustomCode('');
      setCustomTitle('');
      setShowCustomForm(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setCourseError(
        msg.startsWith('{')
          ? 'Could not register course. Check your course code and try again.'
          : msg || 'Could not register course.'
      );
    } finally {
      setIsEnrolling(false);
    }
  };

  const initials = useMemo(() => {
    const parts = (profile.fullName || 'MS').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'MS';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
  }, [profile.fullName]);

  return (
    <aside className="no-print w-full lg:w-[296px] shrink-0 bg-white dark:bg-[#0F1813] border-b lg:border-b-0 lg:border-r border-slate-200/85 dark:border-[#1F2E25] flex flex-col overflow-hidden">
      {/* Student Identity Summary & Streak */}
      <div className="p-4 border-b border-[#E6F4EB] dark:border-[#1F2E25] space-y-3">
        <div className="flex items-start gap-3 min-w-0">
          <div className="w-9 h-9 rounded-full bg-[#EEF8F1] dark:bg-[#17291E] border border-[#D4ECDC] dark:border-[#2C4736] text-[#1B5832] dark:text-[#86EFAC] font-semibold text-xs flex items-center justify-center shrink-0">
            {initials}
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-[13px] font-semibold text-slate-900 dark:text-slate-100 truncate">
              {profile.fullName}
            </div>
            <div className="text-xs text-slate-500 dark:text-slate-400 truncate mt-0.5">
              {profile.collegeId} · {profile.department}
            </div>
            <div className="text-[11px] text-slate-400 dark:text-slate-500 font-mono mt-0.5 truncate">
              {profile.level} · {profile.semester}
              {profile.matricNumber ? ` · ${profile.matricNumber}` : ''}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl bg-[#EEF8F1] dark:bg-[#16261C] text-xs">
          <div className="flex items-center gap-1.5 text-slate-800 dark:text-slate-100 font-medium tabular-nums min-w-0">
            <Flame
              className={`w-3.5 h-3.5 shrink-0 ${
                currentStreak > 0 ? 'text-[#1B5832] dark:text-[#4ADE80]' : 'text-slate-400 dark:text-slate-500'
              }`}
            />
            <span className="truncate">
              {currentStreak}d streak · Best {longestStreak}d
            </span>
          </div>
          {studiedToday ? (
            <span className="font-semibold text-[#1B5832] dark:text-[#86EFAC] whitespace-nowrap shrink-0 text-[11px]">
              Checked in
            </span>
          ) : onDailyCheckIn ? (
            <button
              type="button"
              disabled={isCheckingIn}
              onClick={onDailyCheckIn}
              className="px-2.5 py-1 text-[11px] font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              {isCheckingIn ? 'Saving...' : 'Check In'}
            </button>
          ) : (
            <span className="font-medium text-amber-700 dark:text-amber-300 whitespace-nowrap shrink-0 text-[11px]">
              Study today
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onEditProfile}
            className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 lg:py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1E2E24] border border-slate-200/90 dark:border-[#24342B] rounded-lg transition-colors"
          >
            <Settings2 className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
            <span>Edit Profile</span>
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center justify-center gap-1.5 px-3 py-2 lg:py-1.5 text-xs font-medium text-rose-700 dark:text-rose-400 bg-white dark:bg-[#142019] hover:bg-rose-50 dark:hover:bg-rose-950/30 border border-rose-200 dark:border-rose-900/70 rounded-lg transition-colors shrink-0"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Log Out</span>
          </button>
        </div>

        {/* Mobile Catalog Drawer Toggle */}
        <button
          type="button"
          onClick={() => setMobileCatalogOpen((v) => !v)}
          className="lg:hidden w-full inline-flex items-center justify-between px-3 py-2.5 text-xs font-semibold text-slate-800 dark:text-slate-100 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1E2E24] border border-slate-200 dark:border-[#24342B] rounded-lg transition-colors"
        >
          <span className="inline-flex items-center gap-2">
            <BookOpen className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#86EFAC]" />
            <span>
              Browse 11 Colleges &amp; SGS &middot; My Courses ({enrollments.length})
            </span>
          </span>
          {mobileCatalogOpen ? (
            <ChevronDown className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          ) : (
            <ChevronRight className="w-4 h-4 text-slate-500 dark:text-slate-400" />
          )}
        </button>
      </div>

      {/* Segmented Switcher */}
      <div className={`${forceOpenCatalog || mobileCatalogOpen ? 'block' : 'hidden'} lg:block p-3 border-b border-slate-100 dark:border-[#1F2E25]`}>
        <div className="grid grid-cols-2 gap-1 p-1 bg-slate-100/90 dark:bg-[#16221B] rounded-xl">
          <button
            type="button"
            onClick={() => setTab('catalog')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'catalog'
                ? 'bg-white dark:bg-[#22342A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <span>MOUAU Catalog</span>
          </button>
          <button
            type="button"
            onClick={() => setTab('enrolled')}
            className={`flex items-center justify-center gap-1.5 py-2 px-2 text-xs rounded-lg transition-colors whitespace-nowrap shrink-0 ${
              tab === 'enrolled'
                ? 'bg-white dark:bg-[#22342A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
            }`}
          >
            <GraduationCap className="w-3.5 h-3.5" />
            <span>My Courses ({enrollments.length})</span>
          </button>
        </div>
      </div>

      {courseError && (
        <div className="mx-3 mt-2 p-2.5 text-[11px] text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 rounded-lg flex items-start justify-between gap-2">
          <span>{courseError}</span>
          <button
            type="button"
            onClick={() => setCourseError(null)}
            className="text-rose-600 dark:text-rose-300 hover:text-rose-800 font-semibold shrink-0"
          >
            ×
          </button>
        </div>
      )}

      {tab === 'catalog' ? (
        <div className={`${forceOpenCatalog ? 'flex' : mobileCatalogOpen ? 'flex max-h-[55vh]' : 'hidden'} lg:flex lg:max-h-none flex-1 flex-col min-h-0`}>
          <div className="p-3 border-b border-slate-100 dark:border-[#1F2E25] space-y-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search STA 111, Physics 114, GST..."
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#121C16] transition-colors"
              />
            </div>
            {!searchQuery.trim() && (
              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 px-0.5">
                <span className="tabular-nums">
                  {MOUAU_COLLEGES.reduce((n, col) => n + col.courses.length, 0)} catalog courses
                </span>
                <button
                  type="button"
                  onClick={toggleAllColleges}
                  className="text-[#1B5832] dark:text-[#86EFAC] hover:underline font-medium"
                >
                  {allExpanded ? 'Collapse all' : 'Expand all colleges & SGS'}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {filteredColleges.map((college) => {
              const isExpanded =
                searchQuery.trim().length > 0 || !!expandedColleges[college.id];
              return (
                <div key={college.id}>
                  <button
                    type="button"
                    onClick={() => toggleCollege(college.id)}
                    className="w-full px-3.5 py-2.5 flex items-center justify-between text-left hover:bg-[#EEF8F1]/60 dark:hover:bg-[#16261C] transition-colors"
                  >
                    <div className="min-w-0 pr-2">
                      <span className="text-xs font-semibold text-slate-900 dark:text-slate-100 block truncate">
                        {college.acronym}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400 block truncate">
                        {college.name}
                      </span>
                    </div>
                    <span className="flex items-center gap-1 text-[11px] text-slate-400 dark:text-slate-500 font-mono tabular-nums shrink-0">
                      <span>{college.courses.length}</span>
                      {isExpanded ? (
                        <ChevronDown className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronRight className="w-3.5 h-3.5" />
                      )}
                    </span>
                  </button>

                  {isExpanded && (
                    <div className="pb-2 px-2 space-y-1">
                      {college.courses.map((course) => {
                        const active = selectedCourseCode === course.code;
                        const isEnrolled = enrolledCodes.has(course.code.toUpperCase());
                        return (
                          <div
                            key={course.code}
                            className={`rounded-lg px-2.5 py-2 transition-colors flex items-start justify-between gap-2 ${
                              active
                                ? 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1D5C34] dark:text-[#86EFAC] border border-[#D4ECDC] dark:border-[#2C4736]'
                                : 'hover:bg-slate-50 dark:hover:bg-[#16221B]'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => {
                                onSelectCatalogCourse(college, course);
                                setMobileCatalogOpen(false);
                              }}
                              className="flex-1 text-left min-w-0"
                            >
                              <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                                {course.code} · {course.level} · {course.units}U
                              </div>
                              <div className="text-xs font-medium text-slate-900 dark:text-slate-100 leading-snug mt-0.5">
                                {course.title}
                              </div>
                            </button>

                            <button
                              type="button"
                              disabled={isEnrolling || isEnrolled}
                              onClick={() =>
                                handleEnrollSafe({
                                  courseCode: course.code,
                                  courseTitle: course.title,
                                  collegeId: college.id,
                                  department: course.department,
                                  level: course.level,
                                  units: course.units,
                                })
                              }
                              title={
                                isEnrolled
                                  ? 'Registered in My Courses'
                                  : 'Register to My Courses'
                              }
                              className={`p-1 rounded text-xs shrink-0 mt-0.5 ${
                                isEnrolled
                                  ? 'text-[#1B5832] dark:text-[#86EFAC]'
                                  : 'text-slate-400 dark:text-slate-500 hover:text-[#1B5832] dark:hover:text-[#86EFAC] hover:bg-[#EEF8F1] dark:hover:bg-[#1D3125]'
                              }`}
                            >
                              {isEnrolled ? (
                                <Check className="w-3.5 h-3.5" />
                              ) : (
                                <Plus className="w-3.5 h-3.5" />
                              )}
                            </button>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            {filteredColleges.length === 0 && (
              <div className="p-5 text-center text-xs text-slate-500 dark:text-slate-400">
                No catalog match for "{searchQuery}". Use the studio form or "My Courses" to add any MOUAU course code.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className={`${forceOpenCatalog ? 'flex' : mobileCatalogOpen ? 'flex max-h-[55vh]' : 'hidden'} lg:flex lg:max-h-none flex-1 flex-col min-h-0`}>
          <div className="p-3 border-b border-slate-100 dark:border-[#1F2E25] flex items-center justify-between gap-2">
            <span className="text-xs text-slate-600 dark:text-slate-400 font-mono tabular-nums">
              Total Load: <strong className="text-slate-900 dark:text-slate-100">{totalUnits} Units</strong>
            </span>
            <button
              type="button"
              onClick={() => setShowCustomForm((v) => !v)}
              className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3326] border border-[#D4ECDC] dark:border-[#2C4736] rounded-lg transition-colors whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Course</span>
            </button>
          </div>

          {showCustomForm && (
            <form
              onSubmit={handleAddCustomCourse}
              className="p-3 border-b border-slate-200 dark:border-[#1F2E25] bg-slate-50 dark:bg-[#142019] space-y-2.5"
            >
              <div className="grid grid-cols-3 gap-2">
                <input
                  type="text"
                  required
                  minLength={3}
                  placeholder="Code (CSC 312)"
                  value={customCode}
                  onChange={(e) => setCustomCode(e.target.value)}
                  maxLength={24}
                  className="col-span-2 px-2.5 py-1.5 text-xs bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:border-[#1B5832]"
                />
                <input
                  type="number"
                  min={0}
                  max={12}
                  value={customUnits}
                  onChange={(e) => setCustomUnits(parseInt(e.target.value, 10) || 0)}
                  title="Credit units"
                  className="px-2 py-1.5 text-xs bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#1B5832] font-mono"
                />
              </div>
              <input
                type="text"
                required
                minLength={2}
                placeholder="Course Title (e.g., Numerical Analysis)"
                value={customTitle}
                onChange={(e) => setCustomTitle(e.target.value)}
                maxLength={160}
                className="w-full px-2.5 py-1.5 text-xs bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:border-[#1B5832]"
              />
              <button
                type="submit"
                disabled={isEnrolling}
                className="w-full py-1.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors"
              >
                {isEnrolling ? 'Registering...' : 'Register Course'}
              </button>
            </form>
          )}

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {enrollments.length === 0 ? (
              <div className="p-6 text-center">
                <p className="text-xs font-medium text-slate-700 dark:text-slate-200">No Courses Registered Yet</p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Click + beside any course in the MOUAU Catalog or click "Add Course" above to register your semester courses.
                </p>
              </div>
            ) : (
              enrollments.map((item) => {
                const active = selectedCourseCode === item.courseCode;
                return (
                  <div
                    key={item.id}
                    className={`p-3 flex items-start justify-between gap-2 transition-colors ${
                      active ? 'bg-[#EEF8F1] dark:bg-[#17291E]' : 'hover:bg-slate-50 dark:hover:bg-[#16221B]'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => {
                        onSelectEnrollment(item);
                        setMobileCatalogOpen(false);
                      }}
                      className="flex-1 text-left min-w-0"
                    >
                      <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                        {item.courseCode} · {item.units} Units
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                        {item.courseTitle}
                      </div>
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {item.collegeId} · {item.department}
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDropSafe(item.id)}
                      title="Drop course"
                      className="p-1 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded shrink-0"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </aside>
  );
};
