import React, { useMemo, useState } from 'react';
import { Calculator, Download, Plus, Save, Trash2 } from 'lucide-react';
import { CourseEnrollment, GpaCourseRow, GpaRecord, LetterGrade } from '../types/academic';

interface GpaCalculatorSectionProps {
  enrollments: CourseEnrollment[];
  records: GpaRecord[];
  onSaveRecord: (record: {
    semesterLabel: string;
    gpa: number;
    totalUnits: number;
    totalPoints: number;
    courses: GpaCourseRow[];
  }) => Promise<void>;
  onDeleteRecord: (recordId: string) => Promise<void>;
}

const GRADE_POINTS: Record<LetterGrade, number> = {
  A: 5,
  B: 4,
  C: 3,
  D: 2,
  E: 1,
  F: 0,
};

function scoreToGrade(score: number): LetterGrade {
  if (score >= 70) return 'A';
  if (score >= 60) return 'B';
  if (score >= 50) return 'C';
  if (score >= 45) return 'D';
  if (score >= 40) return 'E';
  return 'F';
}

function getHonoursClass(cgpa: number): string {
  if (cgpa >= 4.5) return 'First Class Honours';
  if (cgpa >= 3.5) return 'Second Class Upper (2:1)';
  if (cgpa >= 2.4) return 'Second Class Lower (2:2)';
  if (cgpa >= 1.5) return 'Third Class Honours';
  if (cgpa >= 1.0) return 'Pass';
  return 'Probation / Below Pass';
}

