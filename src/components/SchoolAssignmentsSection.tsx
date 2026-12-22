import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CalendarClock,
  CheckCircle2,
  Circle,
  ClipboardList,
  ExternalLink,
  FileText,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import { ACADEMIC_LEVELS, ALL_MOUAU_COURSES, MOUAU_COLLEGES } from '../data/mouauCatalog';
import { toUserFriendlyError } from '../lib/firebase';
import { SchoolAssignment, StudentProfile } from '../types/academic';
import { ModernLoader } from './ModernLoader';

export interface SchoolAssignmentInput {
  courseCode: string;
  courseTitle: string;
  title: string;
  instructions: string;
  dueDate: string;
  department: string;
  level: string;
  resourceUrl: string;
}

interface SchoolAssignmentsSectionProps {
  profile: StudentProfile;
  assignments: SchoolAssignment[];
  loading?: boolean;
  canUpload: boolean;
  canModerateAll: boolean;
  currentUid: string;
  defaultCourseCode?: string;
  defaultCourseTitle?: string;
  onCreateAssignment: (input: SchoolAssignmentInput) => Promise<void>;
  onUpdateAssignment: (assignmentId: string, input: SchoolAssignmentInput) => Promise<void>;
  onDeleteAssignment: (assignmentId: string) => Promise<void>;
  onSolveInSolver: (courseCode: string, courseTitle: string, promptText: string, dueDate: string) => void;
}

function isSafeHttpsUrl(raw: string): boolean {
  const trimmed = raw.trim();
  if (!trimmed) return true;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

function formatDate(val: unknown): string {
  if (!val) return 'Just now';
  try {
    if (typeof val === 'object' && val !== null && 'toDate' in val) {
      return (val as { toDate: () => Date }).toDate().toLocaleDateString('en-NG', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      });
    }
    if (typeof val === 'number' || typeof val === 'string') {
      const d = new Date(val);
      if (!Number.isNaN(d.getTime())) {
        return d.toLocaleDateString('en-NG', { day: 'numeric', month: 'short', year: 'numeric' });
      }
    }
  } catch {
    return 'Recent';
  }
  return 'Recent';
}

