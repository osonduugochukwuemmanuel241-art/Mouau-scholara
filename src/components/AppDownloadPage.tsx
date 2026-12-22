import React, { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  MoreVertical,
  Share,
  Share2,
  Smartphone,
} from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { ModernLoader } from './ModernLoader';

interface DownloadInfo {
  apkAvailable: boolean;
  apkUrl: string | null;
  apkSizeBytes: number | null;
}

interface AppDownloadPageProps {
  onOpenApp: () => void;
}

function formatFileSize(bytes: number | null): string {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export const AppDownloadPage: React.FC<AppDownloadPageProps> = ({ onOpenApp }) => {
  const { isInstalled, isIos, isAndroid, isEmbeddedFrame, promptInstall } = usePWAInstall();
  const [downloadInfo, setDownloadInfo] = useState<DownloadInfo>({
    apkAvailable: false,
    apkUrl: null,
    apkSizeBytes: null,
  });
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [installState, setInstallState] = useState<'idle' | 'installing' | 'guide'>('idle');
  const [guidePlatform, setGuidePlatform] = useState<'android' | 'ios'>(() =>
    isIos ? 'ios' : 'android'
  );

  const downloadPageUrl = useMemo(() => {
    if (typeof window === 'undefined') return '';
    return `${window.location.origin}/download`;
  }, []);

  useEffect(() => {
    let active = true;
    fetch('/api/app/download-info')
      .then((res) => (res.ok ? res.json() : null))
      .then((data: DownloadInfo | null) => {
        if (!active || !data) return;
        setDownloadInfo({
          apkAvailable: Boolean(data.apkAvailable && data.apkUrl),
          apkUrl: data.apkUrl || null,
          apkSizeBytes: typeof data.apkSizeBytes === 'number' ? data.apkSizeBytes : null,
        });
      })
      .catch(() => {
        // Keep PWA install flow active if endpoint is unreachable
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    if (!downloadPageUrl) return;
    QRCode.toDataURL(downloadPageUrl, {
      width: 280,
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
  }, [downloadPageUrl]);

  const handleInstallClick = async () => {
    setInstallState('installing');
    try {
      const result = await promptInstall();
      if (result === 'ios') {
        setGuidePlatform('ios');
        setInstallState('guide');
      } else if (result === 'guide') {
        setGuidePlatform(isIos ? 'ios' : 'android');
        setInstallState('guide');
      } else {
        setInstallState('idle');
      }
    } catch {
      setGuidePlatform(isIos ? 'ios' : 'android');
      setInstallState('guide');
    }
  };

  const handleCopyLink = async () => {
    if (!downloadPageUrl) return;
    try {
      await navigator.clipboard.writeText(downloadPageUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be blocked in restricted iframes
    }
  };

  const handleShare = async () => {
    if (!downloadPageUrl) return;
    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: 'Download MOUAU Scholara',
          text: 'Install the MOUAU Scholara app on your phone.',
          url: downloadPageUrl,
        });
        return;
      } catch {
        // User cancelled or share failed; fall back to copy
      }
    }
    await handleCopyLink();
  };

  const apkSizeLabel = formatFileSize(downloadInfo.apkSizeBytes);

  return (
    <div className="min-h-screen bg-[#F5F8F6] dark:bg-[#0B120E] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="h-14 px-4 sm:px-6 bg-white/95 dark:bg-[#0F1813]/95 backdrop-blur-md border-b border-slate-200/80 dark:border-[#1F2E25] flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onOpenApp}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-[#1B5832] dark:hover:text-[#86EFAC] transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Open App</span>
        </button>

        <button
          type="button"
          onClick={handleShare}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1F3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-full transition-colors"
        >
          {copied ? <Check className="w-3.5 h-3.5" /> : <Share2 className="w-3.5 h-3.5" />}
          <span>{copied ? 'Link Copied' : 'Share Link'}</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
        <div className="w-full max-w-md space-y-4">
          {/* App Store-style Main Card */}
          <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-3xl p-6 shadow-[0_14px_38px_-18px_rgba(15,23,42,0.16)] space-y-6">
            <div className="flex items-center gap-4">
              <img
                src="/pwa-192x192.png"
                alt="MOUAU Scholara app icon"
                className="w-20 h-20 rounded-[22px] border border-[#D4ECDC] dark:border-[#2C4736] shadow-xs object-cover shrink-0 bg-white"
              />
              <div className="min-w-0 space-y-1">
                <h1 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 leading-tight">
                  MOUAU Scholara
                </h1>
                <p className="text-xs font-medium text-[#1B5832] dark:text-[#86EFAC]">
                  Education · Mobile App
                </p>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Android &amp; iPhone
                </p>
              </div>
            </div>

            <div className="space-y-2.5">
              {downloadInfo.apkAvailable && downloadInfo.apkUrl && (
                <a
                  href={downloadInfo.apkUrl}
                  download="MOUAU-Scholara.apk"
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-2xl shadow-xs transition-colors app-press"
                >
                  <Download className="w-4 h-4 shrink-0" />
                  <span>
                    Download Android APK{apkSizeLabel ? ` (${apkSizeLabel})` : ''}
                  </span>
                </a>
              )}

              {isInstalled ? (
                <button
                  type="button"
                  onClick={onOpenApp}
                  className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-2xl shadow-xs transition-colors app-press"
                >
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Installed — Open App</span>
                </button>
              ) : (
                <button
                  type="button"
                  disabled={installState === 'installing'}
                  onClick={handleInstallClick}
                  className={`w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-semibold rounded-2xl transition-colors app-press disabled:opacity-60 ${
                    downloadInfo.apkAvailable
                      ? 'bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1F3527] text-[#1B5832] dark:text-[#86EFAC] border border-[#CBE6D4] dark:border-[#2C4736]'
                      : 'bg-[#1B5832] hover:bg-[#144426] text-white shadow-xs'
                  }`}
                >
                  {installState === 'installing' ? (
                    <>
                      <ModernLoader className="w-4 h-4" />
                      <span>Opening Installer...</span>
                    </>
                  ) : (
                    <>
                      <Smartphone className="w-4 h-4 shrink-0" />
                      <span>Install App on Phone</span>
                    </>
                  )}
                </button>
              )}
            </div>

            {installState === 'guide' && !isInstalled && (
              <div className="p-4 rounded-2xl bg-[#F6F9F7] dark:bg-[#16221B] border border-[#DCEAE0] dark:border-[#24342B] space-y-3.5">
                <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-white dark:bg-[#101A14] border border-slate-200/80 dark:border-[#24342B]">
                  <button
                    type="button"
                    onClick={() => setGuidePlatform('android')}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      guidePlatform === 'android'
                        ? 'bg-[#EEF8F1] dark:bg-[#1B3123] text-[#1B5832] dark:text-[#86EFAC]'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    Android
                  </button>
                  <button
                    type="button"
                    onClick={() => setGuidePlatform('ios')}
                    className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                      guidePlatform === 'ios'
                        ? 'bg-[#EEF8F1] dark:bg-[#1B3123] text-[#1B5832] dark:text-[#86EFAC]'
                        : 'text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    iPhone / iPad
                  </button>
                </div>

                {guidePlatform === 'android' ? (
                  <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-[#1B5832] dark:text-[#86EFAC] shrink-0">1.</span>
                      <span>Open this link in <strong>Chrome</strong> on Android.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-[#1B5832] dark:text-[#86EFAC] shrink-0">2.</span>
                      <span>
                        Tap <MoreVertical className="inline w-3.5 h-3.5 align-middle" /> in the top-right corner.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-[#1B5832] dark:text-[#86EFAC] shrink-0">3.</span>
                      <span>Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>).</span>
                    </li>
                  </ol>
                ) : (
                  <ol className="space-y-2 text-xs text-slate-700 dark:text-slate-300">
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-[#1B5832] dark:text-[#86EFAC] shrink-0">1.</span>
                      <span>Open this link in <strong>Safari</strong> on iPhone or iPad.</span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-[#1B5832] dark:text-[#86EFAC] shrink-0">2.</span>
                      <span>
                        Tap <Share className="inline w-3.5 h-3.5 align-middle" /> <strong>Share</strong> at the bottom.
                      </span>
                    </li>
                    <li className="flex items-start gap-2">
                      <span className="font-bold text-[#1B5832] dark:text-[#86EFAC] shrink-0">3.</span>
                      <span>Tap <strong>Add to Home Screen</strong>, then <strong>Add</strong>.</span>
                    </li>
                  </ol>
                )}

                {isEmbeddedFrame && (
                  <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2 leading-relaxed">
                    Open the copied link directly in {isIos ? 'Safari' : isAndroid ? 'Chrome' : 'your browser'} to install.
                  </p>
                )}
              </div>
            )}

            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              Access your courses, lecture notes, assignments, CBT mock exams, announcements, and class attendance QR right from your home screen.
            </p>

            {/* Copyable Direct Download Link */}
            <div className="pt-4 border-t border-slate-100 dark:border-[#1F2E25] space-y-2.5">
              <div className="flex items-center gap-2 p-2 pl-3 bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl">
                <span className="flex-1 min-w-0 text-xs font-mono text-slate-700 dark:text-slate-300 truncate">
                  {downloadPageUrl}
                </span>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold bg-white dark:bg-[#1E2E24] hover:bg-[#EEF8F1] dark:hover:bg-[#23382B] text-[#1B5832] dark:text-[#86EFAC] border border-slate-200 dark:border-[#2C4736] rounded-lg transition-colors shrink-0"
                >
                  {copied ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </section>

          {/* Scan to Download QR Card */}
          {qrDataUrl && (
            <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-3xl p-5 flex items-center gap-4">
              <div className="bg-white p-2 rounded-2xl border border-[#D4ECDC] shrink-0">
                <img
                  src={qrDataUrl}
                  alt="QR code to download MOUAU Scholara"
                  className="w-24 h-24 object-contain"
                />
              </div>
              <div className="min-w-0 space-y-1">
                <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  Scan on Your Phone
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                  Point any phone camera at this code to open the download page instantly.
                </p>
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
};