export const GpaCalculatorSection: React.FC<GpaCalculatorSectionProps> = ({
  enrollments,
  records,
  onSaveRecord,
  onDeleteRecord,
}) => {
  const [semesterLabel, setSemesterLabel] = useState('First Semester 2025/2026');
  const [rows, setRows] = useState<GpaCourseRow[]>([
    { courseCode: 'GST 111', units: 2, grade: 'A', score: 75 },
    { courseCode: 'MTH 111', units: 3, grade: 'B', score: 65 },
  ]);
  const [prevUnitsInput, setPrevUnitsInput] = useState<string>('0');
  const [prevCgpaInput, setPrevCgpaInput] = useState<string>('0');

  const [targetCgpaInput, setTargetCgpaInput] = useState<string>('4.5');
  const [nextSemesterUnitsInput, setNextSemesterUnitsInput] = useState<string>('20');
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const prevUnits = Number.isFinite(parseFloat(prevUnitsInput)) ? parseFloat(prevUnitsInput) : 0;
  const prevCgpa = Number.isFinite(parseFloat(prevCgpaInput)) ? parseFloat(prevCgpaInput) : 0;
  const targetCgpa = Number.isFinite(parseFloat(targetCgpaInput))
    ? Math.max(0, Math.min(5, parseFloat(targetCgpaInput)))
    : 4.5;
  const nextSemesterUnits = Number.isFinite(parseFloat(nextSemesterUnitsInput))
    ? Math.max(1, Math.min(40, Math.round(parseFloat(nextSemesterUnitsInput))))
    : 20;

  const summary = useMemo(() => {
    const totalUnits = rows.reduce((sum, r) => sum + Math.max(0, Number(r.units) || 0), 0);
    const totalPoints = rows.reduce(
      (sum, r) => sum + Math.max(0, Number(r.units) || 0) * GRADE_POINTS[r.grade],
      0
    );
    const gpa = totalUnits > 0 ? totalPoints / totalUnits : 0;

    const safePrevUnits = Math.max(0, Number(prevUnits) || 0);
    const safePrevCgpa = Math.max(0, Math.min(5, Number(prevCgpa) || 0));
    const cumUnits = safePrevUnits + totalUnits;
    const cumPoints = safePrevUnits * safePrevCgpa + totalPoints;
    const cgpa = cumUnits > 0 ? cumPoints / cumUnits : 0;

    const plannedUnits = Math.max(1, Number(nextSemesterUnits) || 20);
    const neededPoints = Math.max(0, Math.min(5, targetCgpa)) * (cumUnits + plannedUnits) - cumPoints;
    const requiredNextGpa = neededPoints / plannedUnits;

    return {
      totalUnits,
      totalPoints,
      gpa,
      cumUnits,
      cgpa,
      honours: getHonoursClass(cgpa),
      requiredNextGpa,
    };
  }, [rows, prevUnits, prevCgpa, targetCgpa, nextSemesterUnits]);

  const handleImportCourses = () => {
    if (enrollments.length === 0) return;
    setRows(
      enrollments.slice(0, 25).map((e) => ({
        courseCode: e.courseCode.slice(0, 24),
        units: Math.max(0, Math.min(12, e.units || 2)),
        grade: 'A',
        score: 75,
      }))
    );
  };

  const handleAddRow = () => {
    if (rows.length >= 25) return;
    setRows((prev) => [...prev, { courseCode: '', units: 2, grade: 'B', score: 65 }]);
  };

  const hasBlankCourseCodes = useMemo(
    () => rows.some((r) => !r.courseCode.trim() && (Number(r.units) || 0) > 0),
    [rows]
  );

  const handleSaveSnapshot = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSaving || rows.length === 0) return;
    setSaveError(null);

    const cleanRows = rows
      .filter((r) => r.courseCode.trim().length > 0)
      .slice(0, 25)
      .map((r) => ({
        courseCode: r.courseCode.trim().toUpperCase().slice(0, 24),
        units: Math.max(0, Math.min(12, Math.round(Number(r.units) || 0))),
        grade: r.grade,
        score: Math.max(0, Math.min(100, Math.round(Number(r.score) || 0))),
      }));

    if (cleanRows.length === 0) {
      setSaveError('Enter at least one course code before saving your semester GPA.');
      return;
    }

    const savedUnits = cleanRows.reduce((sum, r) => sum + r.units, 0);
    const savedPoints = cleanRows.reduce((sum, r) => sum + r.units * GRADE_POINTS[r.grade], 0);
    const savedGpa = savedUnits > 0 ? savedPoints / savedUnits : 0;

    if (savedUnits > 100 || savedPoints > 500) {
      setSaveError(
        `A single semester snapshot supports up to 100 credit units (currently ${savedUnits} units).`
      );
      return;
    }

    setIsSaving(true);
    try {
      await onSaveRecord({
        semesterLabel: semesterLabel.trim().slice(0, 80) || 'Semester Snapshot',
        gpa: Number(savedGpa.toFixed(2)),
        totalUnits: savedUnits,
        totalPoints: Number(savedPoints.toFixed(2)),
        courses: cleanRows,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setSaveError(
        msg.startsWith('{')
          ? 'Could not save semester GPA record right now. Please try again.'
          : msg || 'Could not save semester GPA record.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteSafe = async (recordId: string) => {
    setSaveError(null);
    try {
      await onDeleteRecord(recordId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setSaveError(
        msg.startsWith('{') ? 'Could not delete GPA record right now.' : msg || 'Delete failed.'
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Live KPI Summary Strip */}
      <section className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Semester GPA (5.0)</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-[#1B5832] dark:text-[#4ADE80] mt-1.5">
            {summary.gpa.toFixed(2)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-1">
            {summary.totalUnits} Units · {summary.totalPoints} Points
          </div>
        </div>

        <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Projected CGPA</div>
          <div className="text-2xl font-semibold font-mono tabular-nums text-slate-900 dark:text-slate-100 mt-1.5">
            {summary.cgpa.toFixed(2)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums mt-1">
            {summary.cumUnits} Cumulative Units
          </div>
        </div>

        <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">NUC Degree Standing</div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-2 leading-snug">
            {summary.honours}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">Nigerian 5.0 Grading Scale</div>
        </div>

        <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-4 sm:p-5 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <div className="text-xs font-medium text-slate-500 dark:text-slate-400">Target Planner ({targetCgpa.toFixed(2)})</div>
          <div
            className={`text-2xl font-semibold font-mono tabular-nums mt-1.5 ${
              summary.requiredNextGpa > 5
                ? 'text-rose-700 dark:text-rose-400'
                : summary.requiredNextGpa <= 0
                ? 'text-[#1B5832] dark:text-[#4ADE80]'
                : 'text-slate-900 dark:text-slate-100'
            }`}
          >
            {summary.requiredNextGpa > 5
              ? '> 5.00'
              : Math.max(0, summary.requiredNextGpa).toFixed(2)}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {summary.requiredNextGpa > 5
              ? 'Increase planned units'
              : `Needed across ${nextSemesterUnits} next units`}
          </div>
        </div>
      </section>

      {/* Calculator Table */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1F2E25] pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              Nigerian 5.0-Scale GPA &amp; CGPA Calculator
            </h2>
            <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
              NUC Scale: A (70–100 = 5), B (60–69 = 4), C (50–59 = 3), D (45–49 = 2), E (40–44 = 1), F (0–39 = 0).
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            {enrollments.length > 0 && (
              <button
                type="button"
                onClick={handleImportCourses}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors whitespace-nowrap"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Import My Courses ({enrollments.length})</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleAddRow}
              disabled={rows.length >= 25}
              className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#16221B] hover:bg-slate-200 dark:hover:bg-[#1C2A22] rounded-lg transition-colors whitespace-nowrap disabled:opacity-40"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Course Row</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSaveSnapshot} className="space-y-5">
          {/* Previous Standing & What-If Inputs */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 bg-[#F6F9F7] dark:bg-[#16221B] p-4 rounded-xl border border-[#DCEAE0] dark:border-[#24342B]">
            <div className="lg:col-span-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Semester Label
              </label>
              <input
                type="text"
                maxLength={80}
                value={semesterLabel}
                onChange={(e) => setSemesterLabel(e.target.value)}
                className="w-full px-3 py-2 text-xs bg-white dark:bg-[#121C16] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Previous Units
              </label>
              <input
                type="number"
                min={0}
                max={300}
                value={prevUnitsInput}
                onChange={(e) => setPrevUnitsInput(e.target.value)}
                onBlur={() => {
                  const n = parseFloat(prevUnitsInput);
                  setPrevUnitsInput(String(Number.isFinite(n) ? Math.max(0, Math.min(300, Math.round(n))) : 0));
                }}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-white dark:bg-[#121C16] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 transition-colors"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                Previous CGPA
              </label>
              <input
                type="number"
                step="0.01"
                min={0}
                max={5}
                value={prevCgpaInput}
                onChange={(e) => setPrevCgpaInput(e.target.value)}
                onBlur={() => {
                  const n = parseFloat(prevCgpaInput);
                  setPrevCgpaInput(String(Number.isFinite(n) ? Math.max(0, Math.min(5, Number(n.toFixed(2)))) : 0));
                }}
                className="w-full px-3 py-2 text-xs font-mono tabular-nums bg-white dark:bg-[#121C16] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 transition-colors"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Goal CGPA
                </label>
                <input
                  type="number"
                  step="0.05"
                  min={1}
                  max={5}
                  value={targetCgpaInput}
                  onChange={(e) => setTargetCgpaInput(e.target.value)}
                  onBlur={() => {
                    const n = parseFloat(targetCgpaInput);
                    setTargetCgpaInput(String(Number.isFinite(n) ? Math.max(1, Math.min(5, Number(n.toFixed(2)))) : 4.5));
                  }}
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums bg-white dark:bg-[#121C16] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 transition-colors"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-300 mb-1">
                  Next Units
                </label>
                <input
                  type="number"
                  min={1}
                  max={40}
                  value={nextSemesterUnitsInput}
                  onChange={(e) => setNextSemesterUnitsInput(e.target.value)}
                  onBlur={() => {
                    const n = parseFloat(nextSemesterUnitsInput);
                    setNextSemesterUnitsInput(String(Number.isFinite(n) ? Math.max(1, Math.min(40, Math.round(n))) : 20));
                  }}
                  className="w-full px-2.5 py-2 text-xs font-mono tabular-nums bg-white dark:bg-[#121C16] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 transition-colors"
                />
              </div>
            </div>
          </div>

          <div className="overflow-x-auto border border-slate-200/90 dark:border-[#24342B] rounded-xl">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#F6F9F7] dark:bg-[#16221B] border-b border-slate-200/90 dark:border-[#24342B] text-[11px] font-semibold text-slate-700 dark:text-slate-300">
                  <th className="py-2.5 px-3">Course Code</th>
                  <th className="py-2.5 px-3 w-24">Units</th>
                  <th className="py-2.5 px-3 w-28">Score (0–100)</th>
                  <th className="py-2.5 px-3 w-28">Grade</th>
                  <th className="py-2.5 px-3 text-right w-24">Points</th>
                  <th className="py-2.5 px-3 w-12" />
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-[#1F2E25] text-xs">
                {rows.map((row, idx) => {
                  const rowPoints = Math.max(0, row.units) * GRADE_POINTS[row.grade];
                  return (
                    <tr key={idx} className="hover:bg-[#F6F9F7] dark:hover:bg-[#16221B]/60">
                      <td className="py-2 px-3">
                        <input
                          type="text"
                          maxLength={24}
                          placeholder="e.g., CSC 201"
                          value={row.courseCode}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, courseCode: e.target.value } : item
                              )
                            )
                          }
                          className="w-full min-w-[96px] px-2.5 py-1.5 font-mono bg-white dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255]"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          min={0}
                          max={12}
                          value={row.units}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((item, i) =>
                                i === idx
                                  ? { ...item, units: Math.max(0, Math.min(12, Number(e.target.value) || 0)) }
                                  : item
                              )
                            )
                          }
                          className="w-full px-2.5 py-1.5 font-mono tabular-nums bg-white dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255]"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <input
                          type="number"
                          min={0}
                          max={100}
                          value={row.score}
                          onChange={(e) => {
                            const s = Math.max(0, Math.min(100, Number(e.target.value) || 0));
                            setRows((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, score: s, grade: scoreToGrade(s) } : item
                              )
                            );
                          }}
                          className="w-full px-2.5 py-1.5 font-mono tabular-nums bg-white dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255]"
                        />
                      </td>
                      <td className="py-2 px-3">
                        <select
                          value={row.grade}
                          onChange={(e) =>
                            setRows((prev) =>
                              prev.map((item, i) =>
                                i === idx ? { ...item, grade: e.target.value as LetterGrade } : item
                              )
                            )
                          }
                          className="w-full px-2.5 py-1.5 font-mono bg-white dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255]"
                        >
                          {(['A', 'B', 'C', 'D', 'E', 'F'] as LetterGrade[]).map((g) => (
                            <option key={g} value={g}>
                              {g} ({GRADE_POINTS[g]})
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="py-2 px-3 text-right font-mono tabular-nums font-semibold text-slate-800 dark:text-slate-100">
                        {rowPoints}
                      </td>
                      <td className="py-2 px-3 text-right">
                        <button
                          type="button"
                          onClick={() => setRows((prev) => prev.filter((_, i) => i !== idx))}
                          title="Remove row"
                          className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {hasBlankCourseCodes && (
            <div className="text-[11px] text-amber-800 dark:text-amber-200 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/50 rounded-lg px-3 py-2">
              Note: Rows without a course code are included in the live preview above, but excluded when saving a snapshot.
            </div>
          )}

          {saveError && (
            <div className="p-3.5 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl flex items-start justify-between gap-3">
              <span>{saveError}</span>
              <button
                type="button"
                onClick={() => setSaveError(null)}
                className="text-rose-600 dark:text-rose-300 hover:text-rose-900 dark:hover:text-rose-100 font-semibold shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
              <Calculator className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#4ADE80]" />
              <span>Save this semester snapshot to track multi-semester CGPA growth.</span>
            </div>
            <button
              type="submit"
              disabled={isSaving || rows.length === 0}
              className="inline-flex items-center gap-1.5 min-h-[40px] px-4 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs transition-colors disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              <span>{isSaving ? 'Saving...' : 'Save Semester GPA'}</span>
            </button>
          </div>
        </form>
      </section>

      {/* Saved Semester Records */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1F2E25]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Saved Semester GPA History ({records.length})
          </h3>
        </div>
        {records.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No semester snapshots saved yet. Calculate and save your GPA above.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {records.map((rec) => (
              <div
                key={rec.id}
                className="p-4 flex flex-wrap items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{rec.semesterLabel}</div>
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums mt-0.5">
                    GPA: <strong className="text-[#1B5832] dark:text-[#4ADE80]">{rec.gpa.toFixed(2)}</strong> ·{' '}
                    {rec.totalUnits} Units · {rec.totalPoints} Quality Points · {rec.courses.length}{' '}
                    courses
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteSafe(rec.id)}
                  title="Delete GPA record"
                  className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
