import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import QRCode from 'qrcode';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import {
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  FileText,
  KeyRound,
  Mail,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  Plus,
  QrCode,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  UserPlus,
  Users,
} from 'lucide-react';
import { ALL_MOUAU_COURSES, MOUAU_COLLEGES } from '../data/mouauCatalog';
import { MOUAU_HALL_PRESETS } from '../data/mouauHalls';
import {
  computeCourseRepCodeForMember,
  formatCountdownClock,
  isValidCourseRepEmail,
  normalizeCourseRepEmail,
  parseBulkCourseRepLines,
  ParsedBulkCourseRepEntry,
} from '../lib/courseRepCode';
import { CourseRepAuthProvisionStatus, toUserFriendlyError } from '../lib/firebase';
import {
  AttendanceAdmin,
  AttendanceRecord,
  AttendanceSession,
  CourseEnrollment,
  CourseRepGateConfig,
  CourseRepVerification,
  RegisteredCourseRep,
  RegisteredUserEntry,
  StudentProfile,
} from '../types/academic';
import { ModernLoader } from './ModernLoader';

interface ServerAttendanceRecord {
  id: string;
  sessionId: string;
  attendeeName: string;
  matricNumber: string;
  department: string;
  level: string;
  email: string;
  checkedInAtMs: number;
}

interface BackendAuthUser {
  uid: string;
  email: string;
  displayName: string;
}

interface AttendanceSectionProps {
  profile: StudentProfile;
  isPrimaryAdmin: boolean;
  isStaffCoordinator?: boolean;
  currentUserEmail?: string;
  courseRepGate?: CourseRepGateConfig | null;
  registeredCourseReps?: RegisteredCourseRep[];
  verifiedCourseReps?: CourseRepVerification[];
  admins: AttendanceAdmin[];
  registeredUsers: RegisteredUserEntry[];
  enrollments: CourseEnrollment[];
  sessions: AttendanceSession[];
  selectedSessionId: string | null;
  records: AttendanceRecord[];
  defaultCourseCode: string;
  defaultCourseTitle: string;
  getAuthToken: () => Promise<string>;
  onSelectSession: (sessionId: string | null) => void;
  onCreateSession: (data: {
    courseCode: string;
    courseTitle: string;
    venue: string;
    lecturerName: string;
    rotationSeconds: number;
  }) => Promise<string>;
  onUpdateSession: (
    sessionId: string,
    patch: {
      isOpen?: boolean;
      rotationSeconds?: number;
      attendeeCount?: number;
    }
  ) => Promise<void>;
  onDeleteSession: (sessionId: string) => Promise<void>;
  onSyncRecords: (
    sessionId: string,
    incomingRecords: ServerAttendanceRecord[]
  ) => Promise<void>;
  onDeleteRecord: (sessionId: string, recordId: string) => Promise<void>;
  onAddAdmin: (email: string, note: string) => Promise<void>;
  onBulkAddAdmins: (
    emails: string[],
    note: string
  ) => Promise<{ added: number; skipped: number; capped: number }>;
  onRemoveAdmin: (email: string) => Promise<void>;
  onUpdateCourseRepPolicy?: (params: {
    periodSeconds?: number;
    grantHours?: number;
    rotateSecret?: boolean;
  }) => Promise<void>;
  onRegisterCourseRep?: (
    fullName: string,
    matricNumber: string,
    email: string
  ) => Promise<{ accountStatus?: CourseRepAuthProvisionStatus } | void>;
  onBulkRegisterCourseReps?: (
    entries: ParsedBulkCourseRepEntry[]
  ) => Promise<{
    added: number;
    updated: number;
    skipped: number;
    invited?: number;
    needsLink?: number;
  }>;
  onSendCourseRepPasswordLink?: (email: string) => Promise<void>;
  onRemoveRegisteredCourseRep?: (repKey: string) => Promise<void>;
  onRevokeCourseRep?: (repUid: string) => Promise<void>;
}

const MAX_DELEGATED_ADMINS = 1000;

