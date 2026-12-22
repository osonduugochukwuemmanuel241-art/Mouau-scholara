import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Download,
  ExternalLink,
  Eye,
  FileText,
  Image as ImageIcon,
  Mic,
  MicOff,
  Pause,
  Pencil,
  Play,
  Plus,
  Search,
  Sparkles,
  Square,
  Trash2,
  Upload,
  Volume2,
  X,
} from 'lucide-react';
import { ACADEMIC_LEVELS, ALL_MOUAU_COURSES, MOUAU_COLLEGES } from '../data/mouauCatalog';
import { useAudioReader, useSpeechDictation } from '../hooks/useSpeechControls';
import { toUserFriendlyError } from '../lib/firebase';
import {
  formatFileSize,
  PreparedNoteAttachment,
  prepareImageNoteAttachment,
  preparePdfNoteAttachment,
  sanitizeAttachmentFilename,
} from '../lib/noteAttachments';
import { NoteAttachmentKind, SchoolNote, StudentProfile } from '../types/academic';
import { ModernLoader } from './ModernLoader';

type NoteUploadMode = 'pdf' | 'image' | 'text';

export interface SchoolNoteInput {
  courseCode: string;
  courseTitle: string;
  title: string;
  weekOrTopic: string;
  department: string;
  level: string;
  content: string;
  resourceUrl: string;
  attachment?: PreparedNoteAttachment | null;
  removeAttachment?: boolean;
}

interface SchoolNotesSectionProps {
  profile: StudentProfile;
  notes: SchoolNote[];
  loading?: boolean;
  canUpload: boolean;
  canModerateAll: boolean;
  currentUid: string;
  defaultCourseCode?: string;
  defaultCourseTitle?: string;
  onCreateNote: (input: SchoolNoteInput) => Promise<void>;
  onUpdateNote: (noteId: string, input: SchoolNoteInput) => Promise<void>;
  onDeleteNote: (noteId: string) => Promise<void>;
  onLoadAttachment: (note: SchoolNote) => Promise<Blob>;
  onPracticeInSolver: (courseCode: string, courseTitle: string, topic: string) => void;
}

