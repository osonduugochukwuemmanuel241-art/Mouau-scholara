import React, { useMemo, useState } from 'react';
import { Calendar, Clock, MapPin, Plus, Trash2 } from 'lucide-react';
import { CourseEnrollment, StudentAssignment, TimetableItem } from '../types/academic';

interface TimetableSectionProps {
  enrollments: CourseEnrollment[];
  assignments: StudentAssignment[];
  items: TimetableItem[];
  onAddItem: (item: {
    kind: 'class' | 'exam';
    courseCode: string;
    title: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    examDate: string;
    venue: string;
    slotType: string;
  }) => Promise<void>;
  onDeleteItem: (itemId: string) => Promise<void>;
}

const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function getDaysRemaining(dateStr: string): number | null {
  if (!dateStr) return null;
  const target = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.ceil((target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));
}

export const TimetableSection: React.FC<TimetableSectionProps> = ({
  enrollments,
  assignments,
  items,
  onAddItem,
  onDeleteItem,
}) => {
  const [kind, setKind] = useState<'class' | 'exam'>('class');
  const [courseCode, setCourseCode] = useState(enrollments[0]?.courseCode || 'GST 111');
  const [title, setTitle] = useState('');
  const [dayOfWeek, setDayOfWeek] = useState('Monday');
  const [startTime, setStartTime] = useState('08:00');
  const [endTime, setEndTime] = useState('10:00');
  const [examDate, setExamDate] = useState('');
  const [venue, setVenue] = useState('');
  const [slotType, setSlotType] = useState('Lecture');
  const [isAdding, setIsAdding] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const classSlotsByDay = useMemo(() => {
    const grouped: Record<string, TimetableItem[]> = {};
    DAYS.forEach((d) => {
      grouped[d] = [];
    });
    items
      .filter((i) => i.kind === 'class')
      .forEach((slot) => {
        const key = DAYS.includes(slot.dayOfWeek) ? slot.dayOfWeek : 'Monday';
        grouped[key].push(slot);
      });
    Object.values(grouped).forEach((arr) =>
      arr.sort((a, b) => a.startTime.localeCompare(b.startTime))
    );
    return grouped;
  }, [items]);

  const upcomingCountdowns = useMemo(() => {
    const examEvents = items
      .filter((i) => i.kind === 'exam')
      .map((e) => ({
        id: e.id,
        source: 'timetable' as const,
        courseCode: e.courseCode,
        title: e.title,
        date: e.examDate,
        venue: e.venue,
        time: e.startTime,
        badge: e.slotType,
        daysLeft: getDaysRemaining(e.examDate),
      }));

    const dueAssignments = assignments
      .filter((a) => a.status !== 'submitted' && a.dueDate)
      .map((a) => ({
        id: `asgn_${a.id}`,
        source: 'assignment' as const,
        courseCode: a.courseCode,
        title: a.title,
        date: a.dueDate,
        venue: a.status === 'pending' ? 'Needs Solving' : 'Ready to Submit',
        time: '',
        badge: 'Assignment Due',
        daysLeft: getDaysRemaining(a.dueDate),
      }));

    return [...examEvents, ...dueAssignments].sort((a, b) => {
      if (a.daysLeft === null) return 1;
      if (b.daysLeft === null) return -1;
      return a.daysLeft - b.daysLeft;
    });
  }, [items, assignments]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanCode = courseCode.trim().toUpperCase().slice(0, 30);
    const cleanTitle = title.trim().slice(0, 160);
    if (cleanCode.length < 2) {
      setFormError('Course code must be at least 2 characters (e.g., CSC 201).');
      return;
    }
    if (!cleanTitle || isAdding) return;
    setIsAdding(true);
    setFormError(null);
    try {
      await onAddItem({
        kind,
        courseCode: cleanCode,
        title: cleanTitle,
        dayOfWeek: kind === 'class' ? dayOfWeek : '',
        startTime: startTime.slice(0, 10),
        endTime: kind === 'class' ? endTime.slice(0, 10) : '',
        examDate: kind === 'exam' ? examDate.slice(0, 20) : '',
        venue: venue.trim().slice(0, 100),
        slotType: slotType.slice(0, 40),
      });
      setTitle('');
      setVenue('');
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setFormError(
        msg.startsWith('{')
          ? 'Could not save timetable entry. Check all fields and try again.'
          : msg || 'Could not save timetable entry.'
      );
    } finally {
      setIsAdding(false);
    }
  };

  const handleDeleteSafe = async (itemId: string) => {
    setFormError(null);
    try {
      await onDeleteItem(itemId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setFormError(
        msg.startsWith('{') ? 'Could not remove timetable entry right now.' : msg || 'Delete failed.'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Add Timetable / Exam Item */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1F2E25] pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Weekly Timetable &amp; Exam Countdown
            </h2>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
              Organize weekly lectures, practical labs, and personal study blocks alongside upcoming CA tests and exams.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-[#16221B] rounded-xl overflow-x-auto no-scrollbar max-w-full">
            <button
              type="button"
              onClick={() => {
                setKind('class');
                setSlotType('Lecture');
              }}
              className={`px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                kind === 'class'
                  ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
              }`}
            >
              Weekly Class Slot
            </button>
            <button
              type="button"
              onClick={() => {
                setKind('exam');
                setSlotType('Final Exam');
              }}
              className={`px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                kind === 'exam'
                  ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
              }`}
            >
              Exam / CA Countdown
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Course Code</label>
            <input
              type="text"
              required
              minLength={2}
              maxLength={30}
              value={courseCode}
              onChange={(e) => setCourseCode(e.target.value)}
              placeholder="CSC 201"
              className="w-full px-3 py-2.5 text-xs font-mono bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
            />
          </div>

          <div className="sm:col-span-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Title / Topic</label>
            <input
              type="text"
              required
              maxLength={160}
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={kind === 'class' ? 'Data Structures Lecture' : 'First Semester CBT Exam'}
              className="w-full px-3 py-2.5 text-xs bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
            />
          </div>

          {kind === 'class' ? (
            <>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Day</label>
                <select
                  value={dayOfWeek}
                  onChange={(e) => setDayOfWeek(e.target.value)}
                  className="w-full px-2.5 py-2.5 text-xs bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                >
                  {DAYS.map((d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2 grid grid-cols-2 gap-1.5">
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Start</label>
                  <input
                    type="time"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                    className="w-full px-1.5 py-2.5 text-xs font-mono bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">End</label>
                  <input
                    type="time"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                    className="w-full px-1.5 py-2.5 text-xs font-mono bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  />
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Exam Date</label>
                <input
                  type="date"
                  required
                  value={examDate}
                  onChange={(e) => setExamDate(e.target.value)}
                  className="w-full px-2.5 py-2.5 text-xs font-mono bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Time</label>
                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="w-full px-2.5 py-2.5 text-xs font-mono bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">Venue / Hall</label>
            <input
              type="text"
              maxLength={100}
              value={venue}
              onChange={(e) => setVenue(e.target.value)}
              placeholder="e.g., Anyim Hall"
              className="w-full px-2.5 py-2.5 text-xs bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
            />
          </div>

          <div className="sm:col-span-12 flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-400 font-medium">Type:</span>
              {(kind === 'class'
                ? ['Lecture', 'Practical Lab', 'Tutorial', 'Personal Study']
                : ['Final Exam', 'CA Test', 'CBT Mock', 'Lab Defense']
              ).map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setSlotType(t)}
                  className={`px-3 py-1.5 rounded-lg text-xs border transition-colors whitespace-nowrap ${
                    slotType === t
                      ? 'bg-[#1B5832] border-[#1B5832] text-white shadow-xs'
                      : 'bg-slate-50 dark:bg-[#16221B] border-slate-200 dark:border-[#24342B] text-slate-700 dark:text-slate-300 hover:bg-[#EEF8F1] dark:hover:bg-[#17291E]'
                  }`}
                >
                  {t}
                </button>
              ))}
            </div>
            <button
              type="submit"
              disabled={isAdding || !title.trim()}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[40px] px-4 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{isAdding ? 'Adding...' : kind === 'class' ? 'Add Slot' : 'Add Countdown'}</span>
            </button>
          </div>
        </form>

        {formError && (
          <div className="p-3.5 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-start justify-between gap-3">
            <span>{formError}</span>
            <button
              type="button"
              onClick={() => setFormError(null)}
              className="text-rose-600 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-100 font-semibold shrink-0"
            >
              Dismiss
            </button>
          </div>
        )}
      </section>

      {/* Two-Column Schedule & Countdowns */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Weekly Schedule */}
        <section className="lg:col-span-7 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1F2E25]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">Weekly Class &amp; Study Timetable</h3>
          </div>
          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {DAYS.map((day) => {
              const slots = classSlotsByDay[day] || [];
              return (
                <div key={day} className="p-4">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200 mb-2">{day}</div>
                  {slots.length === 0 ? (
                    <div className="text-xs text-slate-400 dark:text-slate-500">No classes scheduled</div>
                  ) : (
                    <div className="space-y-2">
                      {slots.map((s) => (
                        <div
                          key={s.id}
                          className="p-3.5 bg-[#F6F9F7] dark:bg-[#16221B] border border-[#DCEAE0] dark:border-[#24342B] rounded-xl flex items-center justify-between gap-3"
                        >
                          <div className="min-w-0">
                            <div className="text-xs font-mono text-[#1B5832] dark:text-[#86EFAC] font-semibold">
                              {s.courseCode} · {s.slotType}
                            </div>
                            <div className="text-xs font-medium text-slate-900 dark:text-slate-100 mt-0.5">
                              {s.title}
                            </div>
                            <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-3 mt-1 font-mono tabular-nums">
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {s.startTime}–{s.endTime}
                              </span>
                              {s.venue && (
                                <span className="inline-flex items-center gap-1 font-sans">
                                  <MapPin className="w-3 h-3" />
                                  {s.venue}
                                </span>
                              )}
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleDeleteSafe(s.id)}
                            title="Delete slot"
                            className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg shrink-0"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </section>

        {/* Upcoming Exam & Deadline Countdowns */}
        <section className="lg:col-span-5 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden h-fit">
          <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1F2E25]">
            <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Exam &amp; Assignment Countdowns ({upcomingCountdowns.length})
            </h3>
          </div>
          {upcomingCountdowns.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
              No exam dates or pending due dates yet. Add an exam countdown above or set due dates on assignments.
            </div>
          ) : (
            <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
              {upcomingCountdowns.map((ev) => (
                <div key={ev.id} className="p-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                      {ev.courseCode} · {ev.badge}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5">{ev.title}</div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2 mt-1">
                      <Calendar className="w-3 h-3" />
                      <span className="font-mono tabular-nums">{ev.date}</span>
                      {ev.time && <span className="font-mono tabular-nums">{ev.time}</span>}
                      {ev.venue && <span>· {ev.venue}</span>}
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {ev.daysLeft !== null && (
                      <span
                        className={`text-xs font-mono tabular-nums font-semibold ${
                          ev.daysLeft < 0
                            ? 'text-rose-700 dark:text-rose-400'
                            : ev.daysLeft <= 3
                            ? 'text-amber-700 dark:text-amber-400'
                            : 'text-[#1B5832] dark:text-[#4ADE80]'
                        }`}
                      >
                        {ev.daysLeft < 0
                          ? `${Math.abs(ev.daysLeft)}d ago`
                          : ev.daysLeft === 0
                          ? 'Today'
                          : `${ev.daysLeft}d left`}
                      </span>
                    )}
                    {ev.source === 'timetable' && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSafe(ev.id)}
                        title="Remove countdown"
                        className="p-1 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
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
