import React, { useEffect, useState } from 'react';
import { ArrowRight, CheckCircle2, ChevronLeft, Eye, EyeOff, KeyRound } from 'lucide-react';
import { ModernLoader } from './ModernLoader';
import { MouauLogo } from './MouauLogo';
import {
  auth,
  completeCourseRepPasswordSetup,
  signOutSafely,
  verifyCourseRepPasswordCode,
} from '../lib/firebase';
import { evaluatePasswordStrength } from '../lib/passwordPolicy';
import generalLibraryImg from '../assets/images/course_general_library_1797237182902.jpg';

interface CourseRepPasswordSetupScreenProps {
  oobCode: string;
  onCompleteRedirect: (verifiedEmail: string) => void;
  onCancelToLogin: () => void;
}

type SetupState = 'verifying' | 'ready' | 'submitting' | 'completed' | 'invalid';

export const CourseRepPasswordSetupScreen: React.FC<CourseRepPasswordSetupScreenProps> = ({
  oobCode,
  onCompleteRedirect,
  onCancelToLogin,
}) => {
  const [status, setStatus] = useState<SetupState>('verifying');
  const [verifiedEmail, setVerifiedEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setStatus('verifying');
    setErrorMessage(null);
    verifyCourseRepPasswordCode(oobCode)
      .then((email) => {
        if (!active) return;
        setVerifiedEmail(email.trim().toLowerCase());
        setStatus('ready');
      })
      .catch(() => {
        if (!active) return;
        setStatus('invalid');
        setErrorMessage('This password setup link has expired or has already been used.');
      });
    return () => {
      active = false;
    };
  }, [oobCode]);

  useEffect(() => {
    if (status !== 'completed') return;
    const timer = window.setTimeout(() => {
      onCompleteRedirect(verifiedEmail);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [status, verifiedEmail, onCompleteRedirect]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    const pwEval = evaluatePasswordStrength(newPassword, verifiedEmail);
    if (!pwEval.valid) {
      setErrorMessage(pwEval.error || 'Please choose a stronger password.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setStatus('submitting');
    try {
      await completeCourseRepPasswordSetup(oobCode, newPassword);
      if (auth.currentUser) {
        await signOutSafely(auth).catch(() => {});
      }
      setStatus('completed');
    } catch (err: unknown) {
      const code =
        typeof err === 'object' && err !== null && 'code' in err
          ? String((err as { code?: unknown }).code || '')
          : '';
      if (code === 'auth/weak-password') {
        setErrorMessage('Password is too weak. Use at least 10 characters with mixed letters, numbers, or symbols.');
        setStatus('ready');
        return;
      }
      if (code === 'auth/expired-action-code' || code === 'auth/invalid-action-code') {
        setErrorMessage('This password setup link has expired or has already been used.');
        setStatus('invalid');
        return;
      }
      setErrorMessage('Unable to save your password right now. Please try again.');
      setStatus('ready');
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F8F6] dark:bg-[#0B120E] text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="max-w-5xl w-full mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
        <button
          type="button"
          onClick={onCancelToLogin}
          className="inline-flex items-center gap-2.5 text-base font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
        >
          <MouauLogo size="md" />
          <span>MOUAU Scholara</span>
        </button>

        <button
          type="button"
          onClick={onCancelToLogin}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-[#1B5832] dark:hover:text-[#86EFAC] transition-colors whitespace-nowrap shrink-0"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Course Rep Login</span>
        </button>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-8 py-6 sm:py-10">
        <div className="w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 bg-white dark:bg-[#121C16] border border-[#D4ECDC] dark:border-[#24342B] rounded-2xl overflow-hidden shadow-[0_20px_50px_-24px_rgba(27,88,50,0.22)]">
          {/* Left Institutional Panel */}
          <aside className="hidden lg:flex lg:col-span-5 bg-[#1B5832] dark:bg-[#132C1E] text-white p-8 flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-medium text-[#CBE6D4] tracking-wide">
                Course Representative Access
              </p>
              <h1
                className="text-2xl font-bold leading-tight tracking-tight"
                style={{ textWrap: 'balance' }}
              >
                Secure your Course Rep account.
              </h1>
              <p className="text-sm text-[#E2F2E7] leading-relaxed">
                Choose a strong password once to manage QR attendance sessions, PDF class notes, and official assignments for your course mates.
              </p>
            </div>

            <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-[#144426]">
              <img
                src={generalLibraryImg}
                alt="University library study space"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover opacity-85"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D2E1A]/85 via-[#0D2E1A]/25 to-transparent" />
              <p className="absolute bottom-3 left-3.5 right-3.5 text-xs font-medium text-white/95 leading-snug">
                Michael Okpara University of Agriculture, Umudike
              </p>
            </div>
          </aside>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-center">
            <div className="w-full max-w-md mx-auto space-y-5">
              {status === 'verifying' ? (
                <div className="py-10 flex flex-col items-center justify-center gap-3 text-center">
                  <ModernLoader className="w-7 h-7 text-[#1B5832] dark:text-[#4ADE80]" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    Verifying your password setup link...
                  </p>
                </div>
              ) : status === 'invalid' ? (
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="w-10 h-10 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 text-rose-700 dark:text-rose-300 flex items-center justify-center shrink-0">
                      <KeyRound className="w-4 h-4" />
                    </span>
                    <div>
                      <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">Link Unavailable</h2>
                      <p className="text-xs text-slate-500 dark:text-slate-400">Request a fresh link from the Course Rep portal.</p>
                    </div>
                  </div>
                  {errorMessage && (
                    <div
                      role="alert"
                      className="p-3.5 text-xs font-medium text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl leading-relaxed"
                    >
                      {errorMessage}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={onCancelToLogin}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors"
                  >
                    <span>Go to Course Rep Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : status === 'completed' ? (
                <div className="space-y-4 text-center py-4">
                  <div className="w-12 h-12 mx-auto rounded-full bg-[#EEF8F1] dark:bg-[#17291E] border border-[#CBE6D4] dark:border-[#2C4736] text-[#1B5832] dark:text-[#4ADE80] flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="space-y-1">
                    <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">Password Set</h2>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      Redirecting you to the Course Rep login page...
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onCompleteRedirect(verifiedEmail)}
                    className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors"
                  >
                    <span>Continue to Course Rep Login</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-1.5">
                    <h2 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                      Set Your Password
                    </h2>
                    <p className="text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
                      Create a password for{' '}
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{verifiedEmail}</span>. You will be redirected to sign in right afterward.
                    </p>
                  </div>

                  {errorMessage && (
                    <div
                      role="alert"
                      className="p-3.5 text-xs font-medium text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl leading-relaxed"
                    >
                      {errorMessage}
                    </div>
                  )}

                  <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="rep-new-password"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        New Password
                      </label>
                      <div className="relative">
                        <input
                          id="rep-new-password"
                          type={showPassword ? 'text' : 'password'}
                          required
                          minLength={10}
                          maxLength={128}
                          autoComplete="new-password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="At least 10 characters (mixed)"
                          className="w-full h-11 pl-3.5 pr-11 text-sm bg-slate-50/70 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Hide password' : 'Show password'}
                          className="absolute right-1 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg inline-flex items-center justify-center text-slate-400 dark:text-slate-500 hover:text-slate-700 dark:hover:text-slate-200 transition-colors"
                        >
                          {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      {newPassword.length > 0 && (() => {
                        const pwEval = evaluatePasswordStrength(newPassword, verifiedEmail);
                        return (
                          <div className="mt-2 space-y-1">
                            <div className="flex items-center gap-1">
                              {[1, 2, 3, 4].map((step) => (
                                <span
                                  key={step}
                                  className={`h-1 flex-1 rounded-full transition-colors ${
                                    pwEval.score >= step
                                      ? pwEval.score >= 4
                                        ? 'bg-[#1B5832] dark:bg-[#4ADE80]'
                                        : pwEval.score === 3
                                        ? 'bg-[#309255]'
                                        : pwEval.score === 2
                                        ? 'bg-amber-500'
                                        : 'bg-rose-500'
                                      : 'bg-slate-200 dark:bg-[#24342B]'
                                  }`}
                                />
                              ))}
                            </div>
                            <p className="text-[11px] text-slate-500 dark:text-slate-400">
                              Strength: <span className="font-semibold text-slate-700 dark:text-slate-200">{pwEval.label}</span>
                              {!pwEval.valid && pwEval.error ? ` — ${pwEval.error}` : ''}
                            </p>
                          </div>
                        );
                      })()}
                    </div>

                    <div>
                      <label
                        htmlFor="rep-confirm-new-password"
                        className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5"
                      >
                        Confirm Password
                      </label>
                      <input
                        id="rep-confirm-new-password"
                        type={showPassword ? 'text' : 'password'}
                        required
                        minLength={10}
                        maxLength={128}
                        autoComplete="new-password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter your password"
                        className="w-full h-11 px-3.5 text-sm bg-slate-50/70 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
                      />
                    </div>

                    <button
                      type="submit"
                      disabled={status === 'submitting'}
                      className="w-full h-11 inline-flex items-center justify-center gap-2 px-5 text-sm font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors disabled:opacity-60"
                    >
                      {status === 'submitting' ? (
                        <>
                          <ModernLoader className="w-4 h-4" />
                          <span>Saving Password...</span>
                        </>
                      ) : (
                        <>
                          <span>Save Password &amp; Sign In</span>
                          <ArrowRight className="w-4 h-4" />
                        </>
                      )}
                    </button>
                  </form>
                </>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
