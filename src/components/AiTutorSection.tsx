import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  BookmarkCheck,
  BookmarkPlus,
  BookOpen,
  Check,
  CheckCircle2,
  ClipboardCheck,
  Copy,
  FileText,
  Gauge,
  ImagePlus,
  MessageSquarePlus,
  RotateCcw,
  Send,
  Square,
  Upload,
  X,
  Zap,
} from 'lucide-react';
import { getCourseAssignmentsForCode } from '../data/courseAssignments';
import { MOUAU_COLLEGES } from '../data/mouauCatalog';
import { AcademicLevel, AttachmentData } from '../types/academic';
import { MarkdownMath } from './MarkdownMath';
import { ModernLoader } from './ModernLoader';

type AiSkillMode = 'assignment' | 'tutor' | 'quick';
type AiSpeedMode = 'accurate' | 'fast';
type AiScope = 'course' | 'general';

interface ChatTurn {
  id: string;
  role: 'user' | 'model';
  text: string;
  questionContext?: string;
  modelLabel?: string;
  attachmentName?: string;
  attachmentPreviewUrl?: string;
}

interface AiTutorSectionProps {
  studentUid: string;
  courseCode: string;
  courseTitle: string;
  collegeId: string;
  department: string;
  level: AcademicLevel;
  getAuthToken: () => Promise<string>;
  onRecordActivity: () => Promise<void>;
  onSendPromptToSolver?: (promptText: string) => void;
  onSaveSolvedToAssignments?: (params: {
    courseCode: string;
    courseTitle: string;
    collegeId: string;
    level: AcademicLevel;
    title: string;
    question: string;
    solutionMarkdown: string;
  }) => Promise<void>;
}

