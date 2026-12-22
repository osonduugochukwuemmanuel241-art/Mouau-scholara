import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ActionCodeSettings,
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  ArrowRight,
  BookOpen,
  Bot,
  Calculator,
  CheckCircle2,
  ChevronLeft,
  FileText,
  GraduationCap,
  ImagePlus,
  LayoutDashboard,
  Library,
  LogOut,
  MailCheck,
  Megaphone,
  Menu,
  Moon,
  NotebookPen,
  QrCode,
  RefreshCw,
  Settings2,
  Sun,
  Upload,
  X,
} from 'lucide-react';
import { AiTutorSection } from './components/AiTutorSection';
import { AnnouncementsSection, ClassAnnouncementInput } from './components/AnnouncementsSection';
import { AppDownloadPage } from './components/AppDownloadPage';
import { AssignmentsSection } from './components/AssignmentsSection';
import { AttendanceCheckInPage } from './components/AttendanceCheckInPage';
import { AttendanceScannerSection } from './components/AttendanceScannerSection';
import { AttendanceSection } from './components/AttendanceSection';
import { CourseRepPasswordSetupScreen } from './components/CourseRepPasswordSetupScreen';
import { CourseSidebar } from './components/CourseSidebar';
import { DashboardOverview } from './components/DashboardOverview';
import { ModernLoader, ModernPageLoader } from './components/ModernLoader';
import { MouauLogo } from './components/MouauLogo';
import { OfflineIndicator } from './components/OfflineIndicator';
import { ProfileSetupModal } from './components/ProfileSetupModal';
import { PWAInstallButton } from './components/PWAInstallButton';
import { SchoolAssignmentInput, SchoolAssignmentsSection } from './components/SchoolAssignmentsSection';
import { SchoolNoteInput, SchoolNotesSection } from './components/SchoolNotesSection';
import { useTheme } from './hooks/useTheme';
import { reassembleChunksToBlob } from './lib/noteAttachments';
import { SolutionWorkspace } from './components/SolutionWorkspace';
import {
  CourseRepSignInVerification,
  StudentLoginScreen,
} from './components/StudentLoginScreen';
import { StudyHubSection, StudyHubTab } from './components/StudyHubSection';
import { TeachingsSection } from './components/TeachingsSection';
import { TodayLearningPlanCard } from './components/TodayLearningPlanCard';
import {
  ACADEMIC_LEVELS,
  ALL_MOUAU_COURSES,
  MOUAU_COLLEGES,
  MouauCollege,
  MouauCourse,
  OUTPUT_MODES,
} from './data/mouauCatalog';
import { CourseAssignmentSheet } from './data/courseAssignments';
import {
  auth,
  buildCourseRepLoginUrl,
  CourseRepAuthProvisionStatus,
  db,
  ensureFirestoreOnline,
  getDocWithRetry,
  googleProvider,
  handleFirestoreActionError,
  handleFirestoreError,
  handleFirestoreListenerError,
  isAuthDbTimeoutError,
  isFirestoreOfflineError,
  OperationType,
  provisionCourseRepAuthAccount,
  sanitizeDocId,
  sendCourseRepPasswordSetupEmail,
  signOutSafely,
  testFirestoreConnection,
  toUserFriendlyError,
} from './lib/firebase';
import {
  cleanCourseRepDisplayName,
  computeCourseRepKey,
  generateCourseRepSecret,
  isValidCourseRepEmail,
  normalizeCourseRepEmail,
  normalizeCourseRepMatric,
  normalizeCourseRepName,
  ParsedBulkCourseRepEntry,
} from './lib/courseRepCode';
import {
  AcademicLevel,
  AcademicSolution,
  AttachmentData,
  AttendanceAdmin,
  AttendanceRecord,
  AttendanceSession,
  CbtAttempt,
  CbtQuestion,
  ClassAnnouncement,
  CourseEnrollment,
  CourseLecture,
  CourseRepGateConfig,
  CourseRepSettings,
  CourseRepVerification,
  FlashcardDeck,
  FlashcardItem,
  FollowUpMessage,
  GeneratedLecture,
  GpaCourseRow,
  GpaRecord,
  OutputMode,
  RegisteredCourseRep,
  RegisteredUserEntry,
  SchoolAssignment,
  SchoolNote,
  SemesterName,
  StudentAssignment,
  StudentProfile,
  TimetableItem,
  UserPortalRole,
} from './types/academic';

const PRIMARY_ATTENDANCE_ADMIN_EMAIL = 'osonduugochukwuemmanuel241@gmail.com';

function toMillis(ts: unknown): number {
  if (!ts) return 0;
  if (typeof ts === 'object' && ts !== null && 'toMillis' in ts) {
    return (ts as { toMillis: () => number }).toMillis();
  }
  return 0;
}

function getLocalDateKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function getYesterdayDateKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return getLocalDateKey(d);
}

