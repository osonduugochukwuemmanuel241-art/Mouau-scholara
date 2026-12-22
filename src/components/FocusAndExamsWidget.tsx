import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  CalendarClock,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Timer,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StudentAssignment, TimetableItem } from '../types/academic';

type PomodoroPreset = 'focus' | 'short' | 'long';

const PRESETS: Record<PomodoroPreset, { label: string; seconds: number }> = {
  focus: { label: 'Focus', seconds: 25 * 60 },
  short: { label: 'Short Break', seconds: 5 * 60 },
  long: { label: 'Long Break', seconds: 15 * 60 },
};

const STORAGE_KEY_PREFIX = 'scholara-pomodoro-';

function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${STORAGE_KEY_PREFIX}${y}-${m}-${d}`;
}

function readTodayCompleted(): number {
  if (typeof window === 'undefined') return 0;
  try {
    const raw = window.localStorage.getItem(getTodayKey());
    const parsed = raw ? Number(raw) : 0;
    return Number.isFinite(parsed) && parsed > 0 ? Math.floor(parsed) : 0;
  } catch {
    return 0;
  }
}

function playGentleChime(): void {
  try {
    const AudioCtx = window.AudioContext || (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(528, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(660, ctx.currentTime + 0.18);
    gain.gain.setValueAtTime(0.001, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.65);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.68);
  } catch {
    // Ignore autoplay/audio context errors
  }
}

function parseExamDate(item: TimetableItem): Date | null {
  if (!item.examDate) return null;
  const datePart = item.examDate.trim();
  const timePart = item.startTime && /^\d{1,2}:\d{2}/.test(item.startTime.trim())
    ? item.startTime.trim().slice(0, 5)
    : '09:00';
  const candidate = new Date(`${datePart}T${timePart}:00`);
  if (!Number.isNaN(candidate.getTime())) return candidate;
  const fallback = new Date(datePart);
  return Number.isNaN(fallback.getTime()) ? null : fallback;
}

function formatCountdownParts(diffMs: number): { label: string; sub: string; days: number } {
  if (diffMs <= 0) return { label: 'Today', sub: 'Exam window', days: 0 };
  const totalMinutes = Math.floor(diffMs / 60000);
  const days = Math.floor(totalMinutes / (60 * 24));
  const hours = Math.floor((totalMinutes % (60 * 24)) / 60);
  const mins = totalMinutes % 60;
  if (days >= 1) {
    return {
      label: `${days}d ${hours}h`,
      sub: days === 1 ? 'Tomorrow' : `${days} days left`,
      days,
    };
  }
  return {
    label: `${hours}h ${String(mins).padStart(2, '0')}m`,
    sub: 'Less than 24h',
    days: 0,
  };
}

interface FocusAndExamsWidgetProps {
  timetableItems: TimetableItem[];
  pendingAssignments: StudentAssignment[];
  onOpenTimetable: () => void;
  onStartRevision: (courseCode: string, courseTitle: string, topic: string) => void;
  onFocusComplete: () => void;
}

export const FocusAndExamsWidget: React.FC<FocusAndExamsWidgetProps> = ({
  timetableItems,
  pendingAssignments,
  onOpenTimetable,
  onStartRevision,
  onFocusComplete,
}) => {
  const [nowMs, setNowMs] = useState<number>(() => Date.now());
  const [preset, setPreset] = useState<PomodoroPreset>('focus');
  const [secondsLeft, setSecondsLeft] = useState<number>(PRESETS.focus.seconds);
  const [running, setRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [completedToday, setCompletedToday] = useState<number>(readTodayCompleted);
  const [justFinishedLabel, setJustFinishedLabel] = useState<string | null>(null);
  const onFocusCompleteRef = useRef(onFocusComplete);

  useEffect(() => {
    onFocusCompleteRef.current = onFocusComplete;
  }, [onFocusComplete]);

  // Refresh exam countdowns once every 30 seconds
  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 30000);
    return () => window.clearInterval(id);
  }, []);

  // Pomodoro tick interval
  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setRunning(false);
          if (soundEnabled) playGentleChime();
          if (preset === 'focus') {
            setCompletedToday((count) => {
              const next = count + 1;
              try {
                window.localStorage.setItem(getTodayKey(), String(next));
              } catch {
                // ignore
              }
              return next;
            });
            setJustFinishedLabel('Focus sprint completed. Take a quick break.');
            onFocusCompleteRef.current();
          } else {
            setJustFinishedLabel('Break finished. Ready for your next focus sprint.');
          }
          return PRESETS[preset].seconds;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [running, preset, soundEnabled]);

  const upcomingExams = useMemo(() => {
    return timetableItems
      .filter((item) => item.kind === 'exam')
      .map((item) => ({ item, date: parseExamDate(item) }))
      .filter((entry): entry is { item: TimetableItem; date: Date } => {
        if (!entry.date) return false;
        return entry.date.getTime() >= nowMs - 6 * 60 * 60 * 1000;
      })
      .sort((a, b) => a.date.getTime() - b.date.getTime())
      .slice(0, 3);
  }, [timetableItems, nowMs]);

  const smartReminder = useMemo(() => {
    if (upcomingExams.length > 0) {
      const nearest = upcomingExams[0];
      const diffDays = Math.ceil((nearest.date.getTime() - nowMs) / (1000 * 60 * 60 * 24));
      if (diffDays <= 2) {
        return {
          text: `${nearest.item.courseCode} is almost here — do a 25-minute rapid revision now.`,
          cta: `Revise ${nearest.item.courseCode}`,
          action: () => onStartRevision(nearest.item.courseCode, nearest.item.title, nearest.item.title),
        };
      }
      return {
        text: `${nearest.item.courseCode} exam in ${diffDays} days — one focused sprint keeps you ahead.`,
        cta: `Revise ${nearest.item.courseCode}`,
        action: () => onStartRevision(nearest.item.courseCode, nearest.item.title, nearest.item.title),
      };
    }
    if (pendingAssignments.length > 0) {
      const first = pendingAssignments[0];
      return {
        text: `You have ${pendingAssignments.length} pending assignment${pendingAssignments.length > 1 ? 's' : ''}. Start with ${first.courseCode}.`,
        cta: 'Open Timetable',
        action: onOpenTimetable,
      };
    }
    return {
      text: 'Add your upcoming exam or test dates to activate live countdown reminders.',
      cta: 'Add Exam Date',
      action: onOpenTimetable,
    };
  }, [upcomingExams, pendingAssignments, nowMs, onOpenTimetable, onStartRevision]);

  const handleSelectPreset = (next: PomodoroPreset) => {
    setRunning(false);
    setJustFinishedLabel(null);
    setPreset(next);
    setSecondsLeft(PRESETS[next].seconds);
  };

  const handleReset = () => {
    setRunning(false);
    setJustFinishedLabel(null);
    setSecondsLeft(PRESETS[preset].seconds);
  };

  const totalPresetSeconds = PRESETS[preset].seconds;
  const progress = Math.max(0, Math.min(1, (totalPresetSeconds - secondsLeft) / totalPresetSeconds));
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const mm = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const ss = String(secondsLeft % 60).padStart(2, '0');

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Exam Countdown & Smart Reminder */}
      <div className="lg:col-span-7 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] flex items-center justify-center shrink-0">
              <CalendarClock className="w-4 h-4" />
            </div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Exam Countdown
            </h2>
          </div>
          <button
            type="button"
            onClick={onOpenTimetable}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Add Exam</span>
          </button>
        </div>

        {upcomingExams.length === 0 ? (
          <div className="flex-1 flex flex-col items-start justify-center rounded-xl border border-dashed border-slate-200 dark:border-[#2C4134] bg-[#F8FBF9] dark:bg-[#0E1712] p-4 gap-1.5">
            <p className="text-xs font-medium text-slate-700 dark:text-slate-200">
              No upcoming exams scheduled yet
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Add your test or semester exam dates under Study Tools &gt; Timetable to track days left automatically.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {upcomingExams.map(({ item, date }) => {
              const countdown = formatCountdownParts(date.getTime() - nowMs);
              const urgent = countdown.days <= 3;
              const soon = !urgent && countdown.days <= 7;
              return (
                <div
                  key={item.id}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                        {item.courseCode}
                      </span>
                      <span className="text-slate-300 dark:text-slate-600">·</span>
                      <span className="text-slate-500 dark:text-slate-400 truncate">
                        {date.toLocaleDateString('en-NG', {
                          weekday: 'short',
                          day: 'numeric',
                          month: 'short',
                        })}
                        {item.venue ? ` · ${item.venue}` : ''}
                      </span>
                    </div>
                    <p className="text-[13px] font-medium text-slate-900 dark:text-slate-100 truncate mt-0.5">
                      {item.title}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p
                      className={`text-sm font-bold font-mono tabular-nums ${
                        urgent
                          ? 'text-rose-600 dark:text-rose-400'
                          : soon
                          ? 'text-amber-600 dark:text-amber-400'
                          : 'text-[#1B5832] dark:text-[#86EFAC]'
                      }`}
                    >
                      {countdown.label}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">{countdown.sub}</p>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100 dark:border-[#1F2E25]">
          <p className="text-xs text-slate-600 dark:text-slate-300">{smartReminder.text}</p>
          <button
            type="button"
            onClick={smartReminder.action}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            <span>{smartReminder.cta}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Pomodoro Focus Timer */}
      <div className="lg:col-span-5 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Timer className="w-4 h-4 text-[#1B5832] dark:text-[#86EFAC]" />
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Study Focus Timer
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setSoundEnabled((v) => !v)}
            aria-label={soundEnabled ? 'Mute timer chime' : 'Enable timer chime'}
            title={soundEnabled ? 'Chime on' : 'Chime off'}
            className="p-1.5 rounded-lg text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-[#1C2A22] transition-colors"
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
        </div>

        {/* Mode Switcher */}
        <div className="grid grid-cols-3 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0E1712] border border-slate-200/70 dark:border-[#24342B]">
          {(Object.keys(PRESETS) as PomodoroPreset[]).map((key) => {
            const active = preset === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectPreset(key)}
                className={`py-1.5 text-[11px] font-semibold rounded-lg transition-colors whitespace-nowrap ${
                  active
                    ? 'bg-white dark:bg-[#1A2920] text-[#1B5832] dark:text-[#86EFAC] shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {PRESETS[key].label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-5 py-1">
          <div className="relative w-24 h-24 shrink-0 flex items-center justify-center">
            <svg viewBox="0 0 92 92" className="w-24 h-24 -rotate-90" aria-hidden="true">
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                className="text-slate-100 dark:text-[#1D2C23]"
              />
              <circle
                cx="46"
                cy="46"
                r={radius}
                fill="none"
                stroke="currentColor"
                strokeWidth="6"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="text-[#1B5832] dark:text-[#4ADE80] transition-all duration-500"
              />
            </svg>
            <span className="absolute text-xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-100">
              {mm}:{ss}
            </span>
          </div>

          <div className="space-y-2.5 flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  setJustFinishedLabel(null);
                  setRunning((prev) => !prev);
                }}
                className="flex-1 inline-flex items-center justify-center gap-1.5 min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#1B5832] hover:bg-[#144426] dark:bg-[#226E3F] dark:hover:bg-[#1B5832] text-white transition-colors"
              >
                {running ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                <span>{running ? 'Pause' : 'Start'}</span>
              </button>
              <button
                type="button"
                onClick={handleReset}
                aria-label="Reset timer"
                className="min-h-[40px] w-[40px] inline-flex items-center justify-center rounded-xl border border-slate-200 dark:border-[#24342B] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1A2920] transition-colors shrink-0"
              >
                <RotateCcw className="w-4 h-4" />
              </button>
            </div>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              Today: <span className="font-semibold text-slate-900 dark:text-slate-100 tabular-nums">{completedToday}</span> focus sprint{completedToday === 1 ? '' : 's'} completed
            </p>
          </div>
        </div>

        {justFinishedLabel ? (
          <p className="text-[11px] font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg px-3 py-2">
            {justFinishedLabel}
          </p>
        ) : (
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Completing a 25-minute focus sprint automatically logs your daily study streak.
          </p>
        )}
      </div>
    </section>
  );
};