function encodeUtf8ToBase64(text: string): string {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (let i = 0; i < bytes.length; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

export const AiTutorSection: React.FC<AiTutorSectionProps> = ({
  studentUid,
  courseCode,
  courseTitle,
  collegeId,
  department,
  level,
  getAuthToken,
  onRecordActivity,
  onSendPromptToSolver,
  onSaveSolvedToAssignments,
}) => {
  const storageKey = `mouau_ai_chat_v1_${studentUid}`;

  const [skillMode, setSkillMode] = useState<AiSkillMode>('assignment');
  const [speedMode, setSpeedMode] = useState<AiSpeedMode>('accurate');
  const [scope, setScope] = useState<AiScope>('course');
  const [messages, setMessages] = useState<ChatTurn[]>(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return [];
      const parsed = JSON.parse(raw) as unknown;
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (m): m is ChatTurn =>
            Boolean(
              m &&
                typeof m === 'object' &&
                typeof (m as ChatTurn).id === 'string' &&
                ((m as ChatTurn).role === 'user' || (m as ChatTurn).role === 'model') &&
                typeof (m as ChatTurn).text === 'string'
            )
        )
        .slice(-24);
    } catch {
      return [];
    }
  });

  const [inputText, setInputText] = useState('');
  const [attachment, setAttachment] = useState<AttachmentData | null>(null);
  const [isStreaming, setIsStreaming] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedIds, setSavedIds] = useState<Record<string, boolean>>({});

  const abortRef = useRef<AbortController | null>(null);
  const bottomAnchorRef = useRef<HTMLDivElement | null>(null);

  const collegeName = useMemo(
    () =>
      MOUAU_COLLEGES.find((c) => c.id === collegeId)?.name ||
      'Michael Okpara University of Agriculture, Umudike',
    [collegeId]
  );

  const courseSheets = useMemo(
    () => getCourseAssignmentsForCode(courseCode),
    [courseCode]
  );

  // Persist lightweight text conversation history locally
  useEffect(() => {
    try {
      const compact = messages.slice(-24).map((m) => ({
        id: m.id,
        role: m.role,
        text: m.text,
        questionContext: m.questionContext,
        modelLabel: m.modelLabel,
        attachmentName: m.attachmentName,
      }));
      localStorage.setItem(storageKey, JSON.stringify(compact));
    } catch {
      // Ignore storage quota errors
    }
  }, [messages, storageKey]);

  useEffect(() => {
    bottomAnchorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isStreaming]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const starterPrompts = useMemo(
    () => [
      {
        title: `Solve ${courseCode} Assignment Step-by-Step`,
        subtitle: 'Direct final answers + full derivations + self-verification check',
        skill: 'assignment' as AiSkillMode,
        action: 'prefill' as const,
        prompt: `Solve this ${courseCode} (${courseTitle}) assignment step by step, verify every calculation or rule, and list final answers clearly:\n\n1. `,
      },
      {
        title: 'Check & Correct My Homework Answer',
        subtitle: 'Spot arithmetic, unit, formula, or grammar errors fast',
        skill: 'assignment' as AiSkillMode,
        action: 'prefill' as const,
        prompt: `Check my attempted solution below for ${courseCode}. Tell me what is right, fix any errors step by step, and show the verified final answer:\n\nQuestion:\n\nMy Attempt:\n`,
      },
      {
        title: 'Explain Core Concepts & Example',
        subtitle: 'First-principles walkthrough for upcoming tests',
        skill: 'tutor' as AiSkillMode,
        action: 'send' as const,
        prompt: `Explain the core foundations of ${courseCode} (${courseTitle}) clearly from first principles, and walk me through one exam-standard worked example.`,
      },
      {
        title: 'Rapid Exam Formula & Quiz Drill',
        subtitle: 'Instant summary of high-yield rules + 3 practice questions',
        skill: 'quick' as AiSkillMode,
        action: 'send' as const,
        prompt: `Give me a concise exam formula/rule sheet for ${courseCode} (${courseTitle}) followed by 3 multiple-choice questions with verified answers.`,
      },
    ],
    [courseCode, courseTitle]
  );

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    if (file.size > 10 * 1024 * 1024) {
      setErrorMsg('Attachment must be under 10 MB.');
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase() || '';
    const textExtMimeMap: Record<string, string> = {
      txt: 'text/plain',
      md: 'text/markdown',
      csv: 'text/csv',
      py: 'text/plain',
      js: 'text/plain',
      ts: 'text/plain',
      tsx: 'text/plain',
      cpp: 'text/plain',
      c: 'text/plain',
      java: 'text/plain',
      json: 'text/plain',
    };

    if (textExtMimeMap[ext]) {
      const reader = new FileReader();
      reader.onload = () => {
        const textContent = typeof reader.result === 'string' ? reader.result : '';
        setAttachment({
          name: file.name,
          mimeType: textExtMimeMap[ext],
          data: encodeUtf8ToBase64(textContent),
        });
        setErrorMsg(null);
      };
      reader.readAsText(file);
      return;
    }

    const binaryExtMap: Record<string, string> = {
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
      binaryExtMap[ext] ||
      '';

    const allowedBinary = new Set(Object.values(binaryExtMap));
    if (!allowedBinary.has(resolvedMime)) {
      setErrorMsg(
        'Unsupported file type. Upload a photo (PNG, JPG, WEBP, GIF, HEIC), PDF, or text/code file under 10 MB.'
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result as string;
      const commaIdx = result.indexOf(',');
      const base64 = commaIdx >= 0 ? result.slice(commaIdx + 1) : result;
      setAttachment({
        name: file.name,
        mimeType: resolvedMime,
        data: base64,
        previewUrl: resolvedMime.startsWith('image/') ? result : undefined,
      });
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleStopStreaming = () => {
    abortRef.current?.abort();
    abortRef.current = null;
    setIsStreaming(false);
  };

  const handleClearChat = () => {
    if (isStreaming) {
      handleStopStreaming();
    }
    setMessages([]);
    setErrorMsg(null);
    try {
      localStorage.removeItem(storageKey);
    } catch {
      // Ignore
    }
  };

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleSaveReply = async (msg: ChatTurn) => {
    if (!onSaveSolvedToAssignments || savingId || savedIds[msg.id]) return;
    setSavingId(msg.id);
    setErrorMsg(null);
    try {
      const promptSnippet = (msg.questionContext || `${courseCode} Assignment Solution`).trim();
      const firstLine = promptSnippet.split('\n').find((l) => l.trim().length > 0) || `${courseCode} AI Solution`;
      const cleanTitle = firstLine.replace(/^#+\s*/, '').slice(0, 140);
      await onSaveSolvedToAssignments({
        courseCode,
        courseTitle,
        collegeId,
        level,
        title: cleanTitle,
        question: promptSnippet,
        solutionMarkdown: msg.text,
      });
      setSavedIds((prev) => ({ ...prev, [msg.id]: true }));
    } catch (err: unknown) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save assignment.');
    } finally {
      setSavingId(null);
    }
  };

  const sendMessage = async (overrideText?: string, overrideSkill?: AiSkillMode) => {
    const activeSkill = overrideSkill ?? skillMode;
    const rawText = (overrideText ?? inputText).trim();
    if ((!rawText && !attachment) || isStreaming) return;

    const currentAttachment = attachment;
    const displayText =
      rawText || `Solve and explain attached assignment: ${currentAttachment?.name || 'Study Document'}`;
    const selectedModelLabel =
      activeSkill === 'quick'
        ? 'Quick Review'
        : activeSkill === 'assignment'
        ? speedMode === 'fast'
          ? 'Assignment Helper'
          : 'Assignment Helper · Step-by-Step'
        : speedMode === 'fast'
        ? 'Concept Guide'
        : 'Concept Guide · Detailed';

    const userMsgId = `u_${Date.now()}`;
    const assistantMsgId = `m_${Date.now() + 1}`;

    const historySnapshot = messages
      .filter((m) => m.text.trim().length > 0)
      .slice(-20)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [
      ...prev,
      {
        id: userMsgId,
        role: 'user',
        text: displayText,
        attachmentName: currentAttachment?.name,
        attachmentPreviewUrl: currentAttachment?.previewUrl,
      },
      {
        id: assistantMsgId,
        role: 'model',
        text: '',
        questionContext: displayText,
        modelLabel: selectedModelLabel,
      },
    ]);

    if (!overrideText) {
      setInputText('');
    }
    setAttachment(null);
    setErrorMsg(null);
    setIsStreaming(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const token = await getAuthToken();
      const response = await fetch('/api/ai/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
        body: JSON.stringify({
          skillMode: activeSkill,
          speedMode,
          scope,
          courseCode,
          courseTitle,
          college: collegeName,
          department,
          level,
          message: rawText,
          history: historySnapshot,
          attachment: currentAttachment
            ? {
                mimeType: currentAttachment.mimeType,
                data: currentAttachment.data,
              }
            : null,
        }),
      });

      if (!response.ok) {
        let serverError = `Request failed (${response.status})`;
        try {
          const errJson = (await response.json()) as { error?: string };
          if (errJson.error) serverError = errJson.error;
        } catch {
          // Non-JSON error body
        }
        throw new Error(serverError);
      }

      if (!response.body) {
        throw new Error('Streaming response body unavailable.');
      }

      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let buffer = '';
      let accumulated = '';
      let streamError: string | null = null;

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });

        const lines = buffer.split('\n');
        buffer = lines.pop() ?? '';

        for (const rawLine of lines) {
          const line = rawLine.trim();
          if (!line.startsWith('data:')) continue;
          const jsonStr = line.slice(5).trim();
          if (!jsonStr) continue;
          try {
            const evt = JSON.parse(jsonStr) as {
              type?: string;
              text?: string;
              error?: string;
            };
            if (evt.type === 'chunk' && typeof evt.text === 'string') {
              accumulated += evt.text;
              setMessages((prev) =>
                prev.map((m) => (m.id === assistantMsgId ? { ...m, text: accumulated } : m))
              );
            } else if (evt.type === 'error' && evt.error) {
              streamError = evt.error;
            }
          } catch {
            // Ignore malformed SSE fragment
          }
        }
      }

      if (streamError) {
        throw new Error(streamError);
      }

      if (!accumulated.trim()) {
        throw new Error('No response was returned. Please try again.');
      }

      await onRecordActivity();
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === 'AbortError') {
        setMessages((prev) =>
          prev.map((m) =>
            m.id === assistantMsgId && !m.text.trim()
              ? { ...m, text: '_Generation stopped._' }
              : m
          )
        );
      } else {
        const msg =
          err instanceof Error ? err.message : 'Unable to reach AI assistant right now.';
        setErrorMsg(msg);
        setMessages((prev) => prev.filter((m) => m.id !== assistantMsgId || m.text.trim().length > 0));
      }
    } finally {
      abortRef.current = null;
      setIsStreaming(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage();
  };

  const handleTextareaKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void sendMessage();
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header & Skill Controls */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04)]">
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 pb-4 border-b border-slate-100 dark:border-[#1F2E25]">
          <div className="min-w-0">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
              MOUAU Study Assistant
            </h1>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              {scope === 'course'
                ? `${courseCode} · ${courseTitle}`
                : 'General University & STEM Tutor'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            {messages.length > 0 && (
              <button
                type="button"
                onClick={handleClearChat}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors whitespace-nowrap"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>New Chat</span>
              </button>
            )}
          </div>
        </div>

        {/* Skill, Speed/Accuracy & Scope Controls */}
        <div className="mt-4 flex flex-col gap-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Mode</span>
              <div className="inline-flex flex-wrap items-center gap-1 p-1 bg-slate-100/90 dark:bg-[#16221B] rounded-xl">
                <button
                  type="button"
                  onClick={() => setSkillMode('assignment')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                    skillMode === 'assignment'
                      ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                  }`}
                >
                  <ClipboardCheck className="w-3.5 h-3.5" />
                  <span>Assignment Solver</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSkillMode('tutor')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                    skillMode === 'tutor'
                      ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                  }`}
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  <span>Concept Tutor</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSkillMode('quick')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                    skillMode === 'quick'
                      ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                  }`}
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>Quick Lite</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {skillMode !== 'quick' && (
                <div className="flex items-center gap-2">
                  <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Speed</span>
                  <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-[#16221B] rounded-xl">
                    <button
                      type="button"
                      onClick={() => setSpeedMode('accurate')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                        speedMode === 'accurate'
                          ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                      }`}
                    >
                      <CheckCircle2 className="w-3 h-3" />
                      <span>Verified</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpeedMode('fast')}
                      className={`inline-flex items-center gap-1 px-2.5 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                        speedMode === 'fast'
                          ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                      }`}
                    >
                      <Gauge className="w-3 h-3" />
                      <span>Fast</span>
                    </button>
                  </div>
                </div>
              )}

              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">Focus</span>
                <div className="inline-flex items-center gap-1 p-1 bg-slate-100/90 dark:bg-[#16221B] rounded-xl">
                  <button
                    type="button"
                    onClick={() => setScope('course')}
                    className={`px-2.5 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                      scope === 'course'
                        ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                    }`}
                  >
                    {courseCode}
                  </button>
                  <button
                    type="button"
                    onClick={() => setScope('general')}
                    className={`px-2.5 py-1.5 text-xs rounded-lg transition-colors whitespace-nowrap ${
                      scope === 'general'
                        ? 'bg-white dark:bg-[#22352A] text-[#1B5832] dark:text-[#86EFAC] font-semibold shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 font-medium'
                    }`}
                  >
                    All Subjects
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Conversation Stage */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl flex flex-col min-h-[400px] overflow-hidden">
        <div className="flex-1 p-5 sm:p-6 space-y-5">
          {messages.length === 0 ? (
            <div className="py-2 space-y-5">
              <div className="max-w-2xl">
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Solve assignments accurately, check your workings, or analyze uploaded photos &amp; PDFs
                </h2>
                <p className="text-[13px] text-slate-600 dark:text-slate-400 mt-1 leading-relaxed">
                  Assignment Solver puts numbered final answers first, shows step-by-step derivations, and verifies equations, units, and grammar before answering.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {starterPrompts.map((sp) => (
                  <button
                    key={sp.title}
                    type="button"
                    disabled={isStreaming}
                    onClick={() => {
                      setSkillMode(sp.skill);
                      if (sp.action === 'prefill') {
                        setInputText(sp.prompt);
                      } else {
                        void sendMessage(sp.prompt, sp.skill);
                      }
                    }}
                    className="text-left p-4 bg-[#F6F9F7] dark:bg-[#16221B] hover:bg-[#EEF8F1] dark:hover:bg-[#17291E] border border-slate-200/90 dark:border-[#24342B] hover:border-[#226E3F]/45 dark:hover:border-[#3A6149] rounded-xl transition-colors"
                  >
                    <div className="text-[13px] font-semibold text-slate-900 dark:text-slate-100">{sp.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">{sp.subtitle}</div>
                  </button>
                ))}
              </div>

              {courseSheets.length > 0 && (
                <div className="pt-2 border-t border-slate-100 dark:border-[#1F2E25] space-y-2.5">
                  <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                    Quick-Solve Loaded {courseCode} Assignment Sheets
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {courseSheets.map((sheet) => (
                      <button
                        key={sheet.id}
                        type="button"
                        disabled={isStreaming}
                        onClick={() => {
                          setSkillMode('assignment');
                          void sendMessage(
                            `Solve every question on this ${sheet.courseCode} assignment sheet accurately with final answers first, step-by-step working, and verification:\n\n${sheet.questionText}`,
                            'assignment'
                          );
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg transition-colors text-left"
                      >
                        <ClipboardCheck className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#4ADE80] shrink-0" />
                        <span className="truncate max-w-[260px] sm:max-w-[340px]">
                          Solve: {sheet.title}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';
                const isLastStreaming =
                  isStreaming && !isUser && msg.id === messages[messages.length - 1]?.id;
                const isSaved = Boolean(savedIds[msg.id]);
                const isSaving = savingId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`rounded-xl border p-4 sm:p-5 ${
                      isUser
                        ? 'bg-[#F6F9F7] dark:bg-[#16221B] border-slate-200/90 dark:border-[#24342B] sm:ml-10'
                        : 'bg-white dark:bg-[#121C16] border-slate-200/90 dark:border-[#24342B]'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 mb-2 border-b border-slate-100 dark:border-[#1F2E25]">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-900 dark:text-slate-100">
                          {isUser ? 'You' : 'Study Assistant'}
                        </span>
                        {msg.attachmentName && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-[#1B5832] dark:text-[#86EFAC] font-medium truncate max-w-[180px]">
                              {msg.attachmentName}
                            </span>
                          </>
                        )}
                      </div>

                      {!isUser && msg.text.trim() && !isLastStreaming && (
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => void handleCopyMessage(msg.id, msg.text)}
                            className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded transition-colors"
                          >
                            {copiedId === msg.id ? (
                              <>
                                <Check className="w-3 h-3 text-[#1B5832] dark:text-[#4ADE80]" />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="w-3 h-3" />
                                <span>Copy</span>
                              </>
                            )}
                          </button>

                          {onSaveSolvedToAssignments && (
                            <button
                              type="button"
                              disabled={isSaved || isSaving}
                              onClick={() => void handleSaveReply(msg)}
                              className={`inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium rounded border transition-colors ${
                                isSaved
                                  ? 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] border-[#CBE6D4] dark:border-[#2C4736]'
                                  : 'bg-white dark:bg-[#16221B] hover:bg-slate-50 dark:hover:bg-[#1C2A22] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-[#24342B]'
                              }`}
                            >
                              {isSaved ? (
                                <>
                                  <BookmarkCheck className="w-3 h-3 text-[#1B5832] dark:text-[#4ADE80]" />
                                  <span>Saved to Assignments</span>
                                </>
                              ) : isSaving ? (
                                <>
                                  <ModernLoader className="w-3 h-3" />
                                  <span>Saving...</span>
                                </>
                              ) : (
                                <>
                                  <BookmarkPlus className="w-3 h-3" />
                                  <span>Save Assignment</span>
                                </>
                              )}
                            </button>
                          )}

                          {onSendPromptToSolver && (
                            <button
                              type="button"
                              onClick={() =>
                                onSendPromptToSolver(
                                  msg.questionContext || msg.text.slice(0, 6000)
                                )
                              }
                              className="inline-flex items-center gap-1 px-2 py-1 text-[11px] font-medium text-[#1B5832] dark:text-[#86EFAC] bg-[#EEF8F1] dark:bg-[#17291E] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527] border border-[#CBE6D4] dark:border-[#2C4736] rounded transition-colors"
                            >
                              <RotateCcw className="w-3 h-3" />
                              <span>Open in Solver</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>

                    {msg.attachmentPreviewUrl && (
                      <div className="mb-3">
                        <img
                          src={msg.attachmentPreviewUrl}
                          alt={msg.attachmentName || 'Uploaded study photo'}
                          referrerPolicy="no-referrer"
                          className="max-h-56 w-auto rounded border border-slate-200 dark:border-[#24342B] object-contain"
                        />
                      </div>
                    )}

                    {isUser ? (
                      <p className="text-sm text-slate-900 dark:text-slate-100 whitespace-pre-wrap leading-relaxed">
                        {msg.text}
                      </p>
                    ) : msg.text ? (
                      <MarkdownMath content={msg.text} />
                    ) : (
                      <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 py-1">
                        <ModernLoader className="w-4 h-4 text-[#309255]" />
                        <span>
                          {skillMode === 'assignment'
                            ? 'Solving and verifying steps...'
                            : 'Thinking and generating response...'}
                        </span>
                      </div>
                    )}
                  </div>
                );
              })}
              <div ref={bottomAnchorRef} />
            </div>
          )}

          {errorMsg && (
            <div className="p-3.5 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl leading-relaxed">
              <strong>AI Request Error:</strong> {errorMsg}
            </div>
          )}
        </div>

        {/* Composer Area */}
        <form
          onSubmit={handleFormSubmit}
          className="p-4 sm:p-5 border-t border-slate-200/80 dark:border-[#24342B] bg-[#F6F9F7] dark:bg-[#0F1813] space-y-3"
        >
          {attachment && (
            <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#EEF8F1] dark:bg-[#17291E] border border-[#CBE6D4] dark:border-[#2C4736] rounded-lg text-xs text-[#1B5832] dark:text-[#86EFAC] max-w-full">
              {attachment.previewUrl ? (
                <ImagePlus className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#4ADE80] shrink-0" />
              ) : (
                <FileText className="w-3.5 h-3.5 text-[#1B5832] dark:text-[#4ADE80] shrink-0" />
              )}
              <span className="truncate max-w-[220px]">{attachment.name}</span>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                aria-label="Remove attachment"
                className="text-[#1B5832] dark:text-[#86EFAC] hover:text-[#144426] shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <textarea
            rows={3}
            maxLength={20000}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            onKeyDown={handleTextareaKeyDown}
            disabled={isStreaming}
            placeholder={
              skillMode === 'assignment'
                ? `Paste any ${courseCode} assignment questions, equations, code, or upload a photo/PDF to solve fast & accurately...`
                : scope === 'course'
                ? `Ask anything about ${courseCode} (${courseTitle}) or upload a photo/PDF...`
                : 'Ask any university, math, coding, or study question—or attach a photo or PDF...'
            }
            className="w-full px-3.5 py-3 text-sm bg-white dark:bg-[#121C16] border border-slate-200 dark:border-[#24342B] rounded-xl text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 leading-relaxed disabled:opacity-60 transition-colors"
          />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <label className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[40px] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-white dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded-xl cursor-pointer transition-colors whitespace-nowrap">
                <Upload className="w-3.5 h-3.5 text-slate-500 dark:text-slate-400" />
                <span>Attach Photo, PDF, or Code</span>
                <input
                  type="file"
                  accept="image/*,.heic,.heif,application/pdf,.txt,.md,.py,.js,.ts,.tsx,.cpp,.c,.java,.csv,.json"
                  onChange={handleFileChange}
                  className="hidden"
                />
              </label>
              <span className="hidden sm:inline text-[11px] text-slate-500 dark:text-slate-400">
                Enter to send · Shift+Enter for new line
              </span>
            </div>

            {isStreaming ? (
              <button
                type="button"
                onClick={handleStopStreaming}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[40px] px-4 py-2.5 text-xs font-semibold bg-rose-700 hover:bg-rose-800 text-white rounded-xl shadow-xs transition-colors whitespace-nowrap shrink-0"
              >
                <Square className="w-3.5 h-3.5" />
                <span>Stop Generating</span>
              </button>
            ) : (
              <button
                type="submit"
                disabled={!inputText.trim() && !attachment}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[40px] px-5 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs transition-colors disabled:opacity-50 disabled:pointer-events-none whitespace-nowrap shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>
                  {skillMode === 'assignment' ? 'Solve Assignment' : 'Send to AI Model'}
                </span>
              </button>
            )}
          </div>
        </form>
      </section>
    </div>
  );
};
