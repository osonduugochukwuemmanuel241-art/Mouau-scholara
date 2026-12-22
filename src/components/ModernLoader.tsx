import React, { useId } from 'react';

interface ModernLoaderProps {
  className?: string;
}

export const ModernLoader: React.FC<ModernLoaderProps> = ({
  className = 'w-4 h-4',
}) => {
  const gradId = useId();

  return (
    <span
      aria-hidden="true"
      className={`relative inline-flex items-center justify-center shrink-0 ${className}`}
    >
      <svg
        viewBox="0 0 32 32"
        fill="none"
        className="absolute inset-0 w-full h-full animate-mouau-orbit"
      >
        <defs>
          <linearGradient id={gradId} x1="16" y1="2" x2="29" y2="23" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="currentColor" stopOpacity="1" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
          </linearGradient>
        </defs>
        <circle
          cx="16"
          cy="16"
          r="14"
          stroke="currentColor"
          strokeOpacity="0.16"
          strokeWidth="2.2"
        />
        <path
          d="M16 2a14 14 0 0 1 13.45 17.85"
          stroke={`url(#${gradId})`}
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
      <span className="w-[70%] h-[70%] rounded-full bg-white p-[1px] flex items-center justify-center overflow-hidden animate-mouau-breathe">
        <img
          src="/assets/mouau-logo.jpg"
          alt=""
          className="w-full h-full object-contain"
          decoding="async"
        />
      </span>
    </span>
  );
};

interface ModernPageLoaderProps {
  label: string;
}

export const ModernPageLoader: React.FC<ModernPageLoaderProps> = ({ label }) => {
  const arcGradId = useId();

  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-screen bg-[#F8FBF9] dark:bg-[#0B120E] flex flex-col items-center justify-center gap-5 px-4 select-none transition-colors"
    >
      <div className="relative w-20 h-20 flex items-center justify-center">
        {/* Soft expanding halo ring */}
        <span
          aria-hidden="true"
          className="absolute inset-0 rounded-full border border-[#309255]/25 dark:border-[#4ADE80]/30 animate-mouau-ripple"
        />

        {/* Single fluid tapered arc */}
        <svg
          viewBox="0 0 80 80"
          fill="none"
          aria-hidden="true"
          className="absolute inset-0 w-20 h-20 animate-mouau-orbit"
        >
          <defs>
            <linearGradient id={arcGradId} x1="40" y1="3" x2="74" y2="54" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#309255" stopOpacity="1" />
              <stop offset="65%" stopColor="#49B675" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#49B675" stopOpacity="0" />
            </linearGradient>
          </defs>
          <circle
            cx="40"
            cy="40"
            r="36"
            stroke="#309255"
            strokeOpacity="0.16"
            strokeWidth="2.5"
          />
          <path
            d="M40 4a36 36 0 0 1 34.4 46.2"
            stroke={`url(#${arcGradId})`}
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </svg>

        {/* Clean porcelain emblem medallion */}
        <div className="relative w-14 h-14 rounded-full bg-white border border-[#DCECE1] dark:border-[#2C4736] shadow-[0_6px_18px_-8px_rgba(27,88,50,0.2)] p-1.5 flex items-center justify-center overflow-hidden animate-mouau-breathe">
          <img
            src="/assets/mouau-logo.jpg"
            alt="MOUAU Logo"
            className="w-full h-full object-contain"
            decoding="async"
          />
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -inset-y-2 left-0 w-[40%] bg-gradient-to-r from-transparent via-white/70 to-transparent animate-mouau-sheen"
          />
        </div>
      </div>

      <div className="flex flex-col items-center gap-2.5 text-center">
        <div className="flex flex-col items-center gap-0.5">
          <p className="text-sm font-semibold text-slate-800 dark:text-slate-100 tracking-tight">{label}</p>
          <span className="text-xs font-medium text-[#226E3F]/80 dark:text-[#6EE7B7]/85">MOUAU Scholara</span>
        </div>

        <div
          aria-hidden="true"
          className="relative w-28 h-[2px] rounded-full bg-[#DCECE1] dark:bg-[#1E3126] overflow-hidden"
        >
          <span className="absolute inset-y-0 left-0 w-2/5 rounded-full bg-[#1B5832] dark:bg-[#4ADE80] animate-mouau-progress" />
        </div>
      </div>
    </div>
  );
};
