import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  GraduationCap,
  LogOut,
  UserRound,
  X,
} from 'lucide-react';
import { ACADEMIC_LEVELS, MOUAU_COLLEGES } from '../data/mouauCatalog';
import { AcademicLevel, SemesterName, StudentProfile } from '../types/academic';
import { ModernLoader } from './ModernLoader';
import { MouauLogo } from './MouauLogo';

interface ProfileSetupModalProps {
  initialProfile: StudentProfile | null;
  userEmail: string;
  userName: string;
  defaultMatricNumber?: string;
  roleLabel?: 'Student' | 'Course Rep' | 'Coordinator';
  onSave: (data: {
    fullName: string;
    matricNumber: string;
    collegeId: string;
    department: string;
    level: AcademicLevel;
    semester: SemesterName;
  }) => Promise<void>;
  onCancel?: () => void;
  onSignOut?: () => void;
  isSaving: boolean;
  error: string | null;
  isRequiredOnboarding: boolean;
}

export const ProfileSetupModal: React.FC<ProfileSetupModalProps> = ({
  initialProfile,
  userEmail,
  userName,
  defaultMatricNumber,
  roleLabel = 'Student',
  onSave,
  onCancel,
  onSignOut,
  isSaving,
  error,
  isRequiredOnboarding,
}) => {
  const [fullName, setFullName] = useState(
    initialProfile?.fullName || userName || 'MOUAU Student'
  );
  const [matricNumber, setMatricNumber] = useState(
    initialProfile?.matricNumber || defaultMatricNumber || ''
  );
  const [collegeId, setCollegeId] = useState(initialProfile?.collegeId || 'COLPAS');
  const selectedCollege = useMemo(
    () => MOUAU_COLLEGES.find((c) => c.id === collegeId) || MOUAU_COLLEGES[0],
    [collegeId]
  );
  const [department, setDepartment] = useState(
    initialProfile?.department || selectedCollege.departments[0]
  );
  const [level, setLevel] = useState<AcademicLevel>(initialProfile?.level || '100 Level');
  const [semester, setSemester] = useState<SemesterName>(
    initialProfile?.semester || 'First Semester'
  );

  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isRequiredOnboarding && onCancel && !isSaving) {
        onCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isRequiredOnboarding, isSaving, onCancel]);

  const initials = useMemo(() => {
    const source = fullName.trim() || userName.trim() || userEmail || 'M';
    return (
      source
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() || '')
        .join('') || 'M'
    );
  }, [fullName, userEmail, userName]);

  const handleCollegeChange = (nextCollegeId: string) => {
    setCollegeId(nextCollegeId);
    const nextCol = MOUAU_COLLEGES.find((c) => c.id === nextCollegeId);
    if (nextCol && !nextCol.departments.includes(department)) {
      setDepartment(nextCol.departments[0]);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || isSaving) return;
    try {
      await onSave({
        fullName: fullName.trim().slice(0, 120),
        matricNumber: matricNumber.trim().slice(0, 40),
        collegeId,
        department,
        level,
        semester,
      });
    } catch {
      // Error state is surfaced via the error prop in the modal
    }
  };

  const showActivityStats =
    !isRequiredOnboarding &&
    initialProfile &&
    (typeof initialProfile.currentStreak === 'number' ||
      typeof initialProfile.longestStreak === 'number' ||
      typeof initialProfile.totalStudyDays === 'number');

  return (
    <div
      className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => {
        if (!isRequiredOnboarding && onCancel && !isSaving) onCancel();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="profile-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="sheet-enter sm:animate-none w-full sm:max-w-xl max-h-[94dvh] sm:max-h-[90dvh] bg-white dark:bg-[#121C16] rounded-t-3xl sm:rounded-2xl shadow-2xl border border-slate-200/80 dark:border-[#24342B] flex flex-col overflow-hidden"
      >
        {/* Identity Header Banner */}
        <div className="shrink-0 bg-gradient-to-br from-[#164A29] via-[#1E5F36] to-[#287A47] px-5 sm:px-6 pt-5 pb-5 text-white relative">
          {/* Mobile grab handle */}
          <div
            aria-hidden="true"
            className="sm:hidden w-10 h-1 rounded-full bg-white/30 mx-auto mb-3"
          />

          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                aria-hidden="true"
                className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-white/15 border border-white/25 text-white text-lg font-bold flex items-center justify-center shrink-0 tracking-tight"
              >
                {initials}
              </div>
              <div className="min-w-0">
                <h2
                  id="profile-modal-title"
                  className="text-base sm:text-lg font-semibold tracking-tight text-white truncate"
                >
                  {isRequiredOnboarding
                    ? 'Set Up Your Profile'
                    : fullName.trim() || 'Your Profile'}
                </h2>
                <p className="text-xs text-emerald-50/90 truncate mt-0.5">{userEmail}</p>
                <p className="text-[11px] text-emerald-100/80 truncate mt-1">
                  {roleLabel}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  {selectedCollege.acronym}
                  <span aria-hidden="true" className="mx-1.5">·</span>
                  {level}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <MouauLogo size="sm" className="border-white/30 shadow-none" />
              {!isRequiredOnboarding && onCancel && (
                <button
                  type="button"
                  onClick={onCancel}
                  disabled={isSaving}
                  aria-label="Close profile"
                  className="w-9 h-9 inline-flex items-center justify-center rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors disabled:opacity-50"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>

          {/* Quiet Real Activity Metrics (only on existing profiles) */}
          {showActivityStats && (
            <div className="mt-4 pt-3.5 border-t border-white/15 grid grid-cols-3 gap-3 text-left">
              <div>
                <p className="text-base sm:text-lg font-bold font-mono tabular-nums text-white leading-tight">
                  {initialProfile.currentStreak ?? 0}d
                </p>
                <p className="text-[11px] text-emerald-100/80">Study streak</p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-bold font-mono tabular-nums text-white leading-tight">
                  {initialProfile.longestStreak ?? 0}d
                </p>
                <p className="text-[11px] text-emerald-100/80">Best streak</p>
              </div>
              <div>
                <p className="text-base sm:text-lg font-bold font-mono tabular-nums text-white leading-tight">
                  {initialProfile.totalStudyDays ?? 0}
                </p>
                <p className="text-[11px] text-emerald-100/80">Active days</p>
              </div>
            </div>
          )}
        </div>

        {/* Scrollable Form Body */}
        <form
          id="profile-setup-form"
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-6"
        >
          {isRequiredOnboarding && (
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-300 bg-[#F4FAF6] dark:bg-[#16261C] border border-[#D4ECDC] dark:border-[#2C4736] rounded-xl px-3.5 py-2.5">
              Choose your college, department, and level once so your courses, notes, and attendance sheets default to the right details.
            </p>
          )}

          {/* Section 1: Personal Details */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <UserRound className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#86EFAC]" />
              <span>Personal Details</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="profile-name"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Full Name
                </label>
                <input
                  id="profile-name"
                  type="text"
                  required
                  maxLength={120}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Enter your full name"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
                />
              </div>

              <div>
                <label
                  htmlFor="profile-matric"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Matric Number <span className="text-slate-400 dark:text-slate-500 font-normal">(optional)</span>
                </label>
                <input
                  id="profile-matric"
                  type="text"
                  maxLength={40}
                  value={matricNumber}
                  onChange={(e) => setMatricNumber(e.target.value)}
                  placeholder="MOUAU/CMP/22/1042"
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm font-mono bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 placeholder:font-sans focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="border-t border-slate-100 dark:border-[#1F2E25]" />

          {/* Section 2: Academic Placement */}
          <div className="space-y-3.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-100">
              <GraduationCap className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#86EFAC]" />
              <span>Academic Placement</span>
            </div>

            <div>
              <label
                htmlFor="profile-college"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                College
              </label>
              <select
                id="profile-college"
                value={collegeId}
                onChange={(e) => handleCollegeChange(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
              >
                {MOUAU_COLLEGES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.acronym} — {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="profile-dept"
                className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
              >
                Department
              </label>
              <select
                id="profile-dept"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
              >
                {selectedCollege.departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label
                  htmlFor="profile-level"
                  className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5"
                >
                  Current Level
                </label>
                <select
                  id="profile-level"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as AcademicLevel)}
                  className="w-full min-h-[44px] px-3.5 py-2 text-sm bg-slate-50 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 focus:outline-none focus:border-[#1B5832] dark:focus:border-[#4ADE80] focus:ring-2 focus:ring-[#1B5832]/15 focus:bg-white dark:focus:bg-[#0F1813] transition-colors"
                >
                  {ACADEMIC_LEVELS.map((lvl) => (
                    <option key={lvl} value={lvl}>
                      {lvl}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1.5">
                  Semester
                </span>
                <div
                  role="group"
                  aria-label="Select semester"
                  className="grid grid-cols-2 gap-1 p-1 bg-slate-100 dark:bg-[#16221B] rounded-xl min-h-[44px]"
                >
                  {(['First Semester', 'Second Semester'] as SemesterName[]).map((option) => {
                    const active = semester === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setSemester(option)}
                        aria-pressed={active}
                        className={`text-xs font-medium rounded-lg px-2 py-1.5 transition-all whitespace-nowrap ${
                          active
                            ? 'bg-white dark:bg-[#22342A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                            : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
                        }`}
                      >
                        {option === 'First Semester' ? 'First' : 'Second'}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-900/70 rounded-xl"
            >
              {error}
            </div>
          )}
        </form>

        {/* Pinned Footer Actions */}
        <div className="shrink-0 px-5 sm:px-6 py-3.5 bg-slate-50/80 dark:bg-[#0D1510] border-t border-slate-200/80 dark:border-[#1F2E25] flex flex-wrap items-center justify-between gap-2.5 safe-bottom-nav">
          <div>
            {onSignOut && (
              <button
                type="button"
                onClick={onSignOut}
                disabled={isSaving}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 min-h-[40px] text-xs font-medium text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
              >
                <LogOut className="w-3.5 h-3.5 shrink-0" />
                <span>Sign Out</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isRequiredOnboarding && onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={isSaving}
                className="px-4 py-2 min-h-[40px] text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#142019] border border-slate-200 dark:border-[#24342B] hover:bg-slate-100 dark:hover:bg-[#1C2B22] rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
              >
                Cancel
              </button>
            )}
            <button
              type="submit"
              form="profile-setup-form"
              disabled={isSaving || !fullName.trim()}
              className="inline-flex items-center justify-center gap-1.5 px-5 py-2 min-h-[40px] text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-lg transition-colors whitespace-nowrap disabled:opacity-50"
            >
              {isSaving ? (
                <>
                  <ModernLoader className="w-3.5 h-3.5" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>{isRequiredOnboarding ? 'Complete Setup' : 'Save Changes'}</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
