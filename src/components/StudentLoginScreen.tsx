import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  Mail,
  Search,
  X,
} from 'lucide-react';
import { ModernLoader } from './ModernLoader';
import { MouauLogo } from './MouauLogo';
import { PWAInstallButton } from './PWAInstallButton';
import { ALL_MOUAU_COURSES, MOUAU_COLLEGES, MouauCourse } from '../data/mouauCatalog';
import { normalizeCourseRepCode } from '../lib/courseRepCode';
import { evaluatePasswordStrength } from '../lib/passwordPolicy';
import { UserPortalRole } from '../types/academic';
import heroStudentImg from '../assets/images/hero_student_laptop_1797237179093.jpg';
import scienceLabImg from '../assets/images/course_science_lab_1797237179200.jpg';
import computingCodeImg from '../assets/images/course_computing_code_1797237179775.jpg';
import agricultureFieldImg from '../assets/images/course_agriculture_field_1797237180405.jpg';
import businessFinanceImg from '../assets/images/course_business_finance_1797237180800.jpg';
import generalLibraryImg from '../assets/images/course_general_library_1797237182902.jpg';

export interface CourseRepSignInVerification {
  role: UserPortalRole;
  regNumber?: string;
  accessCode?: string;
  photoDataUrl?: string;
}

interface StudentLoginScreenProps {
  onGoogleSignIn: (verification: CourseRepSignInVerification) => Promise<void>;
  onEmailSignIn: (
    email: string,
    password: string,
    verification: CourseRepSignInVerification
  ) => Promise<void>;
  onEmailSignUp: (
    fullName: string,
    email: string,
    password: string,
    verification: CourseRepSignInVerification
  ) => Promise<void>;
  onPasswordReset: (email: string, portalRole?: UserPortalRole, website?: string) => Promise<void>;
  isSigningIn: boolean;
  authError: string | null;
  authNotice: string | null;
  onClearMessages: () => void;
  initialPortalRole?: UserPortalRole;
  portalRedirectOverride?: {
    portalRole: UserPortalRole;
    email?: string;
    notice?: string;
    openResetTab?: boolean;
    nonce: number;
  } | null;
}

type AuthTab = 'signin' | 'signup' | 'reset';

const WORKSPACE_CAPABILITIES = [
  {
    index: '01',
    title: 'Structured Course Modules',
    description:
      'Follow organized lecture notes, core formulas, worked examples, and quick self-check questions mapped to MOUAU syllabi.',
  },
  {
    index: '02',
    title: 'Class Notes & Assignments',
    description:
      'Access PDF handouts, board photos, and official course assignments uploaded directly by your Course Rep in one place.',
  },
  {
    index: '03',
    title: 'Timed CBT & 5.0 CGPA',
    description:
      'Practice under real exam timing, review step-by-step solutions, and track semester grades against the 5.0 scale.',
  },
  {
    index: '04',
    title: 'QR Attendance & Timetable',
    description:
      'Check in to lectures with rotating QR codes, keep your weekly timetable handy, and review attendance sheets anytime.',
  },
];

const COURSE_REP_HIGHLIGHTS = [
  'Launch timed QR attendance sessions and export PDF sheets',
  'Upload PDF handouts (up to 10 MB) or picture notes for all courses',
  'Post official school assignments directly to classmates',
];

function getCourseCoverImage(course: MouauCourse & { collegeId: string }): string {
  const prefix = course.code.split(' ')[0]?.toUpperCase() || '';
  if (['CSC', 'STA', 'MTH', 'CME', 'ENG'].includes(prefix)) return computingCodeImg;
  if (['PHY', 'CHM', 'GLY', 'CHE', 'EEE', 'MEE', 'CVE', 'BCH', 'MCB'].includes(prefix)) {
    return scienceLabImg;
  }
  if (
    ['AGR', 'AEC', 'ABM', 'AER', 'APH', 'ANF', 'ABP', 'SSA', 'CPP', 'PHM', 'FAM', 'FEM', 'EMT', 'UGC', 'ABE'].includes(
      prefix
    )
  ) {
    return agricultureFieldImg;
  }
  if (['ACC', 'ECO', 'BNF', 'BUS', 'ENT', 'HMT'].includes(prefix)) return businessFinanceImg;
  return generalLibraryImg;
}

