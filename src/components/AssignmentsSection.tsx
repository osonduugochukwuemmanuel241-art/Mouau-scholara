import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Image as ImageIcon,
  Plus,
  Search,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { COURSE_ASSIGNMENT_BANK, CourseAssignmentSheet } from '../data/courseAssignments';
import { MOUAU_COLLEGES } from '../data/mouauCatalog';
import {
  AcademicLevel,
  AssignmentStatus,
  StudentAssignment,
  StudentProfile,
} from '../types/academic';
import { MarkdownMath } from './MarkdownMath';

interface AssignmentsSectionProps {
  profile: StudentProfile;
  assignments: StudentAssignment[];
  activeAssignmentId: string | null;
  onCreatePendingAssignment: (data: {
    courseCode: string;
    courseTitle: string;
    collegeId: string;
    level: AcademicLevel;
    title: string;
    question: string;
    dueDate: string;
  }) => Promise<void>;
  onOpenAssignment: (assignment: StudentAssignment) => void;
  onSolvePendingAssignment: (assignment: StudentAssignment) => Promise<void>;
  onMarkSubmitted: (assignmentId: string) => Promise<void>;
  onDeleteAssignment: (assignmentId: string) => Promise<void>;
  onOpenCourseSheetInSolver?: (sheet: CourseAssignmentSheet) => void;
  solvingAssignmentId: string | null;
  solveError?: string | null;
}

const COURSE_FILTER_CODES = ['all', 'GST 111', 'IGB 111', 'MTH 112', 'PHY 111'] as const;