export const SchoolAssignmentsSection: React.FC<SchoolAssignmentsSectionProps> = ({
  profile,
  assignments,
  loading = false,
  canUpload,
  canModerateAll,
  currentUid,
  defaultCourseCode = '',
  defaultCourseTitle = '',
  onCreateAssignment,
  onUpdateAssignment,
  onDeleteAssignment,
  onSolveInSolver,
}) => {
  const doneStorageKey = `mouau_scholara_done_assignments_${currentUid}`;
  const [doneIds, setDoneIds] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(doneStorageKey);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed.filter((x): x is string => typeof x === 'string') : [];
    } catch {
      return [];
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(doneStorageKey, JSON.stringify(doneIds.slice(0, 500)));
    } catch {
      // Ignore storage quota issues
    }
  }, [doneIds, doneStorageKey]);

  const toggleDone = (assignmentId: string) => {
    setDoneIds((prev) =>
      prev.includes(assignmentId) ? prev.filter((id) => id !== assignmentId) : [...prev, assignmentId]
    );
  };

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [courseCode, setCourseCode] = useState(defaultCourseCode || '');
  const [courseTitle, setCourseTitle] = useState(defaultCourseTitle || '');
  const [title, setTitle] = useState('');
  const [instructions, setInstructions] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [department, setDepartment] = useState(profile.department || 'Computer Science');
  const [level, setLevel] = useState<string>(profile.level || ACADEMIC_LEVELS[0]);
  const [resourceUrl, setResourceUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const courseCodes = useMemo(() => {
    const set = new Set<string>();
    for (const a of assignments) {
      if (a.courseCode) set.add(a.courseCode.toUpperCase());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [assignments]);

  const filteredAssignments = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return assignments.filter((a) => {
      if (selectedCourseFilter !== 'ALL' && a.courseCode.toUpperCase() !== selectedCourseFilter) {
        return false;
      }
      if (!q) return true;
      return (
        a.courseCode.toLowerCase().includes(q) ||
        a.courseTitle.toLowerCase().includes(q) ||
        a.title.toLowerCase().includes(q) ||
        a.instructions.toLowerCase().includes(q) ||
        a.department.toLowerCase().includes(q)
      );
    });
  }, [assignments, searchQuery, selectedCourseFilter]);

  const resetForm = () => {
    setEditingId(null);
    setCourseCode(defaultCourseCode || '');
    setCourseTitle(defaultCourseTitle || '');
    setTitle('');
    setInstructions('');
    setDueDate('');
    setDepartment(profile.department || 'Computer Science');
    setLevel(profile.level || ACADEMIC_LEVELS[0]);
    setResourceUrl('');
    setFormError(null);
  };

  const openCreateForm = () => {
    resetForm();
    setFeedback(null);
    setShowForm(true);
  };

  const openEditForm = (item: SchoolAssignment) => {
    setEditingId(item.id);
    setCourseCode(item.courseCode);
    setCourseTitle(item.courseTitle);
    setTitle(item.title);
    setInstructions(item.instructions);
    setDueDate(item.dueDate || '');
    setDepartment(item.department);
    setLevel(item.level);
    setResourceUrl(item.resourceUrl || '');
    setFormError(null);
    setFeedback(null);
    setShowForm(true);
  };

  const handleSelectCatalogCourse = (selectedCode: string) => {
    const match = ALL_MOUAU_COURSES.find((c) => c.code === selectedCode);
    if (!match) return;
    setCourseCode(match.code);
    setCourseTitle(match.title);
    setDepartment(match.department);
    setLevel(match.level);
  };

  const handleTextFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      setFormError('Text file must be under 200 KB. For larger PDFs, paste a shareable HTTPS link below.');
      return;
    }
    try {
      const text = await file.text();
      setInstructions((prev) => (prev ? `${prev}\n\n${text}` : text).slice(0, 25000));
      if (!title.trim()) {
        setTitle(file.name.replace(/\.(txt|md)$/i, '').slice(0, 180));
      }
      setFormError(null);
    } catch {
      setFormError('Could not read the selected file. Please paste the assignment questions directly.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setFeedback(null);

    const cleanCode = courseCode.trim().toUpperCase().slice(0, 30);
    const cleanCourseTitle = courseTitle.trim().slice(0, 160);
    const cleanTitle = title.trim().slice(0, 180);
    const cleanInstructions = instructions.trim().slice(0, 25000);
    const cleanDue = dueDate.trim().slice(0, 40);
    const cleanDept = department.trim().slice(0, 120);
    const cleanLevel = level.trim().slice(0, 40);
    const cleanUrl = resourceUrl.trim().slice(0, 500);

    if (cleanCode.length < 2) {
      setFormError('Enter the course code (e.g., MTH 112).');
      return;
    }
    if (cleanCourseTitle.length < 2) {
      setFormError('Enter the course title.');
      return;
    }
    if (cleanTitle.length < 2) {
      setFormError('Enter an assignment title.');
      return;
    }
    if (cleanInstructions.length < 1) {
      setFormError('Enter the assignment questions or instructions.');
      return;
    }
    if (!isSafeHttpsUrl(cleanUrl)) {
      setFormError('Document link must start with https:// (or leave it blank).');
      return;
    }

    const safeDept =
      cleanDept.length >= 2
        ? cleanDept
        : profile.department && profile.department.trim().length >= 2
        ? profile.department.trim().slice(0, 120)
        : 'General';

    const payload: SchoolAssignmentInput = {
      courseCode: cleanCode,
      courseTitle: cleanCourseTitle,
      title: cleanTitle,
      instructions: cleanInstructions,
      dueDate: cleanDue,
      department: safeDept,
      level: cleanLevel.length >= 2 ? cleanLevel : (profile.level || ACADEMIC_LEVELS[0]),
      resourceUrl: cleanUrl,
    };

    setSubmitting(true);
    setActionError(null);
    try {
      if (editingId) {
        await onUpdateAssignment(editingId, payload);
        setFeedback('School assignment updated.');
      } else {
        await onCreateAssignment(payload);
        setFeedback('School assignment posted for students.');
      }
      resetForm();
      setShowForm(false);
    } catch (err) {
      setFormError(toUserFriendlyError(err, 'Unable to save assignment right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (assignmentId: string) => {
    setDeletingId(assignmentId);
    setFeedback(null);
    setActionError(null);
    try {
      await onDeleteAssignment(assignmentId);
      setFeedback('School assignment removed.');
    } catch (err) {
      setActionError(toUserFriendlyError(err, 'Unable to delete assignment.'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] shrink-0">
            <ClipboardList className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Assignments
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
              Official assignments given by lecturers and uploaded by your Course Rep or coordinator.
            </p>
          </div>
        </div>

        {canUpload && (
          <button
            type="button"
            onClick={() => (showForm ? setShowForm(false) : openCreateForm())}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors whitespace-nowrap"
          >
            {showForm ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showForm ? 'Close Form' : 'Upload Assignment'}</span>
          </button>
        )}
      </section>

      {feedback && (
        <div className="p-3 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] border border-[#CBE6D4] dark:border-[#2C4736] rounded-xl flex items-center justify-between gap-2">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="text-[#1B5832] dark:text-[#86EFAC] hover:text-[#144426] dark:hover:text-emerald-200"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {actionError && (
        <div className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-center justify-between gap-2">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="text-rose-600 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-100"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Upload / Edit Form (Course Rep & Coordinator only) */}
      {canUpload && showForm && (
        <section className="bg-white dark:bg-[#121C16] border border-[#CBE6D4] dark:border-[#2C4736] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#E6F4EB] dark:border-[#1F2E25]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 flex items-center gap-2">
              <Upload className="w-4 h-4 text-[#226E3F] dark:text-[#4ADE80]" />
              <span>{editingId ? 'Edit School Assignment' : 'Upload Official School Assignment'}</span>
            </h3>
            <button
              type="button"
              onClick={() => {
                resetForm();
                setShowForm(false);
              }}
              className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200"
            >
              Cancel
            </button>
          </div>

          {formError && (
            <div className="mb-4 p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-lg">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Quick Select Any Course (11 Colleges &amp; SGS · {ALL_MOUAU_COURSES.length} courses)
              </label>
              <select
                value={ALL_MOUAU_COURSES.some((c) => c.code === courseCode.trim().toUpperCase()) ? courseCode.trim().toUpperCase() : ''}
                onChange={(e) => handleSelectCatalogCourse(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E]"
              >
                <option value="">Choose a course from any college (or type custom below)...</option>
                {MOUAU_COLLEGES.map((college) => (
                  <optgroup key={college.id} label={`${college.id} — ${college.name}`}>
                    {college.courses.map((c) => (
                      <option key={`${college.id}-${c.code}`} value={c.code}>
                        {c.code} — {c.title} ({c.level})
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Course Code *</label>
                <input
                  type="text"
                  required
                  maxLength={30}
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="e.g., MTH 112"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Course Title *</label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={courseTitle}
                  onChange={(e) => setCourseTitle(e.target.value)}
                  placeholder="e.g., Calculus I"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Assignment Title *</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Assignment 2 — Differentiation Problems"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Submission Due Date</label>
                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                <input
                  type="text"
                  maxLength={120}
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g., Mathematics"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E]"
                >
                  {ACADEMIC_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  Assignment Questions / Instructions *
                </label>
                <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#226E3F] dark:text-[#86EFAC] hover:underline cursor-pointer">
                  <FileText className="w-3.5 h-3.5" />
                  <span>Load from .txt / .md file</span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".txt,.md,text/plain,text/markdown"
                    onChange={handleTextFilePick}
                    className="sr-only"
                  />
                </label>
              </div>
              <textarea
                required
                rows={6}
                maxLength={25000}
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                placeholder="Type or paste the exact assignment questions given by the lecturer..."
                className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E] resize-y"
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1 tabular-nums">
                {instructions.length.toLocaleString()} / 25,000 characters
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Optional Question Sheet Link (HTTPS)
              </label>
              <input
                type="url"
                maxLength={500}
                value={resourceUrl}
                onChange={(e) => setResourceUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#19261E]"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-60"
              >
                {submitting && <ModernLoader className="w-3.5 h-3.5" />}
                <span>{editingId ? 'Save Changes' : 'Post Assignment to Class'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 dark:text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assignments by course code, title, or question..."
            className="w-full pl-9 pr-3 py-2.5 text-xs sm:text-sm bg-white dark:bg-[#121C16] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-xl focus:outline-none focus:border-[#309255]"
          />
        </div>
        {courseCodes.length > 0 && (
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="px-3 py-2.5 text-xs sm:text-sm bg-white dark:bg-[#121C16] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-xl focus:outline-none focus:border-[#309255]"
          >
            <option value="ALL">All Courses ({assignments.length})</option>
            {courseCodes.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Assignment Feed */}
      {loading ? (
        <div className="bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <ModernLoader className="w-7 h-7" />
          <span>Loading school assignments...</span>
        </div>
      ) : filteredAssignments.length === 0 ? (
        <div className="bg-white dark:bg-[#121C16] border border-dashed border-slate-300 dark:border-[#2C4134] rounded-2xl p-10 text-center space-y-2">
          <ClipboardList className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">No school assignments posted yet</p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {canUpload
              ? 'Click "Upload Assignment" above to post official coursework given by your lecturer.'
              : 'When your Course Rep or coordinator posts an assignment from the school, it will appear here automatically.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAssignments.map((item) => {
            const isDone = doneIds.includes(item.id);
            const canEditOrDelete = canUpload && (canModerateAll || item.uploadedByUid === currentUid);

            return (
              <article
                key={item.id}
                className={`bg-white dark:bg-[#121C16] border rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3 transition-colors ${
                  isDone
                    ? 'border-emerald-200 dark:border-[#2C4736] bg-emerald-50/25 dark:bg-[#14231A]'
                    : 'border-slate-200/90 dark:border-[#24342B]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[11px] text-slate-500 dark:text-slate-400">
                      <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                        {item.courseCode}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{item.level}</span>
                      {item.dueDate && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 font-medium text-amber-800 dark:text-amber-300 tabular-nums">
                            <CalendarClock className="w-3 h-3" />
                            <span>Due {item.dueDate}</span>
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className={`text-sm sm:text-base font-semibold ${isDone ? 'line-through text-slate-500 dark:text-slate-400' : 'text-slate-900 dark:text-slate-100'}`}>
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {item.courseTitle} · Posted by {item.uploadedByName} ({item.uploadedByRole}) ·{' '}
                      {formatDate(item.updatedAt || item.createdAt)}
                    </p>
                  </div>

                  {canEditOrDelete && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(item)}
                        aria-label="Edit assignment"
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-[#1B5832] dark:hover:text-[#86EFAC] hover:bg-[#EEF8F1] dark:hover:bg-[#17291E] rounded-lg transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === item.id}
                        onClick={() => handleDelete(item.id)}
                        aria-label="Delete assignment"
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-300 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                <div className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-200 leading-relaxed whitespace-pre-wrap bg-[#F6F9F7] dark:bg-[#16221B] rounded-xl p-3.5">
                  {item.instructions}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => toggleDone(item.id)}
                    className={`inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium rounded-lg border transition-colors ${
                      isDone
                        ? 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] border-[#CBE6D4] dark:border-[#2C4736]'
                        : 'bg-white dark:bg-[#16221B] text-slate-600 dark:text-slate-300 border-slate-200 dark:border-[#24342B] hover:bg-slate-50 dark:hover:bg-[#1C2A22]'
                    }`}
                  >
                    {isDone ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Circle className="w-3.5 h-3.5" />}
                    <span>{isDone ? 'Completed' : 'Mark as Done'}</span>
                  </button>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.resourceUrl && isSafeHttpsUrl(item.resourceUrl) && (
                      <a
                        href={item.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#16221B] hover:bg-slate-200 dark:hover:bg-[#1C2A22] rounded-lg transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Question Sheet</span>
                      </a>
                    )}
                    <button
                      type="button"
                      onClick={() =>
                        onSolveInSolver(
                          item.courseCode,
                          item.courseTitle,
                          `${item.title}\n\n${item.instructions}`,
                          item.dueDate
                        )
                      }
                      className="inline-flex items-center gap-1.5 min-h-[38px] px-3 py-1.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Solve in Solver</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