interface ViewerModalState {
  note: SchoolNote;
  objectUrl: string;
  kind: 'pdf' | 'image';
  fileName: string;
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

function getNoteAttachmentKind(note: SchoolNote): NoteAttachmentKind {
  if (
    (note.attachmentKind === 'pdf' || note.attachmentKind === 'image') &&
    (note.attachmentChunkCount || 0) >= 1 &&
    Boolean(note.attachmentMimeType)
  ) {
    return note.attachmentKind;
  }
  return 'none';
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

export const SchoolNotesSection: React.FC<SchoolNotesSectionProps> = ({
  profile,
  notes,
  loading = false,
  canUpload,
  canModerateAll,
  currentUid,
  defaultCourseCode = '',
  defaultCourseTitle = '',
  onCreateNote,
  onUpdateNote,
  onDeleteNote,
  onLoadAttachment,
  onPracticeInSolver,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCourseFilter, setSelectedCourseFilter] = useState('ALL');
  const [expandedNoteId, setExpandedNoteId] = useState<string | null>(null);

  const [showForm, setShowForm] = useState(false);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [uploadMode, setUploadMode] = useState<NoteUploadMode>('pdf');
  const [courseCode, setCourseCode] = useState(defaultCourseCode || '');
  const [courseTitle, setCourseTitle] = useState(defaultCourseTitle || '');
  const [title, setTitle] = useState('');
  const [weekOrTopic, setWeekOrTopic] = useState('');
  const [department, setDepartment] = useState(profile.department || 'Computer Science');
  const [level, setLevel] = useState<string>(profile.level || ACADEMIC_LEVELS[0]);
  const [content, setContent] = useState('');
  const [resourceUrl, setResourceUrl] = useState('');

  // File attachment state inside upload/edit form
  const [pendingAttachment, setPendingAttachment] = useState<PreparedNoteAttachment | null>(null);
  const [existingAttachmentNote, setExistingAttachmentNote] = useState<SchoolNote | null>(null);
  const [removeExistingAttachment, setRemoveExistingAttachment] = useState(false);
  const [processingFile, setProcessingFile] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  // Student attachment viewer / download state
  const [loadingAttachmentId, setLoadingAttachmentId] = useState<string | null>(null);
  const [viewerModal, setViewerModal] = useState<ViewerModalState | null>(null);
  const attachmentCacheRef = useRef<Map<string, string>>(new Map());

  const textFileInputRef = useRef<HTMLInputElement | null>(null);
  const pdfFileInputRef = useRef<HTMLInputElement | null>(null);
  const imageFileInputRef = useRef<HTMLInputElement | null>(null);

  const dictation = useSpeechDictation((transcript) => {
    setContent((prev) => {
      const separator = prev && !/\s$/.test(prev) ? ' ' : '';
      return `${prev}${separator}${transcript}`.slice(0, 25000);
    });
  });

  const audioReader = useAudioReader();

  useEffect(() => {
    const cache = attachmentCacheRef.current;
    return () => {
      cache.forEach((url) => URL.revokeObjectURL(url));
      cache.clear();
    };
  }, []);

  useEffect(() => {
    return () => {
      if (pendingAttachment?.previewUrl) {
        URL.revokeObjectURL(pendingAttachment.previewUrl);
      }
    };
  }, [pendingAttachment]);

  const courseCodes = useMemo(() => {
    const set = new Set<string>();
    for (const n of notes) {
      if (n.courseCode) set.add(n.courseCode.toUpperCase());
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [notes]);

  const filteredNotes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return notes.filter((n) => {
      if (selectedCourseFilter !== 'ALL' && n.courseCode.toUpperCase() !== selectedCourseFilter) {
        return false;
      }
      if (!q) return true;
      return (
        n.courseCode.toLowerCase().includes(q) ||
        n.courseTitle.toLowerCase().includes(q) ||
        n.title.toLowerCase().includes(q) ||
        n.weekOrTopic.toLowerCase().includes(q) ||
        n.content.toLowerCase().includes(q) ||
        (n.attachmentName || '').toLowerCase().includes(q) ||
        n.department.toLowerCase().includes(q)
      );
    });
  }, [notes, searchQuery, selectedCourseFilter]);

  const clearPendingAttachment = () => {
    if (pendingAttachment?.previewUrl) {
      URL.revokeObjectURL(pendingAttachment.previewUrl);
    }
    setPendingAttachment(null);
  };

  const resetForm = () => {
    dictation.stop();
    dictation.clearError();
    setEditingNoteId(null);
    setUploadMode('pdf');
    setCourseCode(defaultCourseCode || '');
    setCourseTitle(defaultCourseTitle || '');
    setTitle('');
    setWeekOrTopic('');
    setDepartment(profile.department || 'Computer Science');
    setLevel(profile.level || ACADEMIC_LEVELS[0]);
    setContent('');
    setResourceUrl('');
    clearPendingAttachment();
    setExistingAttachmentNote(null);
    setRemoveExistingAttachment(false);
    setFormError(null);
  };

  const openCreateForm = () => {
    resetForm();
    setFeedback(null);
    setShowForm(true);
  };

  const openEditForm = (note: SchoolNote) => {
    clearPendingAttachment();
    setEditingNoteId(note.id);
    const kind = getNoteAttachmentKind(note);
    setUploadMode(kind === 'pdf' ? 'pdf' : kind === 'image' ? 'image' : 'text');
    setExistingAttachmentNote(kind !== 'none' ? note : null);
    setRemoveExistingAttachment(false);
    setCourseCode(note.courseCode);
    setCourseTitle(note.courseTitle);
    setTitle(note.title);
    setWeekOrTopic(note.weekOrTopic || '');
    setDepartment(note.department);
    setLevel(note.level);
    setContent(note.content);
    setResourceUrl(note.resourceUrl || '');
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

  const handleSwitchUploadMode = (nextMode: NoteUploadMode) => {
    if (nextMode === uploadMode) return;
    setFormError(null);
    if (pendingAttachment && nextMode !== pendingAttachment.kind) {
      clearPendingAttachment();
    }
    setUploadMode(nextMode);
  };

  const handlePdfPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setProcessingFile(true);
    try {
      const prepared = await preparePdfNoteAttachment(file);
      clearPendingAttachment();
      setPendingAttachment(prepared);
      setRemoveExistingAttachment(false);
      setUploadMode('pdf');
      if (!title.trim()) {
        setTitle(file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim().slice(0, 180));
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to process the selected PDF.');
    } finally {
      setProcessingFile(false);
      if (pdfFileInputRef.current) pdfFileInputRef.current.value = '';
    }
  };

  const handleImagePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFormError(null);
    setProcessingFile(true);
    try {
      const prepared = await prepareImageNoteAttachment(file);
      clearPendingAttachment();
      setPendingAttachment(prepared);
      setRemoveExistingAttachment(false);
      setUploadMode('image');
      if (!title.trim()) {
        setTitle(
          file.name
            .replace(/\.(jpe?g|png|webp|gif|heic|heif)$/i, '')
            .replace(/[_-]+/g, ' ')
            .trim()
            .slice(0, 180)
        );
      }
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Unable to process the selected picture.');
    } finally {
      setProcessingFile(false);
      if (imageFileInputRef.current) imageFileInputRef.current.value = '';
    }
  };

  const handleTextFilePick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      setFormError('Text file must be under 200 KB. For PDFs, switch to "PDF Document" above.');
      return;
    }
    try {
      const text = await file.text();
      setContent((prev) => (prev ? `${prev}\n\n${text}` : text).slice(0, 25000));
      if (!title.trim()) {
        setTitle(file.name.replace(/\.(txt|md)$/i, '').slice(0, 180));
      }
      setFormError(null);
    } catch {
      setFormError('Could not read the selected file. Please paste the note text directly.');
    } finally {
      if (textFileInputRef.current) textFileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting || processingFile) return;
    setFormError(null);
    setFeedback(null);

    const cleanCode = courseCode.trim().toUpperCase().slice(0, 30);
    const cleanCourseTitle = courseTitle.trim().slice(0, 160);
    const cleanTitle = title.trim().slice(0, 180);
    const cleanWeek = weekOrTopic.trim().slice(0, 80);
    const cleanDept = department.trim().slice(0, 120);
    const cleanLevel = level.trim().slice(0, 40);
    const cleanContent = content.trim().slice(0, 25000);
    const cleanUrl = resourceUrl.trim().slice(0, 500);

    const keepsExistingAttachment =
      Boolean(existingAttachmentNote) && !removeExistingAttachment && !pendingAttachment;
    const hasUploadedFile = Boolean(pendingAttachment) || keepsExistingAttachment;

    if (cleanCode.length < 2) {
      setFormError('Enter the course code (e.g., CSC 111).');
      return;
    }
    if (cleanCourseTitle.length < 2) {
      setFormError('Enter the course title.');
      return;
    }
    if (cleanTitle.length < 2) {
      setFormError('Enter a clear note title.');
      return;
    }
    if (uploadMode === 'pdf' && !hasUploadedFile && !cleanContent) {
      setFormError('Select a PDF file to upload (or switch to Typed Text).');
      return;
    }
    if (uploadMode === 'image' && !hasUploadedFile && !cleanContent) {
      setFormError('Select a picture of the note to upload (or switch to Typed Text).');
      return;
    }
    if (!hasUploadedFile && cleanContent.length < 1) {
      setFormError('Upload a PDF or picture, or enter the lecture note text.');
      return;
    }
    if (!isSafeHttpsUrl(cleanUrl)) {
      setFormError('Handout/PDF link must start with https:// (or leave it blank).');
      return;
    }

    const safeDept =
      cleanDept.length >= 2
        ? cleanDept
        : profile.department && profile.department.trim().length >= 2
        ? profile.department.trim().slice(0, 120)
        : 'General';

    const payload: SchoolNoteInput = {
      courseCode: cleanCode,
      courseTitle: cleanCourseTitle,
      title: cleanTitle,
      weekOrTopic: cleanWeek,
      department: safeDept,
      level: cleanLevel.length >= 2 ? cleanLevel : (profile.level || ACADEMIC_LEVELS[0]),
      content: cleanContent,
      resourceUrl: cleanUrl,
      attachment: pendingAttachment,
      removeAttachment: removeExistingAttachment && !pendingAttachment,
    };

    setSubmitting(true);
    setActionError(null);
    try {
      if (editingNoteId) {
        await onUpdateNote(editingNoteId, payload);
        setFeedback('Class note updated.');
      } else {
        await onCreateNote(payload);
        setFeedback(
          pendingAttachment?.kind === 'pdf'
            ? 'PDF class note uploaded for students.'
            : pendingAttachment?.kind === 'image'
            ? 'Picture class note uploaded for students.'
            : 'Class note uploaded for students.'
        );
      }
      resetForm();
      setShowForm(false);
    } catch (err) {
      setFormError(toUserFriendlyError(err, 'Unable to save class note right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (noteId: string) => {
    setDeletingId(noteId);
    setFeedback(null);
    setActionError(null);
    try {
      await onDeleteNote(noteId);
      if (expandedNoteId === noteId) setExpandedNoteId(null);
      if (viewerModal?.note.id === noteId) setViewerModal(null);
      setFeedback('Class note removed.');
    } catch (err) {
      setActionError(toUserFriendlyError(err, 'Unable to delete class note.'));
    } finally {
      setDeletingId(null);
    }
  };

  const getOrLoadAttachmentUrl = async (note: SchoolNote): Promise<string> => {
    const cacheKey = `${note.id}:${note.attachmentName || ''}:${note.attachmentSize || 0}:${note.attachmentChunkCount || 0}`;
    const existing = attachmentCacheRef.current.get(cacheKey);
    if (existing) return existing;

    const blob = await onLoadAttachment(note);
    const url = URL.createObjectURL(blob);
    attachmentCacheRef.current.set(cacheKey, url);
    return url;
  };

  const handleViewAttachment = async (note: SchoolNote) => {
    const kind = getNoteAttachmentKind(note);
    if (kind === 'none') return;
    setActionError(null);
    setLoadingAttachmentId(note.id);
    try {
      const objectUrl = await getOrLoadAttachmentUrl(note);
      const fallbackName = kind === 'pdf' ? `${note.courseCode}-note.pdf` : `${note.courseCode}-note.jpg`;
      setViewerModal({
        note,
        objectUrl,
        kind,
        fileName: sanitizeAttachmentFilename(note.attachmentName || fallbackName, fallbackName),
      });
    } catch (err) {
      setActionError(toUserFriendlyError(err, 'Unable to open this uploaded file.'));
    } finally {
      setLoadingAttachmentId(null);
    }
  };

  const handleDownloadAttachment = async (note: SchoolNote) => {
    const kind = getNoteAttachmentKind(note);
    if (kind === 'none') return;
    setActionError(null);
    setLoadingAttachmentId(note.id);
    try {
      const objectUrl = await getOrLoadAttachmentUrl(note);
      const fallbackName = kind === 'pdf' ? `${note.courseCode}-note.pdf` : `${note.courseCode}-note.jpg`;
      const a = document.createElement('a');
      a.href = objectUrl;
      a.download = sanitizeAttachmentFilename(note.attachmentName || fallbackName, fallbackName);
      a.click();
    } catch (err) {
      setActionError(toUserFriendlyError(err, 'Unable to download this uploaded file.'));
    } finally {
      setLoadingAttachmentId(null);
    }
  };

  const handleDownloadText = (note: SchoolNote) => {
    const body = [
      `${note.courseCode} — ${note.courseTitle}`,
      note.title,
      note.weekOrTopic ? `Topic / Week: ${note.weekOrTopic}` : '',
      `${note.department} · ${note.level}`,
      `Uploaded by: ${note.uploadedByName} (${note.uploadedByRole})`,
      note.resourceUrl ? `Handout Link: ${note.resourceUrl}` : '',
      '',
      note.content,
    ]
      .filter(Boolean)
      .join('\n');
    const blob = new Blob([body], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${note.courseCode.replace(/[^a-zA-Z0-9_-]/g, '_')}-${note.title.slice(0, 32).replace(/[^a-zA-Z0-9_-]/g, '_')}.txt`;
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const keepsExistingInForm =
    Boolean(existingAttachmentNote) && !removeExistingAttachment && !pendingAttachment;
  const hasFileInForm = Boolean(pendingAttachment) || keepsExistingInForm;

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] shrink-0">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Class Notes
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
              Official lecture notes, PDFs, voice dictation, and audio revision from your Course Rep.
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
            <span>{showForm ? 'Close Form' : 'Upload Note'}</span>
          </button>
        )}
      </section>

      {feedback && (
        <div className="p-3 text-xs font-medium text-[#1B5832] bg-[#EEF8F1] border border-[#CBE6D4] rounded-xl flex items-center justify-between gap-2">
          <span>{feedback}</span>
          <button
            type="button"
            onClick={() => setFeedback(null)}
            aria-label="Dismiss message"
            className="text-[#1B5832] hover:text-[#144426]"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {actionError && (
        <div className="p-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between gap-2">
          <span>{actionError}</span>
          <button
            type="button"
            onClick={() => setActionError(null)}
            aria-label="Dismiss error"
            className="text-rose-600 hover:text-rose-900"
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
              <Upload className="w-4 h-4 text-[#226E3F] dark:text-[#86EFAC]" />
              <span>{editingNoteId ? 'Edit Class Note' : 'Upload Official Class Note'}</span>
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
            <div className="mb-4 p-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
              {formError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Format Selector: PDF / Picture / Typed Text */}
            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1.5">
                How would you like to upload this note?
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={() => handleSwitchUploadMode('pdf')}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                    uploadMode === 'pdf'
                      ? 'bg-[#EEF8F1] border-[#309255] text-[#1B5832]'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <FileText className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight">PDF Document</p>
                    <p className="text-[11px] opacity-75">Upload a .pdf (up to 10 MB)</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchUploadMode('image')}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                    uploadMode === 'image'
                      ? 'bg-[#EEF8F1] border-[#309255] text-[#1B5832]'
                      : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <ImageIcon className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight">Picture / Photo</p>
                    <p className="text-[11px] opacity-75">JPG, PNG, or WebP</p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => handleSwitchUploadMode('text')}
                  className={`flex items-center gap-2.5 p-3 rounded-xl border text-left transition-colors ${
                    uploadMode === 'text'
                      ? 'bg-[#EEF8F1] dark:bg-[#17291E] border-[#1B5832] dark:border-[#4ADE80] text-[#1B5832] dark:text-[#86EFAC]'
                      : 'bg-slate-50 dark:bg-[#16221B] border-slate-200 dark:border-[#24342B] text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1E2E24]'
                  }`}
                >
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold leading-tight">Typed Text</p>
                    <p className="text-[11px] opacity-75">Type, paste, or .txt/.md</p>
                  </div>
                </button>
              </div>
            </div>

            {/* File Picker Card for PDF or Picture */}
            {(uploadMode === 'pdf' || uploadMode === 'image') && (
              <div className="rounded-xl border border-dashed border-[#8CC7A1] dark:border-[#355A43] bg-[#F5FBF7] dark:bg-[#14231A] p-4 space-y-3">
                {processingFile ? (
                  <div className="py-4 flex items-center justify-center gap-2 text-xs text-[#1B5832] dark:text-[#86EFAC]">
                    <ModernLoader className="w-4 h-4" />
                    <span>
                      {uploadMode === 'image'
                        ? 'Optimizing picture for clear reading...'
                        : 'Checking PDF file...'}
                    </span>
                  </div>
                ) : pendingAttachment ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      {pendingAttachment.kind === 'image' ? (
                        <img
                          src={pendingAttachment.previewUrl}
                          alt="Selected note preview"
                          className="w-16 h-16 object-cover rounded-lg border border-[#CBE6D4] dark:border-[#2C4736] bg-white dark:bg-[#121C16] shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-lg bg-white dark:bg-[#121C16] border border-[#CBE6D4] dark:border-[#2C4736] text-[#1B5832] dark:text-[#86EFAC] flex items-center justify-center shrink-0">
                          <FileText className="w-6 h-6" />
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {pendingAttachment.name}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {pendingAttachment.kind === 'pdf' ? 'PDF document' : 'Optimized photo'} ·{' '}
                          {formatFileSize(pendingAttachment.size)} · Ready to publish
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          uploadMode === 'pdf'
                            ? pdfFileInputRef.current?.click()
                            : imageFileInputRef.current?.click()
                        }
                        className="px-3 py-1.5 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-white dark:bg-[#121C16] border border-[#CBE6D4] dark:border-[#2C4736] hover:bg-[#EEF8F1] dark:hover:bg-[#1A2D21] rounded-lg"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={clearPendingAttachment}
                        aria-label="Remove selected file"
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : keepsExistingInForm && existingAttachmentNote ? (
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-lg bg-white dark:bg-[#121C16] border border-[#CBE6D4] dark:border-[#2C4736] text-[#1B5832] dark:text-[#86EFAC] flex items-center justify-center shrink-0">
                        {getNoteAttachmentKind(existingAttachmentNote) === 'pdf' ? (
                          <FileText className="w-5 h-5" />
                        ) : (
                          <ImageIcon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          Current file: {existingAttachmentNote.attachmentName || 'Uploaded note file'}
                        </p>
                        <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-0.5">
                          {formatFileSize(existingAttachmentNote.attachmentSize || 0)} · Keep as is, replace, or remove
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          uploadMode === 'pdf'
                            ? pdfFileInputRef.current?.click()
                            : imageFileInputRef.current?.click()
                        }
                        className="px-3 py-1.5 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-white dark:bg-[#121C16] border border-[#CBE6D4] dark:border-[#2C4736] hover:bg-[#EEF8F1] dark:hover:bg-[#1A2D21] rounded-lg"
                      >
                        Replace
                      </button>
                      <button
                        type="button"
                        onClick={() => setRemoveExistingAttachment(true)}
                        aria-label="Remove current file"
                        className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex flex-col items-center text-center gap-2 py-2">
                    <div className="w-10 h-10 rounded-full bg-white dark:bg-[#121C16] border border-[#CBE6D4] dark:border-[#2C4736] text-[#1B5832] dark:text-[#86EFAC] flex items-center justify-center">
                      {uploadMode === 'pdf' ? (
                        <FileText className="w-5 h-5" />
                      ) : (
                        <ImageIcon className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {uploadMode === 'pdf'
                          ? 'Choose a PDF lecture note or handout'
                          : 'Choose a clear picture of the note or whiteboard'}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                        {uploadMode === 'pdf'
                          ? 'Max 10 MB PDF file. Larger textbooks can be linked below via HTTPS.'
                          : 'JPG, PNG, or WebP (auto-compressed so handwritten notes stay crisp).'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        uploadMode === 'pdf'
                          ? pdfFileInputRef.current?.click()
                          : imageFileInputRef.current?.click()
                      }
                      className="mt-1 inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors"
                    >
                      <Upload className="w-3.5 h-3.5" />
                      <span>{uploadMode === 'pdf' ? 'Select PDF File' : 'Select Picture'}</span>
                    </button>
                  </div>
                )}

                <input
                  ref={pdfFileInputRef}
                  type="file"
                  accept="application/pdf,.pdf"
                  onChange={handlePdfPick}
                  className="sr-only"
                />
                <input
                  ref={imageFileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp,.jpg,.jpeg,.png,.webp"
                  onChange={handleImagePick}
                  className="sr-only"
                />
              </div>
            )}

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Quick Select Any Course (11 Colleges &amp; SGS · {ALL_MOUAU_COURSES.length} courses)
              </label>
              <select
                value={ALL_MOUAU_COURSES.some((c) => c.code === courseCode.trim().toUpperCase()) ? courseCode.trim().toUpperCase() : ''}
                onChange={(e) => handleSelectCatalogCourse(e.target.value)}
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#121C16]"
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
                  placeholder="e.g., CSC 111"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#121C16]"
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
                  placeholder="e.g., Introduction to Computer Science"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#121C16]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Note Title *</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g., Week 3 — Logic Gates & Boolean Algebra"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#121C16]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Week / Topic Label</label>
                <input
                  type="text"
                  maxLength={80}
                  value={weekOrTopic}
                  onChange={(e) => setWeekOrTopic(e.target.value)}
                  placeholder="e.g., Week 3"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#121C16]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Department</label>
                <input
                  type="text"
                  maxLength={120}
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  placeholder="e.g., Computer Science"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 rounded-lg focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#121C16]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Level</label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:bg-white dark:focus:bg-[#121C16]"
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
              <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                  {hasFileInForm ? 'Optional Summary / Notes for Students' : 'Note Content *'}
                </label>
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={dictation.toggle}
                    disabled={!dictation.isSupported}
                    title={
                      dictation.isSupported
                        ? 'Dictate lecture notes with your microphone'
                        : 'Voice dictation not supported in this browser'
                    }
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold rounded-lg border transition-colors disabled:opacity-50 disabled:cursor-not-allowed ${
                      dictation.isListening
                        ? 'bg-rose-50 dark:bg-rose-950/40 text-rose-700 dark:text-rose-300 border-rose-300 dark:border-rose-800'
                        : 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] border-[#CBE6D4] dark:border-[#2C4736] hover:bg-[#E1F3E7]'
                    }`}
                  >
                    {dictation.isListening ? (
                      <>
                        <MicOff className="w-3.5 h-3.5" />
                        <span>Stop Dictation</span>
                      </>
                    ) : (
                      <>
                        <Mic className="w-3.5 h-3.5" />
                        <span>Dictate Note</span>
                      </>
                    )}
                  </button>
                  <label className="inline-flex items-center gap-1.5 text-[11px] font-medium text-[#226E3F] dark:text-[#86EFAC] hover:underline cursor-pointer">
                    <FileText className="w-3.5 h-3.5" />
                    <span>Load from .txt / .md file</span>
                    <input
                      ref={textFileInputRef}
                      type="file"
                      accept=".txt,.md,text/plain,text/markdown"
                      onChange={handleTextFilePick}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>
              {dictation.isListening && (
                <p className="mb-1.5 text-[11px] text-rose-700 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900 rounded-lg px-2.5 py-1.5">
                  Listening... {dictation.interimText ? `"${dictation.interimText}"` : 'Speak clearly to append text below.'}
                </p>
              )}
              {dictation.error && (
                <p className="mb-1.5 text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-2.5 py-1.5">
                  {dictation.error}
                </p>
              )}
              <textarea
                required={!hasFileInForm && uploadMode === 'text'}
                rows={hasFileInForm || uploadMode !== 'text' ? 4 : 7}
                maxLength={25000}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder={
                  hasFileInForm || uploadMode !== 'text'
                    ? 'Optional short description or key takeaways from this PDF/picture...'
                    : 'Paste, type, or tap "Dictate Note" to speak the lecture note...'
                }
                className="w-full px-3 py-2.5 text-sm bg-slate-50 dark:bg-[#0E1712] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white dark:focus:bg-[#121C16] resize-y"
              />
              <p className="text-[11px] text-slate-400 dark:text-slate-500 mt-1">
                {content.length.toLocaleString()} / 25,000 characters
              </p>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Optional External PDF / Handout Link (HTTPS)
              </label>
              <input
                type="url"
                maxLength={500}
                value={resourceUrl}
                onChange={(e) => setResourceUrl(e.target.value)}
                placeholder="https://drive.google.com/..."
                className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:border-[#309255] focus:bg-white"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="submit"
                disabled={submitting || processingFile}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#226E3F] hover:bg-[#1B5832] text-white rounded-lg transition-colors disabled:opacity-60"
              >
                {submitting && <ModernLoader className="w-3.5 h-3.5" />}
                <span>{editingNoteId ? 'Save Changes' : 'Publish Note to Class'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Search & Course Filter */}
      <div className="flex flex-col sm:flex-row gap-2.5">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search notes by course code, topic, file name, or keyword..."
            className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-xl focus:outline-none focus:border-[#309255]"
          />
        </div>
        {courseCodes.length > 0 && (
          <select
            value={selectedCourseFilter}
            onChange={(e) => setSelectedCourseFilter(e.target.value)}
            className="px-3 py-2 text-xs sm:text-sm bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-xl focus:outline-none focus:border-[#309255]"
          >
            <option value="ALL">All Courses ({notes.length})</option>
            {courseCodes.map((code) => (
              <option key={code} value={code}>
                {code}
              </option>
            ))}
          </select>
        )}
      </div>

      {/* Notes Feed */}
      {loading ? (
        <div className="bg-white border border-slate-200 rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-xs text-slate-500">
          <ModernLoader className="w-7 h-7" />
          <span>Loading class notes...</span>
        </div>
      ) : filteredNotes.length === 0 ? (
        <div className="bg-white border border-dashed border-slate-300 rounded-2xl p-10 text-center space-y-2">
          <BookOpen className="w-8 h-8 text-slate-300 mx-auto" />
          <p className="text-sm font-medium text-slate-700">No class notes uploaded yet</p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            {canUpload
              ? 'Click "Upload Note" above to share PDF lecture notes, photos, or typed notes with your classmates.'
              : 'When your Course Rep or coordinator uploads official lecture notes from the school, they will appear here automatically.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredNotes.map((note) => {
            const isExpanded = expandedNoteId === note.id;
            const canEditOrDelete = canUpload && (canModerateAll || note.uploadedByUid === currentUid);
            const attachmentKind = getNoteAttachmentKind(note);
            const isLoadingFile = loadingAttachmentId === note.id;

            return (
              <article
                key={note.id}
                className="bg-white dark:bg-[#121C16] border border-[#D4ECDC] dark:border-[#24342B] rounded-2xl p-5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] space-y-3"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px]">
                      <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                        {note.courseCode}
                      </span>
                      {attachmentKind === 'pdf' && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-rose-700 dark:text-rose-300">
                            <FileText className="w-3 h-3" />
                            PDF
                          </span>
                        </>
                      )}
                      {attachmentKind === 'image' && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span className="inline-flex items-center gap-1 font-semibold text-sky-700 dark:text-sky-300">
                            <ImageIcon className="w-3 h-3" />
                            Picture
                          </span>
                        </>
                      )}
                      {note.weekOrTopic && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span className="text-slate-600 dark:text-slate-300 font-medium">{note.weekOrTopic}</span>
                        </>
                      )}
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-slate-500 dark:text-slate-400">{note.level}</span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                      {note.title}
                    </h3>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {note.courseTitle} · Uploaded by {note.uploadedByName} ({note.uploadedByRole}) ·{' '}
                      {formatDate(note.updatedAt || note.createdAt)}
                    </p>
                  </div>

                  {canEditOrDelete && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => openEditForm(note)}
                        aria-label="Edit note"
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-[#1B5832] dark:hover:text-[#86EFAC] hover:bg-[#EEF8F1] dark:hover:bg-[#1A2D21] rounded-lg transition-colors"
                      >
                        <Pencil className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={deletingId === note.id}
                        onClick={() => handleDelete(note.id)}
                        aria-label="Delete note"
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {/* Attached PDF or Picture Card */}
                {attachmentKind !== 'none' && (
                  <div className="flex flex-wrap items-center justify-between gap-3 bg-[#F5FBF7] dark:bg-[#16251C] rounded-xl p-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-white dark:bg-[#121C16] border border-[#CBE6D4] dark:border-[#2C4736] text-[#1B5832] dark:text-[#86EFAC] flex items-center justify-center shrink-0">
                        {attachmentKind === 'pdf' ? (
                          <FileText className="w-5 h-5" />
                        ) : (
                          <ImageIcon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                          {note.attachmentName ||
                            (attachmentKind === 'pdf' ? 'Lecture Note.pdf' : 'Lecture Note Photo')}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {attachmentKind === 'pdf' ? 'PDF Document' : 'Image Note'} ·{' '}
                          {formatFileSize(note.attachmentSize || 0)}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        disabled={isLoadingFile}
                        onClick={() => handleViewAttachment(note)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors disabled:opacity-60"
                      >
                        {isLoadingFile ? (
                          <ModernLoader className="w-3.5 h-3.5" />
                        ) : (
                          <Eye className="w-3.5 h-3.5" />
                        )}
                        <span>{attachmentKind === 'pdf' ? 'View PDF' : 'View Picture'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={isLoadingFile}
                        onClick={() => handleDownloadAttachment(note)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#2C4134] hover:bg-slate-50 dark:hover:bg-[#1C2B22] rounded-lg transition-colors disabled:opacity-60"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Download</span>
                      </button>
                    </div>
                  </div>
                )}

                {note.content && (
                  <div
                    className={`text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap bg-slate-50/80 dark:bg-[#0E1712] border border-slate-100 dark:border-[#1F2E25] rounded-xl p-3.5 ${
                      isExpanded ? '' : 'line-clamp-4'
                    }`}
                  >
                    {note.content}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    {note.content && (
                      <button
                        type="button"
                        onClick={() => setExpandedNoteId(isExpanded ? null : note.id)}
                        className="text-xs font-semibold text-[#226E3F] dark:text-[#86EFAC] hover:underline"
                      >
                        {isExpanded ? 'Show Less' : 'Read Full Note'}
                      </button>
                    )}

                    {/* Audio Revision Playback Controls */}
                    {note.content && audioReader.isSupported && (
                      audioReader.activeId === note.id ? (
                        <div className="inline-flex items-center gap-1 bg-[#EEF8F1] dark:bg-[#17291E] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg px-1.5 py-1">
                          <button
                            type="button"
                            onClick={audioReader.togglePause}
                            className="inline-flex items-center gap-1 px-1.5 py-0.5 text-[11px] font-semibold text-[#1B5832] dark:text-[#86EFAC] rounded hover:bg-white/60 dark:hover:bg-white/10"
                          >
                            {audioReader.isPaused ? <Play className="w-3 h-3" /> : <Pause className="w-3 h-3" />}
                            <span>{audioReader.isPaused ? 'Resume' : 'Pause'}</span>
                          </button>
                          <button
                            type="button"
                            onClick={audioReader.stop}
                            aria-label="Stop audio revision"
                            className="p-1 text-slate-600 dark:text-slate-300 hover:text-rose-600 rounded"
                          >
                            <Square className="w-3 h-3 fill-current" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              audioReader.cycleRate();
                              audioReader.stop();
                            }}
                            title="Change speed (tap Listen again)"
                            className="px-1.5 py-0.5 text-[10px] font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]"
                          >
                            {audioReader.rate}x
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() =>
                            audioReader.play(
                              note.id,
                              `${note.courseCode}. ${note.title}. ${note.content}`
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1F3628] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors"
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Listen ({audioReader.rate}x)</span>
                        </button>
                      )
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {note.resourceUrl && isSafeHttpsUrl(note.resourceUrl) && (
                      <a
                        href={note.resourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#1A261F] hover:bg-slate-200 dark:hover:bg-[#24342B] rounded-lg transition-colors"
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                        <span>Open Handout</span>
                      </a>
                    )}
                    {note.content && (
                      <button
                        type="button"
                        onClick={() => handleDownloadText(note)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#1A261F] hover:bg-slate-200 dark:hover:bg-[#24342B] rounded-lg transition-colors"
                      >
                        <Download className="w-3.5 h-3.5" />
                        <span>Save .txt</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onPracticeInSolver(note.courseCode, note.courseTitle, note.title)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1F3628] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Practice in Solver</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Lightbox Viewer Modal for PDF & Picture Notes */}
      {viewerModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={viewerModal.fileName}
          className="fixed inset-0 z-50 bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6"
          onClick={() => setViewerModal(null)}
        >
          <div
            className="bg-white dark:bg-[#121C16] rounded-2xl shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden border border-slate-200 dark:border-[#24342B]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-5 py-3.5 border-b border-slate-200 dark:border-[#1F2E25] bg-slate-50 dark:bg-[#0F1813]">
              <div className="min-w-0">
                <p className="text-xs sm:text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {viewerModal.note.courseCode} — {viewerModal.note.title}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">{viewerModal.fileName}</p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <a
                  href={viewerModal.objectUrl}
                  download={viewerModal.fileName}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download</span>
                </a>
                <button
                  type="button"
                  onClick={() => setViewerModal(null)}
                  aria-label="Close preview"
                  className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-200 dark:hover:bg-[#1E2E24] rounded-lg"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto bg-slate-100 dark:bg-[#0B120E] p-3 sm:p-4 flex items-center justify-center min-h-[360px]">
              {viewerModal.kind === 'image' ? (
                <img
                  src={viewerModal.objectUrl}
                  alt={viewerModal.note.title}
                  className="max-w-full max-h-[72vh] object-contain rounded-lg shadow-sm bg-white"
                />
              ) : (
                <div className="w-full h-[72vh] flex flex-col gap-2">
                  <iframe
                    src={viewerModal.objectUrl}
                    title={viewerModal.note.title}
                    className="w-full flex-1 rounded-lg border border-slate-200 dark:border-[#24342B] bg-white"
                  />
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center">
                    If the PDF preview is blank on your device browser, tap Download above to open it directly.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