export const AttendanceSection: React.FC<AttendanceSectionProps> = ({
  profile,
  isPrimaryAdmin,
  currentUserEmail = '',
  courseRepGate,
  registeredCourseReps = [],
  verifiedCourseReps = [],
  admins,
  registeredUsers,
  enrollments,
  sessions,
  selectedSessionId,
  records,
  defaultCourseCode,
  defaultCourseTitle,
  getAuthToken,
  onSelectSession,
  onCreateSession,
  onUpdateSession,
  onDeleteSession,
  onSyncRecords,
  onDeleteRecord,
  onAddAdmin,
  onBulkAddAdmins,
  onRemoveAdmin,
  onUpdateCourseRepPolicy,
  onRegisterCourseRep,
  onBulkRegisterCourseReps,
  onSendCourseRepPasswordLink,
  onRemoveRegisteredCourseRep,
  onRevokeCourseRep,
}) => {
  const [courseCode, setCourseCode] = useState(defaultCourseCode || 'CSC 201');
  const [courseTitle, setCourseTitle] = useState(
    defaultCourseTitle || 'Computer Programming I'
  );
  const [venue, setVenue] = useState('');
  const [selectedHallKey, setSelectedHallKey] = useState('');
  const [lecturerName, setLecturerName] = useState(profile.fullName || 'Lecturer');

  const [isCreating, setIsCreating] = useState(false);
  const [hostError, setHostError] = useState<string | null>(null);

  const [showAccessManager, setShowAccessManager] = useState(false);
  const [showRepManager, setShowRepManager] = useState(false);
  const [adminAddMode, setAdminAddMode] = useState<'single' | 'bulk' | 'directory'>('single');
  const [newAdminEmail, setNewAdminEmail] = useState('');
  const [bulkAdminEmailsText, setBulkAdminEmailsText] = useState('');
  const [newAdminNote, setNewAdminNote] = useState('');
  const [adminSearch, setAdminSearch] = useState('');
  const [directorySearch, setDirectorySearch] = useState('');
  const [backendAuthUsers, setBackendAuthUsers] = useState<BackendAuthUser[]>([]);
  const [isLoadingBackendUsers, setIsLoadingBackendUsers] = useState(false);
  const [backendUsersError, setBackendUsersError] = useState<string | null>(null);
  const [grantingEmail, setGrantingEmail] = useState<string | null>(null);
  const [isSavingAdmin, setIsSavingAdmin] = useState(false);
  const [adminError, setAdminError] = useState<string | null>(null);
  const [adminNotice, setAdminNotice] = useState<string | null>(null);

  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [liveQrToken, setLiveQrToken] = useState<string>('');
  const [qrUpdatedFlash, setQrUpdatedFlash] = useState(false);
  const [isRotatingQr, setIsRotatingQr] = useState(false);
  const [isActivatingLive, setIsActivatingLive] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const [isFullscreen, setIsFullscreen] = useState(false);
  const [rosterSearch, setRosterSearch] = useState('');

  const [repFullNameInput, setRepFullNameInput] = useState('');
  const [repMatricInput, setRepMatricInput] = useState('');
  const [repEmailInput, setRepEmailInput] = useState('');
  const [repAddMode, setRepAddMode] = useState<'single' | 'bulk'>('single');
  const [repBulkText, setRepBulkText] = useState('');
  const [isRegisteringRep, setIsRegisteringRep] = useState(false);
  const [isImportingReps, setIsImportingReps] = useState(false);
  const [repCodesMap, setRepCodesMap] = useState<Record<string, string>>({});
  const [repCodeRemainingSec, setRepCodeRemainingSec] = useState<number>(0);
  const [copiedRepKey, setCopiedRepKey] = useState<string | null>(null);
  const [copiedRepLink, setCopiedRepLink] = useState(false);
  const [sendingRepLinkKey, setSendingRepLinkKey] = useState<string | null>(null);
  const [removingRepKey, setRemovingRepKey] = useState<string | null>(null);
  const [isUpdatingRepPolicy, setIsUpdatingRepPolicy] = useState(false);
  const [repGateError, setRepGateError] = useState<string | null>(null);
  const [repGateNotice, setRepGateNotice] = useState<string | null>(null);

  const parsedBulkReps = useMemo(
    () => parseBulkCourseRepLines(repBulkText),
    [repBulkText]
  );

  useEffect(() => {
    if (!isPrimaryAdmin || !courseRepGate?.accessSecret) {
      setRepCodesMap({});
      setRepCodeRemainingSec(0);
      return;
    }
    let active = true;
    const tick = async () => {
      try {
        const nowMs = Date.now();
        const safePeriod = Math.max(60, Math.min(86400, Math.floor(courseRepGate.periodSeconds || 300)));
        const periodMs = safePeriod * 1000;
        const bucket = Math.floor(nowMs / periodMs);
        const remainingSeconds = Math.max(0, Math.ceil(((bucket + 1) * periodMs - nowMs) / 1000));

        const nextMap: Record<string, string> = {};
        if (registeredCourseReps.length > 0) {
          const computedList = await Promise.all(
            registeredCourseReps.map(async (rep) => {
              const computed = await computeCourseRepCodeForMember(
                courseRepGate.accessSecret,
                rep.repKey,
                rep.fullName,
                courseRepGate.periodSeconds,
                nowMs
              );
              return [rep.repKey, computed.formattedCode] as const;
            })
          );
          for (const [key, code] of computedList) {
            nextMap[key] = code;
          }
        }
        if (!active) return;
        setRepCodesMap(nextMap);
        setRepCodeRemainingSec(remainingSeconds);
      } catch {
        // Ignore transient subtlecrypto error
      }
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [
    isPrimaryAdmin,
    courseRepGate?.accessSecret,
    courseRepGate?.periodSeconds,
    registeredCourseReps,
  ]);

  const syncedIdsRef = useRef<Set<string>>(new Set());
  const recordsRef = useRef<AttendanceRecord[]>(records);
  recordsRef.current = records;
  const selectedSessionIdRef = useRef<string | null>(selectedSessionId);
  selectedSessionIdRef.current = selectedSessionId;
  const lastQrVersionRef = useRef<number>(0);
  const lastQrTokenRef = useRef<string>('');
  const qrFlashTimerRef = useRef<number | null>(null);

  const selectedSession = useMemo(
    () => sessions.find((s) => s.id === selectedSessionId) ?? null,
    [sessions, selectedSessionId]
  );

  // Track already-saved record IDs so we only sync genuinely new submissions to Firestore
  useEffect(() => {
    const nextSet = new Set<string>();
    for (const r of records) {
      nextSet.add(r.id);
    }
    syncedIdsRef.current = nextSet;
  }, [selectedSessionId, records]);

  // Reset live QR token whenever the selected session changes so stale codes never flash
  useEffect(() => {
    lastQrVersionRef.current = 0;
    lastQrTokenRef.current = '';
    setLiveQrToken('');
    setQrUpdatedFlash(false);
    if (qrFlashTimerRef.current !== null) {
      window.clearTimeout(qrFlashTimerRef.current);
      qrFlashTimerRef.current = null;
    }
  }, [selectedSessionId]);

  useEffect(() => {
    return () => {
      if (qrFlashTimerRef.current !== null) {
        window.clearTimeout(qrFlashTimerRef.current);
        qrFlashTimerRef.current = null;
      }
    };
  }, []);

  const checkInUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    if (!selectedSession || !liveQrToken) return '';
    const params = new URLSearchParams({
      attendance: '1',
      session: selectedSession.id,
      code: selectedSession.courseCode,
      title: selectedSession.courseTitle,
      venue: selectedSession.venue,
      lecturer: selectedSession.lecturerName,
      t: liveQrToken,
    });
    return `${window.location.origin}/?${params.toString()}`;
  }, [selectedSession, liveQrToken]);

  // Render static general QR image whenever URL updates
  useEffect(() => {
    let active = true;
    if (!checkInUrl) {
      setQrDataUrl('');
      return;
    }
    QRCode.toDataURL(checkInUrl, {
      width: 380,
      margin: 2,
      errorCorrectionLevel: 'M',
      color: {
        dark: '#0F172A',
        light: '#FFFFFF',
      },
    })
      .then((url) => {
        if (active) setQrDataUrl(url);
      })
      .catch(() => {
        if (active) setQrDataUrl('');
      });

    return () => {
      active = false;
    };
  }, [checkInUrl]);

  const handleSelectMouauHallOption = (optionValue: string) => {
    setSelectedHallKey(optionValue);
    setHostError(null);
    if (!optionValue) return;
    if (optionValue.startsWith('preset:')) {
      const id = optionValue.slice('preset:'.length);
      const preset = MOUAU_HALL_PRESETS.find((p) => p.id === id);
      if (preset) {
        setVenue(preset.name);
      }
    }
  };

  const handleVenueInputChange = (nextVenue: string) => {
    setVenue(nextVenue);
    setSelectedHallKey('');
  };

  const syncServerPayload = useCallback(
    async (
      sessionId: string,
      payload: {
        records?: ServerAttendanceRecord[];
        qrToken?: string;
        qrVersion?: number;
      }
    ) => {
      if (selectedSessionIdRef.current !== sessionId) return;

      if (typeof payload.qrToken === 'string' && payload.qrToken.trim().length > 0) {
        const nextToken = payload.qrToken.trim();
        const nextVersion =
          typeof payload.qrVersion === 'number' &&
          Number.isFinite(payload.qrVersion) &&
          payload.qrVersion > 0
            ? Math.floor(payload.qrVersion)
            : Math.max(1, lastQrVersionRef.current);

        const hadPrevious = lastQrVersionRef.current > 0 && lastQrTokenRef.current.length > 0;
        const didRotate =
          hadPrevious &&
          (nextVersion > lastQrVersionRef.current || nextToken !== lastQrTokenRef.current);

        lastQrVersionRef.current = nextVersion;
        lastQrTokenRef.current = nextToken;
        setLiveQrToken(nextToken);

        if (didRotate) {
          setQrUpdatedFlash(true);
          if (qrFlashTimerRef.current !== null) {
            window.clearTimeout(qrFlashTimerRef.current);
          }
          qrFlashTimerRef.current = window.setTimeout(() => {
            setQrUpdatedFlash(false);
            qrFlashTimerRef.current = null;
          }, 1400);
        }
      }

      const incoming = payload.records || [];
      const unsynced = incoming.filter((r) => !syncedIdsRef.current.has(r.id));
      if (unsynced.length > 0) {
        for (const u of unsynced) {
          syncedIdsRef.current.add(u.id);
        }
        try {
          await onSyncRecords(sessionId, unsynced);
        } catch (err) {
          for (const u of unsynced) {
            syncedIdsRef.current.delete(u.id);
          }
          throw err;
        }
      }
    },
    [onSyncRecords]
  );

  const activateSessionOnServer = useCallback(
    async (session: AttendanceSession) => {
      setIsActivatingLive(true);
      setHostError(null);
      try {
        const token = await getAuthToken();
        const res = await fetch('/api/attendance/sessions/activate', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            sessionId: session.id,
            courseCode: session.courseCode,
            courseTitle: session.courseTitle,
            venue: session.venue,
            lecturerName: session.lecturerName,
            isOpen: session.isOpen,
            existingMatrics: recordsRef.current
              .filter((r) => r.sessionId === session.id)
              .map((r) => r.matricNumber),
          }),
        });
        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.error || 'Failed to activate attendance session.');
        }
        await syncServerPayload(session.id, data);
      } catch (err: unknown) {
        setHostError(
          toUserFriendlyError(err, 'Unable to start attendance session.')
        );
      } finally {
        setIsActivatingLive(false);
      }
    },
    [getAuthToken, syncServerPayload]
  );

  const fetchLiveSessionState = useCallback(
    async (session: AttendanceSession) => {
      try {
        const token = await getAuthToken();
        const res = await fetch(
          `/api/attendance/sessions/${encodeURIComponent(session.id)}/live`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        if (res.status === 404) {
          await activateSessionOnServer(session);
          return;
        }
        if (!res.ok) return;
        const data = await res.json();
        await syncServerPayload(session.id, data);
      } catch {
        // Ignore transient network hiccups during background poll
      }
    },
    [activateSessionOnServer, getAuthToken, syncServerPayload]
  );

  // Activate selected session on the server whenever selection changes
  useEffect(() => {
    if (!selectedSession) return;
    activateSessionOnServer(selectedSession);
  }, [selectedSession?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  // Poll every 1.5s for new student check-ins and automatic QR updates while session is open
  useEffect(() => {
    if (!selectedSession || !selectedSession.isOpen) return;

    const pollTimer = window.setInterval(() => {
      fetchLiveSessionState(selectedSession);
    }, 1500);

    return () => {
      window.clearInterval(pollTimer);
    };
  }, [selectedSession, fetchLiveSessionState]);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isCreating) return;
    if (!courseCode.trim() || !courseTitle.trim() || !venue.trim() || !lecturerName.trim()) {
      setHostError('Please fill in course code, course title, lecture hall venue, and lecturer name.');
      return;
    }

    setIsCreating(true);
    setHostError(null);
    try {
      const newId = await onCreateSession({
        courseCode: courseCode.trim().toUpperCase(),
        courseTitle: courseTitle.trim(),
        venue: venue.trim(),
        lecturerName: lecturerName.trim(),
        rotationSeconds: 0,
      });
      onSelectSession(newId);
    } catch (err: unknown) {
      setHostError(toUserFriendlyError(err, 'Unable to create attendance session.'));
    } finally {
      setIsCreating(false);
    }
  };

  const handleToggleOpen = async () => {
    if (!selectedSession) return;
    const nextOpen = !selectedSession.isOpen;
    setHostError(null);
    try {
      const token = await getAuthToken();
      const toggleRes = await fetch(
        `/api/attendance/sessions/${encodeURIComponent(selectedSession.id)}/toggle`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ isOpen: nextOpen }),
        }
      );
      const toggleData = await toggleRes.json().catch(() => null);
      if (toggleRes.ok && toggleData) {
        await syncServerPayload(selectedSession.id, toggleData);
      }
      await onUpdateSession(selectedSession.id, { isOpen: nextOpen });
      if (nextOpen) {
        await fetchLiveSessionState({ ...selectedSession, isOpen: true });
      }
    } catch (err: unknown) {
      setHostError(toUserFriendlyError(err, 'Unable to update session status.'));
    }
  };

  const handleRotateQr = async () => {
    if (!selectedSession || isRotatingQr) return;
    setIsRotatingQr(true);
    setHostError(null);
    try {
      const token = await getAuthToken();
      const res = await fetch(
        `/api/attendance/sessions/${encodeURIComponent(selectedSession.id)}/rotate-qr`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.error || 'Unable to generate a new QR code.');
      }
      await syncServerPayload(selectedSession.id, data);
    } catch (err: unknown) {
      setHostError(toUserFriendlyError(err, 'Unable to generate a new QR code.'));
    } finally {
      setIsRotatingQr(false);
    }
  };

  const handleDelete = async (sessionId: string) => {
    setHostError(null);
    try {
      const token = await getAuthToken();
      await fetch(`/api/attendance/sessions/${encodeURIComponent(sessionId)}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      }).catch(() => {});
      await onDeleteSession(sessionId);
    } catch (err: unknown) {
      setHostError(toUserFriendlyError(err, 'Unable to delete session.'));
    }
  };

  const handleDownloadQr = () => {
    if (!qrDataUrl || !selectedSession) return;
    const link = document.createElement('a');
    link.href = qrDataUrl;
    link.download = `${selectedSession.courseCode.replace(/\s+/g, '_')}_Attendance_QR.png`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleCopyLink = async () => {
    if (!checkInUrl) return;
    try {
      await navigator.clipboard.writeText(checkInUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setHostError(
        'Unable to copy link automatically. You can still scan or download the QR image.'
      );
    }
  };

  const parsedBulkEmails = useMemo(() => {
    const tokens = bulkAdminEmailsText
      .split(/[\s,;]+/)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);
    const emailRegex = /^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/;
    const unique = new Set<string>();
    const invalid: string[] = [];
    for (const t of tokens) {
      if (emailRegex.test(t)) {
        unique.add(t);
      } else {
        invalid.push(t);
      }
    }
    return { valid: Array.from(unique), invalidCount: invalid.length };
  }, [bulkAdminEmailsText]);

  const filteredAdmins = useMemo(() => {
    const q = adminSearch.trim().toLowerCase();
    if (!q) return admins;
    return admins.filter(
      (a) =>
        a.email.toLowerCase().includes(q) || (a.note || '').toLowerCase().includes(q)
    );
  }, [admins, adminSearch]);

  const fetchBackendUserDirectory = useCallback(async () => {
    if (!isPrimaryAdmin) return;
    setIsLoadingBackendUsers(true);
    setBackendUsersError(null);
    try {
      const token = await getAuthToken();
      const res = await fetch('/api/attendance/users', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        throw new Error(data.error || 'Could not load registered user accounts.');
      }
      const data = (await res.json()) as { users?: BackendAuthUser[] };
      setBackendAuthUsers(data.users || []);
    } catch (err: unknown) {
      setBackendUsersError(
        toUserFriendlyError(err, 'Unable to load user directory right now.')
      );
    } finally {
      setIsLoadingBackendUsers(false);
    }
  }, [getAuthToken, isPrimaryAdmin]);

  useEffect(() => {
    if (isPrimaryAdmin && showAccessManager && adminAddMode === 'directory') {
      fetchBackendUserDirectory();
    }
  }, [isPrimaryAdmin, showAccessManager, adminAddMode, fetchBackendUserDirectory]);

  const combinedDirectoryUsers = useMemo(() => {
    const map = new Map<
      string,
      { email: string; fullName: string; department: string }
    >();
    const ownerEmail = profile.email.trim().toLowerCase();
    map.set(ownerEmail, {
      email: ownerEmail,
      fullName: profile.fullName || 'Coordinator',
      department: profile.department || 'MOUAU Scholara',
    });

    for (const u of registeredUsers) {
      const clean = u.email.trim().toLowerCase();
      if (!clean) continue;
      map.set(clean, {
        email: clean,
        fullName: u.fullName || clean.split('@')[0],
        department: u.department || 'MOUAU Scholara',
      });
    }

    for (const u of backendAuthUsers) {
      const clean = u.email.trim().toLowerCase();
      if (!clean) continue;
      const existing = map.get(clean);
      map.set(clean, {
        email: clean,
        fullName: existing?.fullName || u.displayName || clean.split('@')[0],
        department: existing?.department || 'Saved Account',
      });
    }

    const q = directorySearch.trim().toLowerCase();
    const list = Array.from(map.values()).sort((a, b) => a.email.localeCompare(b.email));
    if (!q) return list;
    return list.filter(
      (u) =>
        u.email.toLowerCase().includes(q) ||
        u.fullName.toLowerCase().includes(q) ||
        u.department.toLowerCase().includes(q)
    );
  }, [profile.email, profile.fullName, profile.department, registeredUsers, backendAuthUsers, directorySearch]);

  const adminEmailSet = useMemo(
    () => new Set(admins.map((a) => a.email.trim().toLowerCase())),
    [admins]
  );

  const handleGrantFromDirectory = async (email: string, fullName: string) => {
    if (grantingEmail) return;
    setGrantingEmail(email);
    setAdminError(null);
    setAdminNotice(null);
    try {
      await onAddAdmin(email, fullName || 'Authorized User');
      setAdminNotice(`Granted QR generator access to ${email}.`);
    } catch (err: unknown) {
      setAdminError(toUserFriendlyError(err, 'Unable to grant access.'));
    } finally {
      setGrantingEmail(null);
    }
  };

  const handleCreateAdminSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSavingAdmin) return;
    setAdminError(null);
    setAdminNotice(null);

    if (adminAddMode === 'bulk') {
      if (parsedBulkEmails.valid.length === 0) {
        setAdminError('Paste at least one valid email address.');
        return;
      }
      setIsSavingAdmin(true);
      try {
        const result = await onBulkAddAdmins(parsedBulkEmails.valid, newAdminNote.trim());
        setBulkAdminEmailsText('');
        setNewAdminNote('');
        const parts = [`Added ${result.added} account${result.added === 1 ? '' : 's'}.`];
        if (result.skipped > 0) parts.push(`${result.skipped} already existed.`);
        if (result.capped > 0) parts.push(`${result.capped} skipped.`);
        setAdminNotice(parts.join(' '));
      } catch (err: unknown) {
        setAdminError(toUserFriendlyError(err, 'Unable to import email addresses.'));
      } finally {
        setIsSavingAdmin(false);
      }
      return;
    }

    const cleanEmail = newAdminEmail.trim().toLowerCase();
    if (!/^[a-z0-9._%+\-]+@[a-z0-9.\-]+\.[a-z]{2,}$/.test(cleanEmail)) {
      setAdminError('Please enter a valid email address.');
      return;
    }
    setIsSavingAdmin(true);
    try {
      await onAddAdmin(cleanEmail, newAdminNote.trim());
      setNewAdminEmail('');
      setNewAdminNote('');
      setAdminNotice(`Granted attendance QR access to ${cleanEmail}.`);
    } catch (err: unknown) {
      setAdminError(toUserFriendlyError(err, 'Unable to add email address.'));
    } finally {
      setIsSavingAdmin(false);
    }
  };

  const filteredRecords = useMemo(() => {
    const q = rosterSearch.trim().toLowerCase();
    if (!q) return records;
    return records.filter(
      (r) =>
        r.attendeeName.toLowerCase().includes(q) ||
        r.matricNumber.toLowerCase().includes(q) ||
        r.department.toLowerCase().includes(q) ||
        r.level.toLowerCase().includes(q)
    );
  }, [records, rosterSearch]);

  const handleExportCsv = () => {
    if (!selectedSession || records.length === 0) return;
    const csvEscape = (v: string) => {
      const raw = String(v ?? '');
      const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
      return `"${safe.replace(/"/g, '""')}"`;
    };
    const header = [
      'No',
      'Course Code',
      'Venue',
      'Full Name',
      'Reg / Matric Number',
      'Department',
      'Level',
      'Email',
      'Checked In At',
    ];
    const rows = records.map((r, idx) => [
      String(idx + 1),
      selectedSession.courseCode,
      selectedSession.venue,
      r.attendeeName,
      r.matricNumber,
      r.department,
      r.level,
      r.email || '',
      new Date(r.checkedInAtMs).toLocaleString(),
    ]);
    const csvContent =
      [header, ...rows].map((row) => row.map(csvEscape).join(',')).join('\n') + '\n';
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${selectedSession.courseCode.replace(/\s+/g, '_')}_Attendance.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const loadSchoolLogoDataUrl = async (): Promise<string | null> => {
    try {
      const response = await fetch('/assets/mouau-logo.jpg');
      if (!response.ok) return null;
      const blob = await response.blob();
      return await new Promise<string | null>((resolve) => {
        const reader = new FileReader();
        reader.onloadend = () =>
          resolve(typeof reader.result === 'string' ? reader.result : null);
        reader.onerror = () => resolve(null);
        reader.readAsDataURL(blob);
      });
    } catch {
      return null;
    }
  };

  const handleExportPdf = async () => {
    if (!selectedSession || records.length === 0) return;
    const logoDataUrl = await loadSchoolLogoDataUrl();
    const docPdf = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
    const pageWidth = docPdf.internal.pageSize.getWidth();
    const marginX = 40;

    // Header band
    docPdf.setFillColor(48, 146, 85);
    docPdf.rect(0, 0, pageWidth, 72, 'F');

    let headerTextX = marginX;
    if (logoDataUrl) {
      try {
        docPdf.setFillColor(255, 255, 255);
        docPdf.roundedRect(marginX, 13, 46, 46, 6, 6, 'F');
        docPdf.addImage(logoDataUrl, 'JPEG', marginX + 3, 16, 40, 40);
        headerTextX = marginX + 58;
      } catch {
        headerTextX = marginX;
      }
    }

    const headerMaxWidth = pageWidth - headerTextX - marginX;
    docPdf.setTextColor(255, 255, 255);
    docPdf.setFont('helvetica', 'bold');
    docPdf.setFontSize(12);
    docPdf.text('MICHAEL OKPARA UNIVERSITY OF AGRICULTURE, UMUDIKE', headerTextX, 30, {
      maxWidth: headerMaxWidth,
    });
    docPdf.setFont('helvetica', 'normal');
    docPdf.setFontSize(9.5);
    docPdf.text('MOUAU Scholara — Verified Class Attendance Register', headerTextX, 50, {
      maxWidth: headerMaxWidth,
    });

    // Session details summary box
    docPdf.setFillColor(248, 251, 249);
    docPdf.setDrawColor(212, 236, 220);
    docPdf.roundedRect(marginX, 82, pageWidth - marginX * 2, 62, 6, 6, 'FD');

    docPdf.setTextColor(15, 23, 42);
    docPdf.setFont('helvetica', 'bold');
    docPdf.setFontSize(11);
    docPdf.text(
      `${selectedSession.courseCode} — ${selectedSession.courseTitle}`,
      marginX + 12,
      102,
      { maxWidth: pageWidth - marginX * 2 - 24 }
    );

    docPdf.setFont('helvetica', 'normal');
    docPdf.setFontSize(9.5);
    docPdf.setTextColor(71, 85, 105);
    docPdf.text(
      `Venue: ${selectedSession.venue}   |   Lecturer / Rep: ${selectedSession.lecturerName}`,
      marginX + 12,
      119,
      { maxWidth: pageWidth - marginX * 2 - 24 }
    );
    docPdf.text(
      `Total Checked In: ${records.length} student${records.length === 1 ? '' : 's'}   |   Exported: ${new Date().toLocaleString()}`,
      marginX + 12,
      134,
      { maxWidth: pageWidth - marginX * 2 - 24 }
    );

    const tableRows = records.map((r, idx) => [
      String(idx + 1),
      r.attendeeName,
      r.matricNumber,
      r.department,
      r.level,
      new Date(r.checkedInAtMs).toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
    ]);

    autoTable(docPdf, {
      startY: 158,
      margin: { left: marginX, right: marginX, bottom: 42 },
      head: [['#', 'Student Name', 'Reg / Matric No.', 'Department', 'Level', 'Time']],
      body: tableRows,
      theme: 'grid',
      styles: {
        font: 'helvetica',
        fontSize: 8.5,
        cellPadding: 6,
        textColor: [15, 23, 42],
        lineColor: [212, 236, 220],
        lineWidth: 0.5,
        overflow: 'linebreak',
      },
      headStyles: {
        fillColor: [48, 146, 85],
        textColor: [255, 255, 255],
        fontStyle: 'bold',
        halign: 'left',
      },
      alternateRowStyles: {
        fillColor: [248, 251, 249],
      },
      columnStyles: {
        0: { cellWidth: 26, halign: 'center' },
        1: { cellWidth: 135 },
        2: { cellWidth: 105 },
        3: { cellWidth: 120 },
        4: { cellWidth: 62 },
        5: { cellWidth: 67, halign: 'right' },
      },
      didDrawPage: (data) => {
        const pageCount = docPdf.getNumberOfPages();
        const pageHeight = docPdf.internal.pageSize.getHeight();
        docPdf.setFont('helvetica', 'normal');
        docPdf.setFontSize(8);
        docPdf.setTextColor(100, 116, 139);
        docPdf.text(
          'MOUAU Scholara Class Attendance Register',
          marginX,
          pageHeight - 20
        );
        docPdf.text(
          `Page ${data.pageNumber} of ${pageCount}`,
          pageWidth - marginX,
          pageHeight - 20,
          { align: 'right' }
        );
      },
    });

    const safeCourse = selectedSession.courseCode.trim().replace(/\s+/g, '_') || 'Class';
    docPdf.save(`${safeCourse}_Attendance.pdf`);
  };

  return (
    <div className="space-y-6">
      {/* Header & Session Creator */}
      <section className="bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6">
        <div className="pb-4 border-b border-slate-100">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            Class Attendance QR Code
          </h1>
        </div>

        <form onSubmit={handleCreate} className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="att-host-course-select"
              className="block text-xs font-medium text-slate-700 mb-1.5"
            >
              Select Course
            </label>
            <select
              id="att-host-course-select"
              value={
                ALL_MOUAU_COURSES.find(
                  (c) => c.code.toUpperCase() === courseCode.trim().toUpperCase()
                )?.code ?? ''
              }
              onChange={(e) => {
                const match = ALL_MOUAU_COURSES.find((c) => c.code === e.target.value);
                if (match) {
                  setCourseCode(match.code);
                  setCourseTitle(match.title);
                }
              }}
              className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
            >
              <option value="">Custom Course ({courseCode || 'Enter below'})</option>
              {enrollments.length > 0 && (
                <optgroup label="My Registered Courses">
                  {enrollments.map((enr) => (
                    <option key={`att-enr-${enr.id}`} value={enr.courseCode}>
                      {enr.courseCode} — {enr.courseTitle}
                    </option>
                  ))}
                </optgroup>
              )}
              {MOUAU_COLLEGES.map((col) => (
                <optgroup key={col.id} label={`${col.acronym} — ${col.name}`}>
                  {col.courses.map((c) => (
                    <option key={`att-cat-${c.code}`} value={c.code}>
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
                htmlFor="att-host-code"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Course Code
              </label>
              <input
                id="att-host-code"
                type="text"
                required
                maxLength={30}
                value={courseCode}
                onChange={(e) => setCourseCode(e.target.value)}
                placeholder="e.g., CSC 201"
                className="w-full px-3 py-2.5 text-sm font-mono uppercase bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
              />
            </div>

            <div className="md:col-span-5">
              <label
                htmlFor="att-host-title"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Course Title
              </label>
              <input
                id="att-host-title"
                type="text"
                required
                maxLength={160}
                value={courseTitle}
                onChange={(e) => setCourseTitle(e.target.value)}
                placeholder="e.g., Computer Programming I"
                className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
              />
            </div>

            <div className="md:col-span-4">
              <label
                htmlFor="att-host-venue"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lecture Hall
              </label>
              <input
                id="att-host-venue"
                type="text"
                required
                maxLength={120}
                value={venue}
                onChange={(e) => handleVenueInputChange(e.target.value)}
                placeholder="e.g., CEET Lecture Hall 1 or Anyim Auditorium"
                className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
            <div className="md:col-span-6">
              <label
                htmlFor="att-host-hall-select"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Hall Preset
              </label>
              <select
                id="att-host-hall-select"
                value={selectedHallKey}
                onChange={(e) => handleSelectMouauHallOption(e.target.value)}
                className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
              >
                <option value="">Pick an MOUAU lecture hall...</option>
                <optgroup label="MOUAU Campus Hall Directory">
                  {MOUAU_HALL_PRESETS.map((p) => (
                    <option key={`preset-${p.id}`} value={`preset:${p.id}`}>
                      {p.name}
                    </option>
                  ))}
                </optgroup>
              </select>
            </div>

            <div className="md:col-span-6">
              <label
                htmlFor="att-host-lecturer"
                className="block text-xs font-medium text-slate-700 mb-1.5"
              >
                Lecturer / Course Rep Name
              </label>
              <input
                id="att-host-lecturer"
                type="text"
                required
                maxLength={120}
                value={lecturerName}
                onChange={(e) => setLecturerName(e.target.value)}
                placeholder="Dr. / Engr. / Course Rep Name"
                className="w-full px-3 py-2.5 text-sm bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white transition-colors"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={isCreating}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg shadow-xs transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {isCreating ? (
                <>
                  <ModernLoader className="w-4 h-4" />
                  <span>Creating QR...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4" />
                  <span>Generate Attendance QR</span>
                </>
              )}
            </button>
          </div>
        </form>

        {hostError && (
          <div className="mt-4 p-3.5 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
            {hostError}
          </div>
        )}
      </section>

      {/* Active Session General QR & Live Roster */}
      {selectedSession && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* QR Card */}
          <section className="lg:col-span-5 bg-white border border-[#D4ECDC] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-xs font-mono font-semibold text-[#226E3F]">
                  {selectedSession.courseCode}
                </p>
                <h2 className="text-base font-bold text-slate-900 mt-0.5">
                  {selectedSession.courseTitle}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {selectedSession.venue} · {selectedSession.lecturerName}
                </p>
              </div>
              <span
                className={`text-xs font-semibold whitespace-nowrap ${
                  selectedSession.isOpen ? 'text-[#226E3F]' : 'text-amber-700'
                }`}
              >
                {selectedSession.isOpen ? 'Open to Scan' : 'Paused'}
              </span>
            </div>

            <div className="p-4 bg-[#F8FBF9] border border-[#D4ECDC] rounded-2xl flex flex-col items-center justify-center">
              {isActivatingLive && !qrDataUrl ? (
                <div className="w-60 h-60 flex flex-col items-center justify-center gap-3 text-center">
                  <ModernLoader className="w-7 h-7 text-[#309255]" />
                  <span className="text-xs text-slate-600">Generating QR code...</span>
                </div>
              ) : qrDataUrl ? (
                <div
                  className={`relative bg-white p-3 rounded-xl border transition-all duration-300 shadow-xs ${
                    qrUpdatedFlash
                      ? 'border-[#309255] ring-4 ring-[#309255]/25 scale-[1.01]'
                      : 'border-[#D4ECDC]'
                  }`}
                >
                  <img
                    src={qrDataUrl}
                    alt={`Class attendance QR code for ${selectedSession.courseCode}`}
                    className={`w-56 h-56 sm:w-64 sm:h-64 object-contain transition-opacity ${
                      selectedSession.isOpen ? 'opacity-100' : 'opacity-35'
                    }`}
                  />
                  {!selectedSession.isOpen && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <span className="px-3 py-1.5 bg-white/95 border border-amber-300 text-amber-800 text-xs font-semibold rounded-lg shadow-xs">
                        Check-In Paused
                      </span>
                    </div>
                  )}
                </div>
              ) : (
                <div className="w-60 h-60 flex flex-col items-center justify-center gap-2 text-slate-500 text-center px-4">
                  <QrCode className="w-8 h-8 text-[#309255]" />
                  <span className="text-xs">Preparing QR code...</span>
                </div>
              )}

              <p
                className={`mt-3 text-center text-xs font-medium transition-colors ${
                  qrUpdatedFlash ? 'text-[#226E3F]' : 'text-slate-600'
                }`}
              >
                {qrUpdatedFlash
                  ? 'QR updated for next student'
                  : 'Updates automatically after every check-in'}
              </p>
            </div>

            {/* Session Controls */}
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={handleToggleOpen}
                className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border transition-colors ${
                  selectedSession.isOpen
                    ? 'text-amber-800 bg-amber-50 hover:bg-amber-100 border-amber-200'
                    : 'text-white bg-[#309255] hover:bg-[#257443] border-[#309255]'
                }`}
              >
                {selectedSession.isOpen ? (
                  <>
                    <Pause className="w-3.5 h-3.5" />
                    <span>Pause Check-In</span>
                  </>
                ) : (
                  <>
                    <Play className="w-3.5 h-3.5" />
                    <span>Resume Check-In</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!qrDataUrl}
                onClick={() => setIsFullscreen(true)}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#226E3F] bg-[#EEF8F1] hover:bg-[#E1F3E7] border border-[#D4ECDC] rounded-lg transition-colors disabled:opacity-50"
              >
                <Maximize2 className="w-3.5 h-3.5" />
                <span>Projector Mode</span>
              </button>

              <button
                type="button"
                disabled={!qrDataUrl}
                onClick={handleDownloadQr}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-[#F8FBF9] border border-[#D4ECDC] rounded-lg transition-colors disabled:opacity-50"
              >
                <Download className="w-3.5 h-3.5 text-[#309255]" />
                <span>Download QR</span>
              </button>

              <button
                type="button"
                disabled={!checkInUrl}
                onClick={handleCopyLink}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-[#F8FBF9] border border-[#D4ECDC] rounded-lg transition-colors disabled:opacity-50"
              >
                {copiedLink ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#309255]" />
                    <span>Copied Link</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-3.5 h-3.5 text-[#309255]" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={!selectedSession || isRotatingQr}
                onClick={handleRotateQr}
                className="col-span-2 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#226E3F] bg-[#F8FBF9] hover:bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg transition-colors disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isRotatingQr ? 'animate-spin' : ''}`} />
                <span>{isRotatingQr ? 'Generating New QR...' : 'New QR'}</span>
              </button>
            </div>
          </section>

          {/* Live Roster Table */}
          <section className="lg:col-span-7 bg-white border border-slate-200/90 rounded-2xl p-5 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#EEF8F1] rounded-xl text-[#1B5832]">
                  <Users className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-slate-900">
                    Checked-In Students ({records.length})
                  </h3>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => fetchLiveSessionState(selectedSession)}
                  title="Refresh attendance"
                  aria-label="Refresh attendance"
                  className="inline-flex items-center justify-center p-2 text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 rounded-xl transition-colors"
                >
                  <RefreshCw className="w-3.5 h-3.5 text-[#1B5832]" />
                </button>
                <button
                  type="button"
                  disabled={records.length === 0}
                  onClick={handleExportCsv}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5832] bg-[#EEF8F1] hover:bg-[#E1F3E7] rounded-xl transition-colors disabled:opacity-50"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export CSV</span>
                </button>
                <button
                  type="button"
                  disabled={records.length === 0}
                  onClick={handleExportPdf}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#1B5832] hover:bg-[#144426] rounded-xl transition-colors disabled:opacity-50"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Export PDF</span>
                </button>
              </div>
            </div>

            {records.length > 0 && (
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={rosterSearch}
                  onChange={(e) => setRosterSearch(e.target.value)}
                  placeholder="Search by student name, reg number, or department..."
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:bg-white transition-colors"
                />
              </div>
            )}

            {filteredRecords.length === 0 ? (
              <div className="py-12 text-center space-y-2 border border-dashed border-[#D4ECDC] rounded-xl bg-[#F8FBF9]/60">
                <ShieldCheck className="w-7 h-7 text-[#309255] mx-auto" />
                <p className="text-xs font-semibold text-slate-800">
                  {records.length === 0
                    ? 'Waiting for students to scan and check in'
                    : 'No matching student records found'}
                </p>
                <p className="text-[11px] text-slate-500 max-w-sm mx-auto">
                  {records.length === 0
                    ? 'Students will appear here after scanning the class QR code.'
                    : 'Try adjusting your search query.'}
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto border border-[#E6F4EB] rounded-xl">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="bg-[#EEF8F1]/80 text-slate-600 border-b border-[#D4ECDC]">
                      <th className="py-2.5 px-3 font-semibold">#</th>
                      <th className="py-2.5 px-3 font-semibold">Student</th>
                      <th className="py-2.5 px-3 font-semibold">Reg / Matric No.</th>
                      <th className="py-2.5 px-3 font-semibold hidden sm:table-cell">
                        Department
                      </th>
                      <th className="py-2.5 px-3 font-semibold">Time</th>
                      <th className="py-2.5 px-2 text-right font-semibold" />
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E6F4EB]">
                    {filteredRecords.map((rec, index) => (
                      <tr key={rec.id} className="hover:bg-[#F8FBF9]">
                        <td className="py-2.5 px-3 text-slate-500 tabular-nums">
                          {index + 1}
                        </td>
                        <td className="py-2.5 px-3">
                          <div className="font-semibold text-slate-900">
                            {rec.attendeeName}
                          </div>
                          <div className="text-[11px] text-slate-500 sm:hidden">
                            {rec.department} · {rec.level}
                          </div>
                        </td>
                        <td className="py-2.5 px-3 font-mono font-medium text-slate-800">
                          {rec.matricNumber}
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 hidden sm:table-cell">
                          <div>{rec.department}</div>
                          <div className="text-[11px] text-slate-400">{rec.level}</div>
                        </td>
                        <td className="py-2.5 px-3 text-slate-600 tabular-nums whitespace-nowrap">
                          {new Date(rec.checkedInAtMs).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </td>
                        <td className="py-2.5 px-2 text-right">
                          <button
                            type="button"
                            onClick={async () => {
                              setHostError(null);
                              try {
                                await onDeleteRecord(selectedSession.id, rec.id);
                              } catch (err: unknown) {
                                setHostError(
                                  toUserFriendlyError(err, 'Unable to remove check-in entry.')
                                );
                              }
                            }}
                            title="Remove check-in entry"
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
        </div>
      )}

      {/* Saved Sessions History */}
      {sessions.length > 0 && (
        <section className="bg-white border border-[#D4ECDC] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <h3 className="text-sm font-semibold text-slate-900">Saved Attendance Sessions</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {sessions.map((sess) => {
              const isSelected = sess.id === selectedSession?.id;
              return (
                <div
                  key={sess.id}
                  className={`p-4 rounded-xl border transition-colors flex flex-col justify-between gap-3 ${
                    isSelected
                      ? 'bg-[#EEF8F1]/80 border-[#309255]'
                      : 'bg-[#F8FBF9] border-[#D4ECDC] hover:border-[#309255]/60'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-mono font-semibold text-[#226E3F]">
                        {sess.courseCode}
                      </span>
                      <span className="text-[11px] font-medium text-slate-500 tabular-nums">
                        {sess.attendeeCount} checked in
                      </span>
                    </div>
                    <p className="text-xs font-semibold text-slate-900 mt-1 line-clamp-1">
                      {sess.courseTitle}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-1">
                      {sess.venue} · {sess.isOpen ? 'Open' : 'Paused'}
                    </p>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E6F4EB]">
                    <button
                      type="button"
                      onClick={() => onSelectSession(sess.id)}
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#226E3F] hover:text-[#1D5C34]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isSelected ? 'Viewing Session' : 'Open QR & Roster'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(sess.id)}
                      title="Delete session"
                      className="p-1.5 text-slate-400 hover:text-rose-600 rounded-md hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Primary Owner Only: Create & Manage Course Rep Accounts */}
      {isPrimaryAdmin && (
        <section className="bg-white border border-[#D4ECDC] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg text-[#309255]">
                <KeyRound className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                Course Rep Accounts
              </h3>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {showRepManager && (
                <>
                  <button
                    type="button"
                    onClick={async () => {
                      const link = `${window.location.origin}/?portal=courserep`;
                      try {
                        await navigator.clipboard.writeText(link);
                        setCopiedRepLink(true);
                        setTimeout(() => setCopiedRepLink(false), 2000);
                      } catch {
                        setRepGateNotice(`Share this link with Course Reps: ${link}`);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#226E3F] bg-[#EEF8F1] hover:bg-[#E1F3E7] border border-[#CBE6D4] rounded-lg transition-colors whitespace-nowrap"
                  >
                    {copiedRepLink ? (
                      <>
                        <Check className="w-3.5 h-3.5" />
                        <span>Link Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Login Link</span>
                      </>
                    )}
                  </button>

                  {isPrimaryAdmin && courseRepGate && (
                    <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[#226E3F] tabular-nums">
                      <Clock className="w-3.5 h-3.5 text-[#309255]" />
                      <span>{formatCountdownClock(repCodeRemainingSec)}</span>
                    </div>
                  )}
                </>
              )}

              <button
                type="button"
                onClick={() => setShowRepManager((v) => !v)}
                className="px-3 py-1.5 text-xs font-semibold text-[#226E3F] bg-[#EEF8F1] hover:bg-[#E1F3E7] border border-[#D4ECDC] rounded-lg transition-colors"
              >
                {showRepManager ? 'Hide' : `Manage (${registeredCourseReps.length})`}
              </button>
            </div>
          </div>

          {showRepManager && (
            <div className="space-y-4 pt-3 border-t border-[#E6F4EB]">
              {repGateError && (
                <div className="p-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
                  {repGateError}
                </div>
              )}

              {repGateNotice && (
                <div className="p-3 text-xs text-[#1D5C34] bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg">
                  {repGateNotice}
                </div>
              )}

              {!isPrimaryAdmin || courseRepGate ? (
            <div className="space-y-4">
              {onBulkRegisterCourseReps && (
                <div className="flex items-center gap-1 p-1 bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg w-fit">
                  <button
                    type="button"
                    onClick={() => {
                      setRepAddMode('single');
                      setRepGateError(null);
                      setRepGateNotice(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      repAddMode === 'single'
                        ? 'bg-white border border-[#309255] text-[#226E3F] shadow-xs'
                        : 'text-slate-600 hover:text-[#226E3F]'
                    }`}
                  >
                    Add One
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRepAddMode('bulk');
                      setRepGateError(null);
                      setRepGateNotice(null);
                    }}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                      repAddMode === 'bulk'
                        ? 'bg-white border border-[#309255] text-[#226E3F] shadow-xs'
                        : 'text-slate-600 hover:text-[#226E3F]'
                    }`}
                  >
                    Bulk Import List
                  </button>
                </div>
              )}

              {repAddMode === 'single' && onRegisterCourseRep && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setRepGateError(null);
                    setRepGateNotice(null);
                    const cleanName = repFullNameInput.trim().replace(/\s+/g, ' ');
                    const cleanMatric = repMatricInput.trim().toUpperCase();
                    const cleanEmail = normalizeCourseRepEmail(repEmailInput);
                    if (!isValidCourseRepEmail(cleanEmail)) {
                      setRepGateError(
                        'Enter a valid email address so the Course Rep can receive their rotating code automatically.'
                      );
                      return;
                    }
                    setIsRegisteringRep(true);
                    try {
                      const regResult = await onRegisterCourseRep(cleanName, cleanMatric, cleanEmail);
                      setRepFullNameInput('');
                      setRepMatricInput('');
                      setRepEmailInput('');
                      const accountStatus = regResult?.accountStatus;
                      if (accountStatus === 'created_and_invited') {
                        setRepGateNotice(
                          `Account created for ${cleanName} (${cleanMatric}). A password setup link was emailed to ${cleanEmail} — once they set their password, they will be redirected to the Course Rep login page.`
                        );
                      } else if (accountStatus === 'created_needs_link') {
                        setRepGateNotice(
                          `Account created for ${cleanName} (${cleanMatric}). Click "Send Link" next to their name to email their password setup link, or have them tap "First time? Set password" on the Course Rep portal.`
                        );
                      } else if (accountStatus === 'already_exists') {
                        setRepGateNotice(
                          `Linked ${cleanName} (${cleanMatric}) to existing account (${cleanEmail}). Click "Send Link" next to their name if they need a password setup link.`
                        );
                      } else {
                        setRepGateNotice(
                          `Registered ${cleanName} (${cleanMatric}). Have them tap "First time? Set password" on the Course Rep portal with ${cleanEmail}.`
                        );
                      }
                    } catch (err: unknown) {
                      setRepGateError(
                        toUserFriendlyError(err, 'Unable to register Course Rep.')
                      );
                    } finally {
                      setIsRegisteringRep(false);
                    }
                  }}
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end p-3.5 bg-[#F8FBF9] border border-[#D4ECDC] rounded-xl"
                >
                  <div className="lg:col-span-4">
                    <label
                      htmlFor="rep-reg-fullname"
                      className="block text-[11px] font-medium text-slate-700 mb-1"
                    >
                      Course Rep Full Name
                    </label>
                    <input
                      id="rep-reg-fullname"
                      type="text"
                      required
                      maxLength={120}
                      value={repFullNameInput}
                      onChange={(e) => setRepFullNameInput(e.target.value)}
                      placeholder="e.g., Osondu Ugochukwu"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255]"
                    />
                  </div>

                  <div className="lg:col-span-3">
                    <label
                      htmlFor="rep-reg-matric"
                      className="block text-[11px] font-medium text-slate-700 mb-1"
                    >
                      Registration / Matric Number
                    </label>
                    <input
                      id="rep-reg-matric"
                      type="text"
                      required
                      maxLength={40}
                      value={repMatricInput}
                      onChange={(e) => setRepMatricInput(e.target.value)}
                      placeholder="e.g., MOUAU/CMP/22/1042"
                      className="w-full px-3 py-2 text-xs font-mono uppercase bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255]"
                    />
                  </div>

                  <div className="lg:col-span-3">
                    <label
                      htmlFor="rep-reg-email"
                      className="block text-[11px] font-medium text-slate-700 mb-1"
                    >
                      Course Rep Email
                    </label>
                    <input
                      id="rep-reg-email"
                      type="email"
                      required
                      maxLength={254}
                      value={repEmailInput}
                      onChange={(e) => setRepEmailInput(e.target.value)}
                      placeholder="rep@mouau.edu.ng"
                      className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255]"
                    />
                  </div>

                  <div className="lg:col-span-2">
                    <button
                      type="submit"
                      disabled={isRegisteringRep}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg transition-colors disabled:opacity-60"
                    >
                      {isRegisteringRep ? (
                        <ModernLoader className="w-3.5 h-3.5" />
                      ) : (
                        <UserPlus className="w-3.5 h-3.5" />
                      )}
                      <span>Create Rep Account</span>
                    </button>
                  </div>
                </form>
              )}

              {repAddMode === 'bulk' && onBulkRegisterCourseReps && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setRepGateError(null);
                    setRepGateNotice(null);
                    if (parsedBulkReps.entries.length === 0) {
                      setRepGateError(
                        'Paste at least one valid line in the format: Full Name, Reg Number, Email'
                      );
                      return;
                    }
                    setIsImportingReps(true);
                    try {
                      const result = await onBulkRegisterCourseReps(parsedBulkReps.entries);
                      setRepBulkText('');
                      const invitedSummary =
                        result.invited && result.invited > 0
                          ? ` and emailed ${result.invited} password setup link${result.invited === 1 ? '' : 's'}`
                          : '';
                      const needsLinkSummary =
                        result.needsLink && result.needsLink > 0
                          ? ` Use "Send Link" on the ${result.needsLink} newly created row${result.needsLink === 1 ? '' : 's'} that still need a setup email.`
                          : '';
                      setRepGateNotice(
                        `Imported ${result.added} new and updated ${result.updated} Course Rep(s)${invitedSummary}${
                          result.skipped > 0 ? ` (${result.skipped} skipped)` : ''
                        }.${needsLinkSummary}`
                      );
                    } catch (err: unknown) {
                      setRepGateError(
                        toUserFriendlyError(err, 'Unable to import Course Rep list.')
                      );
                    } finally {
                      setIsImportingReps(false);
                    }
                  }}
                  className="p-3.5 bg-[#F8FBF9] border border-[#D4ECDC] rounded-xl space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="rep-bulk-textarea"
                      className="text-[11px] font-medium text-slate-700"
                    >
                      Paste one Course Rep per line: <span className="font-mono text-[#226E3F]">Full Name, Reg Number, Email</span>
                    </label>
                    <span className="text-[11px] font-medium text-[#226E3F] tabular-nums">
                      {parsedBulkReps.entries.length} valid row{parsedBulkReps.entries.length === 1 ? '' : 's'}
                      {parsedBulkReps.invalidLines > 0
                        ? ` · ${parsedBulkReps.invalidLines} incomplete`
                        : ''}
                    </span>
                  </div>

                  <textarea
                    id="rep-bulk-textarea"
                    rows={4}
                    value={repBulkText}
                    onChange={(e) => setRepBulkText(e.target.value)}
                    placeholder={`Chinedu Okafor, MOUAU/CMP/22/1042, chinedu@mouau.edu.ng\nAdaeze Nwosu, MOUAU/STA/23/0819, adaeze@mouau.edu.ng`}
                    className="w-full px-3 py-2 text-xs font-mono bg-white border border-slate-200 rounded-lg text-slate-900 placeholder:text-slate-400 focus:outline-none focus:border-[#309255]"
                  />

                  <div className="flex justify-end">
                    <button
                      type="submit"
                      disabled={isImportingReps || parsedBulkReps.entries.length === 0}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg transition-colors disabled:opacity-60"
                    >
                      {isImportingReps ? (
                        <ModernLoader className="w-3.5 h-3.5" />
                      ) : (
                        <Users className="w-3.5 h-3.5" />
                      )}
                      <span>Import Course Reps</span>
                    </button>
                  </div>
                </form>
              )}

              {isPrimaryAdmin && courseRepGate && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label
                      htmlFor="rep-period-select"
                      className="block text-[11px] font-medium text-slate-600 mb-1"
                    >
                      Code Rotation Timer
                    </label>
                    <select
                      id="rep-period-select"
                      disabled={isUpdatingRepPolicy}
                      value={courseRepGate.periodSeconds}
                      onChange={async (e) => {
                        if (!onUpdateCourseRepPolicy) return;
                        const val = Number(e.target.value);
                        setIsUpdatingRepPolicy(true);
                        setRepGateError(null);
                        setRepGateNotice(null);
                        try {
                          await onUpdateCourseRepPolicy({ periodSeconds: val });
                          setRepGateNotice('Updated code rotation timer.');
                        } catch (err: unknown) {
                          setRepGateError(
                            toUserFriendlyError(err, 'Unable to update rotation timer.')
                          );
                        } finally {
                          setIsUpdatingRepPolicy(false);
                        }
                      }}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] disabled:opacity-60"
                    >
                      <option value={60}>Every 1 minute</option>
                      <option value={300}>Every 5 minutes</option>
                      <option value={900}>Every 15 minutes</option>
                      <option value={3600}>Every 1 hour</option>
                      <option value={86400}>Every 24 hours</option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="rep-grant-select"
                      className="block text-[11px] font-medium text-slate-600 mb-1"
                    >
                      Access Pass Duration
                    </label>
                    <select
                      id="rep-grant-select"
                      disabled={isUpdatingRepPolicy}
                      value={courseRepGate.grantHours}
                      onChange={async (e) => {
                        if (!onUpdateCourseRepPolicy) return;
                        const val = Number(e.target.value);
                        setIsUpdatingRepPolicy(true);
                        setRepGateError(null);
                        setRepGateNotice(null);
                        try {
                          await onUpdateCourseRepPolicy({ grantHours: val });
                          setRepGateNotice('Updated Course Rep pass duration.');
                        } catch (err: unknown) {
                          setRepGateError(
                            toUserFriendlyError(err, 'Unable to update pass duration.')
                          );
                        } finally {
                          setIsUpdatingRepPolicy(false);
                        }
                      }}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] disabled:opacity-60"
                    >
                      <option value={1}>1 hour</option>
                      <option value={12}>12 hours</option>
                      <option value={24}>24 hours</option>
                      <option value={168}>7 days</option>
                    </select>
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      disabled={isUpdatingRepPolicy}
                      onClick={async () => {
                        if (!onUpdateCourseRepPolicy) return;
                        setIsUpdatingRepPolicy(true);
                        setRepGateError(null);
                        setRepGateNotice(null);
                        try {
                          await onUpdateCourseRepPolicy({ rotateSecret: true });
                          setRepGateNotice(
                            'All Course Rep access codes reset and active sessions cleared.'
                          );
                        } catch (err: unknown) {
                          setRepGateError(
                            toUserFriendlyError(err, 'Unable to reset Course Rep codes.')
                          );
                        } finally {
                          setIsUpdatingRepPolicy(false);
                        }
                      }}
                      className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors disabled:opacity-60"
                    >
                      <RefreshCw
                        className={`w-3.5 h-3.5 ${isUpdatingRepPolicy ? 'animate-spin' : ''}`}
                      />
                      <span>Reset Codes</span>
                    </button>
                  </div>
                </div>
              )}

              {registeredCourseReps.length === 0 ? (
                <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-[#D4ECDC] rounded-xl bg-[#F8FBF9]/50">
                  No Course Reps registered yet. Add a Course Rep&apos;s name, registration number, and email above so they can get their own code anytime.
                </div>
              ) : (
                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {registeredCourseReps.map((rep) => {
                    const repCode = repCodesMap[rep.repKey] || '••••••••';
                    const isVerifiedActive =
                      isPrimaryAdmin &&
                      courseRepGate &&
                      verifiedCourseReps.some(
                        (v) =>
                          v.repKey === rep.repKey &&
                          v.cameraVerified &&
                          v.secretVersion === courseRepGate.secretVersion
                      );
                    const canRemove =
                      Boolean(onRemoveRegisteredCourseRep) &&
                      (isPrimaryAdmin ||
                        (rep.createdByEmail || '').toLowerCase() ===
                          currentUserEmail.trim().toLowerCase());

                    return (
                      <div
                        key={rep.repKey}
                        className="flex flex-wrap items-center justify-between gap-3 p-3 bg-[#F8FBF9] border border-[#D4ECDC] rounded-xl text-xs"
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-slate-900 truncate">
                              {rep.fullName}
                            </p>
                            {isVerifiedActive && (
                              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-[#226E3F]">
                                <CheckCircle2 className="w-3 h-3" />
                                <span>Verified</span>
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] font-mono text-[#226E3F] truncate mt-0.5">
                            {rep.matricNumber}
                          </p>
                          {rep.email && (
                            <p className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1">
                              <Mail className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{rep.email}</span>
                            </p>
                          )}
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {isPrimaryAdmin && courseRepGate ? (
                            <>
                              <span className="px-2.5 py-1.5 bg-white border border-[#D4ECDC] rounded-lg text-sm font-mono font-bold tracking-widest text-slate-900 tabular-nums">
                                {repCode}
                              </span>

                              <button
                                type="button"
                                disabled={!repCodesMap[rep.repKey]}
                                onClick={async () => {
                                  const code = repCodesMap[rep.repKey];
                                  if (!code) return;
                                  try {
                                    await navigator.clipboard.writeText(code);
                                    setCopiedRepKey(rep.repKey);
                                    setTimeout(() => {
                                      setCopiedRepKey((cur) => (cur === rep.repKey ? null : cur));
                                    }, 2000);
                                  } catch {
                                    // Clipboard blocked
                                  }
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg transition-colors disabled:opacity-50"
                              >
                                {copiedRepKey === rep.repKey ? (
                                  <>
                                    <Check className="w-3 h-3" />
                                    <span>Copied</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3 h-3" />
                                    <span>Copy</span>
                                  </>
                                )}
                              </button>
                            </>
                          ) : (
                            <span className="text-[11px] font-medium text-slate-500">
                              {rep.email ? 'Active' : 'Missing email'}
                            </span>
                          )}

                          {onSendCourseRepPasswordLink && rep.email && (
                            <button
                              type="button"
                              disabled={sendingRepLinkKey === rep.repKey}
                              onClick={async () => {
                                setSendingRepLinkKey(rep.repKey);
                                setRepGateError(null);
                                setRepGateNotice(null);
                                try {
                                  await onSendCourseRepPasswordLink(rep.email || '');
                                  setRepGateNotice(
                                    `Password setup link sent to ${rep.email}. Once ${rep.fullName} sets their password, they will be redirected to the Course Rep login page.`
                                  );
                                } catch (err: unknown) {
                                  setRepGateError(
                                    toUserFriendlyError(err, 'Unable to send password setup link.')
                                  );
                                } finally {
                                  setSendingRepLinkKey(null);
                                }
                              }}
                              title="Email password setup link (redirects to Course Rep login after saving)"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-[#226E3F] bg-white hover:bg-[#EEF8F1] border border-[#CBE6D4] rounded-lg transition-colors disabled:opacity-60"
                            >
                              <Mail className="w-3 h-3" />
                              <span>{sendingRepLinkKey === rep.repKey ? 'Sending...' : 'Send Link'}</span>
                            </button>
                          )}

                          {canRemove && onRemoveRegisteredCourseRep && (
                            <button
                              type="button"
                              disabled={removingRepKey === rep.repKey}
                              onClick={async () => {
                                setRemovingRepKey(rep.repKey);
                                setRepGateError(null);
                                try {
                                  await onRemoveRegisteredCourseRep(rep.repKey);
                                  setRepGateNotice(`Removed ${rep.fullName} (${rep.matricNumber}).`);
                                } catch (err: unknown) {
                                  setRepGateError(
                                    toUserFriendlyError(err, 'Unable to remove Course Rep.')
                                  );
                                } finally {
                                  setRemovingRepKey(null);
                                }
                              }}
                              title="Remove Course Rep"
                              className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors disabled:opacity-60"
                            >
                              <Trash2 className="w-3 h-3" />
                              <span>{removingRepKey === rep.repKey ? '...' : 'Remove'}</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}

              {isPrimaryAdmin &&
                courseRepGate &&
                verifiedCourseReps.some(
                  (v) => !registeredCourseReps.some((r) => r.repKey === v.repKey)
                ) &&
                onRevokeCourseRep && (
                  <div className="pt-2 border-t border-[#E6F4EB] space-y-2">
                    {verifiedCourseReps
                      .filter((v) => !registeredCourseReps.some((r) => r.repKey === v.repKey))
                      .map((legacyRep) => (
                        <div
                          key={legacyRep.id}
                          className="flex items-center justify-between gap-3 p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs"
                        >
                          <div className="min-w-0">
                            <p className="font-semibold text-slate-800 truncate">
                              {legacyRep.fullName} · {legacyRep.matricNumber}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRevokeCourseRep(legacyRep.uid)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-medium text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg"
                          >
                            <Trash2 className="w-3 h-3" />
                            <span>Remove</span>
                          </button>
                        </div>
                      ))}
                  </div>
                )}
            </div>
          ) : (
            <div className="p-4 text-xs text-slate-500 bg-[#F8FBF9] border border-[#D4ECDC] rounded-xl flex items-center gap-2">
              <ModernLoader className="w-4 h-4 text-[#309255]" />
              <span>Preparing Course Rep codes...</span>
            </div>
          )}
            </div>
          )}
        </section>
      )}

      {/* Coordinator-only Authorized Staff Access (hidden from regular Course Reps & Students) */}
      {isPrimaryAdmin && (
        <section className="bg-white border border-[#D4ECDC] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg text-[#309255]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-sm font-semibold text-slate-900">
                Authorized Lecturer &amp; Rep Emails
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setShowAccessManager((v) => !v)}
              className="px-3 py-1.5 text-xs font-semibold text-[#226E3F] bg-[#EEF8F1] hover:bg-[#E1F3E7] border border-[#D4ECDC] rounded-lg transition-colors"
            >
              {showAccessManager ? 'Hide' : `Manage (${admins.length})`}
            </button>
          </div>

          {showAccessManager && (
            <div className="space-y-4 pt-3 border-t border-[#E6F4EB]">
              <div className="flex flex-wrap items-center gap-1 p-1 bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg w-fit">
                <button
                  type="button"
                  onClick={() => {
                    setAdminAddMode('directory');
                    setAdminError(null);
                    setAdminNotice(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    adminAddMode === 'directory'
                      ? 'bg-white border border-[#309255] text-[#226E3F] shadow-xs'
                      : 'text-slate-600 hover:text-[#226E3F]'
                  }`}
                >
                  User Directory
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminAddMode('single');
                    setAdminError(null);
                    setAdminNotice(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    adminAddMode === 'single'
                      ? 'bg-white border border-[#309255] text-[#226E3F] shadow-xs'
                      : 'text-slate-600 hover:text-[#226E3F]'
                  }`}
                >
                  Add Email
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setAdminAddMode('bulk');
                    setAdminError(null);
                    setAdminNotice(null);
                  }}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    adminAddMode === 'bulk'
                      ? 'bg-white border border-[#309255] text-[#226E3F] shadow-xs'
                      : 'text-slate-600 hover:text-[#226E3F]'
                  }`}
                >
                  Bulk Add
                </button>
              </div>

              {adminAddMode === 'directory' ? (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="relative flex-1 min-w-[220px]">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={directorySearch}
                        onChange={(e) => setDirectorySearch(e.target.value)}
                        placeholder="Search registered email addresses..."
                        className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:bg-white"
                      />
                    </div>
                    <button
                      type="button"
                      disabled={isLoadingBackendUsers}
                      onClick={fetchBackendUserDirectory}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#226E3F] bg-[#EEF8F1] hover:bg-[#E1F3E7] border border-[#D4ECDC] rounded-lg transition-colors disabled:opacity-60"
                    >
                      {isLoadingBackendUsers ? (
                        <ModernLoader className="w-3.5 h-3.5" />
                      ) : (
                        <RefreshCw className="w-3.5 h-3.5" />
                      )}
                      <span>Refresh List</span>
                    </button>
                  </div>

                  {backendUsersError && (
                    <p className="text-[11px] text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
                      {backendUsersError}
                    </p>
                  )}

                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                    {combinedDirectoryUsers.length === 0 ? (
                      <div className="p-4 text-center text-xs text-slate-500 border border-dashed border-[#D4ECDC] rounded-xl">
                        No matching user emails found.
                      </div>
                    ) : (
                      combinedDirectoryUsers.slice(0, 80).map((entry) => {
                        const isOwnerEntry = entry.email === profile.email.trim().toLowerCase();
                        const isAlreadyAdmin = isOwnerEntry || adminEmailSet.has(entry.email);
                        return (
                          <div
                            key={entry.email}
                            className="flex items-center justify-between gap-3 p-3 bg-[#F8FBF9] border border-[#D4ECDC] rounded-xl text-xs"
                          >
                            <div className="min-w-0">
                              <p className="font-semibold text-slate-900 truncate flex items-center gap-1.5">
                                <Mail className="w-3.5 h-3.5 text-[#309255] shrink-0" />
                                <span className="truncate">{entry.email}</span>
                              </p>
                              <p className="text-[11px] text-slate-500 truncate mt-0.5">
                                {entry.fullName} · {entry.department}
                              </p>
                            </div>
                            {isOwnerEntry ? (
                              <span className="px-2.5 py-1 text-[11px] font-semibold text-[#226E3F] bg-[#EEF8F1] border border-[#D4ECDC] rounded-md shrink-0">
                                Active
                              </span>
                            ) : isAlreadyAdmin ? (
                              <span className="px-2.5 py-1 text-[11px] font-semibold text-[#226E3F] bg-[#EEF8F1] border border-[#D4ECDC] rounded-md shrink-0">
                                QR Access Active
                              </span>
                            ) : (
                              <button
                                type="button"
                                disabled={
                                  grantingEmail === entry.email ||
                                  admins.length >= MAX_DELEGATED_ADMINS
                                }
                                onClick={() =>
                                  handleGrantFromDirectory(entry.email, entry.fullName)
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[11px] font-semibold text-white bg-[#309255] hover:bg-[#257443] rounded-lg transition-colors disabled:opacity-60 shrink-0"
                              >
                                {grantingEmail === entry.email ? (
                                  <ModernLoader className="w-3 h-3" />
                                ) : (
                                  <UserPlus className="w-3 h-3" />
                                )}
                                <span>Grant Access</span>
                              </button>
                            )}
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              ) : (
                <form onSubmit={handleCreateAdminSubmit} className="space-y-3">
                  {adminAddMode === 'single' ? (
                    <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                      <div className="md:col-span-5">
                        <label
                          htmlFor="att-admin-email"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Email Address
                        </label>
                        <input
                          id="att-admin-email"
                          type="email"
                          required
                          maxLength={128}
                          value={newAdminEmail}
                          onChange={(e) => setNewAdminEmail(e.target.value)}
                          placeholder="lecturer-or-rep@gmail.com"
                          className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:bg-white"
                        />
                      </div>

                      <div className="md:col-span-4">
                        <label
                          htmlFor="att-admin-note"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Role / Note (Optional)
                        </label>
                        <input
                          id="att-admin-note"
                          type="text"
                          maxLength={120}
                          value={newAdminNote}
                          onChange={(e) => setNewAdminNote(e.target.value)}
                          placeholder="e.g., CSC 201 Course Rep"
                          className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:bg-white"
                        />
                      </div>

                      <div className="md:col-span-3">
                        <button
                          type="submit"
                          disabled={isSavingAdmin || admins.length >= MAX_DELEGATED_ADMINS}
                          className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg transition-colors disabled:opacity-60"
                        >
                          {isSavingAdmin ? (
                            <ModernLoader className="w-3.5 h-3.5" />
                          ) : (
                            <UserPlus className="w-3.5 h-3.5" />
                          )}
                          <span>Grant Access</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="att-bulk-admin-emails"
                          className="block text-xs font-medium text-slate-700 mb-1"
                        >
                          Paste Emails (separated by new lines, commas, or spaces)
                        </label>
                        <textarea
                          id="att-bulk-admin-emails"
                          rows={4}
                          value={bulkAdminEmailsText}
                          onChange={(e) => setBulkAdminEmailsText(e.target.value)}
                          placeholder={'lecturer1@gmail.com\ncourserep2@gmail.com'}
                          className="w-full px-3 py-2.5 text-xs font-mono bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:bg-white"
                        />
                        <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                          {parsedBulkEmails.valid.length} valid unique email
                          {parsedBulkEmails.valid.length === 1 ? '' : 's'} detected
                        </p>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
                        <div className="md:col-span-8">
                          <label
                            htmlFor="att-bulk-admin-note"
                            className="block text-xs font-medium text-slate-700 mb-1"
                          >
                            Shared Role / Note (Optional)
                          </label>
                          <input
                            id="att-bulk-admin-note"
                            type="text"
                            maxLength={120}
                            value={newAdminNote}
                            onChange={(e) => setNewAdminNote(e.target.value)}
                            placeholder="e.g., Authorized Lecturer / Course Rep"
                            className="w-full px-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:bg-white"
                          />
                        </div>
                        <div className="md:col-span-4">
                          <button
                            type="submit"
                            disabled={
                              isSavingAdmin ||
                              parsedBulkEmails.valid.length === 0 ||
                              admins.length >= MAX_DELEGATED_ADMINS
                            }
                            className="w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#309255] hover:bg-[#257443] text-white rounded-lg transition-colors disabled:opacity-60"
                          >
                            {isSavingAdmin ? (
                              <ModernLoader className="w-3.5 h-3.5" />
                            ) : (
                              <UserPlus className="w-3.5 h-3.5" />
                            )}
                            <span>Add {parsedBulkEmails.valid.length || ''} Emails</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  )}
                </form>
              )}

              {adminError && (
                <div className="p-3 text-xs text-rose-800 bg-rose-50 border border-rose-200 rounded-lg">
                  {adminError}
                </div>
              )}

              {adminNotice && (
                <div className="p-3 text-xs text-[#1D5C34] bg-[#EEF8F1] border border-[#D4ECDC] rounded-lg">
                  {adminNotice}
                </div>
              )}

              {admins.length > 5 && (
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={adminSearch}
                    onChange={(e) => setAdminSearch(e.target.value)}
                    placeholder="Filter authorized emails..."
                    className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50/80 border border-slate-200 rounded-lg text-slate-900 focus:outline-none focus:border-[#309255] focus:bg-white"
                  />
                </div>
              )}

              <div className="space-y-2">
                {filteredAdmins.slice(0, 60).map((admin) => (
                  <div
                    key={admin.id}
                    className="flex items-center justify-between gap-3 p-3 bg-[#F8FBF9] border border-[#D4ECDC] rounded-xl text-xs"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 truncate">{admin.email}</p>
                      <p className="text-[11px] text-slate-500 truncate">
                        {admin.note || 'Authorized Staff'}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        setAdminError(null);
                        try {
                          await onRemoveAdmin(admin.email);
                        } catch (err: unknown) {
                          setAdminError(
                            toUserFriendlyError(err, 'Unable to remove authorized access.')
                          );
                        }
                      }}
                      title="Remove access"
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-[11px] font-medium text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg transition-colors shrink-0"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>Remove</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Fullscreen Projector Overlay */}
      {isFullscreen && selectedSession && (
        <div className="fixed inset-0 z-50 bg-[#0F172A] text-white flex flex-col justify-between p-6 sm:p-10">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-mono font-semibold text-[#6EE7A0]">
                {selectedSession.courseCode} · {selectedSession.venue}
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold mt-1">
                {selectedSession.courseTitle}
              </h2>
              <p className="text-sm text-slate-300 mt-0.5">
                Lecturer: {selectedSession.lecturerName}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsFullscreen(false)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-white/10 hover:bg-white/20 text-white border border-white/20 rounded-lg transition-colors"
            >
              <Minimize2 className="w-4 h-4" />
              <span>Exit Projector</span>
            </button>
          </div>

          <div className="flex flex-col items-center justify-center gap-6 my-auto">
            {qrDataUrl && (
              <div
                className={`bg-white p-5 rounded-3xl shadow-2xl transition-all duration-300 ${
                  qrUpdatedFlash ? 'ring-8 ring-[#6EE7A0]/50 scale-[1.02]' : ''
                }`}
              >
                <img
                  src={qrDataUrl}
                  alt={`Fullscreen attendance QR code for ${selectedSession.courseCode}`}
                  className="w-72 h-72 sm:w-96 sm:h-96 object-contain"
                />
              </div>
            )}
            <div className="w-full max-w-md space-y-2 text-center">
              <p className="text-base font-medium text-slate-200">
                {qrUpdatedFlash
                  ? 'QR updated for next student'
                  : 'Scan to check in'}
              </p>
              <p className="text-sm text-[#6EE7A0] font-mono tabular-nums">
                {selectedSession.isOpen ? 'Open to Scan' : 'Session Paused'} ·{' '}
                {records.length} Checked In
              </p>
            </div>
          </div>

          <p className="text-center text-xs text-slate-400">
            MOUAU Scholara Class Attendance
          </p>
        </div>
      )}
    </div>
  );
};
