import React, { useEffect, useMemo, useState } from 'react';
import {
  collection,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  doc,
} from 'firebase/firestore';
import {
  BarChart3,
  CalendarClock,
  CheckCircle2,
  Lock,
  MapPin,
  Megaphone,
  Pin,
  PinOff,
  Plus,
  Trash2,
  Unlock,
  X,
} from 'lucide-react';
import { ACADEMIC_LEVELS } from '../data/mouauCatalog';
import { db, toUserFriendlyError } from '../lib/firebase';
import {
  AnnouncementCategory,
  AnnouncementVote,
  ClassAnnouncement,
  StudentProfile,
} from '../types/academic';
import { ModernLoader } from './ModernLoader';

export interface ClassAnnouncementInput {
  category: AnnouncementCategory;
  courseCode: string;
  title: string;
  body: string;
  department: string;
  level: string;
  isPinned: boolean;
  pollOptions: string[];
}

interface AnnouncementsSectionProps {
  profile: StudentProfile;
  announcements: ClassAnnouncement[];
  loading?: boolean;
  canPost: boolean;
  canModerateAll: boolean;
  currentUid: string;
  onCreateAnnouncement: (input: ClassAnnouncementInput) => Promise<void>;
  onTogglePin: (announcement: ClassAnnouncement) => Promise<void>;
  onTogglePollClosed: (announcement: ClassAnnouncement) => Promise<void>;
  onDeleteAnnouncement: (announcementId: string) => Promise<void>;
}

type FeedFilter = 'all' | 'pinned' | 'schedule' | 'poll';

const CATEGORY_META: Record<
  AnnouncementCategory,
  { label: string; colorClass: string; icon: React.ComponentType<{ className?: string }> }
> = {
  general: {
    label: 'Notice',
    colorClass: 'text-[#1B5832] dark:text-[#86EFAC]',
    icon: Megaphone,
  },
  venue: {
    label: 'Venue Change',
    colorClass: 'text-amber-700 dark:text-amber-400',
    icon: MapPin,
  },
  reschedule: {
    label: 'Rescheduled',
    colorClass: 'text-sky-700 dark:text-sky-400',
    icon: CalendarClock,
  },
  poll: {
    label: 'Live Poll',
    colorClass: 'text-violet-700 dark:text-violet-400',
    icon: BarChart3,
  },
};

