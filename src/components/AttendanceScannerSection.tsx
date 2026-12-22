import React, { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  AlertCircle,
  ArrowLeft,
  Camera,
  CameraOff,
  CheckCircle2,
  ImageUp,
  Lock,
  Mail,
  QrCode,
  RefreshCw,
  UserCheck,
  X,
} from 'lucide-react';
import { normalizeCourseRepCode } from '../lib/courseRepCode';
import { toUserFriendlyError } from '../lib/firebase';
import { StudentProfile } from '../types/academic';
import { AttendanceCheckInPage } from './AttendanceCheckInPage';
import { ModernLoader } from './ModernLoader';

interface ScannedQrPayload {
  sessionId: string;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturerName: string;
  qrToken: string;
}

interface AttendanceScannerSectionProps {
  profile: StudentProfile;
  getAuthToken?: () => Promise<string>;
  onVerifyCourseRepInSession?: (
    matricNumber: string,
    accessCode: string,
    photoDataUrl: string
  ) => Promise<void>;
  courseRepOnly?: boolean;
}

function parseAttendanceQrString(rawText: string): ScannedQrPayload | null {
  const trimmed = rawText.trim();
  if (!trimmed) return null;

  let parsedUrl: URL;
  try {
    if (trimmed.startsWith('http://') || trimmed.startsWith('https://')) {
      parsedUrl = new URL(trimmed);
    } else if (trimmed.startsWith('/?') || trimmed.startsWith('?')) {
      parsedUrl = new URL(trimmed.startsWith('?') ? `/${trimmed}` : trimmed, window.location.origin);
    } else {
      return null;
    }
  } catch {
    return null;
  }

  const params = parsedUrl.searchParams;
  if (params.get('attendance') !== '1') {
    return null;
  }

  return {
    sessionId: (params.get('session') || '').trim(),
    courseCode: (params.get('code') || '').trim(),
    courseTitle: (params.get('title') || '').trim(),
    venue: (params.get('venue') || '').trim(),
    lecturerName: (params.get('lecturer') || '').trim(),
    qrToken: (params.get('t') || '').trim(),
  };
}