function formatFirebaseAuthError(err: unknown, fallback: string): string {
  if (isAuthDbTimeoutError(err)) {
    return 'Browser storage timed out while updating your session. Please refresh the page and try again.';
  }
  const code =
    typeof err === 'object' && err !== null && 'code' in err
      ? String((err as { code?: unknown }).code || '')
      : '';
  switch (code) {
    case 'auth/invalid-credential':
    case 'auth/wrong-password':
    case 'auth/user-not-found':
      return 'Incorrect email or password. Please check your details or use Forgot password.';
    case 'auth/email-already-in-use':
      return 'An account with this email already exists. Switch to Sign In or Continue with Google.';
    case 'auth/weak-password':
      return 'Password is too weak. Use at least 10 characters with mixed letters, numbers, or symbols.';
    case 'auth/invalid-email':
      return 'Please enter a valid email address.';
    case 'auth/too-many-requests':
      return 'Too many attempts. Please wait a few minutes before trying again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in popup was closed before finishing.';
    case 'auth/account-exists-with-different-credential':
      return 'This email is linked to another sign-in method. Try Google Sign-In or reset your password.';
    case 'auth/operation-not-allowed':
      return 'Email/Password sign-in is currently unavailable. Please use Continue with Google.';
    default:
      return toUserFriendlyError(err, fallback);
  }
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [isSigningIn, setIsSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationMethod, setVerificationMethod] = useState<'otp' | 'link'>('otp');
  const [verificationCooldownSec, setVerificationCooldownSec] = useState(0);
  const [isVerifyingCode, setIsVerifyingCode] = useState(false);
  const [isSendingCode, setIsSendingCode] = useState(false);
  const [verificationFeedback, setVerificationFeedback] = useState<{
    tone: 'info' | 'error';
    text: string;
  } | null>(null);
  const lastAuthUidRef = useRef<string | null>(null);

  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const profileRef = useRef<StudentProfile | null>(null);
  profileRef.current = profile;
  const [profileLoading, setProfileLoading] = useState(false);
  const [profileLoadError, setProfileLoadError] = useState<string | null>(null);
  const [profileReloadNonce, setProfileReloadNonce] = useState(0);
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);

  const initialPortalRole = useMemo<UserPortalRole>(() => {
    if (typeof window === 'undefined') return 'student';
    const params = new URLSearchParams(window.location.search);
    return params.get('portal') === 'courserep' || params.get('rep') === '1'
      ? 'course_rep'
      : 'student';
  }, []);

  const [showDownloadPage, setShowDownloadPage] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    const params = new URLSearchParams(window.location.search);
    const normalizedPath = window.location.pathname.replace(/\/+$/, '');
    return normalizedPath === '/download' || params.get('download') === '1';
  });

  const attendanceScanParams = useMemo(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    if (params.get('attendance') !== '1') return null;
    return {
      session: (params.get('session') || '').trim(),
      code: (params.get('code') || '').trim(),
      title: (params.get('title') || '').trim(),
      venue: (params.get('venue') || '').trim(),
      lecturer: (params.get('lecturer') || '').trim(),
      t: (params.get('t') || '').trim(),
    };
  }, []);

  const [passwordResetOobCode, setPasswordResetOobCode] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    const oobCode = (params.get('oobCode') || '').trim();
    return mode === 'resetPassword' && oobCode ? oobCode : null;
  });

  const [portalRedirectOverride, setPortalRedirectOverride] = useState<{
    portalRole: UserPortalRole;
    email?: string;
    notice?: string;
    openResetTab?: boolean;
    nonce: number;
  } | null>(null);

  const [enrollments, setEnrollments] = useState<CourseEnrollment[]>([]);
  const [assignments, setAssignments] = useState<StudentAssignment[]>([]);
  const [followUps, setFollowUps] = useState<FollowUpMessage[]>([]);
  const [lectures, setLectures] = useState<CourseLecture[]>([]);
  const [cbtAttempts, setCbtAttempts] = useState<CbtAttempt[]>([]);
  const [gpaRecords, setGpaRecords] = useState<GpaRecord[]>([]);
  const [flashcardDecks, setFlashcardDecks] = useState<FlashcardDeck[]>([]);
  const [timetableItems, setTimetableItems] = useState<TimetableItem[]>([]);
  const [attendanceSessions, setAttendanceSessions] = useState<AttendanceSession[]>([]);
  const [selectedAttendanceSessionId, setSelectedAttendanceSessionId] = useState<string | null>(
    null
  );
  const [attendanceRecords, setAttendanceRecords] = useState<AttendanceRecord[]>([]);
  const [attendanceAdmins, setAttendanceAdmins] = useState<AttendanceAdmin[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<RegisteredUserEntry[]>([]);
  const [hasDelegatedAdminAccess, setHasDelegatedAdminAccess] = useState(false);
  const [sessionRoleView, setSessionRoleView] = useState<UserPortalRole | null>(() =>
    initialPortalRole === 'course_rep' ? 'course_rep' : null
  );
  const sessionRoleViewRef = useRef<UserPortalRole | null>(sessionRoleView);
  sessionRoleViewRef.current = sessionRoleView;
  const [pendingCourseRepData, setPendingCourseRepData] = useState<{
    matricNumber: string;
    accessCode: string;
    photoDataUrl: string;
  } | null>(null);
  const [courseRepRecord, setCourseRepRecord] = useState<CourseRepVerification | null>(null);
  const [courseRepSettings, setCourseRepSettings] = useState<CourseRepSettings | null>(null);
  const [courseRepGate, setCourseRepGate] = useState<CourseRepGateConfig | null>(null);
  const [registeredCourseReps, setRegisteredCourseReps] = useState<RegisteredCourseRep[]>([]);
  const [verifiedCourseReps, setVerifiedCourseReps] = useState<CourseRepVerification[]>([]);
  const [courseRepVerificationError, setCourseRepVerificationError] = useState<string | null>(null);
  const verifyingCourseRepRef = useRef(false);

  const { isDark, toggleTheme } = useTheme();
  const [schoolNotes, setSchoolNotes] = useState<SchoolNote[]>([]);
  const [schoolAssignments, setSchoolAssignments] = useState<SchoolAssignment[]>([]);
  const [classAnnouncements, setClassAnnouncements] = useState<ClassAnnouncement[]>([]);
  const [loadingSchoolNotes, setLoadingSchoolNotes] = useState(false);
  const [loadingSchoolAssignments, setLoadingSchoolAssignments] = useState(false);
  const [loadingAnnouncements, setLoadingAnnouncements] = useState(false);
  const [assignmentsTab, setAssignmentsTab] = useState<'school' | 'personal'>('school');

  const [activeView, setActiveView] = useState<
    'dashboard' | 'teachings' | 'notes' | 'announcements' | 'ai' | 'hub' | 'solver' | 'assignments' | 'attendance'
  >(() => {
    if (typeof window === 'undefined') return 'dashboard';
    const viewParam = new URLSearchParams(window.location.search).get('view');
    const allowed = new Set([
      'dashboard',
      'teachings',
      'notes',
      'announcements',
      'ai',
      'hub',
      'solver',
      'assignments',
      'attendance',
    ]);
    if (viewParam && allowed.has(viewParam)) {
      return viewParam as
        | 'dashboard'
        | 'teachings'
        | 'notes'
        | 'announcements'
        | 'ai'
        | 'hub'
        | 'solver'
        | 'assignments'
        | 'attendance';
    }
    return 'dashboard';
  });
  const [showCoursesDrawer, setShowCoursesDrawer] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  useEffect(() => {
    if (!mobileSidebarOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileSidebarOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mobileSidebarOpen]);
  const [hubTab, setHubTab] = useState<StudyHubTab>(() => {
    if (typeof window === 'undefined') return 'cbt';
    const tabParam = new URLSearchParams(window.location.search).get('tab');
    if (
      tabParam === 'cbt' ||
      tabParam === 'gpa' ||
      tabParam === 'flashcards' ||
      tabParam === 'timetable'
    ) {
      return tabParam;
    }
    return 'cbt';
  });

  // Solver composer state
  const defaultCollege = MOUAU_COLLEGES[1]; // CEET
  const defaultCourse = defaultCollege.courses[0];
  const [collegeId, setCollegeId] = useState<string>(defaultCollege.id);
  const [department, setDepartment] = useState<string>(defaultCourse.department);
  const [courseCode, setCourseCode] = useState<string>(defaultCourse.code);
  const [courseTitle, setCourseTitle] = useState<string>(defaultCourse.title);
  const [level, setLevel] = useState<AcademicLevel>(defaultCourse.level);
  const [mode, setMode] = useState<OutputMode>(defaultCourse.defaultMode);
  const [dueDate, setDueDate] = useState<string>('');
  const [question, setQuestion] = useState<string>(defaultCourse.samplePrompt);
  const [attachment, setAttachment] = useState<AttachmentData | null>(null);

  const [isSolving, setIsSolving] = useState(false);
  const [solvingAssignmentId, setSolvingAssignmentId] = useState<string | null>(null);
  const [solveError, setSolveError] = useState<string | null>(null);
  const [activeAssignmentId, setActiveAssignmentId] = useState<string | null>(null);
  const [isAskingFollowUp, setIsAskingFollowUp] = useState(false);
  const [followUpError, setFollowUpError] = useState<string | null>(null);

  const [activeLectureId, setActiveLectureId] = useState<string | null>(null);
  const [isGeneratingLecture, setIsGeneratingLecture] = useState(false);
  const [teachError, setTeachError] = useState<string | null>(null);
  const [batchLectureProgress, setBatchLectureProgress] = useState<{
    active: boolean;
    currentIndex: number;
    total: number;
    currentTopic: string;
    completedCount: number;
  } | null>(null);
  const batchCancelRef = useRef(false);
  const batchAbortRef = useRef<AbortController | null>(null);
  const [isCheckingIn, setIsCheckingIn] = useState(false);
  const [requestedModuleJump, setRequestedModuleJump] = useState<{
    courseCode: string;
    moduleIndex: number;
    nonce: number;
  } | null>(null);

  const activeAssignment = useMemo(
    () => assignments.find((a) => a.id === activeAssignmentId) ?? null,
    [assignments, activeAssignmentId]
  );

  const activeCollege = useMemo(
    () => MOUAU_COLLEGES.find((c) => c.id === collegeId) ?? MOUAU_COLLEGES[0],
    [collegeId]
  );

  const todayKey = getLocalDateKey();
  const yesterdayKey = getYesterdayDateKey();
  const studiedToday = profile?.lastStudyDate === todayKey;
  const isStreakAlive =
    profile?.lastStudyDate === todayKey || profile?.lastStudyDate === yesterdayKey;
  const effectiveStreak = isStreakAlive ? profile?.currentStreak || 0 : 0;
  const longestStreak = Math.max(profile?.longestStreak || 0, effectiveStreak);

  const isPrimaryOwner = useMemo(
    () =>
      Boolean(
        user?.email &&
          isEmailVerified &&
          user.email.trim().toLowerCase() === PRIMARY_ATTENDANCE_ADMIN_EMAIL
      ),
    [user?.email, isEmailVerified]
  );

  const isCourseRepPassValid = useMemo(() => {
    if (!courseRepRecord || !courseRepRecord.cameraVerified || !courseRepRecord.repKey) {
      return false;
    }
    if (
      courseRepSettings &&
      courseRepRecord.secretVersion !== courseRepSettings.secretVersion
    ) {
      return false;
    }
    const updatedMs = toMillis(courseRepRecord.updatedAt);
    const grantHours = courseRepRecord.grantHours || courseRepSettings?.grantHours || 24;
    if (updatedMs > 0 && Date.now() >= updatedMs + grantHours * 3600 * 1000) {
      return false;
    }
    return true;
  }, [courseRepRecord, courseRepSettings]);

  const isStaffCoordinator = isPrimaryOwner || hasDelegatedAdminAccess;

  const hasVerifiedAttendanceAdminInDb =
    isStaffCoordinator || isCourseRepPassValid;

  const isAttendanceAdmin = hasVerifiedAttendanceAdminInDb;

  // Startup connection test & auth state gate
  useEffect(() => {
    testFirestoreConnection();

    const clearEmailVerifiedUrlParam = () => {
      if (typeof window === 'undefined') return false;
      const url = new URL(window.location.href);
      if (url.searchParams.get('emailVerified') !== '1') return false;
      url.searchParams.delete('emailVerified');
      const nextSearch = url.searchParams.toString();
      const nextUrl = `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`;
      window.history.replaceState(null, '', nextUrl);
      return true;
    };

    const unsub = onAuthStateChanged(auth, async (u) => {
      const nextUid = u?.uid ?? null;
      if (lastAuthUidRef.current !== nextUid) {
        lastAuthUidRef.current = nextUid;
        setVerificationFeedback(null);
        setVerificationCode('');
        setVerificationMethod('otp');
        setVerificationCooldownSec(0);
      }

      const returnedFromVerificationLink =
        typeof window !== 'undefined' &&
        new URLSearchParams(window.location.search).get('emailVerified') === '1';

      if (u && returnedFromVerificationLink && !u.emailVerified) {
        try {
          await u.reload();
          if (auth.currentUser?.emailVerified) {
            await auth.currentUser.getIdToken(true);
          }
        } catch {
          // Ignore transient reload errors; polling/focus sync will retry
        }
      }

      const resolvedUser = auth.currentUser ?? u;
      const verified = Boolean(resolvedUser?.emailVerified);
      setUser(resolvedUser);
      setIsEmailVerified(verified);

      if (returnedFromVerificationLink) {
        clearEmailVerifiedUrlParam();
        if (verified) {
          setActiveView(sessionRoleViewRef.current === 'course_rep' ? 'attendance' : 'dashboard');
        } else if (!resolvedUser) {
          setAuthNotice(
            'Your email has been verified! Sign in below to open your MOUAU Scholara dashboard.'
          );
        }
      }

      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Automatically detect when email verification completes (redirect, focus, or inbox click) and route straight to dashboard
  useEffect(() => {
    if (!authReady || !user || isEmailVerified) return;

    let checking = false;
    const syncVerificationAndRedirect = async () => {
      const currentUser = auth.currentUser;
      if (!currentUser || checking) return;
      checking = true;
      try {
        await currentUser.reload();
        if (auth.currentUser?.emailVerified) {
          await auth.currentUser.getIdToken(true);
          setUser(auth.currentUser);
          setIsEmailVerified(true);
          setVerificationCode('');
          setVerificationFeedback(null);
          setActiveView(sessionRoleViewRef.current === 'course_rep' ? 'attendance' : 'dashboard');
          if (typeof window !== 'undefined') {
            const url = new URL(window.location.href);
            if (url.searchParams.has('emailVerified')) {
              url.searchParams.delete('emailVerified');
              const nextSearch = url.searchParams.toString();
              window.history.replaceState(
                null,
                '',
                `${url.pathname}${nextSearch ? `?${nextSearch}` : ''}${url.hash}`
              );
            }
          }
        }
      } catch {
        // Ignore transient network errors during background verification check
      } finally {
        checking = false;
      }
    };

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void syncVerificationAndRedirect();
      }
    };

    void syncVerificationAndRedirect();
    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    const pollTimer = window.setInterval(() => {
      void syncVerificationAndRedirect();
    }, 3000);

    return () => {
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.clearInterval(pollTimer);
    };
  }, [authReady, user, isEmailVerified]);

  // Subscribe to verified Course Rep status & global active Course Rep settings
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified) {
      setCourseRepRecord(null);
      setCourseRepSettings(null);
      return;
    }

    const unsubRep = onSnapshot(
      doc(db, 'courseReps', user.uid),
      (snap) => {
        if (snap.exists()) {
          setCourseRepRecord({
            id: snap.id,
            ...(snap.data() as Omit<CourseRepVerification, 'id'>),
          });
        } else {
          setCourseRepRecord(null);
        }
      },
      () => {
        setCourseRepRecord(null);
      }
    );

    const unsubSettings = onSnapshot(
      doc(db, 'courseRepSettings', 'active'),
      (snap) => {
        if (snap.exists()) {
          setCourseRepSettings(snap.data() as CourseRepSettings);
        } else {
          setCourseRepSettings(null);
        }
      },
      () => {
        setCourseRepSettings(null);
      }
    );

    return () => {
      unsubRep();
      unsubSettings();
    };
  }, [authReady, user, isEmailVerified]);

  // Primary Admin: auto-initialize and subscribe to Course Rep Time-Based Gate & Verified Reps
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified || !isPrimaryOwner || !user.email) {
      setCourseRepGate(null);
      setVerifiedCourseReps([]);
      return;
    }

    const ownerEmail = user.email.trim().toLowerCase().slice(0, 254);
    const gateRef = doc(db, 'appSecurity', 'courseRepGate');
    const settingsRef = doc(db, 'courseRepSettings', 'active');

    (async () => {
      try {
        const [gateSnap, settingsSnap] = await Promise.all([
          getDocWithRetry(gateRef),
          getDocWithRetry(settingsRef),
        ]);
        if (!gateSnap.exists()) {
          const initialSecret = generateCourseRepSecret();
          const batch = writeBatch(db);
          batch.set(gateRef, {
            accessSecret: initialSecret,
            periodSeconds: 300,
            grantHours: 24,
            secretVersion: 1,
            updatedByEmail: ownerEmail,
            updatedAt: serverTimestamp(),
          });
          batch.set(settingsRef, {
            periodSeconds: 300,
            grantHours: 24,
            secretVersion: 1,
            updatedAt: serverTimestamp(),
          });
          await batch.commit();
        } else if (!settingsSnap.exists()) {
          const g = gateSnap.data() as CourseRepGateConfig;
          await setDoc(settingsRef, {
            periodSeconds: g.periodSeconds || 300,
            grantHours: g.grantHours || 24,
            secretVersion: g.secretVersion || 1,
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        if (!isFirestoreOfflineError(err)) {
          console.error('Unable to initialize Course Rep gate:', err);
        }
      }
    })();

    const unsubGate = onSnapshot(
      gateRef,
      (snap) => {
        setCourseRepGate(snap.exists() ? (snap.data() as CourseRepGateConfig) : null);
      },
      () => {
        setCourseRepGate(null);
      }
    );

    const repsQ = query(collection(db, 'courseReps'), limit(100));
    const unsubRepsList = onSnapshot(
      repsQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CourseRepVerification, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
        setVerifiedCourseReps(list);
      },
      () => {
        setVerifiedCourseReps([]);
      }
    );

    return () => {
      unsubGate();
      unsubRepsList();
    };
  }, [authReady, user, isEmailVerified, isPrimaryOwner]);

  // Primary Owner Only: subscribe to registered Course Reps
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified || !isPrimaryOwner) {
      setRegisteredCourseReps([]);
      return;
    }

    const registeredRepsQ = query(collection(db, 'registeredCourseReps'), limit(250));
    const unsubRegisteredReps = onSnapshot(
      registeredRepsQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<RegisteredCourseRep, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
        setRegisteredCourseReps(list);
      },
      () => {
        setRegisteredCourseReps([]);
      }
    );

    return unsubRegisteredReps;
  }, [authReady, user, isEmailVerified, isPrimaryOwner]);

  // Verified students & Course Reps: subscribe to official school-given notes and assignments
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified) {
      setSchoolNotes([]);
      setSchoolAssignments([]);
      return;
    }

    setLoadingSchoolNotes(true);
    const notesQ = query(
      collection(db, 'classNotes'),
      where('isPublished', '==', true),
      limit(100)
    );
    const unsubNotes = onSnapshot(
      notesQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SchoolNote, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.updatedAt || b.createdAt) - toMillis(a.updatedAt || a.createdAt));
        setSchoolNotes(list);
        setLoadingSchoolNotes(false);
      },
      () => {
        setSchoolNotes([]);
        setLoadingSchoolNotes(false);
      }
    );

    setLoadingSchoolAssignments(true);
    const assignmentsQ = query(
      collection(db, 'classAssignments'),
      where('isPublished', '==', true),
      limit(100)
    );
    const unsubAssignments = onSnapshot(
      assignmentsQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<SchoolAssignment, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.updatedAt || b.createdAt) - toMillis(a.updatedAt || a.createdAt));
        setSchoolAssignments(list);
        setLoadingSchoolAssignments(false);
      },
      () => {
        setSchoolAssignments([]);
        setLoadingSchoolAssignments(false);
      }
    );

    setLoadingAnnouncements(true);
    const announcementsQ = query(
      collection(db, 'classAnnouncements'),
      where('isPublished', '==', true),
      limit(50)
    );
    const unsubAnnouncements = onSnapshot(
      announcementsQ,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ClassAnnouncement, 'id'>),
        }));
        list.sort((a, b) => {
          if (a.isPinned !== b.isPinned) return a.isPinned ? -1 : 1;
          return toMillis(b.updatedAt || b.createdAt) - toMillis(a.updatedAt || a.createdAt);
        });
        setClassAnnouncements(list);
        setLoadingAnnouncements(false);
      },
      () => {
        setClassAnnouncements([]);
        setLoadingAnnouncements(false);
      }
    );

    return () => {
      unsubNotes();
      unsubAssignments();
      unsubAnnouncements();
    };
  }, [authReady, user, isEmailVerified]);

  // Keep server-side Course Rep gate & email delivery roster synced when Primary Coordinator is active
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified || !isPrimaryOwner || !courseRepGate?.accessSecret) {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const token = await user.getIdToken();
        if (cancelled) return;
        await fetch('/api/attendance/course-rep/sync', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            accessSecret: courseRepGate.accessSecret,
            periodSeconds: courseRepGate.periodSeconds,
            grantHours: courseRepGate.grantHours,
            secretVersion: courseRepGate.secretVersion,
            reps: registeredCourseReps.map((r) => ({
              matricNumber: r.matricNumber,
              fullName: r.fullName,
              email: r.email || '',
              isActive: r.isActive,
              createdByEmail: r.createdByEmail || '',
            })),
            adminEmails: attendanceAdmins.map((a) => a.email.trim().toLowerCase()).filter(Boolean),
          }),
        });
      } catch {
        // Ignore transient sync error
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [authReady, user, isEmailVerified, isPrimaryOwner, courseRepGate, registeredCourseReps, attendanceAdmins]);

  // Complete Course Rep reg number + time-based code + live camera snap verification after login/OTP
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !isEmailVerified ||
      !user.email ||
      !pendingCourseRepData ||
      verifyingCourseRepRef.current
    ) {
      return;
    }

    verifyingCourseRepRef.current = true;
    setCourseRepVerificationError(null);
    const payload = pendingCourseRepData;

    (async () => {
      try {
        const token = await user.getIdToken();
        const res = await fetch('/api/attendance/course-rep/verify', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            matricNumber: payload.matricNumber,
            accessCode: payload.accessCode,
            photoDataUrl: payload.photoDataUrl,
          }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          matricNumber?: string;
          repKey?: string;
          photoHash?: string;
          verifiedCode?: string;
          error?: string;
        };
        if (
          !res.ok ||
          !data.ok ||
          !data.photoHash ||
          !data.matricNumber ||
          !data.verifiedCode
        ) {
          throw new Error(data.error || 'Unable to verify Course Rep sign-in.');
        }

        const settingsSnap = await getDocWithRetry(doc(db, 'courseRepSettings', 'active'));
        if (!settingsSnap.exists()) {
          throw new Error(
            'Course Rep access is not active yet. Please contact your coordinator.'
          );
        }
        const activeSettings = settingsSnap.data() as CourseRepSettings;

        const currentProfile = profileRef.current;
        const cleanEmail = (user.email || 'courserep@mouau.edu.ng')
          .trim()
          .toLowerCase()
          .slice(0, 254);
        const cleanName = (
          currentProfile?.fullName ||
          user.displayName ||
          cleanEmail.split('@')[0] ||
          'Course Rep'
        )
          .trim()
          .slice(0, 120);
        const cleanMatric = normalizeCourseRepMatric(data.matricNumber);
        const repKey = data.repKey || (await computeCourseRepKey(cleanMatric));
        const repRef = doc(db, 'courseReps', user.uid);
        const existingSnap = await getDocWithRetry(repRef);

        if (existingSnap.exists()) {
          await updateDoc(repRef, {
            fullName: cleanName,
            matricNumber: cleanMatric,
            repKey,
            photoHash: data.photoHash,
            cameraVerified: true,
            verifiedCode: data.verifiedCode,
            secretVersion: activeSettings.secretVersion,
            grantHours: activeSettings.grantHours,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(repRef, {
            uid: user.uid,
            email: cleanEmail,
            fullName: cleanName,
            matricNumber: cleanMatric,
            repKey,
            photoHash: data.photoHash,
            cameraVerified: true,
            verifiedCode: data.verifiedCode,
            secretVersion: activeSettings.secretVersion,
            grantHours: activeSettings.grantHours,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }

        if (currentProfile && currentProfile.matricNumber !== cleanMatric) {
          await updateDoc(doc(db, 'students', user.uid), {
            fullName: currentProfile.fullName,
            matricNumber: cleanMatric,
            collegeId: currentProfile.collegeId,
            department: currentProfile.department,
            level: currentProfile.level,
            semester: currentProfile.semester,
            updatedAt: serverTimestamp(),
          }).catch(() => {});
        }
      } catch (err) {
        setCourseRepVerificationError(
          toUserFriendlyError(
            err,
            'Course Rep sign-in failed. Confirm your registration number is approved and your access code matches.'
          )
        );
      } finally {
        verifyingCourseRepRef.current = false;
        setPendingCourseRepData(null);
      }
    })();
  }, [authReady, user, isEmailVerified, pendingCourseRepData]);

  // Enforce Course Rep Portal isolation: block non-registered students from Course Rep mode
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !isEmailVerified ||
      !user.email ||
      sessionRoleView !== 'course_rep' ||
      isPrimaryOwner ||
      hasDelegatedAdminAccess ||
      isCourseRepPassValid ||
      pendingCourseRepData
    ) {
      return;
    }

    let cancelled = false;
    (async () => {
      try {
        const token = await user.getIdToken();
        const res = await fetch('/api/attendance/course-rep/check-self', {
          headers: { Authorization: `Bearer ${token}` },
        });
        if (!res.ok) return;
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          eligible?: boolean;
        };
        if (!cancelled && data.ok && data.eligible === false) {
          await signOutSafely(auth);
          setUser(null);
          setIsEmailVerified(false);
          setSessionRoleView(initialPortalRole === 'course_rep' ? 'course_rep' : null);
          setPendingCourseRepData(null);
          setCourseRepRecord(null);
          setActiveView(initialPortalRole === 'course_rep' ? 'attendance' : 'dashboard');
          setAuthError(
            'This login is reserved for registered Course Reps. Please use the Student Portal to sign in.'
          );
        }
      } catch {
        // Keep session on transient network errors
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [
    authReady,
    user,
    isEmailVerified,
    sessionRoleView,
    isPrimaryOwner,
    hasDelegatedAdminAccess,
    isCourseRepPassValid,
    pendingCourseRepData,
  ]);

  // Verify Attendance Admin access (owner or delegated admin in Firestore)
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified || !user.email) {
      setAttendanceAdmins([]);
      setHasDelegatedAdminAccess(false);
      return;
    }

    const emailLower = user.email.trim().toLowerCase();
    if (emailLower === PRIMARY_ATTENDANCE_ADMIN_EMAIL) {
      setHasDelegatedAdminAccess(true);
      const q = query(collection(db, 'attendanceAdmins'), limit(1005));
      const unsub = onSnapshot(
        q,
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AttendanceAdmin, 'id'>),
          }));
          list.sort((a, b) => a.email.localeCompare(b.email));
          setAttendanceAdmins(list);
        },
        (error) => handleFirestoreListenerError(error, OperationType.LIST, 'attendanceAdmins')
      );
      return unsub;
    }

    setAttendanceAdmins([]);
    const unsubSelf = onSnapshot(
      doc(db, 'attendanceAdmins', emailLower),
      (snap) => {
        setHasDelegatedAdminAccess(snap.exists());
      },
      () => {
        setHasDelegatedAdminAccess(false);
      }
    );
    return unsubSelf;
  }, [authReady, user, isEmailVerified]);

  // Sync verified user email into /registeredUsers and subscribe to directory
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified || !user.email) {
      setRegisteredUsers([]);
      return;
    }

    const emailClean = user.email.trim().toLowerCase().slice(0, 254);
    const fullNameClean = (
      profile?.fullName ||
      user.displayName ||
      emailClean.split('@')[0] ||
      'MOUAU User'
    )
      .trim()
      .slice(0, 120);
    const deptClean = (profile?.department || 'MOUAU Scholara').trim().slice(0, 120);

    const regRef = doc(db, 'registeredUsers', user.uid);
    getDoc(regRef)
      .then((snap) => {
        if (!snap.exists()) {
          return setDoc(regRef, {
            uid: user.uid,
            email: emailClean,
            fullName: fullNameClean,
            department: deptClean,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        const existing = snap.data() as Partial<RegisteredUserEntry>;
        if (
          existing.email !== emailClean ||
          existing.fullName !== fullNameClean ||
          existing.department !== deptClean
        ) {
          return updateDoc(regRef, {
            email: emailClean,
            fullName: fullNameClean,
            department: deptClean,
            updatedAt: serverTimestamp(),
          });
        }
        return undefined;
      })
      .catch(() => {
        // Non-blocking sync; permissions verified by Firestore rules
      });

    let unsubUsers: (() => void) | null = null;
    if (isPrimaryOwner) {
      unsubUsers = onSnapshot(
        query(collection(db, 'registeredUsers'), limit(500)),
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<RegisteredUserEntry, 'id'>),
          }));
          list.sort((a, b) => a.email.localeCompare(b.email));
          setRegisteredUsers(list);
        },
        (error) => handleFirestoreListenerError(error, OperationType.LIST, 'registeredUsers')
      );
    } else {
      setRegisteredUsers([]);
    }

    return () => {
      unsubUsers?.();
    };
  }, [
    authReady,
    user,
    isEmailVerified,
    profile?.fullName,
    profile?.department,
    isPrimaryOwner,
  ]);

  useEffect(() => {
    if (verificationCooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setVerificationCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [verificationCooldownSec]);

  // Load student profile when authenticated & email verified
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified) {
      setProfile(null);
      setProfileLoadError(null);
      setEnrollments([]);
      setAssignments([]);
      setFollowUps([]);
      setLectures([]);
      setCbtAttempts([]);
      setGpaRecords([]);
      setFlashcardDecks([]);
      setTimetableItems([]);
      setAttendanceSessions([]);
      setSelectedAttendanceSessionId(null);
      setAttendanceRecords([]);
      return;
    }

    let cancelled = false;
    const loadProfile = async () => {
      setProfileLoading(true);
      setProfileLoadError(null);
      const path = `students/${user.uid}`;
      try {
        const snap = await getDocWithRetry(doc(db, 'students', user.uid), 3);
        if (cancelled) return;
        if (snap.exists()) {
          const data = snap.data() as StudentProfile;
          setProfile(data);
          setCollegeId(data.collegeId);
          setDepartment(data.department);
          setLevel(data.level);
        } else if (sessionRoleViewRef.current === 'course_rep') {
          try {
            const token = await user.getIdToken();
            const res = await fetch('/api/attendance/course-rep/check-self', {
              headers: { Authorization: `Bearer ${token}` },
            });
            const checkData = (await res.json().catch(() => ({}))) as {
              ok?: boolean;
              eligible?: boolean;
              isStaff?: boolean;
              matricNumber?: string;
              fullName?: string;
            };
            if (cancelled) return;
            if (res.ok && checkData.ok && checkData.eligible) {
              const cleanEmail = (user.email || 'courserep@mouau.edu.ng')
                .trim()
                .toLowerCase()
                .slice(0, 254);
              const cleanName = (
                checkData.fullName ||
                user.displayName ||
                cleanEmail.split('@')[0] ||
                'Course Rep'
              )
                .trim()
                .slice(0, 120);
              const cleanMatric = (checkData.matricNumber || '').trim().toUpperCase().slice(0, 40);
              const profileDocPayload: Record<string, unknown> = {
                uid: user.uid,
                email: cleanEmail,
                fullName: cleanName,
                collegeId: 'COLPAS',
                department: checkData.isStaff ? 'Attendance Coordinator' : 'MOUAU Course Rep',
                level: 'Course Rep',
                semester: 'First Semester',
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              };
              if (cleanMatric) {
                profileDocPayload.matricNumber = cleanMatric;
              }
              await setDoc(doc(db, 'students', user.uid), profileDocPayload);
              if (cancelled) return;
              const hydratedProfile: StudentProfile = {
                uid: user.uid,
                email: cleanEmail,
                fullName: cleanName,
                matricNumber: cleanMatric || undefined,
                collegeId: 'COLPAS',
                department: checkData.isStaff ? 'Attendance Coordinator' : 'MOUAU Course Rep',
                level: 'Course Rep' as AcademicLevel,
                semester: 'First Semester',
              };
              setProfile(hydratedProfile);
              setCollegeId(hydratedProfile.collegeId);
              setDepartment(hydratedProfile.department);
              setShowProfileModal(false);
              setActiveView('attendance');
            } else if (res.ok && checkData.ok && checkData.eligible === false) {
              setProfile(null);
              setShowProfileModal(false);
              await signOutSafely(auth);
              if (cancelled) return;
              setUser(null);
              setIsEmailVerified(false);
              setSessionRoleView(initialPortalRole === 'course_rep' ? 'course_rep' : null);
              setPendingCourseRepData(null);
              setCourseRepRecord(null);
              setActiveView(initialPortalRole === 'course_rep' ? 'attendance' : 'dashboard');
              setAuthError(
                'This login is reserved for registered Course Reps. Please use the Student Portal to sign in.'
              );
            } else {
              setProfile(null);
              setProfileLoadError(
                'Unable to verify your Course Rep profile right now. Please retry.'
              );
            }
          } catch {
            if (!cancelled) {
              setProfile(null);
              setProfileLoadError(
                'Unable to verify your Course Rep profile right now. Check your connection and retry.'
              );
            }
          }
        } else {
          setProfile(null);
          setShowProfileModal(true);
        }
      } catch (error) {
        if (cancelled) return;
        if (isFirestoreOfflineError(error)) {
          setProfileLoadError(
            'Unable to connect right now. Check your internet connection and retry.'
          );
          void ensureFirestoreOnline();
        } else {
          setProfileLoadError('Could not load your MOUAU Scholara profile right now.');
          try {
            handleFirestoreError(error, OperationType.GET, path);
          } catch {
            // Structured error logged via handleFirestoreError; surfaced in profileLoadError UI
          }
        }
      } finally {
        if (!cancelled) setProfileLoading(false);
      }
    };

    loadProfile();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, isEmailVerified, profileReloadNonce]);

  // Automatically recover when browser network comes back online
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleOnline = () => {
      void ensureFirestoreOnline();
      if (profileLoadError) {
        setProfileReloadNonce((n) => n + 1);
      }
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, [profileLoadError]);

  // Live subscriptions for enrollments and assignments once profile exists
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified || !profile) return;

    const enrollmentsPath = `students/${user.uid}/enrollments`;
    const eq = query(
      collection(db, 'students', user.uid, 'enrollments'),
      where('studentId', '==', user.uid),
      limit(50)
    );
    const unsubEnrollments = onSnapshot(
      eq,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CourseEnrollment, 'id'>),
        }));
        list.sort((a, b) => a.courseCode.localeCompare(b.courseCode));
        setEnrollments(list);
      },
      (error) => handleFirestoreListenerError(error, OperationType.LIST, enrollmentsPath)
    );

    const assignmentsPath = `students/${user.uid}/assignments`;
    const aq = query(
      collection(db, 'students', user.uid, 'assignments'),
      where('studentId', '==', user.uid),
      limit(50)
    );
    const unsubAssignments = onSnapshot(
      aq,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<StudentAssignment, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
        setAssignments(list);
      },
      (error) => handleFirestoreListenerError(error, OperationType.LIST, assignmentsPath)
    );

    const lecturesPath = `students/${user.uid}/lectures`;
    const lq = query(
      collection(db, 'students', user.uid, 'lectures'),
      where('studentId', '==', user.uid),
      limit(50)
    );
    const unsubLectures = onSnapshot(
      lq,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CourseLecture, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setLectures(list);
      },
      (error) => handleFirestoreListenerError(error, OperationType.LIST, lecturesPath)
    );

    const cbtPath = `students/${user.uid}/cbtAttempts`;
    const cq = query(
      collection(db, 'students', user.uid, 'cbtAttempts'),
      where('studentId', '==', user.uid),
      limit(50)
    );
    const unsubCbt = onSnapshot(
      cq,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<CbtAttempt, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setCbtAttempts(list);
      },
      (error) => handleFirestoreListenerError(error, OperationType.LIST, cbtPath)
    );

    const gpaPath = `students/${user.uid}/gpaRecords`;
    const gq = query(
      collection(db, 'students', user.uid, 'gpaRecords'),
      where('studentId', '==', user.uid),
      limit(50)
    );
    const unsubGpa = onSnapshot(
      gq,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<GpaRecord, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setGpaRecords(list);
      },
      (error) => handleFirestoreListenerError(error, OperationType.LIST, gpaPath)
    );

    const decksPath = `students/${user.uid}/flashcardDecks`;
    const dq = query(
      collection(db, 'students', user.uid, 'flashcardDecks'),
      where('studentId', '==', user.uid),
      limit(50)
    );
    const unsubDecks = onSnapshot(
      dq,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FlashcardDeck, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.updatedAt) - toMillis(a.updatedAt));
        setFlashcardDecks(list);
      },
      (error) => handleFirestoreListenerError(error, OperationType.LIST, decksPath)
    );

    const ttPath = `students/${user.uid}/timetableItems`;
    const tq = query(
      collection(db, 'students', user.uid, 'timetableItems'),
      where('studentId', '==', user.uid),
      limit(50)
    );
    const unsubTimetable = onSnapshot(
      tq,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<TimetableItem, 'id'>),
        }));
        list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
        setTimetableItems(list);
      },
      (error) => handleFirestoreListenerError(error, OperationType.LIST, ttPath)
    );

    let unsubAttendanceSessions: (() => void) | null = null;
    if (hasVerifiedAttendanceAdminInDb) {
      const attSessionsPath = `students/${user.uid}/attendanceSessions`;
      const attSq = query(
        collection(db, 'students', user.uid, 'attendanceSessions'),
        where('studentId', '==', user.uid),
        limit(50)
      );
      unsubAttendanceSessions = onSnapshot(
        attSq,
        (snap) => {
          const list = snap.docs.map((d) => ({
            id: d.id,
            ...(d.data() as Omit<AttendanceSession, 'id'>),
          }));
          list.sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          setAttendanceSessions(list);
          setSelectedAttendanceSessionId((prev) => {
            if (prev && list.some((s) => s.id === prev)) return prev;
            return list[0]?.id ?? null;
          });
        },
        (error) => {
          const code =
            typeof error === 'object' && error !== null && 'code' in error
              ? String((error as { code?: unknown }).code || '')
              : '';
          if (!isStaffCoordinator && code === 'permission-denied') {
            setAttendanceSessions([]);
            setSelectedAttendanceSessionId(null);
            return;
          }
          handleFirestoreListenerError(error, OperationType.LIST, attSessionsPath);
        }
      );
    } else {
      setAttendanceSessions([]);
      setSelectedAttendanceSessionId(null);
    }

    return () => {
      unsubEnrollments();
      unsubAssignments();
      unsubLectures();
      unsubCbt();
      unsubGpa();
      unsubDecks();
      unsubTimetable();
      unsubAttendanceSessions?.();
    };
  }, [authReady, user, isEmailVerified, profile, hasVerifiedAttendanceAdminInDb, isStaffCoordinator]);

  // Live subscription for records on selected attendance session (admins only)
  useEffect(() => {
    if (
      !authReady ||
      !user ||
      !isEmailVerified ||
      !profile ||
      !hasVerifiedAttendanceAdminInDb ||
      !selectedAttendanceSessionId
    ) {
      setAttendanceRecords([]);
      return;
    }

    const path = `students/${user.uid}/attendanceSessions/${selectedAttendanceSessionId}/records`;
    const rq = query(
      collection(
        db,
        'students',
        user.uid,
        'attendanceSessions',
        selectedAttendanceSessionId,
        'records'
      ),
      where('studentId', '==', user.uid),
      limit(500)
    );

    const unsub = onSnapshot(
      rq,
      (snap) => {
        const list = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<AttendanceRecord, 'id'>),
        }));
        list.sort((a, b) => b.checkedInAtMs - a.checkedInAtMs);
        setAttendanceRecords(list);
      },
      (error) => {
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? String((error as { code?: unknown }).code || '')
            : '';
        if (!isStaffCoordinator && code === 'permission-denied') {
          setAttendanceRecords([]);
          return;
        }
        handleFirestoreListenerError(error, OperationType.LIST, path);
      }
    );

    return unsub;
  }, [
    authReady,
    user,
    isEmailVerified,
    profile,
    hasVerifiedAttendanceAdminInDb,
    isStaffCoordinator,
    selectedAttendanceSessionId,
  ]);

  // Live subscription for follow-up thread on active assignment
  useEffect(() => {
    if (!authReady || !user || !isEmailVerified || !profile || !activeAssignmentId) {
      setFollowUps([]);
      return;
    }

    const path = `students/${user.uid}/assignments/${activeAssignmentId}/followUps`;
    const fq = query(
      collection(db, 'students', user.uid, 'assignments', activeAssignmentId, 'followUps'),
      where('studentId', '==', user.uid),
      limit(100)
    );

    const unsub = onSnapshot(
      fq,
      (snap) => {
        const msgs = snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<FollowUpMessage, 'id'>),
        }));
        msgs.sort((a, b) => toMillis(a.createdAt) - toMillis(b.createdAt));
        setFollowUps(msgs);
      },
      (error) => handleFirestoreListenerError(error, OperationType.LIST, path)
    );

    return unsub;
  }, [authReady, user, isEmailVerified, profile, activeAssignmentId]);

  const applyRoleIntentBeforeAuth = (verification: CourseRepSignInVerification) => {
    setSessionRoleView(verification.role);
    if (verification.role === 'course_rep') {
      setActiveView('attendance');
    }
    if (
      verification.role === 'course_rep' &&
      verification.regNumber &&
      verification.accessCode &&
      verification.photoDataUrl
    ) {
      setPendingCourseRepData({
        matricNumber: verification.regNumber.trim(),
        accessCode: verification.accessCode.trim(),
        photoDataUrl: verification.photoDataUrl,
      });
    } else {
      setPendingCourseRepData(null);
    }
  };

  const handleGoogleSignIn = async (verification: CourseRepSignInVerification) => {
    setIsSigningIn(true);
    setAuthError(null);
    setAuthNotice(null);
    applyRoleIntentBeforeAuth(verification);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err: unknown) {
      setPendingCourseRepData(null);
      setSessionRoleView(initialPortalRole === 'course_rep' ? 'course_rep' : null);
      setAuthError(formatFirebaseAuthError(err, 'Unable to sign in with Google.'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const sendVerificationLinkFallback = async (targetUser: User) => {
    const redirectUrl =
      typeof window !== 'undefined'
        ? `${window.location.origin}/?emailVerified=1`
        : undefined;
    if (redirectUrl) {
      try {
        const actionCodeSettings: ActionCodeSettings = {
          url: redirectUrl,
          handleCodeInApp: false,
        };
        await sendEmailVerification(targetUser, actionCodeSettings);
      } catch (err: unknown) {
        const code =
          typeof err === 'object' && err !== null && 'code' in err
            ? String((err as { code?: unknown }).code || '')
            : '';
        if (
          code === 'auth/unauthorized-continue-uri' ||
          code === 'auth/invalid-continue-uri'
        ) {
          await sendEmailVerification(targetUser);
        } else {
          throw err;
        }
      }
    } else {
      await sendEmailVerification(targetUser);
    }
    setVerificationMethod('link');
    setVerificationCooldownSec(45);
    setVerificationFeedback({
      tone: 'info',
      text: `A verification link has been sent to ${targetUser.email || 'your email'}. Open the link in your inbox (check Spam too) — once verified, you will be redirected straight to your dashboard.`,
    });
  };

  const sendVerificationCodeForUser = async (targetUser: User) => {
    if (isSendingCode) return;
    setIsSendingCode(true);
    setVerificationFeedback(null);
    try {
      const token = await targetUser.getIdToken();
      const res = await fetch('/api/auth/send-verification-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({}),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        fallbackToLink?: boolean;
        reason?: string;
        alreadyVerified?: boolean;
        cooldownSeconds?: number;
        retryAfterSeconds?: number;
        error?: string;
      };
      if (data.fallbackToLink || (!res.ok && (res.status === 503 || res.status === 502))) {
        await sendVerificationLinkFallback(targetUser);
        return;
      }
      if (!res.ok) {
        if (typeof data.retryAfterSeconds === 'number' && data.retryAfterSeconds > 0) {
          setVerificationCooldownSec(data.retryAfterSeconds);
        }
        setVerificationFeedback({
          tone: 'error',
          text: data.error || 'Unable to send verification code right now.',
        });
        return;
      }
      if (data.alreadyVerified) {
        await targetUser.reload();
        await targetUser.getIdToken(true);
        setUser(auth.currentUser);
        setIsEmailVerified(true);
        setActiveView(sessionRoleViewRef.current === 'course_rep' ? 'attendance' : 'dashboard');
        return;
      }
      setVerificationMethod('otp');
      setVerificationCooldownSec(data.cooldownSeconds || 45);
      setVerificationFeedback({
        tone: 'info',
        text: `A 6-digit verification code was sent to ${targetUser.email || 'your email'}. It expires in 10 minutes.`,
      });
    } catch (err: unknown) {
      setVerificationFeedback({
        tone: 'error',
        text: formatFirebaseAuthError(err, 'Unable to send verification right now.'),
      });
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleEmailSignIn = async (
    email: string,
    password: string,
    verification: CourseRepSignInVerification
  ) => {
    setIsSigningIn(true);
    setAuthError(null);
    setAuthNotice(null);
    applyRoleIntentBeforeAuth(verification);
    try {
      const cred = await signInWithEmailAndPassword(auth, email, password);
      if (!cred.user.emailVerified) {
        await cred.user.reload().catch(() => {});
      }
      const resolvedUser = auth.currentUser ?? cred.user;
      const verified = Boolean(resolvedUser.emailVerified);
      setUser(resolvedUser);
      setIsEmailVerified(verified);
      if (!verified) {
        await sendVerificationCodeForUser(resolvedUser);
      }
    } catch (err: unknown) {
      setPendingCourseRepData(null);
      setSessionRoleView(initialPortalRole === 'course_rep' ? 'course_rep' : null);
      setAuthError(formatFirebaseAuthError(err, 'Unable to sign in with email and password.'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleEmailSignUp = async (
    fullName: string,
    email: string,
    password: string,
    verification: CourseRepSignInVerification
  ) => {
    setIsSigningIn(true);
    setAuthError(null);
    setAuthNotice(null);
    applyRoleIntentBeforeAuth(verification);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (fullName.trim()) {
        await updateProfile(cred.user, { displayName: fullName.trim().slice(0, 120) });
      }
      setIsEmailVerified(Boolean(cred.user.emailVerified));
      if (!cred.user.emailVerified) {
        await sendVerificationCodeForUser(cred.user);
      }
    } catch (err: unknown) {
      setPendingCourseRepData(null);
      setSessionRoleView(null);
      setAuthError(formatFirebaseAuthError(err, 'Unable to create student account.'));
    } finally {
      setIsSigningIn(false);
    }
  };

  const handlePasswordReset = async (
    email: string,
    portalRole: UserPortalRole = 'student',
    website = ''
  ) => {
    setIsSigningIn(true);
    setAuthError(null);
    setAuthNotice(null);
    try {
      if (portalRole === 'course_rep') {
        const cleanEmail = email.trim().toLowerCase();
        const continueUrl =
          typeof window !== 'undefined' && window.location?.origin
            ? buildCourseRepLoginUrl(cleanEmail, { passwordSet: true })
            : '';
        const res = await fetch('/api/attendance/course-rep/request-reset', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email: cleanEmail, website, continueUrl }),
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          message?: string;
          error?: string;
        };
        if (!res.ok) {
          throw new Error(data.error || 'Unable to process password reset request.');
        }
        setAuthNotice(
          data.message ||
            'If this email is registered for Course Rep access, a password reset link has been sent. Check your inbox and spam folder.'
        );
      } else {
        await sendPasswordResetEmail(auth, email);
        setAuthNotice(
          `If an account exists for ${email}, a password reset link has been sent. Check your inbox and spam folder.`
        );
      }
    } catch (err: unknown) {
      setAuthError(
        portalRole === 'course_rep' && err instanceof Error && !('code' in err)
          ? err.message
          : formatFirebaseAuthError(err, 'Unable to send password reset email.')
      );
    } finally {
      setIsSigningIn(false);
    }
  };

  const handleVerifyEmailCode = async (e: React.FormEvent) => {
    e.preventDefault();
    const currentUser = auth.currentUser;
    if (!currentUser || isVerifyingCode) return;

    const cleanCode = verificationCode.replace(/\D/g, '').slice(0, 6);
    if (cleanCode.length !== 6) {
      setVerificationFeedback({
        tone: 'error',
        text: 'Please enter the 6-digit verification code sent to your email.',
      });
      return;
    }

    setIsVerifyingCode(true);
    setVerificationFeedback(null);
    try {
      const token = await currentUser.getIdToken();
      const res = await fetch('/api/auth/verify-email-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ code: cleanCode }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        verified?: boolean;
        error?: string;
      };
      if (!res.ok || !data.verified) {
        if (res.status === 403) {
          await sendVerificationLinkFallback(currentUser).catch(() => {});
          setVerificationFeedback({
            tone: 'info',
            text: `We sent a verification link to ${currentUser.email || 'your email'} to finish verifying your account. Open the link and tap "I've Verified — Check Status".`,
          });
          return;
        }
        setVerificationFeedback({
          tone: 'error',
          text: data.error || 'Invalid or expired verification code.',
        });
        return;
      }

      await currentUser.reload();
      await currentUser.getIdToken(true);
      setUser(auth.currentUser);
      const verifiedNow = Boolean(auth.currentUser?.emailVerified);
      setIsEmailVerified(verifiedNow);
      setVerificationCode('');
      if (verifiedNow) {
        setActiveView(sessionRoleViewRef.current === 'course_rep' ? 'attendance' : 'dashboard');
      }
    } catch (err: unknown) {
      setVerificationFeedback({
        tone: 'error',
        text: err instanceof Error ? err.message : 'Unable to verify code right now.',
      });
    } finally {
      setIsVerifyingCode(false);
    }
  };

  const handleResendVerificationCode = async () => {
    if (!auth.currentUser || isSendingCode || verificationCooldownSec > 0) return;
    if (verificationMethod === 'link') {
      await handleSendFirebaseVerificationLink();
      return;
    }
    await sendVerificationCodeForUser(auth.currentUser);
  };

  const handleSendFirebaseVerificationLink = async () => {
    if (!auth.currentUser || isSendingCode || verificationCooldownSec > 0) return;
    setIsSendingCode(true);
    setVerificationFeedback(null);
    try {
      await sendVerificationLinkFallback(auth.currentUser);
    } catch (err: unknown) {
      setVerificationFeedback({
        tone: 'error',
        text: formatFirebaseAuthError(err, 'Unable to send verification email link right now.'),
      });
    } finally {
      setIsSendingCode(false);
    }
  };

  const handleCheckVerificationStatus = async () => {
    const currentUser = auth.currentUser;
    if (!currentUser || isVerifyingCode) return;
    setIsVerifyingCode(true);
    setVerificationFeedback(null);
    try {
      await currentUser.reload();
      await currentUser.getIdToken(true);
      const refreshed = auth.currentUser;
      setUser(refreshed);
      const verified = Boolean(refreshed?.emailVerified);
      setIsEmailVerified(verified);
      if (verified) {
        setActiveView(sessionRoleViewRef.current === 'course_rep' ? 'attendance' : 'dashboard');
      } else {
        setVerificationFeedback({
          tone: 'error',
          text: 'Your email is not verified yet. Please click the verification link sent to your inbox (or enter your 6-digit code) first.',
        });
      }
    } catch (err: unknown) {
      setVerificationFeedback({
        tone: 'error',
        text: formatFirebaseAuthError(err, 'Unable to refresh verification status right now.'),
      });
    } finally {
      setIsVerifyingCode(false);
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutSafely(auth);
    } catch {
      // Ensure local session UI always resets cleanly even if browser storage stalls
    } finally {
      setUser(null);
      setIsEmailVerified(false);
      setSessionRoleView(initialPortalRole === 'course_rep' ? 'course_rep' : null);
      setPendingCourseRepData(null);
      setCourseRepRecord(null);
      setCourseRepVerificationError(null);
      verifyingCourseRepRef.current = false;
      setAuthError(null);
      setAuthNotice(null);
      setVerificationFeedback(null);
      setVerificationCode('');
      setVerificationMethod('otp');
      setVerificationCooldownSec(0);
      setActiveAssignmentId(null);
      setActiveLectureId(null);
      setShowProfileModal(false);
      setShowCoursesDrawer(false);
      setActiveView(initialPortalRole === 'course_rep' ? 'attendance' : 'dashboard');
    }
  };

  const recordStudyActivity = async () => {
    if (!user || !profile) return;
    const today = getLocalDateKey();
    if (profile.lastStudyDate === today) return;

    const yesterday = getYesterdayDateKey();
    const nextStreak =
      profile.lastStudyDate === yesterday ? (profile.currentStreak || 0) + 1 : 1;
    const nextLongest = Math.max(profile.longestStreak || 0, nextStreak);
    const nextTotal = (profile.totalStudyDays || 0) + 1;
    const path = `students/${user.uid}`;

    try {
      await updateDoc(doc(db, 'students', user.uid), {
        currentStreak: nextStreak,
        longestStreak: nextLongest,
        lastStudyDate: today,
        totalStudyDays: nextTotal,
        updatedAt: serverTimestamp(),
      });
      setProfile((prev) =>
        prev
          ? {
              ...prev,
              currentStreak: nextStreak,
              longestStreak: nextLongest,
              lastStudyDate: today,
              totalStudyDays: nextTotal,
            }
          : prev
      );
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, path);
    }
  };

  const handleDailyCheckIn = async () => {
    if (isCheckingIn || studiedToday) return;
    setIsCheckingIn(true);
    try {
      await recordStudyActivity();
    } catch {
      // Firestore error already logged in recordStudyActivity
    } finally {
      setIsCheckingIn(false);
    }
  };

  const handleSaveProfile = async (data: {
    fullName: string;
    matricNumber: string;
    collegeId: string;
    department: string;
    level: AcademicLevel;
    semester: SemesterName;
  }) => {
    if (!user) return;
    setIsSavingProfile(true);
    setProfileError(null);
    const path = `students/${user.uid}`;
    try {
      const ref = doc(db, 'students', user.uid);
      if (!profile) {
        const today = getLocalDateKey();
        const payload: Record<string, unknown> = {
          uid: user.uid,
          email: (user.email || 'student@mouau.edu.ng').slice(0, 254),
          fullName: data.fullName.slice(0, 120),
          collegeId: data.collegeId.slice(0, 20),
          department: data.department.slice(0, 120),
          level: data.level.slice(0, 40),
          semester: data.semester,
          currentStreak: 1,
          longestStreak: 1,
          lastStudyDate: today,
          totalStudyDays: 1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        };
        if (data.matricNumber) {
          payload.matricNumber = data.matricNumber.slice(0, 40);
        }
        await setDoc(ref, payload);
        setProfile({
          uid: user.uid,
          email: user.email || '',
          currentStreak: 1,
          longestStreak: 1,
          lastStudyDate: today,
          totalStudyDays: 1,
          ...data,
        });
      } else {
        const updatePayload: Record<string, unknown> = {
          fullName: data.fullName.slice(0, 120),
          matricNumber: data.matricNumber.slice(0, 40),
          collegeId: data.collegeId.slice(0, 20),
          department: data.department.slice(0, 120),
          level: data.level.slice(0, 40),
          semester: data.semester,
          updatedAt: serverTimestamp(),
        };
        await updateDoc(ref, updatePayload);
        setProfile({ ...profile, ...data });
      }
      setCollegeId(data.collegeId);
      setDepartment(data.department);
      setLevel(data.level);
      setShowProfileModal(false);
    } catch (error) {
      setProfileError(toUserFriendlyError(error, 'Failed to save student profile.'));
      handleFirestoreActionError(error, OperationType.WRITE, path);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleEnrollCourse = async (course: {
    courseCode: string;
    courseTitle: string;
    collegeId: string;
    department: string;
    level: string;
    units: number;
  }) => {
    if (!user || !profile) return;
    const enrollmentId = sanitizeDocId(course.courseCode.toUpperCase());
    const path = `students/${user.uid}/enrollments/${enrollmentId}`;
    try {
      await setDoc(doc(db, 'students', user.uid, 'enrollments', enrollmentId), {
        studentId: user.uid,
        courseCode: course.courseCode.slice(0, 24),
        courseTitle: course.courseTitle.slice(0, 160),
        collegeId: course.collegeId.slice(0, 20),
        department: course.department.slice(0, 120),
        level: course.level.slice(0, 40),
        units: Math.max(0, Math.min(12, Math.round(course.units))),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleDropEnrollment = async (enrollmentId: string) => {
    if (!user) return;
    const path = `students/${user.uid}/enrollments/${enrollmentId}`;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'enrollments', enrollmentId));
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handleSelectCatalogCourse = (col: MouauCollege, course: MouauCourse) => {
    setCollegeId(col.id);
    setDepartment(course.department);
    setCourseCode(course.code);
    setCourseTitle(course.title);
    setLevel(course.level);
    setMode(course.defaultMode);
    setQuestion(course.samplePrompt);
    setAttachment(null);
    setSolveError(null);
    setTeachError(null);
    setActiveAssignmentId(null);
    if (
      activeView === 'dashboard' ||
      activeView === 'assignments' ||
      activeView === 'attendance'
    ) {
      setActiveView('teachings');
    }
    setShowCoursesDrawer(false);
  };

  const handleSelectEnrollment = (enr: CourseEnrollment) => {
    setCollegeId(enr.collegeId);
    setDepartment(enr.department);
    setCourseCode(enr.courseCode);
    setCourseTitle(enr.courseTitle);
    setLevel((ACADEMIC_LEVELS.includes(enr.level as AcademicLevel) ? enr.level : profile?.level || '100 Level') as AcademicLevel);
    setQuestion('');
    setAttachment(null);
    setSolveError(null);
    setTeachError(null);
    setActiveAssignmentId(null);
    if (
      activeView === 'dashboard' ||
      activeView === 'assignments' ||
      activeView === 'attendance'
    ) {
      setActiveView('teachings');
    }
    setShowCoursesDrawer(false);
  };

  const handleNewAssignmentComposer = () => {
    setQuestion('');
    setDueDate('');
    setAttachment(null);
    setSolveError(null);
    setActiveAssignmentId(null);
    setActiveView('solver');
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';

    const isTextLike =
      file.type.startsWith('text/') ||
      /\.(txt|md|py|js|ts|tsx|jsx|java|c|cpp|h|rs|sql|csv|json|r|m)$/i.test(file.name);

    if (isTextLike && file.size < 250_000) {
      const text = await file.text();
      setQuestion((prev) =>
        prev.trim()
          ? `${prev.trim()}\n\n--- Attached File: ${file.name} ---\n${text}`
          : `Analyze the following file (${file.name}):\n\n${text}`
      );
      return;
    }

    if (file.size > 10 * 1024 * 1024) {
      setSolveError('File size must be under 10 MB.');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const extMimeMap: Record<string, string> = {
      pdf: 'application/pdf',
      png: 'image/png',
      jpg: 'image/jpeg',
      jpeg: 'image/jpeg',
      webp: 'image/webp',
      gif: 'image/gif',
      heic: 'image/heic',
      heif: 'image/heif',
    };
    const resolvedMime =
      (file.type && file.type !== 'application/octet-stream' ? file.type : '') ||
      extMimeMap[ext] ||
      '';

    const supportedBinaryMimes = new Set([
      'image/png',
      'image/jpeg',
      'image/webp',
      'image/gif',
      'image/heic',
      'image/heif',
      'application/pdf',
    ]);

    if (!supportedBinaryMimes.has(resolvedMime)) {
      setSolveError(
        'Unsupported file format. Please upload a photo (PNG, JPG, WEBP, GIF, HEIC), PDF, or text/code file under 10 MB.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const commaIndex = result.indexOf(',');
      const base64 = commaIndex >= 0 ? result.slice(commaIndex + 1) : result;
      setAttachment({
        name: file.name,
        mimeType: resolvedMime,
        data: base64,
        previewUrl: resolvedMime.startsWith('image/') ? result : undefined,
      });
      setSolveError(null);
    };
    reader.readAsDataURL(file);
  };

  const callSolveBackend = async (params: {
    courseCode: string;
    courseTitle: string;
    college: string;
    department: string;
    level: string;
    mode: OutputMode;
    question: string;
    attachment?: AttachmentData | null;
  }): Promise<AcademicSolution> => {
    if (!user) throw new Error('You must be signed in.');
    const token = await user.getIdToken();
    const res = await fetch('/api/solve', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        courseCode: params.courseCode,
        courseTitle: params.courseTitle,
        college: params.college,
        department: params.department,
        level: params.level,
        mode: params.mode,
        question: params.question,
        attachment: params.attachment
          ? {
              name: params.attachment.name,
              mimeType: params.attachment.mimeType,
              data: params.attachment.data,
            }
          : null,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }
    return data as AcademicSolution;
  };

  const handleSolveFromComposer = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !profile || (!question.trim() && !attachment) || isSolving) return;

    setIsSolving(true);
    setSolveError(null);
    setFollowUpError(null);

    try {
      const cleanCode = courseCode.trim().toUpperCase().slice(0, 30) || 'GST 111';
      const cleanTitle = courseTitle.trim().slice(0, 160) || 'Course Assignment';
      const cleanQuestion =
        question.trim().slice(0, 20000) || `Uploaded assignment file: ${attachment?.name}`;

      const solved = await callSolveBackend({
        courseCode: cleanCode,
        courseTitle: cleanTitle,
        college: activeCollege.name,
        department,
        level,
        mode,
        question: cleanQuestion,
        attachment,
      });

      const assignmentId = sanitizeDocId(`asgn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
      const path = `students/${user.uid}/assignments/${assignmentId}`;

      const cleanKeyConcepts = (Array.isArray(solved.keyConcepts) ? solved.keyConcepts : [])
        .filter((k) => Boolean(k && typeof k === 'object'))
        .slice(0, 15);
      const cleanChecklist = (
        Array.isArray(solved.verificationChecklist) ? solved.verificationChecklist : []
      )
        .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
        .slice(0, 15);

      const payload: Record<string, unknown> = {
        studentId: user.uid,
        courseCode: cleanCode,
        courseTitle: cleanTitle,
        collegeId: collegeId.slice(0, 20),
        level: level.slice(0, 40),
        mode: mode.slice(0, 60),
        title: (solved.title || `${cleanCode} Assignment`).slice(0, 200),
        question: cleanQuestion,
        dueDate: dueDate.trim().slice(0, 30),
        status: 'solved',
        finalAnswer: (solved.finalAnswer || '').slice(0, 15000),
        stepByStep: (solved.stepByStep || '').slice(0, 60000),
        keyConcepts: cleanKeyConcepts,
        verificationChecklist: cleanChecklist,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };

      if (attachment?.name) {
        payload.attachmentName = attachment.name.slice(0, 150);
      }

      try {
        await setDoc(doc(db, 'students', user.uid, 'assignments', assignmentId), payload);
        setActiveAssignmentId(assignmentId);
        await recordStudyActivity();
      } catch (fsErr) {
        handleFirestoreActionError(fsErr, OperationType.CREATE, path);
      }
    } catch (err: unknown) {
      setSolveError(
        toUserFriendlyError(err, 'Unable to complete solution. Please try again.')
      );
    } finally {
      setIsSolving(false);
    }
  };

  const handleCreatePendingAssignment = async (data: {
    courseCode: string;
    courseTitle: string;
    collegeId: string;
    level: AcademicLevel;
    title: string;
    question: string;
    dueDate: string;
  }) => {
    if (!user) return;
    const assignmentId = sanitizeDocId(`asgn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const path = `students/${user.uid}/assignments/${assignmentId}`;
    try {
      await setDoc(doc(db, 'students', user.uid, 'assignments', assignmentId), {
        studentId: user.uid,
        courseCode: data.courseCode.slice(0, 30),
        courseTitle: data.courseTitle.slice(0, 160),
        collegeId: data.collegeId.slice(0, 20),
        level: data.level.slice(0, 40),
        mode: 'Step-by-Step Solution',
        title: data.title.slice(0, 200),
        question: data.question.slice(0, 20000),
        dueDate: data.dueDate.slice(0, 30),
        status: 'pending',
        finalAnswer: '',
        stepByStep: '',
        keyConcepts: [],
        verificationChecklist: [],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleSolvePendingAssignment = async (item: StudentAssignment) => {
    if (!user || solvingAssignmentId) return;
    setSolvingAssignmentId(item.id);
    setSolveError(null);
    const path = `students/${user.uid}/assignments/${item.id}`;
    try {
      const col = MOUAU_COLLEGES.find((c) => c.id === item.collegeId) ?? MOUAU_COLLEGES[0];
      const solved = await callSolveBackend({
        courseCode: item.courseCode,
        courseTitle: item.courseTitle,
        college: col.name,
        department: col.departments[0],
        level: item.level,
        mode: item.mode,
        question: item.question,
      });

      try {
        const cleanKeyConcepts = (Array.isArray(solved.keyConcepts) ? solved.keyConcepts : [])
          .filter((k) => Boolean(k && typeof k === 'object'))
          .slice(0, 15);
        const cleanChecklist = (
          Array.isArray(solved.verificationChecklist) ? solved.verificationChecklist : []
        )
          .filter((v): v is string => typeof v === 'string' && v.trim().length > 0)
          .slice(0, 15);
        await updateDoc(doc(db, 'students', user.uid, 'assignments', item.id), {
          title: (solved.title || item.title).slice(0, 200),
          status: 'solved',
          finalAnswer: (solved.finalAnswer || '').slice(0, 15000),
          stepByStep: (solved.stepByStep || '').slice(0, 60000),
          keyConcepts: cleanKeyConcepts,
          verificationChecklist: cleanChecklist,
          updatedAt: serverTimestamp(),
        });

        setCollegeId(item.collegeId);
        setCourseCode(item.courseCode);
        setCourseTitle(item.courseTitle);
        setQuestion(item.question);
        setActiveAssignmentId(item.id);
        setActiveView('solver');
        await recordStudyActivity();
      } catch (fsErr) {
        handleFirestoreActionError(fsErr, OperationType.UPDATE, path);
      }
    } catch (error) {
      setSolveError(
        toUserFriendlyError(
          error,
          'Could not save the generated solution to your assignment tracker.'
        )
      );
    } finally {
      setSolvingAssignmentId(null);
    }
  };

  const handleOpenAssignment = (item: StudentAssignment) => {
    setCollegeId(item.collegeId);
    setCourseCode(item.courseCode);
    setCourseTitle(item.courseTitle);
    setMode(item.mode);
    setQuestion(item.question);
    setDueDate(item.dueDate);
    setActiveAssignmentId(item.id);
    setSolveError(null);
    setActiveView('solver');
  };

  const handleSaveCourseAssignmentSheet = async (sheet: CourseAssignmentSheet) => {
    await handleCreatePendingAssignment({
      courseCode: sheet.courseCode,
      courseTitle: sheet.courseTitle,
      collegeId: sheet.collegeId,
      level: sheet.level,
      title: sheet.title,
      question: sheet.questionText,
      dueDate: sheet.dueDate,
    });
  };

  const handleOpenCourseSheetInSolver = (sheet: CourseAssignmentSheet) => {
    const col = MOUAU_COLLEGES.find((c) => c.id === sheet.collegeId);
    const catalogCourse = ALL_MOUAU_COURSES.find(
      (c) => c.code.toUpperCase() === sheet.courseCode.toUpperCase()
    );
    setCollegeId(sheet.collegeId);
    setDepartment(catalogCourse?.department || col?.departments[0] || department);
    setCourseCode(sheet.courseCode);
    setCourseTitle(sheet.courseTitle);
    setLevel(sheet.level);
    setMode(sheet.mode);
    setDueDate(sheet.dueDate);
    setQuestion(sheet.questionText);
    setAttachment(null);
    setActiveAssignmentId(null);
    setSolveError(null);
    setActiveView('solver');
  };

  const handleSaveAiSolvedAssignment = async (params: {
    courseCode: string;
    courseTitle: string;
    collegeId: string;
    level: AcademicLevel;
    title: string;
    question: string;
    solutionMarkdown: string;
  }) => {
    if (!user) return;
    const assignmentId = sanitizeDocId(`asgn_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const path = `students/${user.uid}/assignments/${assignmentId}`;

    const fullMd = params.solutionMarkdown.trim();
    const stepSplitIdx = fullMd.search(/\n###\s+Step-by-Step/i);
    const finalSummary =
      stepSplitIdx > 0
        ? fullMd.slice(0, stepSplitIdx).trim()
        : fullMd.split('\n\n').slice(0, 2).join('\n\n').trim() || 'Solved via MOUAU Scholara AI.';

    const safeCourseCode = params.courseCode.trim().toUpperCase().slice(0, 30);
    const safeCourseTitle = params.courseTitle.trim().slice(0, 160);
    const safeCollegeId = params.collegeId.trim().slice(0, 20);
    const safeLevel = params.level.trim().slice(0, 40);

    try {
      await setDoc(doc(db, 'students', user.uid, 'assignments', assignmentId), {
        studentId: user.uid,
        courseCode: safeCourseCode.length >= 2 ? safeCourseCode : 'GST 111',
        courseTitle: safeCourseTitle.length >= 2 ? safeCourseTitle : 'Course Assignment',
        collegeId: safeCollegeId.length >= 2 ? safeCollegeId : 'SGS',
        level: safeLevel.length >= 2 ? safeLevel : '100 Level',
        mode: 'Step-by-Step Solution',
        title: (params.title || `${safeCourseCode} AI Solution`).slice(0, 200),
        question: params.question.slice(0, 20000),
        dueDate: '',
        status: 'solved',
        finalAnswer: finalSummary.slice(0, 15000),
        stepByStep: fullMd.slice(0, 60000),
        keyConcepts: [],
        verificationChecklist: [
          'Solved using MOUAU Scholara Assignment Solver with self-verification check.',
          'Review units, signs, and formatting before final submission.',
        ],
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleMarkSubmitted = async (assignmentId: string) => {
    if (!user) return;
    const path = `students/${user.uid}/assignments/${assignmentId}`;
    try {
      await updateDoc(doc(db, 'students', user.uid, 'assignments', assignmentId), {
        status: 'submitted',
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteAssignment = async (assignmentId: string) => {
    if (!user) return;
    const path = `students/${user.uid}/assignments/${assignmentId}`;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'assignments', assignmentId));
      if (activeAssignmentId === assignmentId) {
        setActiveAssignmentId(null);
      }
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handleAskFollowUp = async (followUpText: string) => {
    if (!user || !activeAssignment) return;
    setIsAskingFollowUp(true);
    setFollowUpError(null);

    const userMsgId = sanitizeDocId(`msg_${Date.now()}_u`);
    const tutorMsgId = sanitizeDocId(`msg_${Date.now() + 1}_t`);
    const baseCol = collection(
      db,
      'students',
      user.uid,
      'assignments',
      activeAssignment.id,
      'followUps'
    );

    try {
      await setDoc(doc(baseCol, userMsgId), {
        studentId: user.uid,
        role: 'user',
        text: followUpText.slice(0, 25000),
        createdAt: serverTimestamp(),
      });

      const token = await user.getIdToken();
      const res = await fetch('/api/followup', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          courseCode: activeAssignment.courseCode,
          courseTitle: activeAssignment.courseTitle,
          level: activeAssignment.level,
          originalQuestion: activeAssignment.question,
          previousAnswer: `${activeAssignment.finalAnswer}\n\n${activeAssignment.stepByStep}`,
          history: followUps.map((m) => ({ role: m.role, text: m.text })),
          followUpQuestion: followUpText,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to answer follow-up question.');
      }

      await setDoc(doc(baseCol, tutorMsgId), {
        studentId: user.uid,
        role: 'tutor',
        text: (data.reply || '').slice(0, 25000),
        createdAt: serverTimestamp(),
      });
      await recordStudyActivity();
    } catch (err: unknown) {
      setFollowUpError(
        toUserFriendlyError(err, 'Unable to send follow-up question.')
      );
    } finally {
      setIsAskingFollowUp(false);
    }
  };

  const generateAndSaveSingleLecture = async (
    topicText: string,
    overrides?: {
      courseCode?: string;
      courseTitle?: string;
      collegeId?: string;
      collegeName?: string;
      department?: string;
      level?: AcademicLevel;
      preserveExactTopic?: boolean;
    },
    signal?: AbortSignal
  ): Promise<string> => {
    if (!user || !profile) {
      throw new Error('You must be signed in.');
    }

    const cleanCode =
      (overrides?.courseCode ?? courseCode).trim().toUpperCase().slice(0, 30) || 'GST 111';
    const cleanTitle =
      (overrides?.courseTitle ?? courseTitle).trim().slice(0, 160) || 'University Course';
    const cleanCollegeId = (overrides?.collegeId ?? collegeId).trim().slice(0, 20) || 'SGS';
    const resolvedCollegeName =
      overrides?.collegeName ||
      MOUAU_COLLEGES.find((c) => c.id === cleanCollegeId)?.name ||
      activeCollege.name;
    const resolvedDept = (overrides?.department ?? department).trim() || 'General Studies';
    const cleanLevel = (overrides?.level ?? level).trim().slice(0, 40) || '100 Level';
    const cleanTopic = topicText.trim().slice(0, 200);

    const token = await user.getIdToken();
    const res = await fetch('/api/teach', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      signal,
      body: JSON.stringify({
        courseCode: cleanCode,
        courseTitle: cleanTitle,
        college: resolvedCollegeName,
        department: resolvedDept,
        level: cleanLevel,
        topic: cleanTopic,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || `Request failed (${res.status})`);
    }

    const generated = data as GeneratedLecture;
    const lectureId = sanitizeDocId(`lec_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const path = `students/${user.uid}/lectures/${lectureId}`;

    const learningObjectives = Array.isArray(generated.learningObjectives)
      ? generated.learningObjectives
          .filter((item): item is string => typeof item === 'string' && item.trim().length > 0)
          .slice(0, 15)
      : [];

    const practiceQuestions = Array.isArray(generated.practiceQuestions)
      ? generated.practiceQuestions
          .filter(
            (pq): pq is { question: string; answer: string } =>
              Boolean(pq && typeof pq.question === 'string' && typeof pq.answer === 'string')
          )
          .slice(0, 15)
      : [];

    const savedTopic = overrides?.preserveExactTopic
      ? cleanTopic
      : (generated.topic || cleanTopic).trim().slice(0, 200) || cleanTopic;

    try {
      await setDoc(doc(db, 'students', user.uid, 'lectures', lectureId), {
        studentId: user.uid,
        courseCode: cleanCode.length >= 2 ? cleanCode : 'COURSE',
        courseTitle: cleanTitle.length >= 2 ? cleanTitle : 'University Course',
        collegeId: cleanCollegeId.length >= 2 ? cleanCollegeId : 'SGS',
        level: cleanLevel.length >= 2 ? cleanLevel : '100 Level',
        topic: savedTopic,
        overview: (generated.overview || 'Course lecture overview.').trim().slice(0, 10000),
        lectureNotes: (generated.lectureNotes || 'Lecture notes.').trim().slice(0, 60000),
        workedExamples: (generated.workedExamples || 'Worked examples.').trim().slice(0, 30000),
        learningObjectives,
        practiceQuestions,
        createdAt: serverTimestamp(),
      });
      return lectureId;
    } catch (fsErr) {
      handleFirestoreActionError(fsErr, OperationType.CREATE, path);
    }
  };

  const handleGenerateLecture = async (
    topicText: string,
    overrides?: {
      courseCode?: string;
      courseTitle?: string;
      collegeId?: string;
      collegeName?: string;
      department?: string;
      level?: AcademicLevel;
      preserveExactTopic?: boolean;
    }
  ) => {
    if (!user || !profile || !topicText.trim() || isGeneratingLecture) return;
    setIsGeneratingLecture(true);
    setTeachError(null);

    try {
      const lectureId = await generateAndSaveSingleLecture(topicText, overrides);
      setActiveLectureId(lectureId);
      await recordStudyActivity();
    } catch (err: unknown) {
      setTeachError(
        toUserFriendlyError(err, 'Unable to generate lecture notes. Please try again.')
      );
    } finally {
      setIsGeneratingLecture(false);
    }
  };

  const handleCancelBatchLectures = () => {
    batchCancelRef.current = true;
    batchAbortRef.current?.abort();
  };

  const handleGenerateAllModules = async (topics: string[]) => {
    if (!user || !profile || isGeneratingLecture || batchLectureProgress?.active) return;
    const cleanTopics = topics.map((t) => t.trim()).filter(Boolean);
    if (cleanTopics.length === 0) return;

    batchCancelRef.current = false;
    setIsGeneratingLecture(true);
    setTeachError(null);

    let completed = 0;
    let firstSavedId: string | null = null;

    try {
      for (let i = 0; i < cleanTopics.length; i++) {
        if (batchCancelRef.current) break;
        const topic = cleanTopics[i];
        setBatchLectureProgress({
          active: true,
          currentIndex: i + 1,
          total: cleanTopics.length,
          currentTopic: topic,
          completedCount: completed,
        });

        const controller = new AbortController();
        batchAbortRef.current = controller;

        try {
          const lecId = await generateAndSaveSingleLecture(
            topic,
            { preserveExactTopic: true },
            controller.signal
          );
          completed += 1;
          if (!firstSavedId) {
            firstSavedId = lecId;
            setActiveLectureId(lecId);
          }
          setBatchLectureProgress({
            active: true,
            currentIndex: i + 1,
            total: cleanTopics.length,
            currentTopic: topic,
            completedCount: completed,
          });
        } catch (err: unknown) {
          const isAbort =
            batchCancelRef.current ||
            (err instanceof DOMException && err.name === 'AbortError') ||
            (err instanceof Error && err.name === 'AbortError');
          if (isAbort) {
            break;
          }
          const msg = toUserFriendlyError(err, 'Unable to generate module lecture.');
          setTeachError(
            completed > 0
              ? `Generated ${completed} of ${cleanTopics.length} modules before stopping on "${topic}": ${msg}`
              : `Stopped on "${topic}": ${msg}`
          );
          break;
        }
      }

      if (completed > 0) {
        await recordStudyActivity();
      }
    } finally {
      batchAbortRef.current = null;
      setBatchLectureProgress(null);
      setIsGeneratingLecture(false);
    }
  };

  const handleDeleteLecture = async (lectureId: string) => {
    if (!user) return;
    const path = `students/${user.uid}/lectures/${lectureId}`;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'lectures', lectureId));
      if (activeLectureId === lectureId) {
        setActiveLectureId(null);
      }
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handlePracticeInSolver = (lecture: CourseLecture) => {
    setCollegeId(lecture.collegeId);
    setCourseCode(lecture.courseCode);
    setCourseTitle(lecture.courseTitle);
    setLevel((ACADEMIC_LEVELS.includes(lecture.level as AcademicLevel) ? lecture.level : '100 Level') as AcademicLevel);
    setMode('Exam Practice Generator');
    setQuestion(
      `Generate and solve an exam-standard MOUAU practice assignment on ${lecture.courseCode} (${lecture.courseTitle}) covering: ${lecture.topic}`
    );
    setActiveAssignmentId(null);
    setActiveView('solver');
  };

  const handleAskModuleQuestion = async (
    lecture: CourseLecture,
    moduleQuestion: string
  ): Promise<string> => {
    if (!user) throw new Error('You must be signed in.');
    const token = await user.getIdToken();
    const res = await fetch('/api/followup', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        courseCode: lecture.courseCode,
        courseTitle: lecture.courseTitle,
        level: lecture.level,
        originalQuestion: `Selected Lecture Module: ${lecture.topic}`,
        previousAnswer: `${lecture.overview}\n\n${lecture.lectureNotes}\n\n${lecture.workedExamples}`,
        history: [],
        followUpQuestion: moduleQuestion,
      }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.error || 'Failed to get lecturer response.');
    }
    await recordStudyActivity();
    return (data.reply || '').trim();
  };

  // Study Hub handlers
  const handleGenerateCbt = async (params: {
    courseCode: string;
    courseTitle: string;
    collegeName: string;
    level: string;
    topic: string;
    questionCount: number;
  }): Promise<CbtQuestion[]> => {
    if (!user) throw new Error('You must be signed in.');
    const token = await user.getIdToken();
    const res = await fetch('/api/cbt', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to generate CBT quiz.');
    return (data.questions || []) as CbtQuestion[];
  };

  const handleSaveCbtAttempt = async (attempt: {
    courseCode: string;
    courseTitle: string;
    topic: string;
    totalQuestions: number;
    correctCount: number;
    scorePercent: number;
    durationSeconds: number;
    weakTopics: string[];
  }) => {
    if (!user) return;
    const attemptId = sanitizeDocId(`cbt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const path = `students/${user.uid}/cbtAttempts/${attemptId}`;
    try {
      await setDoc(doc(db, 'students', user.uid, 'cbtAttempts', attemptId), {
        studentId: user.uid,
        courseCode: attempt.courseCode.slice(0, 30),
        courseTitle: attempt.courseTitle.slice(0, 160),
        topic: attempt.topic.slice(0, 200),
        totalQuestions: Math.max(1, Math.min(30, Math.round(attempt.totalQuestions))),
        correctCount: Math.max(0, Math.min(30, Math.round(attempt.correctCount))),
        scorePercent: Math.max(0, Math.min(100, Math.round(attempt.scorePercent))),
        durationSeconds: Math.max(0, Math.min(7200, Math.round(attempt.durationSeconds))),
        weakTopics: attempt.weakTopics.slice(0, 15),
        createdAt: serverTimestamp(),
      });
      await recordStudyActivity();
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteCbtAttempt = async (attemptId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'cbtAttempts', attemptId));
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, `students/${user.uid}/cbtAttempts/${attemptId}`);
    }
  };

  const handleSaveGpaRecord = async (record: {
    semesterLabel: string;
    gpa: number;
    totalUnits: number;
    totalPoints: number;
    courses: GpaCourseRow[];
  }) => {
    if (!user) return;
    const recordId = sanitizeDocId(`gpa_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const path = `students/${user.uid}/gpaRecords/${recordId}`;
    try {
      await setDoc(doc(db, 'students', user.uid, 'gpaRecords', recordId), {
        studentId: user.uid,
        semesterLabel: record.semesterLabel.slice(0, 80),
        gpa: Math.max(0, Math.min(5, record.gpa)),
        totalUnits: Math.max(0, Math.min(100, Math.round(record.totalUnits))),
        totalPoints: Math.max(0, Math.min(500, record.totalPoints)),
        courses: record.courses.slice(0, 25),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteGpaRecord = async (recordId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'gpaRecords', recordId));
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, `students/${user.uid}/gpaRecords/${recordId}`);
    }
  };

  const handleGenerateFlashcards = async (params: {
    courseCode: string;
    courseTitle: string;
    level: string;
    topic: string;
    lectureExcerpt?: string;
  }): Promise<FlashcardItem[]> => {
    if (!user) throw new Error('You must be signed in.');
    const token = await user.getIdToken();
    const res = await fetch('/api/flashcards', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify(params),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error || 'Failed to generate flashcards.');
    return (data.cards || []) as FlashcardItem[];
  };

  const handleSaveFlashcardDeck = async (deck: {
    courseCode: string;
    courseTitle: string;
    topic: string;
    cards: FlashcardItem[];
  }): Promise<string> => {
    if (!user) throw new Error('Sign in required.');
    const validCards = (Array.isArray(deck.cards) ? deck.cards : [])
      .filter((c) => Boolean(c && typeof c === 'object'))
      .slice(0, 20);
    if (validCards.length === 0) {
      throw new Error('At least one flashcard is required to save a deck.');
    }
    const cleanCode = deck.courseCode.trim().slice(0, 30);
    const cleanTitle = deck.courseTitle.trim().slice(0, 160);
    const cleanTopic = deck.topic.trim().slice(0, 200);
    const deckId = sanitizeDocId(`fc_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const path = `students/${user.uid}/flashcardDecks/${deckId}`;
    try {
      await setDoc(doc(db, 'students', user.uid, 'flashcardDecks', deckId), {
        studentId: user.uid,
        courseCode: cleanCode.length >= 2 ? cleanCode : 'COURSE',
        courseTitle: cleanTitle.length >= 2 ? cleanTitle : 'University Course',
        topic: cleanTopic.length >= 1 ? cleanTopic : 'Course Study Deck',
        cards: validCards,
        masteredCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      await recordStudyActivity();
      return deckId;
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateFlashcardMastered = async (deckId: string, masteredCount: number) => {
    if (!user) return;
    try {
      await updateDoc(doc(db, 'students', user.uid, 'flashcardDecks', deckId), {
        masteredCount: Math.max(0, Math.min(20, Math.round(masteredCount))),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, `students/${user.uid}/flashcardDecks/${deckId}`);
    }
  };

  const handleDeleteFlashcardDeck = async (deckId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'flashcardDecks', deckId));
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, `students/${user.uid}/flashcardDecks/${deckId}`);
    }
  };

  const handleAddTimetableItem = async (item: {
    kind: 'class' | 'exam';
    courseCode: string;
    title: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    examDate: string;
    venue: string;
    slotType: string;
  }) => {
    if (!user) return;
    const itemId = sanitizeDocId(`tt_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const path = `students/${user.uid}/timetableItems/${itemId}`;
    try {
      await setDoc(doc(db, 'students', user.uid, 'timetableItems', itemId), {
        studentId: user.uid,
        kind: item.kind,
        courseCode: item.courseCode.slice(0, 30),
        title: item.title.slice(0, 160),
        dayOfWeek: item.dayOfWeek.slice(0, 20),
        startTime: item.startTime.slice(0, 10),
        endTime: item.endTime.slice(0, 10),
        examDate: item.examDate.slice(0, 20),
        venue: item.venue.slice(0, 100),
        slotType: item.slotType.slice(0, 40),
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleDeleteTimetableItem = async (itemId: string) => {
    if (!user) return;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'timetableItems', itemId));
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, `students/${user.uid}/timetableItems/${itemId}`);
    }
  };

  const handleStudyTopicInTeachings = (code: string, title: string, topicToStudy: string) => {
    const catalogMatch = ALL_MOUAU_COURSES.find((c) => c.code.toUpperCase() === code.toUpperCase());
    const nextCollegeId = catalogMatch?.collegeId ?? collegeId;
    const nextCollegeName = catalogMatch?.collegeName ?? activeCollege.name;
    const nextDepartment = catalogMatch?.department ?? department;
    const nextLevel = catalogMatch?.level ?? level;

    setCollegeId(nextCollegeId);
    setDepartment(nextDepartment);
    setLevel(nextLevel);
    setCourseCode(code);
    setCourseTitle(title);
    setActiveView('teachings');
    handleGenerateLecture(topicToStudy, {
      courseCode: code,
      courseTitle: title,
      collegeId: nextCollegeId,
      collegeName: nextCollegeName,
      department: nextDepartment,
      level: nextLevel,
    });
  };

  const handlePracticeCbtFromInsights = (code: string, title: string) => {
    const catalogMatch = ALL_MOUAU_COURSES.find((c) => c.code.toUpperCase() === code.toUpperCase());
    if (catalogMatch) {
      setCollegeId(catalogMatch.collegeId);
      setDepartment(catalogMatch.department);
      setLevel(catalogMatch.level);
    }
    setCourseCode(code);
    setCourseTitle(title);
    setHubTab('cbt');
    setActiveView('hub');
  };

  const handleStartDailyModuleLesson = (
    code: string,
    title: string,
    moduleIndex: number,
    topic: string
  ) => {
    const normCode = code.trim().toUpperCase();
    const catalogMatch = ALL_MOUAU_COURSES.find((c) => c.code.toUpperCase() === normCode);
    if (catalogMatch) {
      setCollegeId(catalogMatch.collegeId);
      setDepartment(catalogMatch.department);
      setLevel(catalogMatch.level);
    }
    const resolvedCode = catalogMatch?.code ?? code;
    const resolvedTitle = catalogMatch?.title ?? title;
    setCourseCode(resolvedCode);
    setCourseTitle(resolvedTitle);
    setTeachError(null);
    setRequestedModuleJump({
      courseCode: resolvedCode,
      moduleIndex,
      nonce: Date.now(),
    });

    const normTopic = topic.toLowerCase();
    const existing = lectures.find(
      (l) =>
        l.courseCode.toUpperCase() === normCode &&
        (l.topic.toLowerCase() === normTopic ||
          l.topic.toLowerCase().includes(normTopic) ||
          normTopic.includes(l.topic.toLowerCase()))
    );
    setActiveLectureId(existing ? existing.id : null);
    setActiveView('teachings');
  };

  // Class Attendance Firestore handlers (Admin-restricted)
  const handleCreateAttendanceSession = async (data: {
    courseCode: string;
    courseTitle: string;
    venue: string;
    lecturerName: string;
    rotationSeconds: number;
  }): Promise<string> => {
    if (!user || !hasVerifiedAttendanceAdminInDb) {
      throw new Error('Course Rep verification is still syncing. Please wait a second and try again.');
    }
    const sessionId = sanitizeDocId(`att_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`);
    const path = `students/${user.uid}/attendanceSessions/${sessionId}`;
    try {
      await setDoc(doc(db, 'students', user.uid, 'attendanceSessions', sessionId), {
        studentId: user.uid,
        courseCode: data.courseCode.slice(0, 30),
        courseTitle: data.courseTitle.slice(0, 160),
        venue: data.venue.slice(0, 120),
        lecturerName: data.lecturerName.slice(0, 120),
        rotationSeconds: Math.max(0, Math.min(120, Math.round(data.rotationSeconds))),
        isOpen: true,
        attendeeCount: 0,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return sessionId;
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateAttendanceSession = async (
    sessionId: string,
    patch: {
      isOpen?: boolean;
      rotationSeconds?: number;
      attendeeCount?: number;
    }
  ) => {
    if (!user || !hasVerifiedAttendanceAdminInDb) return;
    const path = `students/${user.uid}/attendanceSessions/${sessionId}`;
    const updatePayload: Record<string, unknown> = {
      updatedAt: serverTimestamp(),
    };
    if (typeof patch.isOpen === 'boolean') updatePayload.isOpen = patch.isOpen;
    if (typeof patch.rotationSeconds === 'number') {
      updatePayload.rotationSeconds = Math.max(0, Math.min(120, Math.round(patch.rotationSeconds)));
    }
    if (typeof patch.attendeeCount === 'number') {
      updatePayload.attendeeCount = Math.max(0, Math.min(5000, Math.round(patch.attendeeCount)));
    }
    try {
      await updateDoc(doc(db, 'students', user.uid, 'attendanceSessions', sessionId), updatePayload);
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteAttendanceSession = async (sessionId: string) => {
    if (!user || !hasVerifiedAttendanceAdminInDb) return;
    const path = `students/${user.uid}/attendanceSessions/${sessionId}`;
    try {
      await deleteDoc(doc(db, 'students', user.uid, 'attendanceSessions', sessionId));
      if (selectedAttendanceSessionId === sessionId) {
        setSelectedAttendanceSessionId(null);
      }
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handleSyncAttendanceRecords = async (
    sessionId: string,
    incomingRecords: Array<{
      id: string;
      attendeeName: string;
      matricNumber: string;
      department: string;
      level: string;
      email: string;
      checkedInAtMs: number;
    }>
  ) => {
    if (!user || !hasVerifiedAttendanceAdminInDb || incomingRecords.length === 0) return;
    let newlySaved = 0;
    for (const rec of incomingRecords) {
      const recordId = sanitizeDocId(rec.id);
      const path = `students/${user.uid}/attendanceSessions/${sessionId}/records/${recordId}`;
      try {
        await setDoc(
          doc(db, 'students', user.uid, 'attendanceSessions', sessionId, 'records', recordId),
          {
            studentId: user.uid,
            sessionId,
            attendeeName: rec.attendeeName.slice(0, 120),
            matricNumber: rec.matricNumber.slice(0, 40),
            department: rec.department.slice(0, 120),
            level: rec.level.slice(0, 40),
            email: (rec.email || '').slice(0, 254),
            checkedInAtMs: Math.round(rec.checkedInAtMs),
            createdAt: serverTimestamp(),
          }
        );
        newlySaved += 1;
      } catch (error) {
        handleFirestoreActionError(error, OperationType.CREATE, path);
      }
    }
    if (newlySaved > 0) {
      const existingSess = attendanceSessions.find((s) => s.id === sessionId);
      const nextCount = Math.max(
        (existingSess?.attendeeCount || 0) + newlySaved,
        attendanceRecords.length + newlySaved
      );
      await handleUpdateAttendanceSession(sessionId, { attendeeCount: nextCount });
    }
  };

  const handleDeleteAttendanceRecord = async (sessionId: string, recordId: string) => {
    if (!user || !hasVerifiedAttendanceAdminInDb) return;
    const path = `students/${user.uid}/attendanceSessions/${sessionId}/records/${recordId}`;
    try {
      await deleteDoc(
        doc(db, 'students', user.uid, 'attendanceSessions', sessionId, 'records', recordId)
      );
      const nextCount = Math.max(0, attendanceRecords.length - 1);
      await handleUpdateAttendanceSession(sessionId, { attendeeCount: nextCount });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handleAddAttendanceAdmin = async (adminEmail: string, note: string) => {
    if (!user || !isPrimaryOwner || !user.email) {
      throw new Error('Only the primary owner can add attendance admins.');
    }
    if (attendanceAdmins.length >= 1000) {
      throw new Error('Maximum limit of 1,000 delegated admins has been reached.');
    }
    const cleanEmail = adminEmail.trim().toLowerCase();
    if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      throw new Error('Please enter a valid email address.');
    }
    if (cleanEmail === PRIMARY_ATTENDANCE_ADMIN_EMAIL) {
      throw new Error('The primary owner already has permanent admin access.');
    }
    if (attendanceAdmins.some((a) => a.email.toLowerCase() === cleanEmail)) {
      throw new Error(`${cleanEmail} already has attendance admin access.`);
    }
    const path = `attendanceAdmins/${cleanEmail}`;
    try {
      await setDoc(doc(db, 'attendanceAdmins', cleanEmail), {
        email: cleanEmail,
        note: note.trim().slice(0, 120),
        addedByUid: user.uid,
        addedByEmail: user.email.trim().toLowerCase().slice(0, 254),
        createdAt: serverTimestamp(),
      });
      const token = await user.getIdToken();
      await fetch('/api/attendance/admins/invalidate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: cleanEmail }),
      }).catch(() => {});
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleBulkAddAttendanceAdmins = async (
    emails: string[],
    note: string
  ): Promise<{ added: number; skipped: number; capped: number }> => {
    if (!user || !isPrimaryOwner || !user.email) {
      throw new Error('Only the primary owner can add attendance admins.');
    }
    const existingSet = new Set(attendanceAdmins.map((a) => a.email.toLowerCase()));
    existingSet.add(PRIMARY_ATTENDANCE_ADMIN_EMAIL);

    const remainingCapacity = Math.max(0, 1000 - attendanceAdmins.length);
    const toCreate: string[] = [];
    let skipped = 0;
    let capped = 0;

    for (const raw of emails) {
      const cleanEmail = raw.trim().toLowerCase();
      if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(cleanEmail)) continue;
      if (existingSet.has(cleanEmail)) {
        skipped += 1;
        continue;
      }
      if (toCreate.length >= remainingCapacity) {
        capped += 1;
        continue;
      }
      existingSet.add(cleanEmail);
      toCreate.push(cleanEmail);
    }

    const cleanNote = note.trim().slice(0, 120);
    const ownerEmail = user.email.trim().toLowerCase().slice(0, 254);
    const chunkSize = 400;

    for (let i = 0; i < toCreate.length; i += chunkSize) {
      const chunk = toCreate.slice(i, i + chunkSize);
      const batch = writeBatch(db);
      for (const emailAddr of chunk) {
        batch.set(doc(db, 'attendanceAdmins', emailAddr), {
          email: emailAddr,
          note: cleanNote,
          addedByUid: user.uid,
          addedByEmail: ownerEmail,
          createdAt: serverTimestamp(),
        });
      }
      try {
        await batch.commit();
      } catch (error) {
        handleFirestoreActionError(error, OperationType.CREATE, 'attendanceAdmins');
      }
    }

    if (toCreate.length > 0) {
      const token = await user.getIdToken();
      await fetch('/api/attendance/admins/invalidate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: '' }),
      }).catch(() => {});
    }

    return { added: toCreate.length, skipped, capped };
  };

  const handleRemoveAttendanceAdmin = async (adminEmail: string) => {
    if (!user || !isPrimaryOwner) return;
    const cleanEmail = adminEmail.trim().toLowerCase();
    if (cleanEmail === PRIMARY_ATTENDANCE_ADMIN_EMAIL) return;
    const path = `attendanceAdmins/${cleanEmail}`;
    try {
      await deleteDoc(doc(db, 'attendanceAdmins', cleanEmail));
      const token = await user.getIdToken();
      await fetch('/api/attendance/admins/invalidate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email: cleanEmail }),
      }).catch(() => {});
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handleUpdateCourseRepPolicy = async (params: {
    periodSeconds?: number;
    grantHours?: number;
    rotateSecret?: boolean;
  }) => {
    if (!user || !isPrimaryOwner || !user.email) {
      throw new Error('Only the primary owner can update Course Rep access policy.');
    }
    const ownerEmail = user.email.trim().toLowerCase().slice(0, 254);
    const gateRef = doc(db, 'appSecurity', 'courseRepGate');
    const settingsRef = doc(db, 'courseRepSettings', 'active');
    const current = courseRepGate;
    const nextSecret = params.rotateSecret
      ? generateCourseRepSecret()
      : current?.accessSecret || generateCourseRepSecret();
    const nextPeriod = Math.max(
      60,
      Math.min(86400, Math.round(params.periodSeconds ?? current?.periodSeconds ?? 300))
    );
    const nextGrant = Math.max(
      1,
      Math.min(720, Math.round(params.grantHours ?? current?.grantHours ?? 24))
    );
    const nextVersion = params.rotateSecret
      ? (current?.secretVersion || 1) + 1
      : current?.secretVersion || 1;

    try {
      const batch = writeBatch(db);
      if (current) {
        batch.update(gateRef, {
          accessSecret: nextSecret,
          periodSeconds: nextPeriod,
          grantHours: nextGrant,
          secretVersion: nextVersion,
          updatedByEmail: ownerEmail,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(gateRef, {
          accessSecret: nextSecret,
          periodSeconds: nextPeriod,
          grantHours: nextGrant,
          secretVersion: nextVersion,
          updatedByEmail: ownerEmail,
          updatedAt: serverTimestamp(),
        });
      }
      if (courseRepSettings) {
        batch.update(settingsRef, {
          periodSeconds: nextPeriod,
          grantHours: nextGrant,
          secretVersion: nextVersion,
          updatedAt: serverTimestamp(),
        });
      } else {
        batch.set(settingsRef, {
          periodSeconds: nextPeriod,
          grantHours: nextGrant,
          secretVersion: nextVersion,
          updatedAt: serverTimestamp(),
        });
      }
      await batch.commit();

      if (params.rotateSecret) {
        const token = await user.getIdToken();
        await fetch('/api/attendance/course-rep/invalidate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ uid: '' }),
        }).catch(() => {});
      }
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, 'appSecurity/courseRepGate');
    }
  };

  const handleRegisterCourseRep = async (
    fullName: string,
    matricNumber: string,
    repEmail?: string
  ): Promise<{ accountStatus: CourseRepAuthProvisionStatus }> => {
    if (!user || !isPrimaryOwner || !user.email) {
      throw new Error('Only the primary portal owner can register Course Rep accounts.');
    }
    const cleanName = cleanCourseRepDisplayName(fullName);
    const normalizedName = normalizeCourseRepName(fullName);
    const cleanMatric = normalizeCourseRepMatric(matricNumber);
    const cleanEmail = normalizeCourseRepEmail(repEmail || '');
    if (cleanName.length < 2) {
      throw new Error('Enter the Course Rep full name.');
    }
    if (cleanMatric.length < 5) {
      throw new Error('Enter a valid registration / matric number.');
    }
    if (!cleanEmail || !isValidCourseRepEmail(cleanEmail)) {
      throw new Error('Enter a valid email address for the Course Rep so they can receive their login link and access code.');
    }

    const repKey = await computeCourseRepKey(cleanMatric);
    const repRef = doc(db, 'registeredCourseReps', repKey);
    const actorEmail = user.email.trim().toLowerCase().slice(0, 254);
    const path = `registeredCourseReps/${repKey}`;

    try {
      const existingSnap = await getDocWithRetry(repRef);
      if (existingSnap.exists()) {
        const existingData = existingSnap.data() as RegisteredCourseRep;
        if (!isPrimaryOwner && existingData.createdByEmail !== actorEmail) {
          throw new Error('This registration number was already registered by another coordinator.');
        }
        await updateDoc(repRef, {
          fullName: cleanName,
          normalizedName,
          email: cleanEmail,
          isActive: true,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(repRef, {
          repKey,
          matricNumber: cleanMatric,
          fullName: cleanName,
          normalizedName,
          email: cleanEmail,
          isActive: true,
          createdByEmail: actorEmail,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }

      const token = await user.getIdToken();
      await fetch('/api/attendance/course-rep/sync-roster', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          upsert: [
            {
              matricNumber: cleanMatric,
              fullName: cleanName,
              email: cleanEmail,
              isActive: true,
            },
          ],
        }),
      }).catch(() => {});

      const provisioned = await provisionCourseRepAuthAccount(cleanEmail, cleanName);
      return { accountStatus: provisioned.status };
    } catch (error) {
      if (
        error instanceof Error &&
        error.message.includes('already registered by another coordinator')
      ) {
        throw error;
      }
      handleFirestoreActionError(error, OperationType.WRITE, path);
    }
  };

  const handleBulkRegisterCourseReps = async (
    entries: ParsedBulkCourseRepEntry[]
  ): Promise<{
    added: number;
    updated: number;
    skipped: number;
    invited: number;
    needsLink: number;
  }> => {
    if (!user || !isPrimaryOwner || !user.email) {
      throw new Error('Only the primary portal owner can import Course Rep accounts.');
    }
    const actorEmail = user.email.trim().toLowerCase().slice(0, 254);
    let added = 0;
    let updated = 0;
    let skipped = 0;
    let invited = 0;
    let needsLink = 0;
    const newlyAddedAccounts: Array<{ email: string; name: string }> = [];
    const syncedUpserts: Array<{
      matricNumber: string;
      fullName: string;
      email: string;
      isActive: boolean;
    }> = [];

    for (const item of entries.slice(0, 200)) {
      const cleanName = cleanCourseRepDisplayName(item.fullName);
      const normalizedName = normalizeCourseRepName(item.fullName);
      const cleanMatric = normalizeCourseRepMatric(item.matricNumber);
      const cleanEmail = normalizeCourseRepEmail(item.email);
      if (cleanName.length < 2 || cleanMatric.length < 5 || !isValidCourseRepEmail(cleanEmail)) {
        skipped += 1;
        continue;
      }

      const repKey = await computeCourseRepKey(cleanMatric);
      const repRef = doc(db, 'registeredCourseReps', repKey);
      const path = `registeredCourseReps/${repKey}`;
      try {
        const existingSnap = await getDocWithRetry(repRef);
        if (existingSnap.exists()) {
          const existingData = existingSnap.data() as RegisteredCourseRep;
          if (!isPrimaryOwner && existingData.createdByEmail !== actorEmail) {
            skipped += 1;
            continue;
          }
          await updateDoc(repRef, {
            fullName: cleanName,
            normalizedName,
            email: cleanEmail,
            isActive: true,
            updatedAt: serverTimestamp(),
          });
          updated += 1;
        } else {
          await setDoc(repRef, {
            repKey,
            matricNumber: cleanMatric,
            fullName: cleanName,
            normalizedName,
            email: cleanEmail,
            isActive: true,
            createdByEmail: actorEmail,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          added += 1;
          newlyAddedAccounts.push({ email: cleanEmail, name: cleanName });
        }
        syncedUpserts.push({
          matricNumber: cleanMatric,
          fullName: cleanName,
          email: cleanEmail,
          isActive: true,
        });
      } catch (error) {
        handleFirestoreActionError(error, OperationType.WRITE, path);
      }
    }

    if (syncedUpserts.length > 0) {
      const token = await user.getIdToken();
      await fetch('/api/attendance/course-rep/sync-roster', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ upsert: syncedUpserts }),
      }).catch(() => {});
    }

    for (const acc of newlyAddedAccounts) {
      const provisioned = await provisionCourseRepAuthAccount(acc.email, acc.name);
      if (provisioned.status === 'created_and_invited') {
        invited += 1;
      } else if (provisioned.status === 'created_needs_link') {
        needsLink += 1;
      }
    }

    return { added, updated, skipped, invited, needsLink };
  };

  const handleSendCourseRepPasswordLink = async (email: string): Promise<void> => {
    if (!user || !isPrimaryOwner) {
      throw new Error('Only the primary portal owner can send Course Rep setup links.');
    }
    const cleanEmail = normalizeCourseRepEmail(email);
    if (!cleanEmail || !isValidCourseRepEmail(cleanEmail)) {
      throw new Error('This Course Rep does not have a valid email address.');
    }
    await sendCourseRepPasswordSetupEmail(cleanEmail, auth);
  };

  const handleRemoveRegisteredCourseRep = async (repKey: string) => {
    if (!user || !isPrimaryOwner) {
      throw new Error('Only the primary portal owner can remove a Course Rep account.');
    }
    const cleanRepKey = repKey.trim().toLowerCase();
    if (!cleanRepKey) return;
    const path = `registeredCourseReps/${cleanRepKey}`;
    try {
      await deleteDoc(doc(db, 'registeredCourseReps', cleanRepKey));
      const token = await user.getIdToken();
      await fetch('/api/attendance/course-rep/sync-roster', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ removeRepKeys: [cleanRepKey] }),
      }).catch(() => {});

      if (isPrimaryOwner) {
        const matchingVerified = verifiedCourseReps.filter((r) => r.repKey === cleanRepKey);
        for (const rep of matchingVerified) {
          await deleteDoc(doc(db, 'courseReps', rep.uid)).catch(() => {});
          await fetch('/api/attendance/course-rep/invalidate', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ uid: rep.uid }),
          }).catch(() => {});
        }
      }
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handleVerifyCourseRepInSession = async (
    matricNumber: string,
    accessCode: string,
    photoDataUrl: string
  ) => {
    if (!user || !user.email || !isEmailVerified) {
      throw new Error('Verified student sign-in required.');
    }
    const token = await user.getIdToken();
    const res = await fetch('/api/attendance/course-rep/verify', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        matricNumber,
        accessCode,
        photoDataUrl,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      ok?: boolean;
      matricNumber?: string;
      repKey?: string;
      photoHash?: string;
      verifiedCode?: string;
      error?: string;
    };
    if (!res.ok || !data.ok || !data.photoHash || !data.matricNumber || !data.verifiedCode) {
      throw new Error(data.error || 'Unable to verify Course Rep sign-in.');
    }

    const settingsSnap = await getDocWithRetry(doc(db, 'courseRepSettings', 'active'));
    if (!settingsSnap.exists()) {
      throw new Error('Course Rep access is not active yet. Please contact your coordinator.');
    }
    const activeSettings = settingsSnap.data() as CourseRepSettings;

    const currentProfile = profileRef.current;
    const cleanEmail = user.email.trim().toLowerCase().slice(0, 254);
    const cleanName = (
      currentProfile?.fullName ||
      user.displayName ||
      cleanEmail.split('@')[0] ||
      'Course Rep'
    )
      .trim()
      .slice(0, 120);
    const cleanMatric = normalizeCourseRepMatric(data.matricNumber);
    const repKey = data.repKey || (await computeCourseRepKey(cleanMatric));
    const repRef = doc(db, 'courseReps', user.uid);
    const existingSnap = await getDocWithRetry(repRef);

    try {
      if (existingSnap.exists()) {
        await updateDoc(repRef, {
          fullName: cleanName,
          matricNumber: cleanMatric,
          repKey,
          photoHash: data.photoHash,
          cameraVerified: true,
          verifiedCode: data.verifiedCode,
          secretVersion: activeSettings.secretVersion,
          grantHours: activeSettings.grantHours,
          updatedAt: serverTimestamp(),
        });
      } else {
        await setDoc(repRef, {
          uid: user.uid,
          email: cleanEmail,
          fullName: cleanName,
          matricNumber: cleanMatric,
          repKey,
          photoHash: data.photoHash,
          cameraVerified: true,
          verifiedCode: data.verifiedCode,
          secretVersion: activeSettings.secretVersion,
          grantHours: activeSettings.grantHours,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      }
    } catch (err) {
      throw new Error(
        toUserFriendlyError(
          err,
          'Access code invalid or expired for this registration number. Request a fresh code and try again.'
        )
      );
    }

    setSessionRoleView('course_rep');
  };

  const handleRevokeCourseRep = async (repUid: string) => {
    if (!user || !isPrimaryOwner) {
      throw new Error('Only the primary owner can revoke Course Rep access.');
    }
    const cleanUid = repUid.trim();
    if (!cleanUid) return;
    const path = `courseReps/${cleanUid}`;
    try {
      await deleteDoc(doc(db, 'courseReps', cleanUid));
      const token = await user.getIdToken();
      await fetch('/api/attendance/course-rep/invalidate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ uid: cleanUid }),
      }).catch(() => {});
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  // Public app download & install landing page (no login required)
  if (showDownloadPage) {
    return (
      <AppDownloadPage
        onOpenApp={() => {
          if (typeof window !== 'undefined') {
            window.history.replaceState(null, '', '/');
          }
          setShowDownloadPage(false);
        }}
      />
    );
  }

  // Public student QR check-in landing view (no login required when scanned)
  if (attendanceScanParams) {
    return (
      <AttendanceCheckInPage
        sessionId={attendanceScanParams.session}
        courseCode={attendanceScanParams.code}
        courseTitle={attendanceScanParams.title}
        venue={attendanceScanParams.venue}
        lecturerName={attendanceScanParams.lecturer}
        qrToken={attendanceScanParams.t}
      />
    );
  }

  if (passwordResetOobCode) {
    const cleanResetQueryAndRoute = (target: {
      email?: string;
      notice: string;
      openResetTab?: boolean;
    }) => {
      if (typeof window !== 'undefined') {
        window.history.replaceState(null, '', '/?portal=courserep');
      }
      setPasswordResetOobCode(null);
      setAuthError(null);
      setAuthNotice(null);
      setPortalRedirectOverride({
        portalRole: 'course_rep',
        email: target.email,
        notice: target.notice,
        openResetTab: target.openResetTab,
        nonce: Date.now(),
      });
    };

    return (
      <CourseRepPasswordSetupScreen
        oobCode={passwordResetOobCode}
        onCompleteRedirect={(verifiedEmail) => {
          cleanResetQueryAndRoute({
            email: verifiedEmail,
            notice:
              'Your password is set. Sign in below with your Course Rep email and new password.',
          });
        }}
        onCancelToLogin={() => {
          cleanResetQueryAndRoute({
            openResetTab: true,
            notice:
              'Enter your Course Rep email below to receive a fresh password setup link.',
          });
        }}
      />
    );
  }

  if (!authReady) {
    return <ModernPageLoader label="Loading MOUAU Scholara..." />;
  }

  if (!user) {
    return (
      <StudentLoginScreen
        initialPortalRole={initialPortalRole}
        portalRedirectOverride={portalRedirectOverride}
        onGoogleSignIn={handleGoogleSignIn}
        onEmailSignIn={handleEmailSignIn}
        onEmailSignUp={handleEmailSignUp}
        onPasswordReset={handlePasswordReset}
        isSigningIn={isSigningIn}
        authError={authError}
        authNotice={authNotice}
        onClearMessages={() => {
          setAuthError(null);
          setAuthNotice(null);
        }}
      />
    );
  }

  if (!isEmailVerified) {
    return (
      <div className="min-h-screen bg-[#EEF8F1]/65 text-slate-900 flex flex-col">
        <header className="h-14 sm:h-16 px-4 sm:px-6 bg-white/95 backdrop-blur-md border-b border-[#D4ECDC] flex items-center justify-between gap-4">
          <span className="inline-flex items-center gap-2.5 text-base sm:text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap">
            <MouauLogo size="md" />
            <span>MOUAU Scholara</span>
          </span>
          <button
            type="button"
            onClick={handleSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg transition-colors whitespace-nowrap"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign Out</span>
          </button>
        </header>

        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <div className="w-full max-w-md bg-white border border-[#D4ECDC] rounded-2xl p-6 sm:p-7 space-y-5 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-[#EEF8F1] border border-[#D4ECDC] rounded-xl text-[#309255] shrink-0">
                <MailCheck className="w-5 h-5" />
              </div>
              <div>
                <h1 className="text-base font-semibold text-slate-900">
                  {verificationMethod === 'link'
                    ? 'Verify Your Email Address'
                    : 'Enter Verification Code'}
                </h1>
                <p className="text-[13px] text-slate-600 mt-1 leading-relaxed">
                  {verificationMethod === 'link' ? (
                    <>
                      Open the verification link sent to{' '}
                      <strong className="text-slate-900 break-all">{user.email}</strong> — once verified, you&apos;ll be redirected straight to your dashboard automatically.
                    </>
                  ) : (
                    <>
                      Enter the 6-digit verification code sent to{' '}
                      <strong className="text-slate-900 break-all">{user.email}</strong> to activate your MOUAU Scholara workspace.
                    </>
                  )}
                </p>
              </div>
            </div>

            {verificationFeedback && (
              <div
                className={`p-3.5 text-xs rounded-lg border leading-relaxed ${
                  verificationFeedback.tone === 'error'
                    ? 'text-rose-800 bg-rose-50 border-rose-200'
                    : 'text-[#1D5C34] bg-[#EEF8F1] border-[#D4ECDC]'
                }`}
              >
                {verificationFeedback.text}
              </div>
            )}

            {verificationMethod === 'link' ? (
              <div className="space-y-2.5">
                <button
                  type="button"
                  onClick={handleCheckVerificationStatus}
                  disabled={isVerifyingCode}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg shadow-xs transition-colors disabled:opacity-60"
                >
                  {isVerifyingCode ? (
                    <>
                      <ModernLoader className="w-4 h-4" />
                      <span>Checking Verification...</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>I&apos;ve Verified</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={handleSendFirebaseVerificationLink}
                  disabled={isSendingCode || verificationCooldownSec > 0}
                  className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#226E3F] bg-[#EEF8F1] hover:bg-[#E1F3E7] border border-[#D4ECDC] rounded-lg transition-colors disabled:opacity-60"
                >
                  {isSendingCode ? (
                    <ModernLoader className="w-3.5 h-3.5" />
                  ) : (
                    <RefreshCw className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {isSendingCode
                      ? 'Sending Link...'
                      : verificationCooldownSec > 0
                      ? `Resend Link in ${verificationCooldownSec}s`
                      : 'Resend Verification Link'}
                  </span>
                </button>

                <div className="pt-2 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => {
                      setVerificationMethod('otp');
                      setVerificationFeedback(null);
                    }}
                    className="w-full text-[11px] font-medium text-slate-600 hover:text-[#309255] py-1"
                  >
                    Have a 6-digit verification code instead?
                  </button>
                </div>
              </div>
            ) : (
              <>
                <form onSubmit={handleVerifyEmailCode} className="space-y-4">
                  <div>
                    <label
                      htmlFor="email-verification-code"
                      className="block text-xs font-medium text-slate-700 mb-1.5"
                    >
                      6-Digit Verification Code
                    </label>
                    <input
                      id="email-verification-code"
                      type="text"
                      inputMode="numeric"
                      autoComplete="one-time-code"
                      maxLength={6}
                      required
                      value={verificationCode}
                      onChange={(e) =>
                        setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="000000"
                      className="w-full px-4 py-3 text-center text-xl font-mono font-bold tracking-[0.45em] bg-[#EEF8F1]/50 border border-[#D4ECDC] rounded-xl text-slate-900 placeholder:text-slate-300 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
                    />
                  </div>

                  <div className="space-y-2.5">
                    <button
                      type="submit"
                      disabled={isVerifyingCode || verificationCode.length !== 6}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg shadow-xs transition-colors disabled:opacity-60"
                    >
                      {isVerifyingCode ? (
                        <>
                          <ModernLoader className="w-4 h-4" />
                          <span>Verifying Code...</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Verify Email &amp; Continue</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={handleResendVerificationCode}
                      disabled={isSendingCode || verificationCooldownSec > 0}
                      className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-medium text-[#226E3F] bg-[#EEF8F1] hover:bg-[#E1F3E7] border border-[#D4ECDC] rounded-lg transition-colors disabled:opacity-60"
                    >
                      {isSendingCode ? (
                        <ModernLoader className="w-3.5 h-3.5" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {isSendingCode
                          ? 'Sending Verification...'
                          : verificationCooldownSec > 0
                          ? `Resend in ${verificationCooldownSec}s`
                          : 'Resend Verification Code'}
                      </span>
                    </button>
                  </div>
                </form>

                <div className="pt-2 border-t border-slate-100 space-y-2">
                  <button
                    type="button"
                    onClick={handleCheckVerificationStatus}
                    disabled={isVerifyingCode}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-slate-800 bg-slate-50 hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors disabled:opacity-60"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#309255]" />
                    <span>I&apos;ve Verified</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSendFirebaseVerificationLink}
                    disabled={isSendingCode || verificationCooldownSec > 0}
                    className="w-full text-[11px] font-medium text-[#309255] hover:underline py-1 disabled:opacity-50"
                  >
                    Send verification link via email instead
                  </button>
                </div>
              </>
            )}

            <p className="text-xs text-slate-500 text-center leading-relaxed">
              Can&apos;t find the email? Check your Spam or Promotions folder, or sign out to use a different email or Google account.
            </p>
          </div>
        </main>
      </div>
    );
  }

  if (profileLoading && !profile) {
    return <ModernPageLoader label="Loading your MOUAU Scholara profile..." />;
  }

  if (profileLoadError && !profile) {
    return (
      <div className="min-h-screen bg-[#EEF8F1]/65 text-slate-900 flex items-center justify-center p-4">
        <div className="w-full max-w-md bg-white border border-[#D4ECDC] rounded-2xl p-6 space-y-4 shadow-[0_12px_32px_rgba(15,23,42,0.06)]">
          <div className="space-y-1.5">
            <h1 className="text-base font-semibold text-slate-900">
              Connection Issue
            </h1>
            <p className="text-[13px] text-slate-600 leading-relaxed">
              {profileLoadError}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                void ensureFirestoreOnline();
                setProfileReloadNonce((n) => n + 1);
              }}
              className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Retry Connection</span>
            </button>
            <button
              type="button"
              onClick={handleSignOut}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium text-slate-700 bg-[#EEF8F1] hover:bg-[#E1F3E7] border border-[#D4ECDC] rounded-lg transition-colors"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  const CHUNKS_PER_BATCH = 5; // 5 * 700KB = ~3.5MB per Firestore commit (well under 10 MiB request limit)

  const handleCreateSchoolNote = async (input: SchoolNoteInput) => {
    if (!user || !profile || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can upload class notes.');
    }
    const noteId = sanitizeDocId(`note_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
    const path = `classNotes/${noteId}`;
    const attachment = input.attachment;
    let parentCreated = false;
    try {
      const firstBatch = writeBatch(db);
      firstBatch.set(doc(db, 'classNotes', noteId), {
        noteId,
        courseCode: input.courseCode,
        courseTitle: input.courseTitle,
        title: input.title,
        weekOrTopic: input.weekOrTopic,
        department: input.department,
        level: input.level,
        content: input.content,
        resourceUrl: input.resourceUrl,
        attachmentKind: attachment ? attachment.kind : 'none',
        attachmentName: attachment ? attachment.name.slice(0, 150) : '',
        attachmentMimeType: attachment ? attachment.mimeType : '',
        attachmentSize: attachment ? attachment.size : 0,
        attachmentChunkCount: attachment ? attachment.chunks.length : 0,
        isPublished: true,
        uploadedByUid: user.uid,
        uploadedByName: (profile.fullName || user.email || 'Course Rep').slice(0, 120),
        uploadedByRole: isStaffCoordinator ? 'Coordinator' : 'Course Rep',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });

      if (attachment) {
        const firstSlice = attachment.chunks.slice(0, CHUNKS_PER_BATCH);
        firstSlice.forEach((chunkData, idx) => {
          firstBatch.set(doc(db, 'classNotes', noteId, 'chunks', String(idx)), {
            noteId,
            chunkIndex: idx,
            mimeType: attachment.mimeType,
            data: chunkData,
            uploadedByUid: user.uid,
            createdAt: serverTimestamp(),
          });
        });
      }
      await firstBatch.commit();
      parentCreated = true;

      if (attachment && attachment.chunks.length > CHUNKS_PER_BATCH) {
        for (let start = CHUNKS_PER_BATCH; start < attachment.chunks.length; start += CHUNKS_PER_BATCH) {
          const batch = writeBatch(db);
          const slice = attachment.chunks.slice(start, start + CHUNKS_PER_BATCH);
          slice.forEach((chunkData, offset) => {
            const idx = start + offset;
            batch.set(doc(db, 'classNotes', noteId, 'chunks', String(idx)), {
              noteId,
              chunkIndex: idx,
              mimeType: attachment.mimeType,
              data: chunkData,
              uploadedByUid: user.uid,
              createdAt: serverTimestamp(),
            });
          });
          await batch.commit();
        }
      }
    } catch (error) {
      if (parentCreated) {
        try {
          const partialChunks = await getDocs(
            query(collection(db, 'classNotes', noteId, 'chunks'), where('noteId', '==', noteId))
          );
          const cleanupBatch = writeBatch(db);
          partialChunks.docs.forEach((d) => cleanupBatch.delete(d.ref));
          cleanupBatch.delete(doc(db, 'classNotes', noteId));
          await cleanupBatch.commit();
        } catch {
          // Best-effort cleanup if later chunk batch failed
        }
      }
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateSchoolNote = async (noteId: string, input: SchoolNoteInput) => {
    if (!user || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can edit class notes.');
    }
    const path = `classNotes/${noteId}`;
    try {
      const shouldReplaceOrRemove = Boolean(input.attachment || input.removeAttachment);
      if (shouldReplaceOrRemove) {
        const existingChunksSnap = await getDocs(
          query(collection(db, 'classNotes', noteId, 'chunks'), where('noteId', '==', noteId))
        );
        if (!existingChunksSnap.empty) {
          const deleteBatch = writeBatch(db);
          existingChunksSnap.docs.forEach((d) => deleteBatch.delete(d.ref));
          await deleteBatch.commit();
        }
      }

      const firstBatch = writeBatch(db);
      const updatePayload: Record<string, unknown> = {
        courseCode: input.courseCode,
        courseTitle: input.courseTitle,
        title: input.title,
        weekOrTopic: input.weekOrTopic,
        department: input.department,
        level: input.level,
        content: input.content,
        resourceUrl: input.resourceUrl,
        updatedAt: serverTimestamp(),
      };

      if (input.attachment) {
        updatePayload.attachmentKind = input.attachment.kind;
        updatePayload.attachmentName = input.attachment.name.slice(0, 150);
        updatePayload.attachmentMimeType = input.attachment.mimeType;
        updatePayload.attachmentSize = input.attachment.size;
        updatePayload.attachmentChunkCount = input.attachment.chunks.length;
        const firstSlice = input.attachment.chunks.slice(0, CHUNKS_PER_BATCH);
        firstSlice.forEach((chunkData, idx) => {
          firstBatch.set(doc(db, 'classNotes', noteId, 'chunks', String(idx)), {
            noteId,
            chunkIndex: idx,
            mimeType: input.attachment!.mimeType,
            data: chunkData,
            uploadedByUid: user.uid,
            createdAt: serverTimestamp(),
          });
        });
      } else if (input.removeAttachment) {
        updatePayload.attachmentKind = 'none';
        updatePayload.attachmentName = '';
        updatePayload.attachmentMimeType = '';
        updatePayload.attachmentSize = 0;
        updatePayload.attachmentChunkCount = 0;
      }

      firstBatch.update(doc(db, 'classNotes', noteId), updatePayload);
      await firstBatch.commit();

      if (input.attachment && input.attachment.chunks.length > CHUNKS_PER_BATCH) {
        for (
          let start = CHUNKS_PER_BATCH;
          start < input.attachment.chunks.length;
          start += CHUNKS_PER_BATCH
        ) {
          const batch = writeBatch(db);
          const slice = input.attachment.chunks.slice(start, start + CHUNKS_PER_BATCH);
          slice.forEach((chunkData, offset) => {
            const idx = start + offset;
            batch.set(doc(db, 'classNotes', noteId, 'chunks', String(idx)), {
              noteId,
              chunkIndex: idx,
              mimeType: input.attachment!.mimeType,
              data: chunkData,
              uploadedByUid: user.uid,
              createdAt: serverTimestamp(),
            });
          });
          await batch.commit();
        }
      }
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, path);
    }
  };

  const handleLoadSchoolNoteAttachment = async (note: SchoolNote): Promise<Blob> => {
    if (!user || !isEmailVerified) {
      throw new Error('Sign in with a verified email to open class note files.');
    }
    const mimeType = note.attachmentMimeType || '';
    const expectedCount = note.attachmentChunkCount || 0;
    if (!mimeType || expectedCount < 1) {
      throw new Error('No uploaded file is attached to this note.');
    }
    const snap = await getDocs(
      query(collection(db, 'classNotes', note.id, 'chunks'), where('noteId', '==', note.id))
    );
    const ordered = snap.docs
      .map((d) => d.data() as { chunkIndex?: number; data?: string; mimeType?: string })
      .sort((a, b) => (a.chunkIndex ?? 0) - (b.chunkIndex ?? 0));
    if (ordered.length === 0) {
      throw new Error('The attached file could not be found.');
    }
    const chunks = ordered.map((c) => c.data || '');
    return reassembleChunksToBlob(chunks, mimeType);
  };

  const handleDeleteSchoolNote = async (noteId: string) => {
    if (!user || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can delete class notes.');
    }
    const path = `classNotes/${noteId}`;
    try {
      const existingChunksSnap = await getDocs(
        query(collection(db, 'classNotes', noteId, 'chunks'), where('noteId', '==', noteId))
      );
      const batch = writeBatch(db);
      existingChunksSnap.docs.forEach((d) => batch.delete(d.ref));
      batch.delete(doc(db, 'classNotes', noteId));
      await batch.commit();
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handleCreateSchoolAssignment = async (input: SchoolAssignmentInput) => {
    if (!user || !profile || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can upload assignments.');
    }
    const assignmentId = sanitizeDocId(`asgn_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
    const path = `classAssignments/${assignmentId}`;
    try {
      await setDoc(doc(db, 'classAssignments', assignmentId), {
        assignmentId,
        courseCode: input.courseCode,
        courseTitle: input.courseTitle,
        title: input.title,
        instructions: input.instructions,
        dueDate: input.dueDate,
        department: input.department,
        level: input.level,
        resourceUrl: input.resourceUrl,
        isPublished: true,
        uploadedByUid: user.uid,
        uploadedByName: (profile.fullName || user.email || 'Course Rep').slice(0, 120),
        uploadedByRole: isStaffCoordinator ? 'Coordinator' : 'Course Rep',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleUpdateSchoolAssignment = async (assignmentId: string, input: SchoolAssignmentInput) => {
    if (!user || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can edit assignments.');
    }
    const path = `classAssignments/${assignmentId}`;
    try {
      await updateDoc(doc(db, 'classAssignments', assignmentId), {
        courseCode: input.courseCode,
        courseTitle: input.courseTitle,
        title: input.title,
        instructions: input.instructions,
        dueDate: input.dueDate,
        department: input.department,
        level: input.level,
        resourceUrl: input.resourceUrl,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteSchoolAssignment = async (assignmentId: string) => {
    if (!user || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can delete assignments.');
    }
    const path = `classAssignments/${assignmentId}`;
    try {
      await deleteDoc(doc(db, 'classAssignments', assignmentId));
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  const handleCreateAnnouncement = async (input: ClassAnnouncementInput) => {
    if (!user || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can post announcements.');
    }
    const announcementId = sanitizeDocId(`ann_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`);
    const path = `classAnnouncements/${announcementId}`;
    const uploaderRole: 'Course Rep' | 'Coordinator' = isStaffCoordinator ? 'Coordinator' : 'Course Rep';
    const uploaderName = (profile?.fullName || user.displayName || user.email || uploaderRole).trim().slice(0, 120);
    try {
      await setDoc(doc(db, 'classAnnouncements', announcementId), {
        announcementId,
        category: input.category,
        courseCode: input.courseCode,
        title: input.title,
        body: input.body,
        department: input.department,
        level: input.level,
        isPinned: input.isPinned,
        isPublished: true,
        pollOptions: input.pollOptions,
        pollClosed: false,
        createdByUid: user.uid,
        createdByName: uploaderName,
        createdByRole: uploaderRole,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.CREATE, path);
    }
  };

  const handleToggleAnnouncementPin = async (announcement: ClassAnnouncement) => {
    if (!user || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can pin announcements.');
    }
    const path = `classAnnouncements/${announcement.id}`;
    try {
      await updateDoc(doc(db, 'classAnnouncements', announcement.id), {
        isPinned: !announcement.isPinned,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, path);
    }
  };

  const handleTogglePollClosed = async (announcement: ClassAnnouncement) => {
    if (!user || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can close or reopen polls.');
    }
    const path = `classAnnouncements/${announcement.id}`;
    try {
      await updateDoc(doc(db, 'classAnnouncements', announcement.id), {
        pollClosed: !announcement.pollClosed,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreActionError(error, OperationType.UPDATE, path);
    }
  };

  const handleDeleteAnnouncement = async (announcementId: string) => {
    if (!user || !isAttendanceAdmin) {
      throw new Error('Only verified Course Reps or coordinators can delete announcements.');
    }
    const path = `classAnnouncements/${announcementId}`;
    try {
      await deleteDoc(doc(db, 'classAnnouncements', announcementId));
    } catch (error) {
      handleFirestoreActionError(error, OperationType.DELETE, path);
    }
  };

  // Unified dashboard: Course Reps share the same dashboard & navigation as Students,
  // with Generate QR, Upload Class Notes, Announcements, and Upload Assignments unlocked.
  const isDedicatedCourseRepPortal = false;

  const navItems: Array<{
    id: 'dashboard' | 'teachings' | 'notes' | 'announcements' | 'assignments' | 'hub' | 'solver' | 'attendance' | 'ai';
    label: string;
    group: 'Academics' | 'Study Tools' | 'Campus';
    count?: number;
    icon: React.ReactNode;
  }> = [
    {
      id: 'dashboard',
      label: 'Dashboard',
      group: 'Academics',
      icon: <LayoutDashboard className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'teachings',
      label: 'Courses',
      group: 'Academics',
      count: lectures.length > 0 ? lectures.length : undefined,
      icon: <BookOpen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'notes',
      label: 'Class Notes',
      group: 'Academics',
      count: schoolNotes.length > 0 ? schoolNotes.length : undefined,
      icon: <NotebookPen className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'assignments',
      label: 'Assignments',
      group: 'Academics',
      count: schoolAssignments.length > 0 ? schoolAssignments.length : undefined,
      icon: <FileText className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'hub',
      label: 'Exams & Hub',
      group: 'Study Tools',
      icon: <GraduationCap className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'solver',
      label: 'Solver',
      group: 'Study Tools',
      icon: <Calculator className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'ai',
      label: 'Assistant',
      group: 'Study Tools',
      icon: <Bot className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'announcements',
      label: 'Announcements',
      group: 'Campus',
      count: classAnnouncements.length > 0 ? classAnnouncements.length : undefined,
      icon: <Megaphone className="w-4 h-4 shrink-0" />,
    },
    {
      id: 'attendance',
      label: isAttendanceAdmin ? 'Generate QR' : 'Scan QR',
      group: 'Campus',
      icon: <QrCode className="w-4 h-4 shrink-0" />,
    },
  ];

  const navGroups: Array<'Academics' | 'Study Tools' | 'Campus'> = [
    'Academics',
    'Study Tools',
    'Campus',
  ];

  const activeNavTitle = isDedicatedCourseRepPortal
    ? isAttendanceAdmin
      ? 'Course Rep Attendance Console'
      : 'Course Rep Access'
    : navItems.find((n) => n.id === activeView)?.label || 'Dashboard';

  const accountRoleLabel = isStaffCoordinator
    ? 'Coordinator'
    : isAttendanceAdmin
    ? 'Course Rep'
    : 'Student';

  const userInitials = (profile?.fullName || user.email || 'M')
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() || '')
    .join('') || 'M';

  const renderSidebarBody = (isMobileDrawer: boolean) => {
    const closeIfMobile = () => {
      if (isMobileDrawer) setMobileSidebarOpen(false);
    };

    return (
      <div className="flex flex-col flex-1 min-h-0">
        {/* Brand Header */}
        <div className={`${isMobileDrawer ? 'h-14' : 'h-16'} px-4 flex items-center justify-between gap-2 border-b border-slate-100 dark:border-[#1F2E25] shrink-0`}>
          <button
            type="button"
            onClick={() => {
              setActiveView(isDedicatedCourseRepPortal ? 'attendance' : 'dashboard');
              closeIfMobile();
            }}
            className="inline-flex items-center gap-2.5 text-left min-w-0"
            title="MOUAU Scholara"
          >
            <MouauLogo size={isMobileDrawer ? 'sm' : 'md'} className="shrink-0" />
            <span className="flex flex-col leading-tight min-w-0">
              <span className="text-[14px] font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                MOUAU Scholara
              </span>
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                {accountRoleLabel}
              </span>
            </span>
          </button>

          {isMobileDrawer && (
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(false)}
              aria-label="Close navigation menu"
              className="w-10 h-10 inline-flex items-center justify-center rounded-lg text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-[#1A261F] transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* Grouped Navigation */}
        <nav
          aria-label="Primary navigation"
          className={`flex-1 overflow-y-auto no-scrollbar px-3 ${
            isMobileDrawer ? 'py-2.5 space-y-3' : 'py-4 space-y-5'
          }`}
        >
          {navGroups.map((group) => {
            const itemsInGroup = navItems.filter((item) => item.group === group);
            return (
              <div key={group} className="space-y-0.5">
                <p className="px-3 pb-1 text-[11px] font-semibold text-slate-400 dark:text-slate-500">
                  {group}
                </p>
                {itemsInGroup.map((item) => {
                  const active = isDedicatedCourseRepPortal || activeView === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setActiveView(item.id);
                        closeIfMobile();
                      }}
                      className={`w-full flex items-center justify-between gap-2.5 px-3 ${
                        isMobileDrawer ? 'min-h-[40px] py-2' : 'py-2'
                      } text-[13px] rounded-xl transition-colors whitespace-nowrap ${
                        active
                          ? 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] font-semibold'
                          : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#16221B] font-medium'
                      }`}
                    >
                      <span className="inline-flex items-center gap-3 min-w-0">
                        <span className={active ? 'text-[#1B5832] dark:text-[#86EFAC]' : 'text-slate-400 dark:text-slate-500'}>
                          {item.icon}
                        </span>
                        <span className="truncate">{item.label}</span>
                      </span>
                      {typeof item.count === 'number' && (
                        <span
                          className={`text-[11px] font-mono tabular-nums shrink-0 ${
                            active ? 'text-[#1B5832] font-semibold' : 'text-slate-400'
                          }`}
                        >
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}

                {group === 'Campus' && !isDedicatedCourseRepPortal && (
                  <button
                    type="button"
                    onClick={() => {
                      setShowCoursesDrawer(true);
                      closeIfMobile();
                    }}
                    className={`w-full flex items-center justify-between gap-2.5 px-3 ${
                      isMobileDrawer ? 'min-h-[40px] py-2' : 'py-2'
                    } text-[13px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#16221B] rounded-xl transition-colors whitespace-nowrap`}
                  >
                    <span className="inline-flex items-center gap-3 min-w-0">
                      <Library className="w-4 h-4 text-slate-400 dark:text-slate-500 shrink-0" />
                      <span className="truncate">Course Catalog</span>
                    </span>
                    <span className="font-mono text-[11px] text-slate-400 dark:text-slate-500 tabular-nums shrink-0">
                      {enrollments.length}
                    </span>
                  </button>
                )}
              </div>
            );
          })}
        </nav>

        {/* Account Footer */}
        <div className={`${isMobileDrawer ? 'p-2.5 space-y-2' : 'p-3 space-y-2.5'} border-t border-slate-100 dark:border-[#1F2E25] bg-slate-50/50 dark:bg-[#0D1510] shrink-0`}>
          <PWAInstallButton />

          {profile && (
            <div className="flex items-center gap-2.5 px-1.5">
              <div
                aria-hidden="true"
                className="w-9 h-9 rounded-full bg-[#EEF8F1] dark:bg-[#17291E] border border-[#CBE6D4] dark:border-[#2C4736] text-[#1B5832] dark:text-[#86EFAC] text-xs font-semibold flex items-center justify-center shrink-0"
              >
                {userInitials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {profile.fullName}
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                  {profile.department} · {profile.level}
                </p>
              </div>
            </div>
          )}

          {isDedicatedCourseRepPortal && (
            <button
              type="button"
              onClick={() => {
                setSessionRoleView('student');
                setActiveView('dashboard');
                closeIfMobile();
              }}
              className="w-full flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#142019] border border-slate-200 dark:border-[#24342B] hover:bg-slate-50 dark:hover:bg-[#1A2920] rounded-lg transition-colors"
            >
              <LayoutDashboard className="w-3.5 h-3.5 text-slate-500 shrink-0" />
              <span>Student Portal</span>
            </button>
          )}

          <div className="grid grid-cols-2 gap-1.5">
            <button
              type="button"
              onClick={() => {
                setShowProfileModal(true);
                closeIfMobile();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#142019] border border-slate-200/90 dark:border-[#24342B] hover:bg-slate-100 dark:hover:bg-[#1D2D23] rounded-lg transition-colors whitespace-nowrap"
            >
              <Settings2 className="w-3.5 h-3.5 shrink-0" />
              <span>Profile</span>
            </button>
            <button
              type="button"
              onClick={() => {
                closeIfMobile();
                handleSignOut();
              }}
              className="inline-flex items-center justify-center gap-1.5 px-2.5 py-2 text-xs font-medium text-rose-700 dark:text-rose-400 bg-white dark:bg-[#142019] border border-rose-200/80 dark:border-rose-900/70 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors whitespace-nowrap"
            >
              <LogOut className="w-3.5 h-3.5 shrink-0" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#F6F8F7] dark:bg-[#0B120E] text-slate-900 dark:text-slate-100 transition-colors">
      <OfflineIndicator />
      {/* Desktop Clean Sidebar */}
      <aside className="no-print hidden lg:flex lg:w-[256px] shrink-0 flex-col bg-white dark:bg-[#0F1813] border-r border-slate-200/85 dark:border-[#1F2E25] sticky top-0 h-screen">
        {renderSidebarBody(false)}
      </aside>

      {/* Mobile Native App Bar (< lg) */}
      <header className="no-print lg:hidden shrink-0 bg-white/95 dark:bg-[#0F1813]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-[#1F2E25] sticky top-0 z-30 pt-safe">
        <div className="h-14 px-2.5 flex items-center justify-between gap-2">
          <div className="flex items-center gap-1 min-w-0">
            {activeView !== 'dashboard' && !isDedicatedCourseRepPortal ? (
              <button
                type="button"
                onClick={() => setActiveView('dashboard')}
                aria-label="Back to home"
                className="w-11 h-11 inline-flex items-center justify-center rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A261F] app-press shrink-0"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(true)}
                aria-label="Open navigation menu"
                aria-expanded={mobileSidebarOpen}
                className="w-11 h-11 inline-flex items-center justify-center rounded-full text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-[#1A261F] app-press shrink-0"
              >
                <Menu className="w-5 h-5" />
              </button>
            )}

            <button
              type="button"
              onClick={() =>
                activeView === 'dashboard'
                  ? setActiveView(isDedicatedCourseRepPortal ? 'attendance' : 'dashboard')
                  : setMobileSidebarOpen(true)
              }
              className="inline-flex items-center gap-2 min-w-0 text-left px-1 rounded-xl"
            >
              {activeView === 'dashboard' && <MouauLogo size="sm" className="shrink-0" />}
              <span className="text-[16px] font-bold tracking-tight text-slate-900 dark:text-slate-100 truncate">
                {activeView === 'dashboard' ? 'MOUAU Scholara' : activeNavTitle}
              </span>
            </button>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <PWAInstallButton compact label="Get App" />
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light mode' : 'Dark mode'}
              className="w-10 h-10 inline-flex items-center justify-center rounded-full text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-[#1A261F] app-press"
            >
              {isDark ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>
            <button
              type="button"
              onClick={() => setShowProfileModal(true)}
              aria-label="Open profile settings"
              className="w-10 h-10 inline-flex items-center justify-center rounded-full hover:bg-slate-100 dark:hover:bg-[#1A261F] app-press shrink-0"
            >
              <span className="w-8 h-8 rounded-full bg-[#1B5832] dark:bg-[#1E3B29] border border-[#144426] dark:border-[#2C5A3D] text-white dark:text-[#86EFAC] text-xs font-semibold flex items-center justify-center">
                {userInitials}
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Mobile Slide-Over Sidebar Drawer (< lg) */}
      <div
        className={`no-print lg:hidden fixed inset-0 z-50 transition-[opacity,visibility] duration-200 ${
          mobileSidebarOpen
            ? 'opacity-100 visible pointer-events-auto'
            : 'opacity-0 invisible pointer-events-none'
        }`}
        aria-hidden={!mobileSidebarOpen}
      >
        {/* Backdrop */}
        <div
          className="absolute inset-0 bg-slate-900/40 backdrop-blur-[2px]"
          onClick={() => setMobileSidebarOpen(false)}
        />
        {/* Drawer Panel */}
        <aside
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
          className={`relative z-10 h-full w-[284px] max-w-[84vw] bg-white dark:bg-[#0F1813] shadow-2xl border-r border-slate-200/80 dark:border-[#1F2E25] flex flex-col transform transition-transform duration-200 ease-out ${
            mobileSidebarOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          {renderSidebarBody(true)}
        </aside>
      </div>

      {profile && (
        <div className="flex-1 min-w-0 bg-[#F6F8F7] dark:bg-[#0B120E] flex flex-col min-h-screen transition-colors">
          {/* Desktop Top Workspace Bar (hidden on mobile to eliminate double headers) */}
          <div className="no-print hidden lg:flex px-8 h-16 bg-white dark:bg-[#0F1813] border-b border-slate-200/85 dark:border-[#1F2E25] items-center justify-between gap-4">
            <div className="min-w-0">
              <h1 className="text-base font-semibold text-slate-900 dark:text-slate-100 tracking-tight truncate">
                {activeNavTitle}
              </h1>
              {isDedicatedCourseRepPortal && (
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  {profile.fullName}
                  {profile.matricNumber ? ` · ${profile.matricNumber}` : ''}
                </p>
              )}
            </div>

            {!isDedicatedCourseRepPortal && (
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={toggleTheme}
                  aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                  title={isDark ? 'Light mode' : 'Dark mode'}
                  className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-slate-200 dark:border-[#24342B] bg-white dark:bg-[#142019] text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#1C2B22] transition-colors"
                >
                  {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={handleNewAssignmentComposer}
                  className="px-3.5 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors whitespace-nowrap shrink-0"
                >
                  New Assignment
                </button>
              </div>
            )}
          </div>

          <main className="flex-1 min-w-0 overflow-y-auto">
            <div key={activeView} className="page-enter max-w-6xl mx-auto px-3.5 pt-3.5 sm:p-6 lg:p-8 pb-24 lg:pb-8 space-y-5 sm:space-y-6">
              {courseRepVerificationError && (
                <div className="flex items-start justify-between gap-3 p-3.5 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 rounded-xl">
                  <span className="leading-relaxed">{courseRepVerificationError}</span>
                  <button
                    type="button"
                    onClick={() => setCourseRepVerificationError(null)}
                    aria-label="Dismiss error"
                    className="p-1 text-rose-600 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-100 rounded-md shrink-0"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {(activeView === 'teachings' || activeView === 'solver') && (
                <TodayLearningPlanCard
                  profile={profile}
                  enrollments={enrollments}
                  lectures={lectures}
                  timetableItems={timetableItems}
                  assignments={assignments}
                  studiedToday={studiedToday}
                  onStartModuleLesson={handleStartDailyModuleLesson}
                  onPracticeCbt={handlePracticeCbtFromInsights}
                  onOpenTimetable={() => {
                    setHubTab('timetable');
                    setActiveView('hub');
                  }}
                  onOpenAssignment={handleOpenAssignment}
                />
              )}

              {activeView === 'dashboard' ? (
                <DashboardOverview
                  profile={profile}
                  enrollments={enrollments}
                  lectures={lectures}
                  assignments={assignments}
                  cbtAttempts={cbtAttempts}
                  gpaRecords={gpaRecords}
                  timetableItems={timetableItems}
                  attendanceSessions={attendanceSessions}
                  announcements={classAnnouncements}
                  isAttendanceAdmin={isAttendanceAdmin}
                  courseRepRecord={isCourseRepPassValid && sessionRoleView !== 'student' ? courseRepRecord : null}
                  currentStreak={effectiveStreak}
                  studiedToday={studiedToday}
                  onNavigateView={(view, nextHubTab) => {
                    if (nextHubTab) setHubTab(nextHubTab);
                    setActiveView(view);
                  }}
                  onOpenCoursesDrawer={() => setShowCoursesDrawer(true)}
                  onOpenAssignment={handleOpenAssignment}
                  onStartModuleLesson={handleStartDailyModuleLesson}
                  onFocusComplete={() => {
                    void recordStudyActivity();
                  }}
                />
              ) : activeView === 'announcements' ? (
                <AnnouncementsSection
                  profile={profile}
                  announcements={classAnnouncements}
                  loading={loadingAnnouncements}
                  canPost={isAttendanceAdmin}
                  canModerateAll={isStaffCoordinator}
                  currentUid={user.uid}
                  onCreateAnnouncement={handleCreateAnnouncement}
                  onTogglePin={handleToggleAnnouncementPin}
                  onTogglePollClosed={handleTogglePollClosed}
                  onDeleteAnnouncement={handleDeleteAnnouncement}
                />
              ) : activeView === 'ai' ? (
                <AiTutorSection
                  studentUid={user.uid}
                  courseCode={courseCode}
                  courseTitle={courseTitle}
                  collegeId={collegeId}
                  department={department}
                  level={level}
                  getAuthToken={() => user.getIdToken()}
                  onRecordActivity={recordStudyActivity}
                  onSaveSolvedToAssignments={handleSaveAiSolvedAssignment}
                  onSendPromptToSolver={(promptText) => {
                    setQuestion(promptText);
                    setActiveAssignmentId(null);
                    setSolveError(null);
                    setActiveView('solver');
                  }}
                />
              ) : activeView === 'hub' ? (
                <StudyHubSection
                  activeTab={hubTab}
                  onChangeTab={setHubTab}
                  courseCode={courseCode}
                  courseTitle={courseTitle}
                  collegeId={collegeId}
                  level={level}
                  currentStreak={effectiveStreak}
                  enrollments={enrollments}
                  lectures={lectures}
                  assignments={assignments}
                  cbtAttempts={cbtAttempts}
                  gpaRecords={gpaRecords}
                  flashcardDecks={flashcardDecks}
                  timetableItems={timetableItems}
                  onGenerateCbt={handleGenerateCbt}
                  onSaveCbtAttempt={handleSaveCbtAttempt}
                  onDeleteCbtAttempt={handleDeleteCbtAttempt}
                  onSaveGpaRecord={handleSaveGpaRecord}
                  onDeleteGpaRecord={handleDeleteGpaRecord}
                  onGenerateFlashcards={handleGenerateFlashcards}
                  onSaveFlashcardDeck={handleSaveFlashcardDeck}
                  onUpdateFlashcardMastered={handleUpdateFlashcardMastered}
                  onDeleteFlashcardDeck={handleDeleteFlashcardDeck}
                  onAddTimetableItem={handleAddTimetableItem}
                  onDeleteTimetableItem={handleDeleteTimetableItem}
                  onStudyTopicInTeachings={handleStudyTopicInTeachings}
                  onPracticeCbt={handlePracticeCbtFromInsights}
                />
              ) : activeView === 'teachings' ? (
                <TeachingsSection
                  courseCode={courseCode}
                  courseTitle={courseTitle}
                  collegeId={collegeId}
                  department={department}
                  level={level}
                  enrollments={enrollments}
                  lectures={lectures}
                  activeLectureId={activeLectureId}
                  isGenerating={isGeneratingLecture}
                  teachError={teachError}
                  onChangeCourse={(next) => {
                    setCourseCode(next.courseCode);
                    setCourseTitle(next.courseTitle);
                    setCollegeId(next.collegeId);
                    setDepartment(next.department);
                    setLevel(next.level);
                  }}
                  onGenerateLecture={(topic, preserveExactTopic) =>
                    handleGenerateLecture(topic, { preserveExactTopic })
                  }
                  onGenerateAllModules={handleGenerateAllModules}
                  onCancelBatchLectures={handleCancelBatchLectures}
                  batchProgress={batchLectureProgress}
                  onSelectLecture={(id) => setActiveLectureId(id)}
                  onDeleteLecture={handleDeleteLecture}
                  onPracticeInSolver={handlePracticeInSolver}
                  onAskModuleQuestion={handleAskModuleQuestion}
                  onSaveCourseAssignment={handleSaveCourseAssignmentSheet}
                  onOpenCourseAssignmentInSolver={handleOpenCourseSheetInSolver}
                  requestedModuleJump={requestedModuleJump}
                />
              ) : activeView === 'notes' ? (
                <SchoolNotesSection
                  profile={profile}
                  notes={schoolNotes}
                  loading={loadingSchoolNotes}
                  canUpload={isAttendanceAdmin}
                  canModerateAll={isStaffCoordinator}
                  currentUid={user.uid}
                  defaultCourseCode={courseCode}
                  defaultCourseTitle={courseTitle}
                  onCreateNote={handleCreateSchoolNote}
                  onUpdateNote={handleUpdateSchoolNote}
                  onDeleteNote={handleDeleteSchoolNote}
                  onLoadAttachment={handleLoadSchoolNoteAttachment}
                  onPracticeInSolver={(code, titleText, topicText) => {
                    setCourseCode(code);
                    setCourseTitle(titleText);
                    setQuestion(`Explain and give practice questions on: ${topicText} (${code} — ${titleText})`);
                    setActiveView('solver');
                  }}
                />
              ) : activeView === 'assignments' ? (
                <div className="space-y-4">
                  <div className="inline-flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
                    <button
                      type="button"
                      onClick={() => setAssignmentsTab('school')}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        assignmentsTab === 'school'
                          ? 'bg-[#EEF8F1] text-[#1B5832]'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      School Assignments ({schoolAssignments.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssignmentsTab('personal')}
                      className={`px-3.5 py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                        assignmentsTab === 'personal'
                          ? 'bg-[#EEF8F1] text-[#1B5832]'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      My Saved Work ({assignments.length})
                    </button>
                  </div>

                  {assignmentsTab === 'school' ? (
                    <SchoolAssignmentsSection
                      profile={profile}
                      assignments={schoolAssignments}
                      loading={loadingSchoolAssignments}
                      canUpload={isAttendanceAdmin}
                      canModerateAll={isStaffCoordinator}
                      currentUid={user.uid}
                      defaultCourseCode={courseCode}
                      defaultCourseTitle={courseTitle}
                      onCreateAssignment={handleCreateSchoolAssignment}
                      onUpdateAssignment={handleUpdateSchoolAssignment}
                      onDeleteAssignment={handleDeleteSchoolAssignment}
                      onSolveInSolver={(code, titleText, promptText, due) => {
                        setCourseCode(code);
                        setCourseTitle(titleText);
                        setQuestion(promptText);
                        setDueDate(due || '');
                        setActiveView('solver');
                      }}
                    />
                  ) : (
                    <AssignmentsSection
                      profile={profile}
                      assignments={assignments}
                      activeAssignmentId={activeAssignmentId}
                      onCreatePendingAssignment={handleCreatePendingAssignment}
                      onOpenAssignment={handleOpenAssignment}
                      onSolvePendingAssignment={handleSolvePendingAssignment}
                      onMarkSubmitted={handleMarkSubmitted}
                      onDeleteAssignment={handleDeleteAssignment}
                      onOpenCourseSheetInSolver={handleOpenCourseSheetInSolver}
                      solvingAssignmentId={solvingAssignmentId}
                      solveError={solveError}
                    />
                  )}
                </div>
              ) : activeView === 'attendance' ? (
                isAttendanceAdmin ? (
                  <AttendanceSection
                    profile={profile}
                    isPrimaryAdmin={isPrimaryOwner}
                    isStaffCoordinator={isStaffCoordinator}
                    currentUserEmail={user.email || ''}
                    courseRepGate={courseRepGate}
                    registeredCourseReps={registeredCourseReps}
                    verifiedCourseReps={verifiedCourseReps}
                    admins={attendanceAdmins}
                    registeredUsers={registeredUsers}
                    enrollments={enrollments}
                    sessions={attendanceSessions}
                    selectedSessionId={selectedAttendanceSessionId}
                    records={attendanceRecords}
                    defaultCourseCode={courseCode}
                    defaultCourseTitle={courseTitle}
                    getAuthToken={() => user.getIdToken()}
                    onSelectSession={setSelectedAttendanceSessionId}
                    onCreateSession={handleCreateAttendanceSession}
                    onUpdateSession={handleUpdateAttendanceSession}
                    onDeleteSession={handleDeleteAttendanceSession}
                    onSyncRecords={handleSyncAttendanceRecords}
                    onDeleteRecord={handleDeleteAttendanceRecord}
                    onAddAdmin={handleAddAttendanceAdmin}
                    onBulkAddAdmins={handleBulkAddAttendanceAdmins}
                    onRemoveAdmin={handleRemoveAttendanceAdmin}
                    onUpdateCourseRepPolicy={handleUpdateCourseRepPolicy}
                    onRegisterCourseRep={handleRegisterCourseRep}
                    onBulkRegisterCourseReps={handleBulkRegisterCourseReps}
                    onSendCourseRepPasswordLink={handleSendCourseRepPasswordLink}
                    onRemoveRegisteredCourseRep={handleRemoveRegisteredCourseRep}
                    onRevokeCourseRep={handleRevokeCourseRep}
                  />
                ) : (
                  <AttendanceScannerSection
                    profile={profile}
                    getAuthToken={() => user.getIdToken()}
                    onVerifyCourseRepInSession={handleVerifyCourseRepInSession}
                    courseRepOnly={sessionRoleView === 'course_rep'}
                  />
                )
              ) : (
                <>
                  {/* Assignment & Course Solver Studio */}
                  <section className="no-print bg-white border border-[#D4ECDC] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                    <div className="pb-4 border-b border-[#E6F4EB]">
                      <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900">
                        Course &amp; Assignment Solver
                      </h1>
                    </div>

                    <form onSubmit={handleSolveFromComposer} className="mt-5 space-y-4">
                      <div>
                        <label
                          htmlFor="solver-course-select"
                          className="block text-xs font-medium text-slate-700 mb-1.5"
                        >
                          Select Course
                        </label>
                        <select
                          id="solver-course-select"
                          value={
                            ALL_MOUAU_COURSES.find(
                              (c) => c.code.toUpperCase() === courseCode.trim().toUpperCase()
                            )?.code ?? ''
                          }
                          onChange={(e) => {
                            const selected = ALL_MOUAU_COURSES.find((c) => c.code === e.target.value);
                            if (selected) {
                              setCourseCode(selected.code);
                              setCourseTitle(selected.title);
                              setCollegeId(selected.collegeId);
                              setDepartment(selected.department);
                              setLevel(selected.level);
                              setMode(selected.defaultMode);
                            }
                          }}
                          className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
                        >
                          <option value="">Custom or Manual Course ({courseCode || 'Enter below'})</option>
                          {enrollments.length > 0 && (
                            <optgroup label="My Registered Courses">
                              {enrollments.map((enr) => (
                                <option key={`solver-enr-${enr.id}`} value={enr.courseCode}>
                                  {enr.courseCode} — {enr.courseTitle}
                                </option>
                              ))}
                            </optgroup>
                          )}
                          {MOUAU_COLLEGES.map((col) => (
                            <optgroup key={col.id} label={`${col.acronym} — ${col.name}`}>
                              {col.courses.map((c) => (
                                <option key={c.code} value={c.code}>
                                  {c.code} — {c.title}
                                </option>
                              ))}
                            </optgroup>
                          ))}
                        </select>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-3">
                          <label
                            htmlFor="course-code-input"
                            className="block text-xs font-medium text-slate-700 mb-1.5"
                          >
                            Course Code
                          </label>
                          <input
                            id="course-code-input"
                            type="text"
                            maxLength={30}
                            value={courseCode}
                            onChange={(e) => setCourseCode(e.target.value)}
                            placeholder="e.g., GST 111"
                            className="w-full px-3 py-2.5 text-sm font-mono bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
                          />
                        </div>

                        <div className="md:col-span-5">
                          <label
                            htmlFor="course-title-input"
                            className="block text-xs font-medium text-slate-700 mb-1.5"
                          >
                            Course Title
                          </label>
                          <input
                            id="course-title-input"
                            type="text"
                            maxLength={160}
                            value={courseTitle}
                            onChange={(e) => setCourseTitle(e.target.value)}
                            placeholder="e.g., Communication in English I"
                            className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
                          />
                        </div>

                        <div className="md:col-span-4">
                          <label
                            htmlFor="college-select"
                            className="block text-xs font-medium text-slate-700 mb-1.5"
                          >
                            MOUAU College
                          </label>
                          <select
                            id="college-select"
                            value={collegeId}
                            onChange={(e) => {
                              const nextId = e.target.value;
                              setCollegeId(nextId);
                              const col = MOUAU_COLLEGES.find((c) => c.id === nextId);
                              if (col) setDepartment(col.departments[0]);
                            }}
                            className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
                          >
                            {MOUAU_COLLEGES.map((c) => (
                              <option key={c.id} value={c.id}>
                                {c.acronym} — {c.name}
                              </option>
                            ))}
                          </select>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
                        <div className="md:col-span-5">
                          <label
                            htmlFor="dept-input"
                            className="block text-xs font-medium text-slate-700 mb-1.5"
                          >
                            Department
                          </label>
                          <select
                            id="dept-input"
                            value={department}
                            onChange={(e) => setDepartment(e.target.value)}
                            className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
                          >
                            {activeCollege.departments.map((d) => (
                              <option key={d} value={d}>
                                {d}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="md:col-span-4">
                          <label
                            htmlFor="level-select"
                            className="block text-xs font-medium text-slate-700 mb-1.5"
                          >
                            Academic Level
                          </label>
                          <select
                            id="level-select"
                            value={level}
                            onChange={(e) => setLevel(e.target.value as AcademicLevel)}
                            className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
                          >
                            {ACADEMIC_LEVELS.map((lvl) => (
                              <option key={lvl} value={lvl}>
                                {lvl}
                              </option>
                            ))}
                          </select>
                        </div>

                        <div className="md:col-span-3">
                          <label
                            htmlFor="due-date-input"
                            className="block text-xs font-medium text-slate-700 mb-1.5"
                          >
                            Due Date (Optional)
                          </label>
                          <input
                            id="due-date-input"
                            type="date"
                            value={dueDate}
                            onChange={(e) => setDueDate(e.target.value)}
                            className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
                          />
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-slate-700 mb-1.5">
                          Response Format
                        </span>
                        <div className="flex flex-wrap gap-1.5 p-1.5 bg-[#EEF8F1] border border-[#D4ECDC] rounded-xl">
                          {OUTPUT_MODES.map((m) => {
                            const active = mode === m.id;
                            return (
                              <button
                                key={m.id}
                                type="button"
                                onClick={() => setMode(m.id)}
                                title={m.description}
                                className={`px-3.5 py-1.5 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                                  active
                                    ? 'bg-white border border-[#309255] text-[#226E3F] font-semibold shadow-xs'
                                    : 'text-slate-600 hover:text-[#226E3F]'
                                }`}
                              >
                                {m.id}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label
                            htmlFor="question-input"
                            className="block text-xs font-medium text-slate-700"
                          >
                            Assignment Question or Course Topic
                          </label>
                          {question && (
                            <button
                              type="button"
                              onClick={() => setQuestion('')}
                              className="text-xs text-slate-500 hover:text-slate-800"
                            >
                              Clear text
                            </button>
                          )}
                        </div>
                        <textarea
                          id="question-input"
                          rows={5}
                          maxLength={20000}
                          value={question}
                          onChange={(e) => setQuestion(e.target.value)}
                          placeholder="Paste your MOUAU assignment, calculation, essay prompt, lab sheet, or lecture topic..."
                          className="w-full px-3.5 py-3 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white leading-relaxed transition-colors"
                        />
                      </div>

                      <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-3 pt-1">
                        <div className="flex flex-wrap items-center gap-2.5">
                          <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2.5 sm:py-2 text-xs font-medium text-slate-700 bg-[#EEF8F1]/70 hover:bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg cursor-pointer transition-colors whitespace-nowrap">
                            <Upload className="w-3.5 h-3.5 text-[#309255]" />
                            <span>Upload Photo, PDF, or Code</span>
                            <input
                              type="file"
                              accept="image/*,.heic,.heif,application/pdf,.txt,.md,.py,.js,.ts,.tsx,.cpp,.c,.java,.csv,.json"
                              onChange={handleFileChange}
                              className="hidden"
                            />
                          </label>

                          {attachment && (
                            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg text-xs text-[#1D5C34] max-w-full">
                              {attachment.previewUrl ? (
                                <ImagePlus className="w-3.5 h-3.5 text-[#309255] shrink-0" />
                              ) : (
                                <FileText className="w-3.5 h-3.5 text-[#309255] shrink-0" />
                              )}
                              <span className="max-w-[200px] truncate">{attachment.name}</span>
                              <button
                                type="button"
                                onClick={() => setAttachment(null)}
                                aria-label="Remove attachment"
                                className="text-[#309255] hover:text-[#1D5C34] shrink-0"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>

                        <button
                          type="submit"
                          disabled={isSolving || (!question.trim() && !attachment)}
                          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg shadow-xs transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap shrink-0"
                        >
                          {isSolving ? (
                            <>
                              <ModernLoader className="w-4 h-4" />
                              <span>Solving &amp; Saving...</span>
                            </>
                          ) : (
                            <>
                              <span>Solve &amp; Save Assignment</span>
                              <ArrowRight className="w-4 h-4" />
                            </>
                          )}
                        </button>
                      </div>
                    </form>

                    {solveError && (
                      <div className="mt-4 p-3.5 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 rounded-lg">
                        <strong>Unable to complete solution:</strong> {solveError}
                      </div>
                    )}
                  </section>

                  {isSolving && (
                    <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-xl p-6 space-y-4 animate-pulse shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
                      <div className="h-5 w-1/3 bg-slate-200 dark:bg-[#1E2E24] rounded" />
                      <div className="h-20 w-full bg-slate-100 dark:bg-[#18251D] rounded-lg" />
                      <div className="space-y-2.5 pt-2">
                        <div className="h-3.5 w-full bg-slate-100 dark:bg-[#18251D] rounded" />
                        <div className="h-3.5 w-11/12 bg-slate-100 dark:bg-[#18251D] rounded" />
                        <div className="h-3.5 w-4/5 bg-slate-100 dark:bg-[#18251D] rounded" />
                      </div>
                    </div>
                  )}

                  {!isSolving && activeAssignment && activeAssignment.status !== 'pending' && (
                    <SolutionWorkspace
                      courseCode={activeAssignment.courseCode}
                      courseTitle={activeAssignment.courseTitle}
                      collegeName={
                        MOUAU_COLLEGES.find((c) => c.id === activeAssignment.collegeId)?.name ||
                        activeAssignment.collegeId
                      }
                      level={activeAssignment.level}
                      mode={activeAssignment.mode}
                      status={activeAssignment.status}
                      solution={{
                        title: activeAssignment.title,
                        finalAnswer: activeAssignment.finalAnswer,
                        stepByStep: activeAssignment.stepByStep,
                        keyConcepts: activeAssignment.keyConcepts,
                        verificationChecklist: activeAssignment.verificationChecklist,
                      }}
                      followUps={followUps}
                      onAskFollowUp={handleAskFollowUp}
                      onMarkSubmitted={() => handleMarkSubmitted(activeAssignment.id)}
                      isAskingFollowUp={isAskingFollowUp}
                      followUpError={followUpError}
                    />
                  )}
                </>
              )}
            </div>
          </main>

          {/* Play Store / Material 3 Mobile Bottom Navigation Bar (< lg) */}
          {!isDedicatedCourseRepPortal && (
            <nav
              aria-label="Mobile quick navigation"
              className="no-print lg:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 dark:bg-[#0F1813]/95 backdrop-blur-md border-t border-slate-200/75 dark:border-[#1F2E25] shadow-[0_-4px_20px_rgba(15,23,42,0.06)] dark:shadow-[0_-4px_20px_rgba(0,0,0,0.35)] safe-bottom-nav"
            >
              <div className="grid grid-cols-5 max-w-lg mx-auto px-1.5 pt-1.5 pb-0.5">
                {(
                  [
                    { id: 'dashboard', label: 'Home', icon: LayoutDashboard },
                    { id: 'teachings', label: 'Courses', icon: BookOpen },
                    { id: 'notes', label: 'Notes', icon: NotebookPen },
                    { id: 'announcements', label: 'Updates', icon: Megaphone },
                    { id: 'attendance', label: 'Scan QR', icon: QrCode },
                  ] as const
                ).map((tab) => {
                  const Icon = tab.icon;
                  const active = activeView === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveView(tab.id)}
                      aria-current={active ? 'page' : undefined}
                      className={`group flex flex-col items-center justify-center gap-1 min-h-[52px] rounded-2xl app-press ${
                        active
                          ? 'text-[#1B5832] dark:text-[#86EFAC]'
                          : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                      }`}
                    >
                      <span
                        className={`w-14 h-8 rounded-full flex items-center justify-center transition-colors duration-200 ${
                          active
                            ? 'bg-[#E3F3E8] dark:bg-[#1E3626]'
                            : 'bg-transparent group-hover:bg-slate-100 dark:group-hover:bg-[#16221B]'
                        }`}
                      >
                        <Icon
                          className="w-[20px] h-[20px] transition-transform duration-150"
                          strokeWidth={active ? 2.3 : 1.8}
                        />
                      </span>
                      <span className={`text-[10.5px] leading-none tracking-tight whitespace-nowrap ${active ? 'font-bold' : 'font-medium'}`}>
                        {tab.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </nav>
          )}
        </div>
      )}

      {profile && showCoursesDrawer && (
        <div className="no-print fixed inset-0 z-40 bg-slate-900/45 backdrop-blur-xs flex justify-end">
          <div className="w-full sm:max-w-[380px] h-full bg-white dark:bg-[#0F1813] shadow-2xl flex flex-col">
            <div className="px-4 py-3.5 border-b border-[#144426] flex items-center justify-between gap-2 bg-[#1B5832] text-white">
              <span className="text-xs font-semibold">MOUAU Colleges &amp; Courses</span>
              <button
                type="button"
                onClick={() => setShowCoursesDrawer(false)}
                aria-label="Close courses drawer"
                className="p-1 text-indigo-100 hover:text-white rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 min-h-0 overflow-y-auto flex">
              <CourseSidebar
                profile={profile}
                currentStreak={effectiveStreak}
                longestStreak={longestStreak}
                studiedToday={studiedToday}
                isCheckingIn={isCheckingIn}
                onDailyCheckIn={handleDailyCheckIn}
                onEditProfile={() => {
                  setShowCoursesDrawer(false);
                  setShowProfileModal(true);
                }}
                onSignOut={handleSignOut}
                selectedCourseCode={courseCode}
                onSelectCatalogCourse={handleSelectCatalogCourse}
                enrollments={enrollments}
                onEnrollCourse={handleEnrollCourse}
                onSelectEnrollment={handleSelectEnrollment}
                onDropEnrollment={handleDropEnrollment}
                forceOpenCatalog
              />
            </div>
          </div>
        </div>
      )}

      {(showProfileModal || (!profileLoading && !profile && !profileLoadError)) && (
        <ProfileSetupModal
          initialProfile={profile}
          userEmail={user.email || ''}
          userName={user.displayName || ''}
          defaultMatricNumber={
            pendingCourseRepData?.matricNumber || courseRepRecord?.matricNumber || ''
          }
          roleLabel={accountRoleLabel}
          onSave={handleSaveProfile}
          onCancel={profile ? () => setShowProfileModal(false) : undefined}
          onSignOut={handleSignOut}
          isSaving={isSavingProfile}
          error={profileError}
          isRequiredOnboarding={!profile}
        />
      )}
    </div>
  );
}