function formatPostTime(val: unknown): string {
  if (!val) return 'Just now';
  try {
    if (typeof val === 'object' && val !== null && 'toDate' in val) {
      return (val as { toDate: () => Date }).toDate().toLocaleString('en-NG', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  } catch {
    return 'Recent';
  }
  return 'Recent';
}

const PollVotesPanel: React.FC<{
  announcement: ClassAnnouncement;
  currentUid: string;
}> = ({ announcement, currentUid }) => {
  const [votes, setVotes] = useState<AnnouncementVote[]>([]);
  const [votingIndex, setVotingIndex] = useState<number | null>(null);
  const [voteError, setVoteError] = useState<string | null>(null);

  useEffect(() => {
    const q = query(
      collection(db, 'classAnnouncements', announcement.id, 'votes'),
      limit(250)
    );
    const unsub = onSnapshot(
      q,
      (snap) => {
        const items: AnnouncementVote[] = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AnnouncementVote, 'id'>),
        }));
        setVotes(items);
      },
      (err) => {
        console.warn('Unable to load poll votes:', err);
      }
    );
    return () => unsub();
  }, [announcement.id]);

  const counts = useMemo(() => {
    const arr = announcement.pollOptions.map(() => 0);
    for (const v of votes) {
      if (v.optionIndex >= 0 && v.optionIndex < arr.length) {
        arr[v.optionIndex] += 1;
      }
    }
    return arr;
  }, [votes, announcement.pollOptions]);

  const totalVotes = votes.length;
  const myVote = votes.find((v) => v.voterUid === currentUid);

  const handleVote = async (optionIndex: number) => {
    if (announcement.pollClosed || votingIndex !== null) return;
    setVoteError(null);
    setVotingIndex(optionIndex);
    try {
      const voteRef = doc(db, 'classAnnouncements', announcement.id, 'votes', currentUid);
      await setDoc(voteRef, {
        announcementId: announcement.id,
        voterUid: currentUid,
        optionIndex,
        updatedAt: serverTimestamp(),
      });
    } catch (err) {
      setVoteError(toUserFriendlyError(err, 'Unable to submit vote right now.'));
    } finally {
      setVotingIndex(null);
    }
  };

  return (
    <div className="space-y-2 pt-1">
      {voteError && (
        <p className="text-[11px] text-rose-700 dark:text-rose-400 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg px-3 py-1.5">
          {voteError}
        </p>
      )}
      {announcement.pollOptions.map((option, idx) => {
        const count = counts[idx] || 0;
        const pct = totalVotes > 0 ? Math.round((count / totalVotes) * 100) : 0;
        const isSelected = myVote?.optionIndex === idx;
        const isSubmitting = votingIndex === idx;

        return (
          <button
            key={`${announcement.id}-opt-${idx}`}
            type="button"
            disabled={announcement.pollClosed || votingIndex !== null}
            onClick={() => handleVote(idx)}
            className={`relative w-full text-left rounded-xl border px-3.5 py-2.5 overflow-hidden transition-colors ${
              isSelected
                ? 'border-[#1B5832] dark:border-[#4ADE80] bg-[#F3FAF5] dark:bg-[#16271D]'
                : 'border-slate-200 dark:border-[#24342B] bg-slate-50/70 dark:bg-[#0E1712] hover:border-[#8CC7A1] dark:hover:border-[#3A6148]'
            } disabled:cursor-default`}
          >
            <div
              style={{ width: `${pct}%` }}
              className={`absolute inset-y-0 left-0 transition-all duration-300 ${
                isSelected
                  ? 'bg-[#1B5832]/14 dark:bg-[#4ADE80]/18'
                  : 'bg-slate-200/60 dark:bg-slate-700/30'
              }`}
              aria-hidden="true"
            />
            <div className="relative flex items-center justify-between gap-3 text-xs sm:text-[13px]">
              <span className="flex items-center gap-2 min-w-0 font-medium text-slate-900 dark:text-slate-100">
                {isSubmitting ? (
                  <ModernLoader className="w-3.5 h-3.5 shrink-0" />
                ) : isSelected ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#4ADE80] shrink-0" />
                ) : null}
                <span className="truncate">{option}</span>
              </span>
              <span className="font-mono text-xs text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                {pct}% ({count})
              </span>
            </div>
          </button>
        );
      })}
      <p className="text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
        {totalVotes} vote{totalVotes === 1 ? '' : 's'}
        {announcement.pollClosed
          ? ' · Poll closed'
          : myVote
          ? ' · You voted (tap another option to switch)'
          : ' · Tap an option to vote'}
      </p>
    </div>
  );
};