export const AttendanceScannerSection: React.FC<AttendanceScannerSectionProps> = ({
  profile,
  getAuthToken,
  onVerifyCourseRepInSession,
  courseRepOnly = false,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const repVideoRef = useRef<HTMLVideoElement | null>(null);
  const repCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const repStreamRef = useRef<MediaStream | null>(null);

  const [isCameraActive, setIsCameraActive] = useState(false);
  const [isStartingCamera, setIsStartingCamera] = useState(false);
  const [scanError, setScanError] = useState<string | null>(null);
  const [scannedPayload, setScannedPayload] = useState<ScannedQrPayload | null>(null);

  const [eligibleRep, setEligibleRep] = useState<{
    matricNumber: string;
    fullName: string;
  } | null>(null);
  const [isCheckingRepEligibility, setIsCheckingRepEligibility] = useState(courseRepOnly);
  const [repCheckNotice, setRepCheckNotice] = useState<string | null>(null);
  const [repAccessCode, setRepAccessCode] = useState('');
  const [repPhotoDataUrl, setRepPhotoDataUrl] = useState<string | null>(null);
  const [repCameraOpen, setRepCameraOpen] = useState(false);
  const [repCameraStarting, setRepCameraStarting] = useState(false);
  const [repIsFetchingCode, setRepIsFetchingCode] = useState(false);
  const [repIsUnlocking, setRepIsUnlocking] = useState(false);
  const [repUnlockNotice, setRepUnlockNotice] = useState<string | null>(null);
  const [repUnlockError, setRepUnlockError] = useState<string | null>(null);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      for (const track of streamRef.current.getTracks()) {
        track.stop();
      }
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setIsCameraActive(false);
    setIsStartingCamera(false);
  }, []);

  const stopRepCamera = useCallback(() => {
    if (repStreamRef.current) {
      for (const track of repStreamRef.current.getTracks()) {
        track.stop();
      }
      repStreamRef.current = null;
    }
    if (repVideoRef.current) {
      repVideoRef.current.srcObject = null;
    }
    setRepCameraOpen(false);
    setRepCameraStarting(false);
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
      stopRepCamera();
    };
  }, [stopCamera, stopRepCamera]);

  useEffect(() => {
    if (repCameraOpen && repStreamRef.current && repVideoRef.current) {
      repVideoRef.current.srcObject = repStreamRef.current;
      repVideoRef.current.play().catch(() => {});
    }
  }, [repCameraOpen]);

  useEffect(() => {
    if (!getAuthToken || !onVerifyCourseRepInSession) {
      setIsCheckingRepEligibility(false);
      return;
    }
    let active = true;
    if (courseRepOnly) {
      setIsCheckingRepEligibility(true);
      setRepCheckNotice(null);
    }
    (async () => {
      try {
        const token = await getAuthToken();
        const res = await fetch('/api/attendance/course-rep/check-self', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = (await res.json().catch(() => ({}))) as {
          ok?: boolean;
          eligible?: boolean;
          matricNumber?: string;
          fullName?: string;
          error?: string;
        };
        if (!active) return;
        if (res.ok && data.ok && data.eligible && data.matricNumber) {
          setEligibleRep({
            matricNumber: data.matricNumber,
            fullName: data.fullName || profile.fullName,
          });
          setRepCheckNotice(null);
        } else if (courseRepOnly) {
          setRepCheckNotice(
            data.error ||
              'Your account is not registered as an active Course Rep yet. Ask your coordinator or lecturer to add your email.'
          );
        }
      } catch {
        if (active && courseRepOnly) {
          setRepCheckNotice('Unable to verify Course Rep status right now. Please refresh and try again.');
        }
      } finally {
        if (active) {
          setIsCheckingRepEligibility(false);
        }
      }
    })();
    return () => {
      active = false;
    };
  }, [getAuthToken, onVerifyCourseRepInSession, profile.fullName, courseRepOnly]);

  const handleDecodedString = useCallback(
    (rawData: string) => {
      const parsed = parseAttendanceQrString(rawData);
      if (!parsed) {
        setScanError(
          'This QR code is not a valid MOUAU class attendance QR code. Please scan the code displayed by your lecturer or Course Rep.'
        );
        return false;
      }
      stopCamera();
      setScanError(null);
      setScannedPayload(parsed);
      return true;
    },
    [stopCamera]
  );

  const startCamera = async () => {
    if (isStartingCamera || isCameraActive) return;
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      !navigator.mediaDevices.getUserMedia
    ) {
      setScanError(
        'Camera access is unavailable in this browser. Use "Scan QR Image" below or scan directly with your phone camera app.'
      );
      return;
    }

    setIsStartingCamera(true);
    setScanError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 },
        },
        audio: false,
      });
      streamRef.current = stream;
      setIsCameraActive(true);
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }
    } catch (err: unknown) {
      stopCamera();
      const name =
        typeof err === 'object' && err !== null && 'name' in err
          ? String((err as { name?: unknown }).name || '')
          : '';
      if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
        setScanError(
          'Camera permission was denied. Allow camera access in your browser settings, or upload a photo/screenshot of the QR code below.'
        );
      } else if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
        setScanError(
          'No camera was detected on this device. You can upload a photo of the QR code using "Scan QR Image".'
        );
      } else {
        setScanError(
          'Could not start the camera scanner. Try uploading a QR code photo or scanning with your phone camera.'
        );
      }
    } finally {
      setIsStartingCamera(false);
    }
  };

  // Attach stream once video mounts
  useEffect(() => {
    if (isCameraActive && streamRef.current && videoRef.current) {
      videoRef.current.srcObject = streamRef.current;
      videoRef.current.play().catch(() => {});
    }
  }, [isCameraActive]);

  // Scan video frames continuously while camera is active
  useEffect(() => {
    if (!isCameraActive || scannedPayload) return;

    const timer = window.setInterval(() => {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      if (!video || !canvas || video.readyState < 2 || video.videoWidth === 0) return;

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (!ctx) return;

      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
      const code = jsQR(imgData.data, imgData.width, imgData.height, {
        inversionAttempts: 'dontInvert',
      });
      if (code?.data) {
        handleDecodedString(code.data);
      }
    }, 150);

    return () => {
      window.clearInterval(timer);
    };
  }, [isCameraActive, scannedPayload, handleDecodedString]);

  const handleUploadQrImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setScanError(null);
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const canvas = canvasRef.current || document.createElement('canvas');
        const maxDim = 1200;
        const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d', { willReadFrequently: true });
        if (!ctx) {
          setScanError('Unable to read this image in your browser.');
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const decoded = jsQR(imgData.data, imgData.width, imgData.height, {
          inversionAttempts: 'attemptBoth',
        });
        if (!decoded?.data) {
          setScanError(
            'No QR code could be detected in that image. Ensure the QR code is clear and well-lit.'
          );
          return;
        }
        handleDecodedString(decoded.data);
      };
      img.onerror = () => {
        setScanError('Could not load that image file. Please try a PNG or JPG image.');
      };
      if (typeof reader.result === 'string') {
        img.src = reader.result;
      }
    };
    reader.readAsDataURL(file);
  };

  const handleOpenRepCamera = async () => {
    setRepUnlockError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setRepUnlockError('Camera access is not supported in this browser.');
      return;
    }
    stopCamera();
    stopRepCamera();
    setRepCameraStarting(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: { ideal: 'user' },
          width: { ideal: 640 },
          height: { ideal: 480 },
        },
        audio: false,
      });
      repStreamRef.current = stream;
      setRepPhotoDataUrl(null);
      setRepCameraOpen(true);
    } catch {
      setRepUnlockError('Unable to open your camera. Check browser permissions and try again.');
    } finally {
      setRepCameraStarting(false);
    }
  };

  const handleSnapRepPhoto = () => {
    const video = repVideoRef.current;
    const canvas = repCanvasRef.current;
    if (!video || !canvas) return;
    const vw = video.videoWidth;
    const vh = video.videoHeight;
    if (!vw || !vh) {
      setRepUnlockError('Camera is still warming up. Wait a moment and tap Snap Photo again.');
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
    setRepPhotoDataUrl(dataUrl);
    setRepUnlockError(null);
    stopRepCamera();
  };

  const handleGetOwnRepCode = async () => {
    if (!eligibleRep || !getAuthToken) return;
    setRepUnlockError(null);
    setRepUnlockNotice(null);
    setRepIsFetchingCode(true);
    try {
      const token = await getAuthToken();
      const res = await fetch('/api/attendance/course-rep/send-code', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          matricNumber: eligibleRep.matricNumber,
          preferInstant: true,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        delivery?: 'email' | 'verified_session';
        accessCode?: string;
        sentToMasked?: string;
        error?: string;
      };
      if (!res.ok || !data.ok) {
        setRepUnlockError(data.error || 'Unable to retrieve your Course Rep code.');
        return;
      }
      if (data.accessCode) {
        setRepAccessCode(data.accessCode);
        setRepUnlockNotice('Your personal rotating code has been filled in below.');
      } else {
        setRepUnlockNotice(
          `Your personal code was sent to ${data.sentToMasked || 'your registered email'}.`
        );
      }
    } catch {
      setRepUnlockError('Network error while requesting your Course Rep code.');
    } finally {
      setRepIsFetchingCode(false);
    }
  };

  const handleUnlockCourseRep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!eligibleRep || !onVerifyCourseRepInSession) return;
    setRepUnlockError(null);
    setRepUnlockNotice(null);
    const cleanCode = normalizeCourseRepCode(repAccessCode);
    if (cleanCode.length !== 8) {
      setRepUnlockError('Enter or request your 8-character Course Rep Access Code.');
      return;
    }
    if (!repPhotoDataUrl) {
      setRepUnlockError('Open your live camera and snap a verification photo first.');
      return;
    }
    setRepIsUnlocking(true);
    try {
      await onVerifyCourseRepInSession(eligibleRep.matricNumber, cleanCode, repPhotoDataUrl);
    } catch (err: unknown) {
      setRepUnlockError(
        toUserFriendlyError(err, 'Unable to unlock Course Rep access.')
      );
    } finally {
      setRepIsUnlocking(false);
    }
  };

  if (scannedPayload) {
    return (
      <div className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              setScannedPayload(null);
              setScanError(null);
            }}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-white dark:bg-[#121C16] hover:bg-[#EEF8F1] dark:hover:bg-[#1A2D21] border border-[#D4ECDC] dark:border-[#2C4736] rounded-xl transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Scan Another QR Code</span>
          </button>
        </div>

        <div className="flex justify-center">
          <AttendanceCheckInPage
            sessionId={scannedPayload.sessionId}
            courseCode={scannedPayload.courseCode}
            courseTitle={scannedPayload.courseTitle}
            venue={scannedPayload.venue}
            lecturerName={scannedPayload.lecturerName}
            qrToken={scannedPayload.qrToken}
            initialProfile={profile}
            isPreviewModal={false}
            embedded
          />
        </div>
      </div>
    );
  }

  if (courseRepOnly && isCheckingRepEligibility) {
    return (
      <section className="bg-white dark:bg-[#121C16] border border-[#D4ECDC] dark:border-[#24342B] rounded-2xl p-8 flex flex-col items-center justify-center gap-3 text-center">
        <ModernLoader className="w-6 h-6 text-[#1B5832] dark:text-[#4ADE80]" />
        <p className="text-xs font-medium text-slate-600 dark:text-slate-400">
          Verifying your Course Rep registration...
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      {courseRepOnly && !eligibleRep && (
        <section className="bg-white dark:bg-[#121C16] border border-amber-200 dark:border-amber-800/60 rounded-2xl p-5 sm:p-6 space-y-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Course Rep Access Unavailable
          </h2>
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            {repCheckNotice ||
              'Your account is not linked to an active Course Rep record. Ask your coordinator or lecturer to register you first.'}
          </p>
        </section>
      )}

      {eligibleRep && onVerifyCourseRepInSession && (
        <section className="bg-white dark:bg-[#121C16] border border-[#309255]/45 dark:border-[#4ADE80]/35 rounded-2xl p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-start justify-between gap-3 pb-3 border-b border-slate-100 dark:border-[#1F2E25]">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-[#EEF8F1] dark:bg-[#17291E] border border-[#D4ECDC] dark:border-[#2C4736] rounded-lg text-[#1B5832] dark:text-[#86EFAC]">
                <UserCheck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Unlock Course Rep Access
                </h2>
                <p className="text-[12px] text-slate-500 dark:text-slate-400 mt-0.5">
                  Registered ID:{' '}
                  <span className="font-mono font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                    {eligibleRep.matricNumber}
                  </span>{' '}
                  · Tap Get My Code and snap a live photo to start.
                </p>
              </div>
            </div>
          </div>

          {repUnlockError && (
            <div className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 rounded-xl">
              {repUnlockError}
            </div>
          )}

          {repUnlockNotice && (
            <div className="p-3 text-xs text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] border border-[#D4ECDC] dark:border-[#2C4736] rounded-xl">
              {repUnlockNotice}
            </div>
          )}

          <form onSubmit={handleUnlockCourseRep} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-start">
            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between gap-2 mb-1">
                  <label
                    htmlFor="scanner-rep-code"
                    className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
                  >
                    <Lock className="w-3 h-3 text-[#1B5832] dark:text-[#86EFAC]" />
                    <span>Personal Access Code</span>
                  </label>
                  <button
                    type="button"
                    disabled={repIsFetchingCode}
                    onClick={handleGetOwnRepCode}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1F3628] border border-[#CBE6D4] dark:border-[#2C4736] rounded-md transition-colors disabled:opacity-60"
                  >
                    {repIsFetchingCode ? (
                      <ModernLoader className="w-3 h-3" />
                    ) : (
                      <Mail className="w-3 h-3 text-[#1B5832] dark:text-[#86EFAC]" />
                    )}
                    <span>Get My Code</span>
                  </button>
                </div>
                <input
                  id="scanner-rep-code"
                  type="text"
                  required
                  maxLength={12}
                  value={repAccessCode}
                  onChange={(e) => setRepAccessCode(e.target.value)}
                  placeholder="e.g., 4F9C-82A1"
                  className="w-full min-h-[42px] px-3 py-2 text-xs font-mono uppercase tracking-wider bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80]"
                />
              </div>

              <button
                type="submit"
                disabled={repIsUnlocking}
                className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-60"
              >
                {repIsUnlocking ? (
                  <>
                    <ModernLoader className="w-3.5 h-3.5" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>Unlock Course Rep Mode</span>
                  </>
                )}
              </button>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                  Live Camera Photo Check
                </span>
                {repPhotoDataUrl && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#1B5832] dark:text-[#86EFAC]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Snapped</span>
                  </span>
                )}
              </div>

              <canvas ref={repCanvasRef} className="hidden" />

              {repPhotoDataUrl ? (
                <div className="space-y-2">
                  <img
                    src={repPhotoDataUrl}
                    alt="Course Rep verification snapshot"
                    className="w-full h-32 object-cover rounded-xl border border-[#D4ECDC] dark:border-[#2C4736] bg-white"
                  />
                  <button
                    type="button"
                    onClick={handleOpenRepCamera}
                    className="w-full min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#F8FBF9] dark:bg-[#16221B] hover:bg-[#EEF8F1] dark:hover:bg-[#1F3126] border border-[#D4ECDC] dark:border-[#2C4736] rounded-xl transition-colors"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Retake Live Camera Photo</span>
                  </button>
                </div>
              ) : repCameraOpen ? (
                <div className="space-y-2">
                  <video
                    ref={repVideoRef}
                    playsInline
                    muted
                    autoPlay
                    className="w-full h-36 object-cover rounded-xl bg-slate-900 border border-[#D4ECDC] dark:border-[#2C4736]"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={handleSnapRepPhoto}
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors"
                    >
                      <Camera className="w-3.5 h-3.5" />
                      <span>Snap Photo</span>
                    </button>
                    <button
                      type="button"
                      onClick={stopRepCamera}
                      className="min-h-[40px] inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#16221B] hover:bg-slate-50 dark:hover:bg-[#1E2E24] border border-slate-200 dark:border-[#24342B] rounded-xl transition-colors"
                    >
                      <X className="w-3.5 h-3.5" />
                      <span>Cancel</span>
                    </button>
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  disabled={repCameraStarting}
                  onClick={handleOpenRepCamera}
                  className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-3.5 py-2.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#F8FBF9] dark:bg-[#16221B] hover:bg-[#EEF8F1] dark:hover:bg-[#1D3125] border border-[#309255]/45 dark:border-[#4ADE80]/35 rounded-xl transition-colors disabled:opacity-60"
                >
                  {repCameraStarting ? (
                    <>
                      <ModernLoader className="w-3.5 h-3.5" />
                      <span>Opening Camera...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-3.5 h-3.5" />
                      <span>Open Live Camera to Snap</span>
                    </>
                  )}
                </button>
              )}
            </div>
          </form>
        </section>
      )}

      {!courseRepOnly && (
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 space-y-5 max-w-2xl mx-auto">
        <div className="pb-3 border-b border-slate-100 dark:border-[#1F2E25]">
          <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Scan Attendance QR
          </h1>
        </div>

        {scanError && (
          <div className="p-3.5 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 rounded-xl text-xs text-rose-800 dark:text-rose-200 flex items-start gap-2.5 leading-relaxed">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-600 dark:text-rose-400" />
            <span>{scanError}</span>
          </div>
        )}

        <div className="space-y-3">
          {/* Camera Viewfinder */}
          <div className="space-y-3">
            <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-slate-950 border border-[#D4ECDC] dark:border-[#24342B] flex items-center justify-center">
              {isCameraActive ? (
                <>
                  <video
                    ref={videoRef}
                    playsInline
                    muted
                    autoPlay
                    className="w-full h-full object-cover"
                  />
                  <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
                    <div className="w-52 h-52 sm:w-60 sm:h-60 rounded-2xl border-2 border-[#6EE7A0] shadow-[0_0_0_9999px_rgba(15,23,42,0.45)]" />
                  </div>
                </>
              ) : (
                <div className="p-6 text-center space-y-3 max-w-xs">
                  <div className="w-14 h-14 mx-auto rounded-2xl bg-[#309255]/20 border border-[#309255]/40 text-[#6EE7A0] flex items-center justify-center">
                    <QrCode className="w-7 h-7" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-sm font-semibold text-white">
                      Ready to Scan Attendance QR
                    </p>
                    <p className="text-xs text-slate-300 leading-relaxed">
                      Point your camera at the QR code on the projector or Course Rep&apos;s screen.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {isCameraActive ? (
                <button
                  type="button"
                  onClick={stopCamera}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 text-amber-900 dark:text-amber-200 border border-amber-200 dark:border-amber-800/60 rounded-xl transition-colors"
                >
                  <CameraOff className="w-4 h-4" />
                  <span>Stop Camera</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={isStartingCamera}
                  onClick={startCamera}
                  className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-60"
                >
                  {isStartingCamera ? (
                    <>
                      <ModernLoader className="w-4 h-4" />
                      <span>Starting Camera...</span>
                    </>
                  ) : (
                    <>
                      <Camera className="w-4 h-4" />
                      <span>Open Camera to Scan QR</span>
                    </>
                  )}
                </button>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1F3628] border border-[#D4ECDC] dark:border-[#2C4736] rounded-xl transition-colors"
              >
                <ImageUp className="w-4 h-4" />
                <span>Scan QR Image</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleUploadQrImage}
                className="hidden"
              />
            </div>

            <canvas ref={canvasRef} className="hidden" />
          </div>
        </div>
      </section>
      )}
    </div>
  );
};