export const AssignmentsSection: React.FC<AssignmentsSectionProps> = ({
  profile,
  assignments,
  activeAssignmentId,
  onCreatePendingAssignment,
  onOpenAssignment,
  onSolvePendingAssignment,
  onMarkSubmitted,
  onDeleteAssignment,
  onOpenCourseSheetInSolver,
  solvingAssignmentId,
  solveError,
}) => {
  const [filter, setFilter] = useState<'all' | AssignmentStatus>('all');
  const [search, setSearch] = useState('');
  const [showNewForm, setShowNewForm] = useState(false);

  const [courseCode, setCourseCode] = useState('CSC 301');
  const [courseTitle, setCourseTitle] = useState('Data Structures and Algorithms');
  const [collegeId, setCollegeId] = useState(profile.collegeId);
  const [title, setTitle] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [question, setQuestion] = useState('');
  const [isCreating, setIsCreating] = useState(false);

  // Course Assignment Bank state
  const [bankCourseFilter, setBankCourseFilter] = useState<string>('all');
  const [openPhotos, setOpenPhotos] = useState<Record<string, boolean>>({});
  const [openSolutions, setOpenSolutions] = useState<Record<string, boolean>>({});
  const [savingSheetId, setSavingSheetId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const counts = useMemo(() => {
    let pending = 0;
    let solved = 0;
    let submitted = 0;
    for (const a of assignments) {
      if (a.status === 'pending') pending++;
      else if (a.status === 'solved') solved++;
      else if (a.status === 'submitted') submitted++;
    }
    return { total: assignments.length, pending, solved, submitted };
  }, [assignments]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return assignments.filter((a) => {
      if (filter !== 'all' && a.status !== filter) return false;
      if (!q) return true;
      return (
        a.courseCode.toLowerCase().includes(q) ||
        a.courseTitle.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.question.toLowerCase().includes(q)
      );
    });
  }, [assignments, filter, search]);

  const filteredCourseSheets = useMemo(() => {
    if (bankCourseFilter === 'all') return COURSE_ASSIGNMENT_BANK;
    return COURSE_ASSIGNMENT_BANK.filter((s) => s.courseCode === bankCourseFilter);
  }, [bankCourseFilter]);

  const savedTitleSet = useMemo(() => {
    const set = new Set<string>();
    for (const a of assignments) {
      set.add(`${a.courseCode.toUpperCase()}::${a.title.toLowerCase()}`);
    }
    return set;
  }, [assignments]);

  const handleSaveCourseSheet = async (sheet: CourseAssignmentSheet) => {
    if (savingSheetId) return;
    setSavingSheetId(sheet.id);
    setActionError(null);
    try {
      await onCreatePendingAssignment({
        courseCode: sheet.courseCode,
        courseTitle: sheet.courseTitle,
        collegeId: sheet.collegeId,
        level: sheet.level,
        title: sheet.title,
        question: sheet.questionText,
        dueDate: sheet.dueDate,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setActionError(
        msg.startsWith('{')
          ? 'Could not save this assignment sheet right now. Please try again.'
          : msg || 'Could not save this assignment sheet.'
      );
    } finally {
      setSavingSheetId(null);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = courseCode.trim().toUpperCase().slice(0, 30);
    const cleanTitle = courseTitle.trim().slice(0, 160);
    if (cleanCode.length < 2) {
      setActionError('Course code must be at least 2 characters (e.g., MTH 211).');
      return;
    }
    if (cleanTitle.length < 2) {
      setActionError('Course title must be at least 2 characters.');
      return;
    }
    if (!title.trim() || !question.trim() || isCreating) return;
    setIsCreating(true);
    setActionError(null);
    try {
      await onCreatePendingAssignment({
        courseCode: cleanCode,
        courseTitle: cleanTitle,
        collegeId,
        level: profile.level,
        title: title.trim().slice(0, 200),
        question: question.trim().slice(0, 20000),
        dueDate: dueDate.trim().slice(0, 30),
      });
      setTitle('');
      setQuestion('');
      setDueDate('');
      setShowNewForm(false);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setActionError(
        msg.startsWith('{')
          ? 'Could not save assignment. Check all required fields and try again.'
          : msg || 'Could not save assignment.'
      );
    } finally {
      setIsCreating(false);
    }
  };

  const handleSolveSafe = async (item: StudentAssignment) => {
    setActionError(null);
    try {
      await onSolvePendingAssignment(item);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setActionError(
        msg.startsWith('{')
          ? 'Could not update assignment status. Please try again.'
          : msg || 'Failed to solve assignment.'
      );
    }
  };

  const handleMarkSubmittedSafe = async (assignmentId: string) => {
    setActionError(null);
    try {
      await onMarkSubmitted(assignmentId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setActionError(
        msg.startsWith('{') ? 'Could not mark assignment as submitted.' : msg || 'Update failed.'
      );
    }
  };

  const handleDeleteSafe = async (assignmentId: string) => {
    setActionError(null);
    try {
      await onDeleteAssignment(assignmentId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setActionError(
        msg.startsWith('{') ? 'Could not delete assignment.' : msg || 'Delete failed.'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header & Summary Strip */}
      <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-100 dark:border-[#1F2E25] pb-4">
          <div>
            <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Assignment Solver
            </h1>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
              Track upcoming lecturer assignments, browse course sheets, solve pending questions step-by-step, and lock submitted work.
            </p>
          </div>
          <button
            type="button"
            onClick={() => setShowNewForm((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{showNewForm ? 'Close Form' : 'Log New Assignment'}</span>
          </button>
        </div>

        {/* 4-column tabular summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-4">
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Total Logged</div>
            <div className="text-2xl font-semibold text-slate-900 dark:text-slate-100 font-mono tabular-nums mt-0.5">
              {counts.total}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Pending Solution</div>
            <div className="text-2xl font-semibold text-amber-700 dark:text-amber-300 font-mono tabular-nums mt-0.5">
              {counts.pending}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Solved Drafts</div>
            <div className="text-2xl font-semibold text-sky-700 dark:text-sky-300 font-mono tabular-nums mt-0.5">
              {counts.solved}
            </div>
          </div>
          <div>
            <div className="text-xs text-slate-500 dark:text-slate-400">Submitted</div>
            <div className="text-2xl font-semibold text-[#1B5832] dark:text-[#86EFAC] font-mono tabular-nums mt-0.5">
              {counts.submitted}
            </div>
          </div>
        </div>
      </div>

      {(actionError || solveError) && (
        <div className="p-3.5 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 rounded-xl flex items-start justify-between gap-3">
          <span>{actionError || solveError}</span>
          {actionError && (
            <button
              type="button"
              onClick={() => setActionError(null)}
              className="text-rose-600 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-100 font-semibold shrink-0"
            >
              Dismiss
            </button>
          )}
        </div>
      )}

      {/* Add New Pending Assignment Form */}
      {showNewForm && (
        <form
          onSubmit={handleCreate}
          className="bg-white dark:bg-[#121C16] border border-[#D4ECDC] dark:border-[#24342B] rounded-2xl p-5 sm:p-6 space-y-4"
        >
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 border-b border-slate-100 dark:border-[#1F2E25] pb-3">
            Add Upcoming Assignment to Your Dashboard
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-3">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Course Code
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={30}
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="e.g., MTH 211"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
              />
            </div>
            <div className="sm:col-span-5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Course Title
              </label>
              <input
                type="text"
                required
                minLength={2}
                maxLength={160}
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="e.g., Linear Algebra"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                MOUAU College
              </label>
              <select
                value={collegeId}
                onChange={(e) => setCollegeId(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-xl focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
              >
                {MOUAU_COLLEGES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.acronym} — {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
            <div className="sm:col-span-8">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Assignment Title
              </label>
              <input
                type="text"
                required
                maxLength={200}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g., Problem Set 3: Eigenvalues & Diagonalization"
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
              />
            </div>
            <div className="sm:col-span-4">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
                Due Date (Optional)
              </label>
              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-xl focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Assignment Questions / Prompt
            </label>
            <textarea
              rows={4}
              required
              maxLength={20000}
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Paste the lecturer's assignment prompt so you can track it and solve it anytime..."
              className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
            />
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowNewForm(false)}
              className="min-h-[40px] px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#1A261F] hover:bg-slate-200 dark:hover:bg-[#24342B] rounded-xl transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isCreating}
              className="min-h-[40px] px-5 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-50"
            >
              {isCreating ? 'Saving...' : 'Save to Assignments'}
            </button>
          </div>
        </form>
      )}

      {/* Course Assignment Sheets Organized by Course */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl overflow-hidden">
        <div className="p-4 sm:px-6 border-b border-slate-100 dark:border-[#1F2E25] flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-[#1B5832] dark:text-[#86EFAC]" />
              <span>Course Assignment Sheets ({COURSE_ASSIGNMENT_BANK.length})</span>
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Official course exercises organized under GST 111, IGB 111, MTH 112, and PHY 111 with worked solutions and original sheets.
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-[#16221B] rounded-xl overflow-x-auto no-scrollbar max-w-full">
            {COURSE_FILTER_CODES.map((code) => {
              const count =
                code === 'all'
                  ? COURSE_ASSIGNMENT_BANK.length
                  : COURSE_ASSIGNMENT_BANK.filter((s) => s.courseCode === code).length;
              const active = bankCourseFilter === code;
              return (
                <button
                  key={code}
                  type="button"
                  onClick={() => setBankCourseFilter(code)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                    active
                      ? 'bg-[#1B5832] text-white'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  {code === 'all' ? `All Courses (${count})` : `${code} (${count})`}
                </button>
              );
            })}
          </div>
        </div>

        <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
          {filteredCourseSheets.map((sheet) => {
            const isPhotoOpen = Boolean(openPhotos[sheet.id]);
            const isSolOpen = Boolean(openSolutions[sheet.id]);
            const alreadySaved = savedTitleSet.has(
              `${sheet.courseCode.toUpperCase()}::${sheet.title.toLowerCase()}`
            );
            const isSaving = savingSheetId === sheet.id;

            return (
              <div key={sheet.id} className="p-4 sm:p-5 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs">
                      <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                        {sheet.courseCode}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-600 dark:text-slate-300 font-medium">{sheet.courseTitle}</span>
                      <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                        ·
                      </span>
                      <span className="text-slate-500 dark:text-slate-400">{sheet.collegeId}</span>
                      {sheet.dueDate && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600" aria-hidden="true">
                            ·
                          </span>
                          <span className="font-mono text-[11px] text-amber-700 dark:text-amber-300 font-medium">
                            Dated {sheet.dueDate}
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">{sheet.title}</h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{sheet.sourceNote}</p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <button
                      type="button"
                      disabled={alreadySaved || isSaving}
                      onClick={() => handleSaveCourseSheet(sheet)}
                      className={`inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium rounded-xl border transition-colors whitespace-nowrap ${
                        alreadySaved
                          ? 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] border-[#D4ECDC] dark:border-[#2C4736]'
                          : 'bg-white dark:bg-[#16221B] hover:bg-[#EEF8F1]/60 dark:hover:bg-[#1C2C22] text-slate-800 dark:text-slate-200 border-slate-300 dark:border-[#2C4134]'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>
                        {alreadySaved
                          ? 'Saved in My Tracker'
                          : isSaving
                          ? 'Saving...'
                          : 'Save to My Assignments'}
                      </span>
                    </button>

                    {onOpenCourseSheetInSolver && (
                      <button
                        type="button"
                        onClick={() => onOpenCourseSheetInSolver(sheet)}
                        className="inline-flex items-center gap-1.5 min-h-[36px] px-3.5 py-1.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors whitespace-nowrap"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>Open in Solver</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Transcribed Questions */}
                <pre className="p-3.5 bg-slate-50 dark:bg-[#0E1712] border border-slate-200/80 dark:border-[#1F2E25] rounded-xl text-xs text-slate-800 dark:text-slate-200 font-sans whitespace-pre-wrap leading-relaxed overflow-x-auto">
                  {sheet.questionText}
                </pre>

                {/* Toggles for Original Photo & Worked Answers */}
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenSolutions((prev) => ({ ...prev, [sheet.id]: !prev[sheet.id] }))
                    }
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1F3628] border border-[#D4ECDC] dark:border-[#2C4736] rounded-xl transition-colors"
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
                      setOpenPhotos((prev) => ({ ...prev, [sheet.id]: !prev[sheet.id] }))
                    }
                    className="inline-flex items-center gap-1.5 min-h-[36px] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#1A261F] hover:bg-slate-200 dark:hover:bg-[#24342B] rounded-xl transition-colors"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    <span>{isPhotoOpen ? 'Hide Original Sheet Photo' : 'View Original Sheet Photo'}</span>
                  </button>
                </div>

                {isPhotoOpen && (
                  <div className="border border-[#D4ECDC] dark:border-[#24342B] rounded-xl p-2 bg-slate-50 dark:bg-[#0B120E]">
                    <img
                      src={sheet.imageUrl}
                      alt={`${sheet.courseCode} — ${sheet.title}`}
                      className="max-h-[480px] w-auto mx-auto rounded-lg border border-slate-200 dark:border-[#24342B] object-contain"
                    />
                  </div>
                )}

                {isSolOpen && (
                  <div className="border border-[#D4ECDC] dark:border-[#2C4736] bg-[#EEF8F1]/45 dark:bg-[#14231A] rounded-xl p-4">
                    <MarkdownMath content={sheet.workedSolution} />
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Filter & Personal Assignments List */}
      <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl overflow-hidden">
        <div className="p-4 border-b border-slate-100 dark:border-[#1F2E25] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#EEF8F1] dark:bg-[#16221B] border border-[#D4ECDC] dark:border-[#24342B] rounded-xl max-w-full overflow-x-auto no-scrollbar">
            {(
              [
                { id: 'all', label: 'All' },
                { id: 'pending', label: 'Pending' },
                { id: 'solved', label: 'Solved' },
                { id: 'submitted', label: 'Submitted' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  filter === tab.id
                    ? 'bg-white dark:bg-[#22342A] border border-[#309255] dark:border-[#4ADE80] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-[#1B5832] dark:hover:text-slate-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter personal tracker..."
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-xl focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
            />
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="p-8 text-center space-y-2">
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">No personal assignments logged yet</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
              Click "Save to My Assignments" on any course sheet above, use "Log New Assignment", or solve a question in the Course Solver to track it here.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {filtered.map((item) => {
              const isSolvingThis = solvingAssignmentId === item.id;
              const isActive = activeAssignmentId === item.id;
              return (
                <div
                  key={item.id}
                  className={`p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition-colors ${
                    isActive ? 'bg-[#EEF8F1]/60 dark:bg-[#17291E]' : 'hover:bg-slate-50/70 dark:hover:bg-[#16221B]'
                  }`}
                >
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-slate-800 dark:text-slate-100">
                        {item.courseCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.collegeId}</span>
                      <span aria-hidden="true">·</span>
                      <span
                        className={`inline-flex items-center gap-1 font-medium ${
                          item.status === 'submitted'
                            ? 'text-[#1B5832] dark:text-[#86EFAC]'
                            : item.status === 'solved'
                            ? 'text-sky-700 dark:text-sky-300'
                            : 'text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {item.status === 'submitted' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : item.status === 'solved' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>
                          {item.status === 'submitted'
                            ? 'Submitted'
                            : item.status === 'solved'
                            ? 'Solved'
                            : 'Pending'}
                        </span>
                      </span>
                      {item.dueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-mono text-[11px]">
                            <Calendar className="w-3 h-3" />
                            <span>Due {item.dueDate}</span>
                          </span>
                        </>
                      )}
                    </div>

                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                      {item.question}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {item.status === 'pending' ? (
                      <button
                        type="button"
                        disabled={isSolvingThis}
                        onClick={() => handleSolveSafe(item)}
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-1.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-50 whitespace-nowrap"
                      >
                        <span>{isSolvingThis ? 'Solving...' : 'Solve Now'}</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onOpenAssignment(item)}
                        className="min-h-[38px] px-3.5 py-1.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors whitespace-nowrap"
                      >
                        View Solution
                      </button>
                    )}

                    {item.status === 'solved' && (
                      <button
                        type="button"
                        onClick={() => handleMarkSubmittedSafe(item.id)}
                        className="min-h-[38px] px-3 py-1.5 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1F3628] border border-[#D4ECDC] dark:border-[#2C4736] rounded-xl transition-colors whitespace-nowrap"
                      >
                        Mark Submitted
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => handleDeleteSafe(item.id)}
                      title="Delete assignment"
                      aria-label="Delete assignment"
                      className="p-2 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