export const AnnouncementsSection: React.FC<AnnouncementsSectionProps> = ({
  profile,
  announcements,
  loading = false,
  canPost,
  canModerateAll,
  currentUid,
  onCreateAnnouncement,
  onTogglePin,
  onTogglePollClosed,
  onDeleteAnnouncement,
}) => {
  const [filter, setFilter] = useState<FeedFilter>('all');
  const [showComposer, setShowComposer] = useState(false);

  const [category, setCategory] = useState<AnnouncementCategory>('general');
  const [courseCode, setCourseCode] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [department, setDepartment] = useState(profile.department || 'Computer Science');
  const [level, setLevel] = useState<string>(profile.level || ACADEMIC_LEVELS[0]);
  const [isPinned, setIsPinned] = useState(false);
  const [pollOptions, setPollOptions] = useState<string[]>(['', '']);

  const [submitting, setSubmitting] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<string | null>(null);

  const filtered = useMemo(() => {
    return [...announcements]
      .sort((a, b) => {
        if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
        return 0;
      })
      .filter((item) => {
        if (filter === 'pinned') return item.isPinned;
        if (filter === 'schedule') return item.category === 'venue' || item.category === 'reschedule';
        if (filter === 'poll') return item.category === 'poll';
        return true;
      });
  }, [announcements, filter]);

  const resetForm = () => {
    setCategory('general');
    setCourseCode('');
    setTitle('');
    setBody('');
    setDepartment(profile.department || 'Computer Science');
    setLevel(profile.level || ACADEMIC_LEVELS[0]);
    setIsPinned(false);
    setPollOptions(['', '']);
    setFormError(null);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (submitting) return;
    setFormError(null);
    setFeedback(null);

    const cleanTitle = title.trim().slice(0, 180);
    const cleanBody = body.trim().slice(0, 5000);
    const cleanCode = courseCode.trim().toUpperCase().slice(0, 30);
    const cleanDept = (department.trim() || profile.department || 'General').slice(0, 120);
    const cleanLevel = (level.trim() || profile.level || ACADEMIC_LEVELS[0]).slice(0, 40);
    const cleanedOptions =
      category === 'poll'
        ? pollOptions.map((o) => o.trim().slice(0, 120)).filter(Boolean)
        : [];

    if (cleanTitle.length < 2) {
      setFormError('Enter a clear headline.');
      return;
    }
    if (category === 'poll') {
      if (cleanedOptions.length < 2 || cleanedOptions.length > 5) {
        setFormError('Provide between 2 and 5 poll options.');
        return;
      }
    } else if (cleanBody.length < 1) {
      setFormError('Enter the announcement message.');
      return;
    }

    setSubmitting(true);
    try {
      await onCreateAnnouncement({
        category,
        courseCode: cleanCode,
        title: cleanTitle,
        body: cleanBody,
        department: cleanDept.length >= 2 ? cleanDept : 'General',
        level: cleanLevel.length >= 2 ? cleanLevel : ACADEMIC_LEVELS[0],
        isPinned,
        pollOptions: cleanedOptions,
      });
      setFeedback(category === 'poll' ? 'Live poll published to class.' : 'Announcement posted.');
      resetForm();
      setShowComposer(false);
    } catch (err) {
      setFormError(toUserFriendlyError(err, 'Unable to publish announcement right now.'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleAction = async (id: string, fn: () => Promise<void>, fallbackErr: string) => {
    setBusyId(id);
    setActionError(null);
    try {
      await fn();
    } catch (err) {
      setActionError(toUserFriendlyError(err, fallbackErr));
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3">
          <div className="p-2.5 rounded-xl bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100">
              Announcements &amp; Live Polls
            </h2>
            <p className="text-xs sm:text-[13px] text-slate-500 dark:text-slate-400 mt-0.5">
              Real-time venue changes, rescheduled classes, and quick class polls from your Course Rep.
            </p>
          </div>
        </div>

        {canPost && (
          <button
            type="button"
            onClick={() => setShowComposer((v) => !v)}
            className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors whitespace-nowrap"
          >
            {showComposer ? <X className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
            <span>{showComposer ? 'Close Form' : 'New Post or Poll'}</span>
          </button>
        )}
      </section>

      {feedback && (
        <div className="p-3 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] border border-[#CBE6D4] dark:border-[#2C4736] rounded-xl flex items-center justify-between gap-2">
          <span>{feedback}</span>
          <button type="button" onClick={() => setFeedback(null)} aria-label="Dismiss">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {actionError && (
        <div className="p-3 text-xs text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-xl flex items-center justify-between gap-2">
          <span>{actionError}</span>
          <button type="button" onClick={() => setActionError(null)} aria-label="Dismiss error">
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Composer */}
      {canPost && showComposer && (
        <section className="bg-white dark:bg-[#121C16] border border-[#CBE6D4] dark:border-[#2C4736] rounded-2xl p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-4">
            Post Update or Launch Class Poll
          </h3>
          {formError && (
            <div className="mb-4 p-3 text-xs text-rose-800 dark:text-rose-300 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900 rounded-lg">
              {formError}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(['general', 'venue', 'reschedule', 'poll'] as AnnouncementCategory[]).map((cat) => {
                const meta = CATEGORY_META[cat];
                const Icon = meta.icon;
                const active = category === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategory(cat)}
                    className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl border text-xs font-semibold transition-colors ${
                      active
                        ? 'bg-[#EEF8F1] dark:bg-[#17291E] border-[#1B5832] dark:border-[#4ADE80] text-[#1B5832] dark:text-[#86EFAC]'
                        : 'bg-slate-50 dark:bg-[#0E1712] border-slate-200 dark:border-[#24342B] text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5 shrink-0" />
                    <span>{meta.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Headline *
                </label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder={
                    category === 'poll'
                      ? 'e.g., Preferred time for tomorrow’s revision class?'
                      : 'e.g., CSC 211 moved to ETF Auditorium'
                  }
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0E1712] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#309255]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Course Code (Optional)
                </label>
                <input
                  type="text"
                  maxLength={30}
                  value={courseCode}
                  onChange={(e) => setCourseCode(e.target.value)}
                  placeholder="e.g., CSC 211"
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0E1712] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#309255]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Department
                </label>
                <input
                  type="text"
                  maxLength={120}
                  value={department}
                  onChange={(e) => setDepartment(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0E1712] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#309255]"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0E1712] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#309255]"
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
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                {category === 'poll' ? 'Additional Context (Optional)' : 'Message *'}
              </label>
              <textarea
                rows={3}
                required={category !== 'poll'}
                maxLength={5000}
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write concise details such as new venue, time, or instructions..."
                className="w-full px-3 py-2 text-sm bg-slate-50 dark:bg-[#0E1712] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#309255] resize-y"
              />
            </div>

            {category === 'poll' && (
              <div className="space-y-2.5 p-3.5 rounded-xl bg-slate-50 dark:bg-[#0E1712] border border-slate-200 dark:border-[#24342B]">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                    Poll Options (2–5)
                  </span>
                  {pollOptions.length < 5 && (
                    <button
                      type="button"
                      onClick={() => setPollOptions((prev) => [...prev, ''])}
                      className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] hover:underline"
                    >
                      + Add option
                    </button>
                  )}
                </div>
                {pollOptions.map((opt, idx) => (
                  <div key={`new-opt-${idx}`} className="flex items-center gap-2">
                    <input
                      type="text"
                      required
                      maxLength={120}
                      value={opt}
                      onChange={(e) =>
                        setPollOptions((prev) =>
                          prev.map((val, i) => (i === idx ? e.target.value : val))
                        )
                      }
                      placeholder={`Option ${idx + 1}`}
                      className="flex-1 px-3 py-2 text-sm bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] text-slate-900 dark:text-slate-100 rounded-lg focus:outline-none focus:border-[#309255]"
                    />
                    {pollOptions.length > 2 && (
                      <button
                        type="button"
                        onClick={() => setPollOptions((prev) => prev.filter((_, i) => i !== idx))}
                        aria-label="Remove option"
                        className="p-2 text-slate-400 hover:text-rose-600 rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                <input
                  type="checkbox"
                  checked={isPinned}
                  onChange={(e) => setIsPinned(e.target.checked)}
                  className="rounded accent-[#1B5832]"
                />
                <span>Pin this update to the top</span>
              </label>

              <button
                type="submit"
                disabled={submitting}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-60"
              >
                {submitting && <ModernLoader className="w-3.5 h-3.5" />}
                <span>{category === 'poll' ? 'Launch Poll' : 'Publish Update'}</span>
              </button>
            </div>
          </form>
        </section>
      )}

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-200 dark:border-[#24342B] pb-3">
        {(
          [
            { id: 'all', label: 'All Updates' },
            { id: 'pinned', label: 'Pinned' },
            { id: 'schedule', label: 'Venue & Schedule' },
            { id: 'poll', label: 'Live Polls' },
          ] as Array<{ id: FeedFilter; label: string }>
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setFilter(tab.id)}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
              filter === tab.id
                ? 'bg-[#1B5832] text-white'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A261F]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Feed */}
      {loading ? (
        <div className="bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] rounded-2xl p-10 flex flex-col items-center justify-center gap-3 text-xs text-slate-500 dark:text-slate-400">
          <ModernLoader className="w-7 h-7" />
          <span>Loading class announcements...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white dark:bg-[#121C16] border border-dashed border-slate-300 dark:border-[#2C4134] rounded-2xl p-10 text-center space-y-2">
          <Megaphone className="w-8 h-8 text-slate-300 dark:text-slate-600 mx-auto" />
          <p className="text-sm font-medium text-slate-700 dark:text-slate-200">
            No announcements here yet
          </p>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
            {canPost
              ? 'Click "New Post or Poll" above to share venue changes, rescheduled classes, or run a live class vote.'
              : 'Updates and polls shared by your verified Course Rep or coordinator appear here in real time.'}
          </p>
        </div>
      ) : (
        <div className="space-y-3.5">
          {filtered.map((item) => {
            const meta = CATEGORY_META[item.category] || CATEGORY_META.general;
            const Icon = meta.icon;
            const canManage = canPost && (canModerateAll || item.createdByUid === currentUid);
            const isBusy = busyId === item.id;

            return (
              <article
                key={item.id}
                className={`bg-white dark:bg-[#121C16] border rounded-2xl p-5 space-y-3 ${
                  item.isPinned
                    ? 'border-[#8CC7A1] dark:border-[#3A6148]'
                    : 'border-slate-200/90 dark:border-[#24342B]'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold">
                      <span className={`inline-flex items-center gap-1 ${meta.colorClass}`}>
                        <Icon className="w-3.5 h-3.5" />
                        <span>{meta.label}</span>
                      </span>
                      {item.isPinned && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span className="inline-flex items-center gap-1 text-[#1B5832] dark:text-[#86EFAC]">
                            <Pin className="w-3 h-3" />
                            <span>Pinned</span>
                          </span>
                        </>
                      )}
                      {item.courseCode && (
                        <>
                          <span className="text-slate-300 dark:text-slate-600">·</span>
                          <span className="font-mono text-slate-700 dark:text-slate-200">
                            {item.courseCode}
                          </span>
                        </>
                      )}
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="font-normal text-slate-500 dark:text-slate-400">
                        {item.level}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-semibold text-slate-900 dark:text-slate-100">
                      {item.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      {item.createdByName} ({item.createdByRole}) · {formatPostTime(item.createdAt)}
                    </p>
                  </div>

                  {canManage && (
                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(item.id, () => onTogglePin(item), 'Unable to update pin.')
                        }
                        title={item.isPinned ? 'Unpin' : 'Pin to top'}
                        aria-label={item.isPinned ? 'Unpin announcement' : 'Pin announcement'}
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-[#1B5832] dark:hover:text-[#86EFAC] hover:bg-[#EEF8F1] dark:hover:bg-[#17291E] rounded-lg transition-colors disabled:opacity-50"
                      >
                        {item.isPinned ? <PinOff className="w-3.5 h-3.5" /> : <Pin className="w-3.5 h-3.5" />}
                      </button>
                      {item.category === 'poll' && (
                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() =>
                            handleAction(
                              item.id,
                              () => onTogglePollClosed(item),
                              'Unable to toggle poll status.'
                            )
                          }
                          title={item.pollClosed ? 'Reopen poll' : 'Close poll'}
                          aria-label={item.pollClosed ? 'Reopen poll' : 'Close poll'}
                          className="p-2 text-slate-500 dark:text-slate-400 hover:text-amber-600 dark:hover:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/30 rounded-lg transition-colors disabled:opacity-50"
                        >
                          {item.pollClosed ? (
                            <Unlock className="w-3.5 h-3.5" />
                          ) : (
                            <Lock className="w-3.5 h-3.5" />
                          )}
                        </button>
                      )}
                      <button
                        type="button"
                        disabled={isBusy}
                        onClick={() =>
                          handleAction(
                            item.id,
                            () => onDeleteAnnouncement(item.id),
                            'Unable to delete post.'
                          )
                        }
                        title="Delete"
                        aria-label="Delete announcement"
                        className="p-2 text-slate-500 dark:text-slate-400 hover:text-rose-700 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors disabled:opacity-50"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>

                {item.body && (
                  <p className="text-xs sm:text-[13px] text-slate-700 dark:text-slate-300 leading-relaxed whitespace-pre-wrap">
                    {item.body}
                  </p>
                )}

                {item.category === 'poll' && item.pollOptions.length >= 2 && (
                  <PollVotesPanel announcement={item} currentUid={currentUid} />
                )}
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
