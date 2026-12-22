import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  Lock,
  MapPin,
  ShieldCheck,
  UserCheck,
  X,
} from 'lucide-react';
import { ACADEMIC_LEVELS, MOUAU_COLLEGES } from '../data/mouauCatalog';
import { ModernLoader } from './ModernLoader';
import { MouauLogo } from './MouauLogo';

interface SessionInfo {
  sessionId: string;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturerName: string;
  isOpen: boolean;
  alreadySubmittedFromIp?: boolean;
}

interface SubmittedReceipt {
  attendeeName: string;
  matricNumber: string;
  department: string;
  level: string;
  email: string;
  checkedInAtMs: number;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturerName: string;
}

interface AttendanceCheckInPageProps {
  sessionId?: string;
  courseCode?: string;
  courseTitle?: string;
  venue?: string;
  lecturerName?: string;
  qrToken?: string;
  initialProfile?: {
    fullName?: string;
    matricNumber?: string;
    department?: string;
    level?: string;
    email?: string;
  };
  isPreviewModal?: boolean;
  embedded?: boolean;
  onClosePreview?: () => void;
  onSubmitted?: () => void;
}

export const AttendanceCheckInPage: React.FC<AttendanceCheckInPageProps> = ({
  sessionId = '',
  courseCode = '',
  courseTitle = '',
  venue = '',
  lecturerName = '',
  qrToken = '',
  initialProfile,
  isPreviewModal = false,
  embedded = false,
  onClosePreview,
  onSubmitted,
}) => {
  const allDepartments = useMemo(() => {
    const set = new Set<string>();
    for (const col of MOUAU_COLLEGES) {
      for (const dept of col.departments) {
        set.add(dept);
      }
    }
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, []);

  const [loadingSession, setLoadingSession] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [mode, setMode] = useState<'session' | 'general'>('session');
  const [sessionInfo, setSessionInfo] = useState<SessionInfo | null>(null);
  const [activeSessions, setActiveSessions] = useState<SessionInfo[]>([]);
  const [selectedGeneralSessionId, setSelectedGeneralSessionId] = useState<string>('');

  const initialDeptMatchesCatalog =
    initialProfile?.department && allDepartments.includes(initialProfile.department);

  const [attendeeName, setAttendeeName] = useState(initialProfile?.fullName || '');
  const [matricNumber, setMatricNumber] = useState(initialProfile?.matricNumber || '');
  const [department, setDepartment] = useState(
    initialDeptMatchesCatalog
      ? (initialProfile?.department as string)
      : initialProfile?.department
      ? '__custom__'
      : allDepartments[0] || 'Computer Science'
  );
  const [customDepartment, setCustomDepartment] = useState(
    !initialDeptMatchesCatalog && initialProfile?.department ? initialProfile.department : ''
  );
  const [level, setLevel] = useState<string>(
    initialProfile?.level && (ACADEMIC_LEVELS as readonly string[]).includes(initialProfile.level)
      ? initialProfile.level
      : ACADEMIC_LEVELS[0]
  );
  const [email, setEmail] = useState(initialProfile?.email || '');

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<SubmittedReceipt | null>(null);
  const [honeypot, setHoneypot] = useState('');
  const formMountedAtRef = useRef<number>(Date.now());

  useEffect(() => {
    let active = true;
    const load = async () => {
      setLoadingSession(true);
      setLoadError(null);
      setReceipt(null);
      setSubmitError(null);
      try {
        const params = new URLSearchParams();
        if (sessionId) params.set('session', sessionId);
        if (courseCode) params.set('code', courseCode);
        if (courseTitle) params.set('title', courseTitle);
        if (venue) params.set('venue', venue);
        if (lecturerName) params.set('lecturer', lecturerName);
        if (qrToken) params.set('t', qrToken);

        const res = await fetch(`/api/attendance/check-in/verify?${params.toString()}`);
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          mode?: 'session' | 'general';
          session?: SessionInfo;
          activeSessions?: SessionInfo[];
          error?: string;
        };

        if (!active) return;
        if (!res.ok || !data.ok) {
          setLoadError(
            data.error || 'Attendance check-in is currently unavailable for this class.'
          );
          setSessionInfo(null);
          return;
        }

        if (data.mode === 'general') {
          setMode('general');
          const list = data.activeSessions || [];
          setActiveSessions(list);
          setSelectedGeneralSessionId(list[0]?.sessionId ?? '');
          setSessionInfo(null);
        } else if (data.session) {
          setMode('session');
          setSessionInfo(data.session);
        }
      } catch {
        if (!active) return;
        setLoadError(
          'Unable to reach the attendance server. Please check your connection and try again.'
        );
      } finally {
        if (active) setLoadingSession(false);
      }
    };

    load();
    return () => {
      active = false;
    };
  }, [sessionId, courseCode, courseTitle, venue, lecturerName, qrToken]);

  const activeGeneralSession = useMemo(
    () => activeSessions.find((s) => s.sessionId === selectedGeneralSessionId) ?? null,
    [activeSessions, selectedGeneralSessionId]
  );

  const targetSession = mode === 'session' ? sessionInfo : activeGeneralSession;
  const isBlockedByIp = Boolean(targetSession?.alreadySubmittedFromIp);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (honeypot.trim().length > 0) {
      setSubmitError('Unable to submit attendance right now. Please refresh and try again.');
      return;
    }
    if (Date.now() - formMountedAtRef.current < 1200) {
      setSubmitError('Please take a moment to review your details and submit again.');
      return;
    }

    const resolvedDept =
      department === '__custom__' ? customDepartment.trim() : department.trim();

    if (!targetSession) {
      setSubmitError('No active class attendance session is selected.');
      return;
    }
    if (targetSession.alreadySubmittedFromIp) {
      setSubmitError(
        'Only one attendance submission is allowed from one IP address for this class session.'
      );
      return;
    }
    if (attendeeName.trim().length < 2) {
      setSubmitError('Please enter your full name.');
      return;
    }
    if (matricNumber.trim().length < 3) {
      setSubmitError('Please enter your registration / matriculation number.');
      return;
    }
    if (resolvedDept.length < 2) {
      setSubmitError('Please select or enter your department.');
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch('/api/attendance/check-in', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          sessionId: targetSession.sessionId,
          courseCode: targetSession.courseCode,
          courseTitle: targetSession.courseTitle,
          venue: targetSession.venue,
          lecturerName: targetSession.lecturerName,
          qrToken,
          attendeeName: attendeeName.trim(),
          matricNumber: matricNumber.trim().toUpperCase(),
          department: resolvedDept,
          level,
          email: email.trim(),
          website: honeypot,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        error?: string;
        record?: {
          attendeeName: string;
          matricNumber: string;
          department: string;
          level: string;
          email: string;
          checkedInAtMs: number;
        };
        session?: {
          courseCode: string;
          courseTitle: string;
          venue: string;
          lecturerName: string;
        };
      };

      if (!res.ok || !data.ok || !data.record) {
        if (res.status === 409 && mode === 'session' && sessionInfo) {
          if ((data.error || '').toLowerCase().includes('ip address')) {
            setSessionInfo({ ...sessionInfo, alreadySubmittedFromIp: true });
          }
        }
        setSubmitError(data.error || 'Unable to submit attendance right now. Please try again.');
        return;
      }

      if (mode === 'session' && sessionInfo) {
        setSessionInfo({ ...sessionInfo, alreadySubmittedFromIp: true });
      } else {
        setActiveSessions((prev) =>
          prev.map((s) =>
            s.sessionId === targetSession.sessionId
              ? { ...s, alreadySubmittedFromIp: true }
              : s
          )
        );
      }

      setReceipt({
        ...data.record,
        courseCode: data.session?.courseCode || targetSession.courseCode,
        courseTitle: data.session?.courseTitle || targetSession.courseTitle,
        venue: data.session?.venue || targetSession.venue,
        lecturerName: data.session?.lecturerName || targetSession.lecturerName,
      });
      onSubmitted?.();
    } catch {
      setSubmitError(
        'Network error submitting attendance. Please check your connection and try again.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const canFillForm = Boolean(targetSession) && !isBlockedByIp;
  const canSubmitForm = canFillForm && !isSubmitting;

  const content = (
    <div className="w-full max-w-lg bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_12px_36px_rgba(15,23,42,0.08)] overflow-hidden">
      <div className="px-5 py-4 bg-[#EEF8F1] dark:bg-[#14231A] border-b border-[#D4ECDC] dark:border-[#24342B] flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <MouauLogo size="md" className="shrink-0" />
          <div className="min-w-0">
            <p className="text-sm font-bold text-slate-900 dark:text-slate-100 truncate">
              MOUAU Class Attendance
            </p>
          </div>
        </div>
        {isPreviewModal && onClosePreview && (
          <button
            type="button"
            onClick={onClosePreview}
            aria-label="Close preview"
            className="p-1.5 text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 rounded-lg hover:bg-white/70 dark:hover:bg-[#1C2A22] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      <div className="p-5 sm:p-6">
        {loadingSession ? (
          <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
            <ModernLoader className="w-8 h-8 text-[#309255]" />
            <div>
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Loading...
              </p>
            </div>
          </div>
        ) : loadError ? (
          <div className="py-6 space-y-4 text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 text-amber-600 dark:text-amber-300 flex items-center justify-center">
              <AlertCircle className="w-6 h-6" />
            </div>
            <div className="space-y-1.5">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Check-In Unavailable</h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-sm mx-auto">
                {loadError}
              </p>
            </div>
            {isPreviewModal && onClosePreview && (
              <button
                type="button"
                onClick={onClosePreview}
                className="w-full py-2.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-xl transition-colors"
              >
                Close Preview
              </button>
            )}
          </div>
        ) : receipt ? (
          <div className="space-y-5">
            <div className="flex flex-col items-center text-center space-y-2 pt-2">
              <div className="w-12 h-12 rounded-xl bg-[#EEF8F1] dark:bg-[#17291E] border border-[#CBE6D4] dark:border-[#2C4736] text-[#1B5832] dark:text-[#4ADE80] flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Attendance Recorded</h2>
            </div>

            <div className="bg-[#F6F9F7] dark:bg-[#16221B] border border-[#DCEAE0] dark:border-[#24342B] rounded-xl p-4 space-y-2.5 text-xs">
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Course</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 text-right">
                  {receipt.courseCode} — {receipt.courseTitle}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Venue</span>
                <span className="font-medium text-slate-800 dark:text-slate-200 text-right">{receipt.venue}</span>
              </div>
              <div className="flex justify-between gap-3 border-t border-slate-200/70 dark:border-[#24342B] pt-2.5">
                <span className="text-slate-500 dark:text-slate-400">Student Name</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 text-right">
                  {receipt.attendeeName}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Reg / Matric Number</span>
                <span className="font-mono font-semibold text-slate-900 dark:text-slate-100 text-right">
                  {receipt.matricNumber}
                </span>
              </div>
              <div className="flex justify-between gap-3">
                <span className="text-slate-500 dark:text-slate-400">Department &amp; Level</span>
                <span className="font-medium text-slate-800 dark:text-slate-200 text-right">
                  {receipt.department} · {receipt.level}
                </span>
              </div>
              <div className="flex justify-between gap-3 border-t border-slate-200/70 dark:border-[#24342B] pt-2.5">
                <span className="text-slate-500 dark:text-slate-400">Checked In At</span>
                <span className="font-medium text-[#1B5832] dark:text-[#86EFAC] tabular-nums text-right">
                  {new Date(receipt.checkedInAtMs).toLocaleTimeString([], {
                    hour: '2-digit',
                    minute: '2-digit',
                    second: '2-digit',
                  })}
                </span>
              </div>
            </div>

            {isPreviewModal && onClosePreview && (
              <button
                type="button"
                onClick={onClosePreview}
                className="w-full py-2.5 px-4 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors"
              >
                Done
              </button>
            )}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="sr-only" aria-hidden="true">
              <label htmlFor="attendance-website">Website</label>
              <input
                id="attendance-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={honeypot}
                onChange={(e) => setHoneypot(e.target.value)}
              />
            </div>
            {mode === 'session' && sessionInfo ? (
              <div className="p-3.5 bg-[#F6F9F7] dark:bg-[#16221B] border border-[#DCEAE0] dark:border-[#24342B] rounded-xl space-y-2">
                <div>
                  <p className="text-xs font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                    {sessionInfo.courseCode}
                  </p>
                  <h1 className="text-sm font-bold text-slate-900 dark:text-slate-100 mt-0.5">
                    {sessionInfo.courseTitle}
                  </h1>
                </div>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-slate-600 dark:text-slate-400">
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-[#1B5832] dark:text-[#4ADE80]" />
                    {sessionInfo.venue}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <UserCheck className="w-3 h-3 text-[#1B5832] dark:text-[#4ADE80]" />
                    {sessionInfo.lecturerName}
                  </span>
                </div>
              </div>
            ) : activeSessions.length > 0 ? (
              <div className="space-y-3 p-3.5 bg-[#F6F9F7] dark:bg-[#16221B] border border-[#DCEAE0] dark:border-[#24342B] rounded-xl">
                <div>
                  <label
                    htmlFor="att-general-class"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Select Active Class Session
                  </label>
                  <select
                    id="att-general-class"
                    value={selectedGeneralSessionId}
                    onChange={(e) => setSelectedGeneralSessionId(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#309255]"
                  >
                    {activeSessions.map((s) => (
                      <option key={s.sessionId} value={s.sessionId}>
                        {s.courseCode} — {s.courseTitle} ({s.venue})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            ) : (
              <div className="p-4 bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/50 rounded-xl text-xs text-amber-900 dark:text-amber-200 leading-relaxed">
                No active class attendance session is currently open. Ask your lecturer or Course Rep to open the session first.
              </div>
            )}

            {targetSession && isBlockedByIp && (
              <div className="p-4 bg-amber-50 dark:bg-amber-950/35 border border-amber-200 dark:border-amber-900/50 rounded-xl text-xs text-amber-900 dark:text-amber-200 flex items-start gap-2.5 leading-relaxed">
                <Lock className="w-4 h-4 text-amber-700 dark:text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-semibold text-[13px]">
                    Attendance Already Submitted
                  </p>
                  <p>
                    Only one attendance submission is permitted per network connection for{' '}
                    <span className="font-semibold">{targetSession.courseCode}</span>.
                  </p>
                </div>
              </div>
            )}

            {submitError && (
              <div className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-lg leading-relaxed">
                {submitError}
              </div>
            )}

            {canFillForm && (
              <>
                <div>
                  <label
                    htmlFor="att-full-name"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Full Name <span className="text-rose-600 dark:text-rose-400">*</span>
                  </label>
                  <input
                    id="att-full-name"
                    type="text"
                    required
                    maxLength={120}
                    value={attendeeName}
                    onChange={(e) => setAttendeeName(e.target.value)}
                    placeholder="e.g., Chinedu Okafor"
                    className="w-full px-3 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label
                      htmlFor="att-matric"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Reg / Matric Number <span className="text-rose-600 dark:text-rose-400">*</span>
                    </label>
                    <input
                      id="att-matric"
                      type="text"
                      required
                      maxLength={40}
                      value={matricNumber}
                      onChange={(e) => setMatricNumber(e.target.value)}
                      placeholder="e.g., MOUAU/CEET/22/1045"
                      className="w-full px-3 py-2.5 text-sm font-mono uppercase bg-slate-50/80 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="att-level"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Academic Level <span className="text-rose-600 dark:text-rose-400">*</span>
                    </label>
                    <select
                      id="att-level"
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                      className="w-full px-3 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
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
                  <label
                    htmlFor="att-department"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Department <span className="text-rose-600 dark:text-rose-400">*</span>
                  </label>
                  <select
                    id="att-department"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-lg text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  >
                    {allDepartments.map((dept) => (
                      <option key={dept} value={dept}>
                        {dept}
                      </option>
                    ))}
                    <option value="__custom__">Other Department (Type manually)</option>
                  </select>
                </div>

                {department === '__custom__' && (
                  <div>
                    <label
                      htmlFor="att-custom-dept"
                      className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                    >
                      Enter Department Name <span className="text-rose-600 dark:text-rose-400">*</span>
                    </label>
                    <input
                      id="att-custom-dept"
                      type="text"
                      required
                      maxLength={120}
                      value={customDepartment}
                      onChange={(e) => setCustomDepartment(e.target.value)}
                      placeholder="Enter your department"
                      className="w-full px-3 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                    />
                  </div>
                )}

                <div>
                  <label
                    htmlFor="att-email"
                    className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1"
                  >
                    Student Email (Optional)
                  </label>
                  <input
                    id="att-email"
                    type="email"
                    maxLength={254}
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="student@mouau.edu.ng"
                    className="w-full px-3 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                  />
                </div>

                <button
                  type="submit"
                  disabled={!canSubmitForm}
                  className="w-full inline-flex items-center justify-center gap-2 min-h-[44px] px-4 py-3 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isSubmitting ? (
                    <>
                      <ModernLoader className="w-4 h-4" />
                      <span>Submitting Attendance...</span>
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      <span>Submit Class Attendance</span>
                    </>
                  )}
                </button>
              </>
            )}
          </form>
        )}
      </div>
    </div>
  );

  if (isPreviewModal) {
    return (
      <div className="fixed inset-0 z-50 bg-slate-900/60 dark:bg-black/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
        {content}
      </div>
    );
  }

  if (embedded) {
    return <div className="w-full flex justify-center py-2">{content}</div>;
  }

  return (
    <div className="min-h-screen bg-[#F5F8F6] dark:bg-[#0B120E] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="h-14 px-4 sm:px-6 bg-white/95 dark:bg-[#0F1813]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-[#1F2E25] flex items-center justify-between gap-4">
        <span className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 dark:text-slate-100">
          <MouauLogo size="md" />
          <span>MOUAU Scholara</span>
        </span>
        <span className="text-xs font-medium text-[#1B5832] dark:text-[#86EFAC]">Class Attendance</span>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">{content}</main>
    </div>
  );
};
