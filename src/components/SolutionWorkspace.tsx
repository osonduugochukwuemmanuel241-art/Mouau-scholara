import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Printer,
  Send,
} from 'lucide-react';
import {
  AcademicSolution,
  AssignmentStatus,
  FollowUpMessage,
  OutputMode,
} from '../types/academic';
import { toUserFriendlyError } from '../lib/firebase';
import { MarkdownMath } from './MarkdownMath';

interface SolutionWorkspaceProps {
  courseCode: string;
  courseTitle: string;
  collegeName: string;
  level: string;
  mode: OutputMode;
  status: AssignmentStatus;
  solution: AcademicSolution;
  followUps: FollowUpMessage[];
  onAskFollowUp: (question: string) => Promise<void>;
  onMarkSubmitted?: () => Promise<void>;
  isAskingFollowUp: boolean;
  followUpError: string | null;
}

export const SolutionWorkspace: React.FC<SolutionWorkspaceProps> = ({
  courseCode,
  courseTitle,
  collegeName,
  level,
  mode,
  status,
  solution,
  followUps,
  onAskFollowUp,
  onMarkSubmitted,
  isAskingFollowUp,
  followUpError,
}) => {
  const [copied, setCopied] = useState(false);
  const [followUpInput, setFollowUpInput] = useState('');
  const [isMarkingSubmitted, setIsMarkingSubmitted] = useState(false);
  const [markError, setMarkError] = useState<string | null>(null);

  const handleCopyMarkdown = async () => {
    const md = [
      `# ${solution.title}`,
      `Course: ${courseCode} — ${courseTitle} (${collegeName}) · ${level} · ${mode}`,
      '',
      '## Final Answer',
      solution.finalAnswer,
      '',
      '## Step-by-Step Solution',
      solution.stepByStep,
      '',
      '## Key Concepts & Formulas',
      ...solution.keyConcepts.map(
        (c) => `- **${c.name}** (${c.formulaOrRule}): ${c.explanation}`
      ),
      '',
      '## Verification Checklist',
      ...solution.verificationChecklist.map((v) => `- ${v}`),
    ].join('\n');

    try {
      await navigator.clipboard.writeText(md);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const handleSubmitFollowUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = followUpInput.trim();
    if (!trimmed || isAskingFollowUp) return;
    setFollowUpInput('');
    try {
      await onAskFollowUp(trimmed);
    } catch {
      // Error surfaced via followUpError prop
    }
  };

  const handleMarkSubmittedClick = async () => {
    if (!onMarkSubmitted || isMarkingSubmitted) return;
    setIsMarkingSubmitted(true);
    setMarkError(null);
    try {
      await onMarkSubmitted();
    } catch (err: unknown) {
      setMarkError(toUserFriendlyError(err, 'Unable to update assignment status right now.'));
    } finally {
      setIsMarkingSubmitted(false);
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      <div className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-100 dark:border-[#1F2E25] pb-4">
          <div className="min-w-0 flex-1">
            <div className="text-xs text-slate-500 dark:text-slate-400 flex flex-wrap items-center gap-2">
              <span className="font-mono font-semibold text-slate-800 dark:text-slate-200">{courseCode}</span>
              <span aria-hidden="true">·</span>
              <span>{courseTitle}</span>
              <span aria-hidden="true">·</span>
              <span>{level}</span>
              <span aria-hidden="true">·</span>
              <span>{mode}</span>
              <span aria-hidden="true">·</span>
              <span className={status === 'submitted' ? 'text-[#1B5832] dark:text-[#4ADE80] font-semibold' : 'text-blue-700 dark:text-blue-400 font-semibold'}>
                {status === 'submitted' ? 'Submitted' : 'Solved'}
              </span>
            </div>
            <h2 className="mt-1.5 text-lg sm:text-xl font-semibold text-slate-900 dark:text-slate-100 leading-snug">
              {solution.title}
            </h2>
          </div>

          <div className="no-print flex flex-wrap items-center gap-2 shrink-0">
            {status === 'solved' && onMarkSubmitted && (
              <button
                type="button"
                disabled={isMarkingSubmitted}
                onClick={handleMarkSubmittedClick}
                className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors whitespace-nowrap disabled:opacity-60"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#4ADE80]" />
                <span>{isMarkingSubmitted ? 'Saving...' : 'Mark Submitted'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleCopyMarkdown}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-[#EEF8F1]/60 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded-lg transition-colors whitespace-nowrap"
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#4ADE80]" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>Copy LaTeX / MD</span>
                </>
              )}
            </button>
            <button
              type="button"
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-[#EEF8F1]/60 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded-lg transition-colors whitespace-nowrap"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print / PDF</span>
            </button>
          </div>
        </div>

        {markError && (
          <div className="mt-4 p-3 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-lg">
            {markError}
          </div>
        )}

        {/* Final Answer Summary */}
        <div className="mt-5 p-4 bg-[#EEF8F1]/75 dark:bg-[#14231A] border border-[#CBE6D4] dark:border-[#2C4736] rounded-xl">
          <div className="text-xs font-semibold text-[#1B5832] dark:text-[#86EFAC] mb-1.5">
            Final Answer &amp; Core Result
          </div>
          <MarkdownMath content={solution.finalAnswer} className="text-slate-900 dark:text-slate-100" />
        </div>

        {/* Step-by-Step Solution */}
        <div className="mt-6">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 mb-3">
            Detailed Derivation &amp; Analysis
          </h3>
          <MarkdownMath content={solution.stepByStep} />
        </div>
      </div>

      {/* Key Concepts & Verification Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-[#1F2E25]">
            Key Course Concepts &amp; Formulas
          </h3>
          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25] mt-1">
            {solution.keyConcepts.map((concept, idx) => (
              <div key={idx} className="py-3 first:pt-2 last:pb-0">
                <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                  <span className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {concept.name}
                  </span>
                  <span className="text-xs font-mono text-[#1B5832] dark:text-[#86EFAC] break-words">
                    {concept.formulaOrRule}
                  </span>
                </div>
                <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {concept.explanation}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div className="xl:col-span-5 bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 pb-3 border-b border-slate-100 dark:border-[#1F2E25]">
            Verification &amp; Rubric Checklist
          </h3>
          <ul className="mt-3 space-y-2.5">
            {solution.verificationChecklist.map((item, idx) => (
              <li key={idx} className="flex items-start gap-2.5 text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                <CheckCircle2 className="w-4 h-4 text-[#1B5832] dark:text-[#4ADE80] shrink-0 mt-0.5" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Interactive Follow-Up Tutor */}
      <div className="no-print bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="pb-3 border-b border-slate-100 dark:border-[#1F2E25]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Ask a Follow-Up Question
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
            Saved directly to this assignment thread in your student dashboard.
          </p>
        </div>

        {followUps.length > 0 && (
          <div className="mt-4 space-y-4">
            {followUps.map((msg) => (
              <div
                key={msg.id}
                className={`p-4 rounded-xl border ${
                  msg.role === 'user'
                    ? 'bg-[#EEF8F1]/60 dark:bg-[#14231A] border-[#CBE6D4] dark:border-[#2C4736]'
                    : 'bg-white dark:bg-[#16221B] border-slate-200 dark:border-[#24342B]'
                }`}
              >
                <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
                  {msg.role === 'user' ? 'Your Question' : 'Lecturer Explanation'}
                </div>
                {msg.role === 'user' ? (
                  <p className="text-sm text-slate-900 dark:text-slate-100">{msg.text}</p>
                ) : (
                  <MarkdownMath content={msg.text} />
                )}
              </div>
            ))}
          </div>
        )}

        {followUpError && (
          <div className="mt-3 p-3 text-xs text-rose-700 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-lg">
            {followUpError}
          </div>
        )}

        <form onSubmit={handleSubmitFollowUp} className="mt-4 flex flex-col sm:flex-row gap-2.5">
          <input
            type="text"
            value={followUpInput}
            onChange={(e) => setFollowUpInput(e.target.value)}
            placeholder="e.g., Clarify step 2, or show how this would be graded in a 300-level MOUAU exam..."
            disabled={isAskingFollowUp}
            className="flex-1 px-3.5 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] disabled:opacity-60 transition-colors"
          />
          <button
            type="submit"
            disabled={isAskingFollowUp || !followUpInput.trim()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 min-h-[42px] px-4 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap shrink-0"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{isAskingFollowUp ? 'Thinking...' : 'Ask Lecturer'}</span>
          </button>
        </form>
      </div>
    </div>
  );
};