export const StudentLoginScreen: React.FC<StudentLoginScreenProps> = ({
  onGoogleSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onPasswordReset,
  isSigningIn,
  authError,
  authNotice,
  onClearMessages,
  initialPortalRole = 'student',
  portalRedirectOverride = null,
}) => {
  const [selectedCollegeId, setSelectedCollegeId] = useState<string>('ALL');
  const [courseSearch, setCourseSearch] = useState('');
  const [showAllCourses, setShowAllCourses] = useState(false);

  const [authTab, setAuthTab] = useState<AuthTab>('signin');
  const [portalRole, setPortalRole] = useState<UserPortalRole>(initialPortalRole);
  const [showOptionalVerification, setShowOptionalVerification] = useState(false);
  const [regNumber, setRegNumber] = useState('');
  const [accessCode, setAccessCode] = useState('');
  const [cameraOpen, setCameraOpen] = useState(false);
  const [cameraStarting, setCameraStarting] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [capturedPhotoDataUrl, setCapturedPhotoDataUrl] = useState<string | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const [localNotice, setLocalNotice] = useState<string | null>(null);
  const [isSendingRepCode, setIsSendingRepCode] = useState(false);
  const [repCodeCooldownSec, setRepCodeCooldownSec] = useState(0);
  const [repCodeFeedback, setRepCodeFeedback] = useState<{
    tone: 'success' | 'error';
    text: string;
  } | null>(null);
  const [signInLockSec, setSignInLockSec] = useState(0);
  const [honeypot, setHoneypot] = useState('');
  const failedSignInCountRef = useRef(0);
  const pendingSignInAttemptRef = useRef(false);
  const formMountedAtRef = useRef<number>(Date.now());

  const emailInputRef = useRef<HTMLInputElement | null>(null);
  const filterScrollRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const stopCameraStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraOpen(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCameraStream();
    };
  }, [stopCameraStream]);

  useEffect(() => {
    if (cameraOpen && videoRef.current && streamRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [cameraOpen]);

  useEffect(() => {
    if (repCodeCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setRepCodeCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [repCodeCooldownSec]);

  useEffect(() => {
    if (signInLockSec <= 0) return;
    const timer = window.setInterval(() => {
      setSignInLockSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [signInLockSec]);

  useEffect(() => {
    if (authError && pendingSignInAttemptRef.current) {
      pendingSignInAttemptRef.current = false;
      const next = failedSignInCountRef.current + 1;
      failedSignInCountRef.current = next;
      if (next >= 5) {
        const lockDuration = Math.min(120, 30 * (next - 4));
        setSignInLockSec(lockDuration);
      }
    }
  }, [authError]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const url = new URL(window.location.href);
    const emailParam = (url.searchParams.get('email') || '').trim();
    const passwordSetParam = url.searchParams.get('passwordSet') === '1';
    const setupParam = url.searchParams.get('setup') === '1';

    if (emailParam) {
      setEmail(emailParam);
    }
    if (passwordSetParam) {
      setPortalRole('course_rep');
      setAuthTab('signin');
      setLocalNotice('Your password is set. Sign in below with your Course Rep email and password.');
    } else if (setupParam) {
      setPortalRole('course_rep');
      setAuthTab('reset');
      setLocalNotice('Enter your Course Rep email below to receive a link to set your password.');
    }

    if (emailParam || passwordSetParam || setupParam) {
      url.searchParams.delete('email');
      url.searchParams.delete('passwordSet');
      url.searchParams.delete('setup');
      if (passwordSetParam || setupParam) {
        url.searchParams.set('portal', 'courserep');
      }
      const nextSearch = url.searchParams.toString();
      window.history.replaceState(
        null,
        '',
        `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`
      );
    }
  }, []);

  useEffect(() => {
    if (!portalRedirectOverride) return;
    setPortalRole(portalRedirectOverride.portalRole);
    setAuthTab(portalRedirectOverride.openResetTab ? 'reset' : 'signin');
    if (portalRedirectOverride.email) {
      setEmail(portalRedirectOverride.email);
    }
    if (portalRedirectOverride.notice) {
      setLocalNotice(portalRedirectOverride.notice);
    }
    setLocalError(null);
    setPassword('');
    setConfirmPassword('');
  }, [portalRedirectOverride]);

  const handleRoleChange = (nextRole: UserPortalRole) => {
    pendingSignInAttemptRef.current = false;
    setPortalRole(nextRole);
    setLocalError(null);
    setLocalNotice(null);
    setCameraError(null);
    setRepCodeFeedback(null);
    onClearMessages();
    if (typeof window !== 'undefined') {
      const url = new URL(window.location.href);
      if (nextRole === 'course_rep') {
        url.searchParams.set('portal', 'courserep');
      } else {
        url.searchParams.delete('portal');
      }
      const nextSearch = url.searchParams.toString();
      window.history.replaceState(null, '', `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`);
    }
    if (nextRole === 'course_rep') {
      if (authTab === 'signup') {
        setAuthTab('signin');
      }
      setShowOptionalVerification(false);
    } else {
      stopCameraStream();
    }
  };

  const handleRequestCourseRepCodeByEmail = async () => {
    setLocalError(null);
    setRepCodeFeedback(null);
    onClearMessages();
    const cleanMatric = regNumber.trim().toUpperCase();
    if (cleanMatric.length < 5) {
      setRepCodeFeedback({
        tone: 'error',
        text: 'Enter your Registration / Matric Number first so we can send your personal code.',
      });
      return;
    }

    if (honeypot.trim().length > 0) {
      setRepCodeFeedback({
        tone: 'error',
        text: 'Unable to send Course Rep code right now.',
      });
      return;
    }

    setIsSendingRepCode(true);
    try {
      const res = await fetch('/api/attendance/course-rep/send-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          matricNumber: cleanMatric,
          email: email.trim().toLowerCase(),
          website: honeypot,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        sentToMasked?: string;
        cooldownSeconds?: number;
        retryAfterSeconds?: number;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        if (typeof data.retryAfterSeconds === 'number' && data.retryAfterSeconds > 0) {
          setRepCodeCooldownSec(data.retryAfterSeconds);
        }
        setRepCodeFeedback({
          tone: 'error',
          text: data.error || 'Unable to send Course Rep code right now.',
        });
        return;
      }
      setRepCodeCooldownSec(data.cooldownSeconds || 45);
      setRepCodeFeedback({
        tone: 'success',
        text: `Personal code sent to ${data.sentToMasked || 'your registered email'}. Check your inbox or Spam folder.`,
      });
    } catch {
      setRepCodeFeedback({
        tone: 'error',
        text: 'Network error while requesting your code. Please try again.',
      });
    } finally {
      setIsSendingRepCode(false);
    }
  };

  const handleOpenCamera = async () => {
    setCameraError(null);
    setLocalError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError('Camera access is not supported in this browser.');
      return;
    }
    stopCameraStream();
    setCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'user' },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setCapturedPhotoDataUrl(null);
      setCameraOpen(true);
    } catch (err: unknown) {
      const message =
        err instanceof Error && err.name === 'NotAllowedError'
          ? 'Camera permission was denied. Please allow camera access to snap your Course Rep verification photo.'
          : err instanceof Error
          ? err.message
          : 'Unable to open camera. Check your browser permissions.';
      setCameraError(message);
    } finally {
      setCameraStarting(false);
    }
  };

  const handleSnapPhoto = () => {
    const video = videoRef.current;
    const canvas = canvasRef.current;
    if (!video || !canvas) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) {
      setCameraError('Camera is still warming up. Wait a moment and tap Snap Photo again.');
      return;
    }
    const maxDim = 640;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    canvas.width = Math.max(160, Math.round(vw * scale));
    canvas.height = Math.max(120, Math.round(vh * scale));
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
    const dataUrl = canvas.toDataURL('image/jpeg', 0.82);
    setCapturedPhotoDataUrl(dataUrl);
    setCameraError(null);
    setLocalError(null);
    stopCameraStream();
  };

  const buildVerificationPayload = (): CourseRepSignInVerification | null => {
    if (portalRole === 'student') {
      return { role: 'student' };
    }
    const cleanReg = regNumber.trim().toUpperCase();
    const cleanCode = normalizeCourseRepCode(accessCode);
    const hasStartedVerification =
      showOptionalVerification ||
      cleanReg.length > 0 ||
      cleanCode.length > 0 ||
      Boolean(capturedPhotoDataUrl);

    if (!hasStartedVerification) {
      return { role: 'course_rep' };
    }

    if (cleanReg.length < 5) {
      setLocalError(
        'Please enter your MOUAU Registration / Matric Number (at least 5 characters).'
      );
      return null;
    }
    if (cleanCode.length !== 8) {
      setLocalError(
        'Please enter the 8-character Time-Based Course Rep Access Code from your coordinator.'
      );
      return null;
    }
    if (!capturedPhotoDataUrl) {
      setLocalError(
        'Please open your camera and snap a live verification photo for Course Rep access.'
      );
      return null;
    }
    return {
      role: 'course_rep',
      regNumber: cleanReg,
      accessCode: cleanCode,
      photoDataUrl: capturedPhotoDataUrl,
    };
  };

  const switchTab = (next: AuthTab) => {
    if (portalRole === 'course_rep' && next === 'signup') {
      setAuthTab('signin');
      return;
    }
    setAuthTab(next);
    setLocalError(null);
    setLocalNotice(null);
    setPassword('');
    setConfirmPassword('');
    pendingSignInAttemptRef.current = false;
    onClearMessages();
  };

  const focusLoginCard = (targetTab?: AuthTab) => {
    if (targetTab) {
      switchTab(targetTab);
    }
    emailInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 250);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setLocalNotice(null);
    onClearMessages();

    if (honeypot.trim().length > 0) {
      setLocalError('Unable to complete your request. Please refresh the page and try again.');
      return;
    }

    const trimmedEmail = email.trim();
    if (!trimmedEmail) {
      setLocalError('Please enter your email address.');
      return;
    }

    if (authTab === 'reset') {
      await onPasswordReset(trimmedEmail, portalRole, honeypot);
      return;
    }

    if (authTab === 'signin' && signInLockSec > 0) {
      setLocalError(`Too many failed sign-in attempts. Please wait ${signInLockSec}s before trying again.`);
      return;
    }

    const verification = buildVerificationPayload();
    if (!verification) return;

    if (authTab === 'signup') {
      if (Date.now() - formMountedAtRef.current < 1200) {
        setLocalError('Please take a moment to review your details and try submitting again.');
        return;
      }
      if (!fullName.trim()) {
        setLocalError('Please enter your full name.');
        return;
      }
      const pwEval = evaluatePasswordStrength(password, trimmedEmail);
      if (!pwEval.valid) {
        setLocalError(pwEval.error || 'Please choose a stronger password.');
        return;
      }
      if (password !== confirmPassword) {
        setLocalError('Passwords do not match.');
        return;
      }
      await onEmailSignUp(fullName.trim(), trimmedEmail, password, verification);
      setPassword('');
      setConfirmPassword('');
      return;
    }

    if (password.length < 6) {
      setLocalError('Password must be at least 6 characters.');
      return;
    }

    pendingSignInAttemptRef.current = true;
    await onEmailSignIn(trimmedEmail, password, verification);
    setPassword('');
  };

  const handleGoogleClick = async () => {
    setLocalError(null);
    onClearMessages();
    const verification = buildVerificationPayload();
    if (!verification) return;
    await onGoogleSignIn(verification);
  };

  const filteredCourses = useMemo(() => {
    const q = courseSearch.trim().toLowerCase();
    const aliasMap: Record<string, string[]> = {
      physics: ['phy'],
      statistics: ['sta'],
      stat: ['sta'],
      maths: ['mth'],
      mathematics: ['mth'],
      chemistry: ['chm'],
      biology: ['bio'],
      computer: ['csc'],
      igbo: ['igb'],
      english: ['gst'],
    };

    const base =
      selectedCollegeId === 'ALL'
        ? ALL_MOUAU_COURSES
        : ALL_MOUAU_COURSES.filter((c) => c.collegeId === selectedCollegeId);

    if (!q) {
      if (selectedCollegeId === 'ALL') {
        const featuredCodes = ['STA 111', 'PHY 111', 'PHY 114', 'MTH 112', 'GST 111', 'CSC 101'];
        const featured = featuredCodes
          .map((code) => base.find((c) => c.code === code))
          .filter((c): c is NonNullable<typeof c> => Boolean(c));
        const rest = base.filter((c) => !featuredCodes.includes(c.code));
        return [...featured, ...rest];
      }
      return base;
    }

    const tokens = q.split(/\s+/).filter(Boolean);
    return base.filter((c) => {
      const compact = c.code.toLowerCase().replace(/\s+/g, '');
      const hay = `${c.code} ${compact} ${c.title} ${c.department} ${c.collegeId} ${c.level} ${c.topics.join(' ')}`.toLowerCase();
      return tokens.every((tok) => {
        if (hay.includes(tok)) return true;
        const aliases = aliasMap[tok];
        return Boolean(aliases && aliases.some((a) => hay.includes(a)));
      });
    });
  }, [selectedCollegeId, courseSearch]);

  const displayedCourses =
    showAllCourses || courseSearch.trim().length > 0
      ? filteredCourses
      : filteredCourses.slice(0, 6);

  const scrollFilters = (dir: -1 | 1) => {
    filterScrollRef.current?.scrollBy({ left: dir * 240, behavior: 'smooth' });
  };

  const signupPasswordEval = useMemo(
    () => (authTab === 'signup' ? evaluatePasswordStrength(password, email) : null),
    [authTab, password, email]
  );

  const visibleError = localError || authError;
  const visibleNotice = localNotice || authNotice;

  if (portalRole === 'course_rep') {
    return (
      <div className="min-h-screen bg-[#F5F8F6] text-slate-900 flex flex-col">
        <header className="max-w-6xl w-full mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
          <button
            type="button"
            onClick={() => handleRoleChange('student')}
            className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <MouauLogo size="md" />
            <span>MOUAU Scholara</span>
          </button>

          <button
            type="button"
            onClick={() => handleRoleChange('student')}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#1B5832] transition-colors whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="w-4 h-4" />
            <span>Student Portal</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-6 sm:py-10">
          <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-12 bg-white border border-[#D4ECDC] rounded-2xl overflow-hidden shadow-[0_20px_50px_-24px_rgba(27,88,50,0.22)]">
            {/* Left Institutional Brand Panel */}
            <aside className="lg:col-span-5 bg-[#1B5832] text-white p-7 sm:p-9 flex flex-col justify-between gap-8 relative overflow-hidden">
              <div className="space-y-5 relative z-10">
                <p className="text-xs font-medium text-[#CBE6D4] tracking-wide">
                  Course Representative Access
                </p>
                <h1
                  className="text-2xl sm:text-[1.85rem] font-bold leading-tight tracking-tight"
                  style={{ textWrap: 'balance' }}
                >
                  Run attendance and share class materials from one portal.
                </h1>
                <p className="text-sm text-[#E2F2E7] leading-relaxed">
                  Authorized reps get the full student workspace plus tools to manage lectures, notes, and assignments for every course.
                </p>

                <ul className="space-y-3 pt-2">
                  {COURSE_REP_HIGHLIGHTS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-[#EEF8F1] leading-snug">
                      <Check className="w-4 h-4 text-[#86D1A0] shrink-0 mt-0.5" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="hidden lg:block relative rounded-xl overflow-hidden aspect-[16/9] bg-[#144426]">
                <img
                  src={generalLibraryImg}
                  alt="University study hall"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover opacity-85"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0D2E1A]/85 via-[#0D2E1A]/25 to-transparent" />
                <p className="absolute bottom-3 left-3.5 right-3.5 text-xs font-medium text-white/95 leading-snug">
                  Michael Okpara University of Agriculture, Umudike
                </p>
              </div>
            </aside>

            {/* Right Sign-In Form Panel */}
            <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
              <div className="w-full max-w-md mx-auto space-y-5">
                {authTab !== 'reset' ? (
                  <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900">
                      Course Rep Sign In
                    </h2>
                    <p className="text-sm text-slate-500">
                      Sign in with the email assigned by your portal coordinator.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-1.5 pb-4 border-b border-slate-100">
                    <div className="flex items-center justify-between gap-2">
                      <h2 className="text-xl font-bold tracking-tight text-slate-900">
                        Reset or Set Password
                      </h2>
                      <button
                        type="button"
                        onClick={() => switchTab('signin')}
                        className="text-xs font-semibold text-[#1B5832] hover:underline whitespace-nowrap shrink-0"
                      >
                        Back to Sign In
                      </button>
                    </div>
                    <p className="text-sm text-slate-500">
                      Enter your registered Course Rep email and we&apos;ll send a reset link to your inbox.
                    </p>
                  </div>
                )}

                {visibleError && (
                  <div
                    role="alert"
                    className="p-3.5 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl leading-relaxed"
                  >
                    {visibleError}
                  </div>
                )}

                {visibleNotice && (
                  <div
                    role="status"
                    className="p-3.5 text-xs font-medium text-[#1B5832] bg-[#EEF8F1] border border-[#CBE6D4] rounded-xl leading-relaxed"
                  >
                    {visibleNotice}
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="sr-only" aria-hidden="true">
                    <label htmlFor="rep-website">Website</label>
                    <input
                      id="rep-website"
                      name="website"
                      type="text"
                      tabIndex={-1}
                      autoComplete="off"
                      value={honeypot}
                      onChange={(e) => setHoneypot(e.target.value)}
                    />
                  </div>

                  <div>
                    <label htmlFor="rep-auth-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Email Address
                    </label>
                    <div className="relative">
                      <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        ref={emailInputRef}
                        id="rep-auth-email"
                        type="email"
                        required
                        maxLength={254}
                        autoComplete="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="rep@mouau.edu.ng"
                        className="w-full h-11 pl-10 pr-3.5 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1B5832] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white transition-colors"
                      />
                    </div>
                  </div>

                  {authTab !== 'reset' && (
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <label htmlFor="rep-auth-password" className="block text-xs font-semibold text-slate-700">
                          Password
                        </label>
                        <button
                          type="button"
                          onClick={() => switchTab('reset')}
                          className="text-xs font-medium text-[#1B5832] hover:underline"
                        >
                          Forgot password?
                        </button>
                      </div>
                      <div className="relative">
                        <input
                          id="rep-auth-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={6}
                          maxLength={128}
                          autoComplete="current-password"
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Enter your password"
                          className="w-full h-11 pl-3.5 pr-11 text-sm bg-slate-50/70 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1B5832] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>
                  )}

                  {authTab !== 'reset' && showOptionalVerification && (
                    <div className="p-4 bg-[#F6F9F7] border border-[#D4ECDC] rounded-xl space-y-3.5">
                      <div>
                        <label htmlFor="rep-reg-opt" className="block text-xs font-semibold text-slate-700 mb-1.5">
                          Registration Number
                        </label>
                        <input
                          id="rep-reg-opt"
                          type="text"
                          maxLength={40}
                          value={regNumber}
                          onChange={(e) => setRegNumber(e.target.value)}
                          placeholder="e.g., MOUAU/CMP/22/1042"
                          className="w-full h-10 px-3 text-xs font-mono uppercase bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#1B5832]"
                        />
                      </div>

                      <div>
                        <div className="flex items-center justify-between gap-2 mb-1.5">
                          <label htmlFor="rep-code-opt" className="text-xs font-semibold text-slate-700">
                            Access Code
                          </label>
                          <button
                            type="button"
                            disabled={isSendingRepCode || repCodeCooldownSec > 0}
                            onClick={handleRequestCourseRepCodeByEmail}
                            className="text-xs font-semibold text-[#1B5832] hover:underline disabled:opacity-60"
                          >
                            {isSendingRepCode
                              ? 'Sending...'
                              : repCodeCooldownSec > 0
                              ? `Resend (${repCodeCooldownSec}s)`
                              : 'Email My Code'}
                          </button>
                        </div>
                        <input
                          id="rep-code-opt"
                          type="text"
                          maxLength={12}
                          autoComplete="one-time-code"
                          value={accessCode}
                          onChange={(e) => setAccessCode(e.target.value)}
                          placeholder="4F9C-82A1"
                          className="w-full h-10 px-3 text-xs font-mono uppercase tracking-wider bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#1B5832]"
                        />
                        {repCodeFeedback && (
                          <p
                            className={`text-xs mt-1.5 leading-relaxed ${
                              repCodeFeedback.tone === 'success' ? 'text-[#1B5832]' : 'text-rose-700'
                            }`}
                          >
                            {repCodeFeedback.text}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <canvas ref={canvasRef} className="hidden" />
                        {capturedPhotoDataUrl ? (
                          <div className="space-y-2">
                            <img
                              src={capturedPhotoDataUrl}
                              alt="Verification snapshot"
                              className="w-full h-32 object-cover rounded-lg border border-slate-200"
                            />
                            <button
                              type="button"
                              onClick={handleOpenCamera}
                              className="w-full h-10 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                            >
                              Retake Photo
                            </button>
                          </div>
                        ) : cameraOpen ? (
                          <div className="space-y-2">
                            <video
                              ref={videoRef}
                              playsInline
                              muted
                              autoPlay
                              className="w-full h-40 object-cover rounded-lg bg-slate-900"
                            />
                            <div className="grid grid-cols-2 gap-2">
                              <button
                                type="button"
                                onClick={handleSnapPhoto}
                                className="h-10 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors"
                              >
                                Snap Photo
                              </button>
                              <button
                                type="button"
                                onClick={stopCameraStream}
                                className="h-10 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            disabled={cameraStarting}
                            onClick={handleOpenCamera}
                            className="w-full h-10 inline-flex items-center justify-center gap-2 text-xs font-semibold text-slate-700 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
                          >
                            <Camera className="w-4 h-4 text-[#1B5832]" />
                            <span>{cameraStarting ? 'Opening Camera...' : 'Snap Verification Photo'}</span>
                          </button>
                        )}
                        {cameraError && (
                          <p className="text-xs text-rose-700 leading-relaxed">{cameraError}</p>
                        )}
                      </div>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={isSigningIn || (authTab === 'signin' && signInLockSec > 0)}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-60"
                  >
                    {signInLockSec > 0 && authTab === 'signin' ? (
                      <span>Wait {signInLockSec}s to Retry</span>
                    ) : isSigningIn ? (
                      <>
                        <ModernLoader className="w-4 h-4" />
                        <span>{authTab === 'reset' ? 'Sending Link...' : 'Signing In...'}</span>
                      </>
                    ) : (
                      <>
                        <span>{authTab === 'reset' ? 'Send Reset / Setup Link' : 'Sign In'}</span>
                        <ArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {authTab !== 'reset' && (
                  <>
                    <div className="relative flex items-center">
                      <div className="flex-grow border-t border-slate-200" />
                      <span className="shrink-0 mx-3 text-xs text-slate-400">or</span>
                      <div className="flex-grow border-t border-slate-200" />
                    </div>

                    <button
                      type="button"
                      onClick={handleGoogleClick}
                      disabled={isSigningIn}
                      className="w-full h-11 inline-flex items-center justify-center gap-2.5 px-4 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors disabled:opacity-60"
                    >
                      <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                        <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z" />
                        <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z" />
                        <path fill="#FBBC05" d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z" />
                        <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z" />
                      </svg>
                      <span>Continue with Google</span>
                    </button>

                    <div className="pt-3 border-t border-slate-100 text-center">
                      <button
                        type="button"
                        onClick={() => {
                          setShowOptionalVerification((v) => {
                            const next = !v;
                            if (!next) stopCameraStream();
                            return next;
                          });
                        }}
                        className="text-xs font-medium text-slate-500 hover:text-[#1B5832] transition-colors"
                      >
                        {showOptionalVerification ? 'Hide access code check' : 'Have an access code already?'}
                      </button>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FBF9] text-slate-900 flex flex-col">
      {/* Top Mint Hero & Embedded Login */}
      <div className="bg-[#EEF8F1] border-b border-[#DCEEE2]">
        {/* Top Bar: Strict 3-Zone Contract */}
        <header className="max-w-7xl mx-auto px-4 sm:px-8 h-16 sm:h-20 flex items-center justify-between gap-6 sm:gap-8">
          <a
            href="#top"
            className="inline-flex items-center gap-2.5 text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            <MouauLogo size="md" />
            <span>MOUAU Scholara</span>
          </a>

          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600">
            <a
              href="#all-courses"
              className="hover:text-[#1B5832] transition-colors whitespace-nowrap shrink-0"
            >
              Courses
            </a>
            <a
              href="#study-tools"
              className="hover:text-[#1B5832] transition-colors whitespace-nowrap shrink-0"
            >
              Study Tools
            </a>
            <button
              type="button"
              onClick={() => handleRoleChange('course_rep')}
              className="hover:text-[#1B5832] transition-colors whitespace-nowrap shrink-0"
            >
              Course Rep
            </button>
          </nav>

          <div className="flex items-center gap-2 shrink-0">
            <PWAInstallButton compact label="Install App" />
            <button
              type="button"
              onClick={() => focusLoginCard('signin')}
              className="px-4 sm:px-5 py-2 text-sm font-semibold text-white bg-[#1B5832] hover:bg-[#144426] rounded-xl transition-colors whitespace-nowrap shrink-0"
            >
              Sign In
            </button>
          </div>
        </header>

        {/* Balanced 2-Column Hero */}
        <section id="top" className="max-w-7xl mx-auto px-4 sm:px-8 pt-6 pb-12 sm:pt-10 sm:pb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start xl:items-center">
            {/* Left Value Proposition & Framed Campus Showcase */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-4">
                <p className="text-sm font-medium text-[#1B5832]">
                  Michael Okpara University of Agriculture, Umudike
                </p>

                <h1
                  className="text-[2rem] sm:text-[2.75rem] xl:text-[3.25rem] font-bold text-slate-900 leading-[1.1] tracking-tight max-w-2xl"
                  style={{ textWrap: 'balance' }}
                >
                  Your complete study workspace for every MOUAU course.
                </h1>

                <p className="text-[15px] sm:text-base text-slate-600 leading-relaxed max-w-xl">
                  Structured lecture modules, class notes and assignments from your course rep, timed CBT mock exams, QR attendance, and a 5.0 CGPA planner built for all 11 colleges and SGS.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-4">
                <a
                  href="#all-courses"
                  className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Browse Courses</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#study-tools"
                  className="inline-flex items-center gap-1.5 py-2.5 text-sm font-semibold text-[#1B5832] hover:underline underline-offset-4 transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Explore study tools</span>
                </a>
              </div>

              {/* Grounded Editorial Media Card (Desktop) */}
              <div className="hidden lg:block pt-2">
                <div className="relative rounded-2xl overflow-hidden aspect-[16/7] bg-[#D7ECE0] border border-white/80 shadow-[0_14px_32px_-20px_rgba(27,88,50,0.28)]">
                  <img
                    src={heroStudentImg}
                    alt="MOUAU student studying course materials on a laptop"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover object-top"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#0D2E1A]/85 via-[#0D2E1A]/30 to-transparent" />
                  <div className="absolute bottom-0 inset-x-0 px-6 py-4 flex items-center gap-8 text-white">
                    <div>
                      <p className="text-xl font-bold leading-none tabular-nums">11</p>
                      <p className="text-xs text-[#DCEEE2] mt-1">Colleges &amp; SGS</p>
                    </div>
                    <div className="w-px h-8 bg-white/25" aria-hidden="true" />
                    <div>
                      <p className="text-xl font-bold leading-none tabular-nums">{ALL_MOUAU_COURSES.length}</p>
                      <p className="text-xs text-[#DCEEE2] mt-1">Catalog Courses</p>
                    </div>
                    <div className="w-px h-8 bg-white/25" aria-hidden="true" />
                    <div>
                      <p className="text-xl font-bold leading-none tabular-nums">5.0</p>
                      <p className="text-xs text-[#DCEEE2] mt-1">CGPA Scale</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Student Sign-In / Sign-Up Card */}
            <div
              id="student-auth-card"
              className="lg:col-span-5 w-full max-w-md mx-auto lg:ml-auto lg:mr-0 bg-white border border-[#D4ECDC] rounded-2xl p-6 sm:p-7 shadow-[0_18px_40px_-20px_rgba(27,88,50,0.2)] space-y-5"
            >
              {authTab !== 'reset' ? (
                <div className="space-y-4">
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold tracking-tight text-slate-900">
                      {authTab === 'signin' ? 'Student Sign In' : 'Create Student Account'}
                    </h2>
                    <p className="text-xs sm:text-[13px] text-slate-500">
                      {authTab === 'signin'
                        ? 'Continue to your courses, saved notes, and study tracker.'
                        : 'Set up your personal MOUAU Scholara workspace in seconds.'}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-1 p-1 bg-[#EEF8F1] rounded-xl">
                    <button
                      type="button"
                      onClick={() => switchTab('signin')}
                      className={`h-9 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        authTab === 'signin'
                          ? 'bg-white text-[#1B5832] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Sign In
                    </button>
                    <button
                      type="button"
                      onClick={() => switchTab('signup')}
                      className={`h-9 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap ${
                        authTab === 'signup'
                          ? 'bg-white text-[#1B5832] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      Create Account
                    </button>
                  </div>
                </div>
              ) : (
                <div className="space-y-1.5 border-b border-slate-100 pb-4">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 text-base font-bold text-slate-900">
                      <KeyRound className="w-4 h-4 text-[#1B5832]" />
                      <span>Reset Password</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => switchTab('signin')}
                      className="text-xs font-semibold text-[#1B5832] hover:underline whitespace-nowrap shrink-0"
                    >
                      Back to Sign In
                    </button>
                  </div>
                  <p className="text-xs text-slate-500">
                    Enter your registered email and we&apos;ll send a reset link.
                  </p>
                </div>
              )}

              {visibleError && (
                <div
                  role="alert"
                  className="p-3 text-xs font-medium text-rose-800 bg-rose-50 border border-rose-200 rounded-xl leading-relaxed"
                >
                  {visibleError}
                </div>
              )}

              {visibleNotice && (
                <div
                  role="status"
                  className="p-3 text-xs font-medium text-[#1B5832] bg-[#EEF8F1] border border-[#CBE6D4] rounded-xl leading-relaxed"
                >
                  {visibleNotice}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-3.5">
                <div className="sr-only" aria-hidden="true">
                  <label htmlFor="student-website">Website</label>
                  <input
                    id="student-website"
                    name="website"
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                  />
                </div>

                {authTab === 'signup' && (
                  <div>
                    <label htmlFor="auth-fullname" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Full Name
                    </label>
                    <input
                      id="auth-fullname"
                      type="text"
                      required
                      maxLength={120}
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g., Chinedu Okafor"
                      className="w-full h-11 px-3.5 text-sm bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1B5832] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white transition-colors"
                    />
                  </div>
                )}

                <div>
                  <label htmlFor="auth-email" className="block text-xs font-semibold text-slate-700 mb-1.5">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      ref={emailInputRef}
                      id="auth-email"
                      type="email"
                      required
                      maxLength={254}
                      autoComplete="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="student@mouau.edu.ng"
                      className="w-full h-11 pl-10 pr-3.5 text-sm bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1B5832] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white transition-colors"
                    />
                  </div>
                </div>

                {authTab !== 'reset' && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label htmlFor="auth-password" className="block text-xs font-semibold text-slate-700">
                        Password
                      </label>
                      {authTab === 'signin' && (
                        <button
                          type="button"
                          onClick={() => switchTab('reset')}
                          className="text-xs font-medium text-[#1B5832] hover:underline"
                        >
                          Forgot password?
                        </button>
                      )}
                    </div>
                    <div className="relative">
                      <input
                        id="auth-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={authTab === 'signup' ? 10 : 6}
                        maxLength={128}
                        autoComplete={authTab === 'signin' ? 'current-password' : 'new-password'}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder={
                          authTab === 'signup'
                            ? 'At least 10 characters (mixed)'
                            : 'Enter your password'
                        }
                        className="w-full h-11 pl-3.5 pr-11 text-sm bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1B5832] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 transition-colors"
                      >
                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                      </button>
                    </div>
                    {signupPasswordEval && password.length > 0 && (
                      <div className="mt-2 space-y-1">
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4].map((step) => (
                            <span
                              key={step}
                              className={`h-1 flex-1 rounded-full transition-colors ${
                                signupPasswordEval.score >= step
                                  ? signupPasswordEval.score >= 4
                                    ? 'bg-[#1B5832]'
                                    : signupPasswordEval.score === 3
                                    ? 'bg-[#309255]'
                                    : signupPasswordEval.score === 2
                                    ? 'bg-amber-500'
                                    : 'bg-rose-500'
                                  : 'bg-slate-200'
                              }`}
                            />
                          ))}
                        </div>
                        <p className="text-[11px] text-slate-500">
                          Strength: <span className="font-semibold text-slate-700">{signupPasswordEval.label}</span>
                          {!signupPasswordEval.valid && signupPasswordEval.error
                            ? ` — ${signupPasswordEval.error}`
                            : ''}
                        </p>
                      </div>
                    )}
                  </div>
                )}

                {authTab === 'signup' && (
                  <div>
                    <label htmlFor="auth-confirm-password" className="block text-xs font-semibold text-slate-700 mb-1.5">
                      Confirm Password
                    </label>
                    <input
                      id="auth-confirm-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={10}
                      maxLength={128}
                      autoComplete="new-password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="Re-enter your password"
                      className="w-full h-11 px-3.5 text-sm bg-slate-50/80 border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1B5832] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white transition-colors"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSigningIn || (authTab === 'signin' && signInLockSec > 0)}
                  className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-60"
                >
                  {signInLockSec > 0 && authTab === 'signin' ? (
                    <span>Wait {signInLockSec}s to Retry</span>
                  ) : isSigningIn ? (
                    <>
                      <ModernLoader className="w-4 h-4" />
                      <span>
                        {authTab === 'signup'
                          ? 'Creating Account...'
                          : authTab === 'reset'
                          ? 'Sending Reset Link...'
                          : 'Signing In...'}
                      </span>
                    </>
                  ) : (
                    <>
                      <span>
                        {authTab === 'signup'
                          ? 'Create Student Account'
                          : authTab === 'reset'
                          ? 'Send Reset Email'
                          : 'Sign In'}
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </>
                  )}
                </button>
              </form>

              {authTab !== 'reset' && (
                <>
                  <div className="relative flex items-center">
                    <div className="flex-grow border-t border-slate-200" />
                    <span className="shrink-0 mx-3 text-xs text-slate-400">or</span>
                    <div className="flex-grow border-t border-slate-200" />
                  </div>

                  <button
                    type="button"
                    onClick={handleGoogleClick}
                    disabled={isSigningIn}
                    className="w-full h-11 inline-flex items-center justify-center gap-2.5 px-4 text-sm font-medium text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors disabled:opacity-60"
                  >
                    <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                      <path
                        fill="#4285F4"
                        d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                      />
                      <path
                        fill="#34A853"
                        d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                      />
                      <path
                        fill="#FBBC05"
                        d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                      />
                      <path
                        fill="#EA4335"
                        d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                      />
                    </svg>
                    <span>Continue with Google</span>
                  </button>

                  <div className="pt-3 border-t border-slate-100 text-center">
                    <button
                      type="button"
                      onClick={() => handleRoleChange('course_rep')}
                      className="text-xs font-medium text-slate-500 hover:text-[#1B5832] transition-colors inline-flex items-center gap-1"
                    >
                      <span>Course Rep? Open Course Rep Portal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </section>
      </div>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-8 py-14 sm:py-20 space-y-20">
        {/* Editorial Numbered Study Tools Overview */}
        <section id="study-tools" className="space-y-8">
          <div className="max-w-2xl space-y-2">
            <p className="text-sm font-medium text-[#1B5832]">Inside the workspace</p>
            <h2
              className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900"
              style={{ textWrap: 'balance' }}
            >
              Everything needed for lectures, revision, and semester planning.
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-8 gap-y-8">
            {WORKSPACE_CAPABILITIES.map((cap) => (
              <div key={cap.index} className="pt-4 border-t border-[#D4ECDC] space-y-2">
                <span className="block text-xs font-mono font-semibold text-[#1B5832] tabular-nums">
                  {cap.index}
                </span>
                <h3 className="text-base font-semibold text-slate-900 leading-snug">
                  {cap.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Course Catalog Preview */}
        <section id="all-courses" className="space-y-6">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="space-y-1.5">
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                Explore MOUAU Courses
              </h2>
              <p className="text-sm text-slate-500 flex flex-wrap items-center gap-2">
                <span>11 Colleges &amp; SGS</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">{ALL_MOUAU_COURSES.length} catalog courses</span>
              </p>
            </div>

            <div className="relative w-full md:w-80">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={courseSearch}
                onChange={(e) => setCourseSearch(e.target.value)}
                placeholder="Search course code or title..."
                aria-label="Search MOUAU courses"
                className="w-full h-11 pl-10 pr-10 text-sm bg-white border border-slate-200 rounded-xl text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#1B5832] focus:ring-2 focus:ring-[#1B5832]/15 transition-colors"
              />
              {courseSearch.trim().length > 0 && (
                <button
                  type="button"
                  onClick={() => setCourseSearch('')}
                  aria-label="Clear course search"
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 w-8 h-8 rounded-lg inline-flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Horizontal College Filter Strip */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollFilters(-1)}
              aria-label="Scroll colleges left"
              className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#1B5832] hover:border-[#226E3F]/40 flex items-center justify-center shrink-0 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div
              ref={filterScrollRef}
              className="flex-1 min-w-0 flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5"
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedCollegeId('ALL');
                  setShowAllCourses(false);
                }}
                title={`All ${ALL_MOUAU_COURSES.length} courses across 11 Colleges and SGS`}
                className={`h-9 px-3.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                  selectedCollegeId === 'ALL'
                    ? 'bg-[#1B5832] text-white'
                    : 'bg-white border border-slate-200 text-slate-700 hover:border-[#226E3F]/45 hover:text-[#1B5832]'
                }`}
              >
                All ({ALL_MOUAU_COURSES.length})
              </button>

              {MOUAU_COLLEGES.map((col) => {
                const active = selectedCollegeId === col.id;
                return (
                  <button
                    key={col.id}
                    type="button"
                    onClick={() => {
                      setSelectedCollegeId(col.id);
                      setShowAllCourses(false);
                    }}
                    title={`${col.name} — ${col.courses.length} courses`}
                    className={`h-9 px-3.5 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 tabular-nums ${
                      active
                        ? 'bg-[#1B5832] text-white'
                        : 'bg-white border border-slate-200 text-slate-700 hover:border-[#226E3F]/45 hover:text-[#1B5832]'
                    }`}
                  >
                    {col.acronym} ({col.courses.length})
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              onClick={() => scrollFilters(1)}
              aria-label="Scroll colleges right"
              className="w-9 h-9 rounded-lg bg-white border border-slate-200 text-slate-600 hover:text-[#1B5832] hover:border-[#226E3F]/40 flex items-center justify-center shrink-0 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Course Preview Cards */}
          {displayedCourses.length === 0 ? (
            <div className="bg-white border border-[#D4ECDC] rounded-2xl p-10 text-center space-y-2">
              <p className="text-sm font-semibold text-slate-900">
                No courses matched &ldquo;{courseSearch}&rdquo;
              </p>
              <p className="text-xs text-slate-600">
                Try searching for STA 111, PHY 114, MTH 112, or sign in to add any custom departmental course.
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {displayedCourses.map((course) => (
                <article
                  key={course.code}
                  className="group bg-white border border-slate-200/90 hover:border-[#226E3F]/45 rounded-2xl overflow-hidden transition-colors flex flex-col"
                >
                  <div className="aspect-[16/10] w-full bg-[#EEF8F1] overflow-hidden">
                    <img
                      src={getCourseCoverImage(course)}
                      alt={`${course.code} ${course.title}`}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
                    />
                  </div>

                  <div className="p-5 flex-1 flex flex-col gap-3">
                    <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                      <span className="font-medium text-[#1B5832] truncate">
                        {course.department} · {course.collegeId}
                      </span>
                      <span className="font-mono shrink-0 tabular-nums">{course.level}</span>
                    </div>

                    <h3 className="text-[15px] font-semibold text-slate-900 leading-snug line-clamp-2">
                      {course.code} — {course.title}
                    </h3>

                    <div className="flex items-center gap-4 text-xs text-slate-500 tabular-nums">
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 text-[#226E3F]" />
                        <span>{course.topics.length} Modules</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <Layers className="w-3.5 h-3.5 text-[#226E3F]" />
                        <span>{course.units} Units</span>
                      </span>
                    </div>

                    <div className="mt-auto pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                      <span className="text-xs text-slate-500">{course.semester}</span>
                      <button
                        type="button"
                        onClick={() => focusLoginCard('signin')}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#1B5832] hover:underline underline-offset-4 whitespace-nowrap"
                      >
                        <span>Open Course</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}

          {filteredCourses.length > 6 && courseSearch.trim().length === 0 && (
            <div className="flex justify-center pt-2">
              <button
                type="button"
                onClick={() => setShowAllCourses((v) => !v)}
                className="px-6 py-2.5 text-sm font-semibold text-[#1B5832] bg-white hover:bg-[#EEF8F1] border border-[#CBE6D4] rounded-xl transition-colors"
              >
                {showAllCourses
                  ? 'Show Fewer Courses'
                  : `View All ${filteredCourses.length} Courses`}
              </button>
            </div>
          )}
        </section>

        {/* Bottom CTA Strip */}
        <section className="bg-[#1B5832] text-white rounded-2xl p-7 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <h2
              className="text-xl sm:text-2xl font-bold tracking-tight leading-snug"
              style={{ textWrap: 'balance' }}
            >
              Ready to organize your semester?
            </h2>
            <p className="text-sm text-[#DCEEE2] leading-relaxed">
              Create your free student account to save lecture modules, track attendance, view class notes, and prepare for exams.
            </p>
          </div>

          <button
            type="button"
            onClick={() => focusLoginCard('signup')}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-white hover:bg-[#EEF8F1] text-[#1B5832] rounded-xl transition-colors whitespace-nowrap shrink-0"
          >
            <span>Create Student Account</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </section>
      </main>

      {/* Quiet Footer */}
      <footer className="border-t border-[#DCEEE2] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex items-center gap-2.5">
            <MouauLogo size="sm" />
            <span className="font-semibold text-slate-800">MOUAU Scholara</span>
            <span aria-hidden="true">·</span>
            <span>Umudike, Abia State</span>
          </div>

          <div className="flex flex-wrap items-center gap-5 font-medium text-slate-600">
            <a href="#all-courses" className="hover:text-[#1B5832] transition-colors">
              Courses
            </a>
            <a href="#study-tools" className="hover:text-[#1B5832] transition-colors">
              Study Tools
            </a>
            <button
              type="button"
              onClick={() => focusLoginCard('signin')}
              className="hover:text-[#1B5832] transition-colors"
            >
              Student Login
            </button>
            <a href="/download" className="hover:text-[#1B5832] transition-colors">
              Download App
            </a>
            <button
              type="button"
              onClick={() => handleRoleChange('course_rep')}
              className="hover:text-[#1B5832] transition-colors"
            >
              Course Rep Portal
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
};
