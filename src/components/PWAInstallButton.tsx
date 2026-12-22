import React, { useState } from 'react';
import { Download, MoreVertical, Share, Smartphone, X } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  label?: string;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  label = 'Install App',
  className = '',
}) => {
  const { showInstallButton, isIos, isAndroid, isEmbeddedFrame, promptInstall } = usePWAInstall();
  const [guideMode, setGuideMode] = useState<'ios' | 'android' | null>(null);

  if (!showInstallButton) return null;

  const handleClick = async () => {
    const result = await promptInstall();
    if (result === 'ios') {
      setGuideMode('ios');
    } else if (result === 'guide') {
      setGuideMode(isIos ? 'ios' : 'android');
    }
  };

  const activeTab = guideMode;

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install MOUAU Scholara app on your phone"
        title="Install Scholara on your phone"
        className={`inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#CBE6D4] dark:border-[#2C4736] bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] hover:bg-[#E1F3E7] dark:hover:bg-[#1D3526] app-press font-semibold whitespace-nowrap ${
          compact ? 'h-9 px-2.5 text-xs rounded-full' : 'w-full px-3 py-2.5 text-xs'
        } ${className}`}
      >
        <Download className="w-3.5 h-3.5 shrink-0" />
        <span className={compact ? 'hidden min-[400px]:inline' : ''}>{label}</span>
      </button>

      {activeTab && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Install MOUAU Scholara on your phone"
          className="fixed inset-0 z-[70] bg-slate-900/65 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          onClick={() => setGuideMode(null)}
        >
          <div
            className="sheet-enter sm:animate-none w-full sm:max-w-sm rounded-t-3xl sm:rounded-2xl bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] px-5 pt-3 pb-5 sm:p-5 shadow-2xl space-y-4 safe-bottom-nav"
            onClick={(e) => e.stopPropagation()}
          >
            <div
              aria-hidden="true"
              className="sm:hidden w-10 h-1 rounded-full bg-slate-300 dark:bg-[#2C4134] mx-auto"
            />
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] flex items-center justify-center shrink-0">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Install on Your Phone
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Opens full-screen like a native app
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setGuideMode(null)}
                aria-label="Close install instructions"
                className="p-1.5 rounded-lg text-slate-500 hover:bg-slate-100 dark:hover:bg-[#1C2A22]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Platform Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-xl bg-slate-100 dark:bg-[#0E1712]">
              <button
                type="button"
                onClick={() => setGuideMode('android')}
                className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeTab === 'android'
                    ? 'bg-white dark:bg-[#1A2920] text-[#1B5832] dark:text-[#86EFAC] shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Android (Chrome)
              </button>
              <button
                type="button"
                onClick={() => setGuideMode('ios')}
                className={`py-1.5 text-xs font-semibold rounded-lg transition-colors ${
                  activeTab === 'ios'
                    ? 'bg-white dark:bg-[#1A2920] text-[#1B5832] dark:text-[#86EFAC] shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                iPhone / iPad
              </button>
            </div>

            {activeTab === 'android' ? (
              <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] font-semibold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="pt-0.5">
                    Open MOUAU Scholara in <strong>Google Chrome</strong> (or Edge / Samsung Internet).
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] font-semibold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="pt-0.5">
                    Tap the menu icon <strong className="inline-flex items-center align-middle"><MoreVertical className="w-3.5 h-3.5" /></strong> in the top-right corner of the browser.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] font-semibold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span className="pt-0.5">
                    Tap <strong>Install app</strong> (or <strong>Add to Home screen</strong>) and confirm.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="space-y-2.5 text-xs text-slate-700 dark:text-slate-300">
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] font-semibold flex items-center justify-center shrink-0">
                    1
                  </span>
                  <span className="pt-0.5">
                    Open MOUAU Scholara in <strong>Safari</strong> on your iPhone or iPad.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] font-semibold flex items-center justify-center shrink-0">
                    2
                  </span>
                  <span className="pt-0.5">
                    Tap the <strong className="inline-flex items-center gap-0.5 align-middle"><Share className="w-3 h-3" /> Share</strong> button at the bottom of Safari.
                  </span>
                </li>
                <li className="flex items-start gap-2.5">
                  <span className="w-5 h-5 rounded-full bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] font-semibold flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span className="pt-0.5">
                    Scroll down, tap <strong>Add to Home Screen</strong>, then tap <strong>Add</strong>.
                  </span>
                </li>
              </ol>
            )}

            {isEmbeddedFrame && (
              <p className="text-[11px] text-amber-800 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-900 rounded-lg px-3 py-2 leading-relaxed">
                You are currently inside a preview window. Open the published app link directly in {isIos ? 'Safari' : isAndroid ? 'Chrome' : 'your phone browser'} to install it on your home screen.
              </p>
            )}

            <button
              type="button"
              onClick={() => setGuideMode(null)}
              className="w-full py-2.5 text-xs font-semibold rounded-xl bg-[#1B5832] hover:bg-[#144426] text-white transition-colors"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
};
