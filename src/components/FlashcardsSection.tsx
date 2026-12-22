import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Layers,
  RotateCw,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { ALL_MOUAU_COURSES, MOUAU_COLLEGES } from '../data/mouauCatalog';
import {
  AcademicLevel,
  CourseEnrollment,
  CourseLecture,
  FlashcardDeck,
  FlashcardItem,
} from '../types/academic';
import { MarkdownMath } from './MarkdownMath';
import { ModernLoader } from './ModernLoader';

interface FlashcardsSectionProps {
  courseCode: string;
  courseTitle: string;
  level: AcademicLevel;
  enrollments: CourseEnrollment[];
  lectures: CourseLecture[];
  decks: FlashcardDeck[];
  onGenerateFlashcards: (params: {
    courseCode: string;
    courseTitle: string;
    level: string;
    topic: string;
    lectureExcerpt?: string;
  }) => Promise<FlashcardItem[]>;
  onSaveDeck: (deck: {
    courseCode: string;
    courseTitle: string;
    topic: string;
    cards: FlashcardItem[];
  }) => Promise<string>;
  onUpdateMasteredCount: (deckId: string, masteredCount: number) => Promise<void>;
  onDeleteDeck: (deckId: string) => Promise<void>;
}

export const FlashcardsSection: React.FC<FlashcardsSectionProps> = ({
  courseCode,
  courseTitle,
  level,
  enrollments,
  lectures,
  decks,
  onGenerateFlashcards,
  onSaveDeck,
  onUpdateMasteredCount,
  onDeleteDeck,
}) => {
  const [selectedCourseCode, setSelectedCourseCode] = useState(courseCode);
  const [selectedCourseTitle, setSelectedCourseTitle] = useState(courseTitle);
  const [topic, setTopic] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [activeDeckId, setActiveDeckId] = useState<string | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [shuffledOrder, setShuffledOrder] = useState<number[] | null>(null);
  const [masteredIndexes, setMasteredIndexes] = useState<Record<number, boolean>>({});

  useEffect(() => {
    if (!isGenerating) {
      setSelectedCourseCode(courseCode);
      setSelectedCourseTitle(courseTitle);
    }
  }, [courseCode, courseTitle, isGenerating]);

  const matchedCourse = useMemo(
    () =>
      ALL_MOUAU_COURSES.find(
        (c) => c.code.toUpperCase() === selectedCourseCode.trim().toUpperCase()
      ) ?? null,
    [selectedCourseCode]
  );

  const activeDeck = useMemo(
    () => decks.find((d) => d.id === activeDeckId) ?? decks[0] ?? null,
    [decks, activeDeckId]
  );

  const seedMasteredMap = (deck: FlashcardDeck | null): Record<number, boolean> => {
    if (!deck) return {};
    const limitCount = Math.max(0, Math.min(deck.cards.length, deck.masteredCount || 0));
    const next: Record<number, boolean> = {};
    for (let i = 0; i < limitCount; i++) {
      next[i] = true;
    }
    return next;
  };

  useEffect(() => {
    setCardIndex(0);
    setIsFlipped(false);
    setShuffledOrder(null);
    setMasteredIndexes(seedMasteredMap(activeDeck));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeDeck?.id]);

  const orderedCards = useMemo(() => {
    if (!activeDeck) return [];
    if (!shuffledOrder || shuffledOrder.length !== activeDeck.cards.length) {
      return activeDeck.cards.map((card, i) => ({ card, originalIdx: i }));
    }
    return shuffledOrder.map((i) => ({ card: activeDeck.cards[i], originalIdx: i }));
  }, [activeDeck, shuffledOrder]);

  useEffect(() => {
    if (orderedCards.length > 0 && cardIndex >= orderedCards.length) {
      setCardIndex(0);
      setIsFlipped(false);
    }
  }, [orderedCards.length, cardIndex]);

  const openDeck = (deckId: string) => {
    const targetDeck = decks.find((d) => d.id === deckId) ?? null;
    setActiveDeckId(deckId);
    setCardIndex(0);
    setIsFlipped(false);
    setShuffledOrder(null);
    setMasteredIndexes(seedMasteredMap(targetDeck));
  };

  const handleGenerateFromTopic = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTopic = topic.trim() || matchedCourse?.topics[0] || 'Core Course Concepts';
    if (isGenerating) return;
    setIsGenerating(true);
    setError(null);

    try {
      const cards = await onGenerateFlashcards({
        courseCode: selectedCourseCode,
        courseTitle: selectedCourseTitle,
        level,
        topic: cleanTopic,
      });
      if (!cards.length) throw new Error('No flashcards returned. Try another topic.');
      const newId = await onSaveDeck({
        courseCode: selectedCourseCode,
        courseTitle: selectedCourseTitle,
        topic: cleanTopic,
        cards,
      });
      openDeck(newId);
      setTopic('');
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to generate flashcards.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleCreateFromLecture = async (lec: CourseLecture) => {
    if (isGenerating) return;
    setIsGenerating(true);
    setError(null);

    try {
      // Derive fast cards if lecture already has practiceQuestions + objectives, or enhance via AI
      const excerpt = `${lec.overview}\n\n${lec.lectureNotes.slice(0, 6000)}`;
      const cards = await onGenerateFlashcards({
        courseCode: lec.courseCode,
        courseTitle: lec.courseTitle,
        level: lec.level,
        topic: lec.topic,
        lectureExcerpt: excerpt,
      });
      const finalCards =
        cards.length > 0
          ? cards
          : lec.practiceQuestions.map((pq) => ({ front: pq.question, back: pq.answer }));
      if (finalCards.length === 0) {
        throw new Error('Could not build flashcards from this lecture.');
      }
      const newId = await onSaveDeck({
        courseCode: lec.courseCode,
        courseTitle: lec.courseTitle,
        topic: lec.topic,
        cards: finalCards,
      });
      openDeck(newId);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Unable to create flashcards from lecture.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleShuffle = () => {
    if (!activeDeck) return;
    const indices = activeDeck.cards.map((_, i) => i);
    for (let i = indices.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [indices[i], indices[j]] = [indices[j], indices[i]];
    }
    setShuffledOrder(indices);
    setCardIndex(0);
    setIsFlipped(false);
  };

  const handleToggleMastered = async (origIdx: number) => {
    if (!activeDeck) return;
    const prevMap = masteredIndexes;
    const nextMap = { ...masteredIndexes, [origIdx]: !masteredIndexes[origIdx] };
    setMasteredIndexes(nextMap);
    setError(null);
    const count = Object.values(nextMap).filter(Boolean).length;
    try {
      await onUpdateMasteredCount(activeDeck.id, Math.min(activeDeck.cards.length, count));
    } catch (err: unknown) {
      setMasteredIndexes(prevMap);
      const msg = err instanceof Error ? err.message : '';
      setError(
        msg.startsWith('{')
          ? 'Could not update mastered count right now.'
          : msg || 'Could not update mastered count.'
      );
    }
  };

  const handleDeleteSafe = async (deckId: string) => {
    setError(null);
    try {
      await onDeleteDeck(deckId);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : '';
      setError(
        msg.startsWith('{') ? 'Could not delete flashcard deck right now.' : msg || 'Delete failed.'
      );
    }
  };

  const currentItem = orderedCards[cardIndex];

  return (
    <div className="space-y-6">
      {/* Flashcard Deck Builder */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
        <div className="border-b border-slate-100 dark:border-[#1F2E25] pb-4">
          <h2 className="text-lg font-semibold tracking-tight text-slate-900 dark:text-slate-100">
            Lecture Flashcards &amp; Active Recall Decks
          </h2>
          <p className="text-[13px] text-slate-500 dark:text-slate-400 mt-1">
            Generate flip-card revision decks from any MOUAU syllabus module or saved lecture note.
          </p>
        </div>

        <form onSubmit={handleGenerateFromTopic} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
          <div className="md:col-span-5">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Course
            </label>
            <select
              value={matchedCourse ? matchedCourse.code : ''}
              onChange={(e) => {
                const found = ALL_MOUAU_COURSES.find((c) => c.code === e.target.value);
                if (found) {
                  setSelectedCourseCode(found.code);
                  setSelectedCourseTitle(found.title);
                }
              }}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
            >
              <option value="">Custom / Active ({selectedCourseCode})</option>
              {enrollments.length > 0 && (
                <optgroup label="My Registered Courses">
                  {enrollments.map((enr) => (
                    <option key={`fc-${enr.id}`} value={enr.courseCode}>
                      {enr.courseCode} — {enr.courseTitle}
                    </option>
                  ))}
                </optgroup>
              )}
              {MOUAU_COLLEGES.map((col) => (
                <optgroup key={col.id} label={`${col.acronym} — ${col.name}`}>
                  {col.courses.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.code} — {c.title}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </div>

          <div className="md:col-span-4">
            <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1.5">
              Module or Topic
            </label>
            <input
              type="text"
              maxLength={200}
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder={matchedCourse?.topics[0] || 'Enter topic for flashcards...'}
              className="w-full px-3.5 py-2.5 text-sm bg-slate-50/80 dark:bg-[#16221B] text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 border border-slate-200 dark:border-[#24342B] rounded-lg focus:outline-none focus:border-[#309255] focus:ring-2 focus:ring-[#309255]/15 focus:bg-white dark:focus:bg-[#19261E] transition-colors"
            />
          </div>

          <div className="md:col-span-3">
            <button
              type="submit"
              disabled={isGenerating}
              className="w-full inline-flex items-center justify-center gap-2 min-h-[42px] px-4 py-2.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl shadow-xs transition-colors disabled:opacity-50"
            >
              {isGenerating ? (
                <>
                  <ModernLoader className="w-4 h-4" />
                  <span>Building Deck...</span>
                </>
              ) : (
                <>
                  <Layers className="w-4 h-4" />
                  <span>Generate Flashcards</span>
                </>
              )}
            </button>
          </div>
        </form>

        {lectures.length > 0 && (
          <div className="pt-2 border-t border-slate-100 dark:border-[#1F2E25]">
            <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
              Quick-Create Deck from Your Studied Lectures:
            </div>
            <div className="flex flex-wrap gap-2">
              {lectures.slice(0, 6).map((lec) => (
                <button
                  key={lec.id}
                  type="button"
                  disabled={isGenerating}
                  onClick={() => handleCreateFromLecture(lec)}
                  className="px-3 py-1.5 text-xs bg-slate-50 dark:bg-[#16221B] hover:bg-[#EEF8F1] dark:hover:bg-[#17291E] text-slate-800 dark:text-slate-200 hover:text-[#1B5832] dark:hover:text-[#86EFAC] border border-slate-200 dark:border-[#24342B] hover:border-[#CBE6D4] dark:hover:border-[#2C4736] rounded-lg transition-colors disabled:opacity-50"
                >
                  <span className="font-mono font-semibold">{lec.courseCode}</span> · {lec.topic}
                </button>
              ))}
            </div>
          </div>
        )}

        {error && (
          <div className="p-3.5 text-xs text-rose-800 dark:text-rose-200 bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-900/60 rounded-xl">
            {error}
          </div>
        )}
      </section>

      {/* Active Flip-Card Player */}
      {activeDeck && currentItem && (
        <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-5 sm:p-7 shadow-[0_1px_2px_rgba(15,23,42,0.04)] space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#1F2E25] pb-4">
            <div>
              <div className="text-xs font-mono text-slate-500 dark:text-slate-400">
                {activeDeck.courseCode} · {activeDeck.courseTitle}
              </div>
              <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                {activeDeck.topic}
              </h3>
            </div>
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-mono tabular-nums text-slate-600 dark:text-slate-300">
                Card {cardIndex + 1} / {orderedCards.length} · Mastered {activeDeck.masteredCount}/{activeDeck.cards.length}
              </span>
              <button
                type="button"
                onClick={handleShuffle}
                className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded-lg transition-colors"
              >
                <Shuffle className="w-3.5 h-3.5" />
                <span>Shuffle</span>
              </button>
            </div>
          </div>

          <div
            onClick={() => setIsFlipped((f) => !f)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setIsFlipped((f) => !f);
              }
            }}
            className={`min-h-[220px] p-6 rounded-xl border cursor-pointer flex flex-col justify-between transition-colors ${
              isFlipped
                ? 'bg-[#EEF8F1]/70 dark:bg-[#14231A] border-[#309255]/50 dark:border-[#2C4736]'
                : 'bg-[#F6F9F7] dark:bg-[#16221B] border-slate-200 dark:border-[#24342B] hover:border-[#309255]/40'
            }`}
          >
            <div className="flex items-center justify-between text-xs font-medium text-slate-500 dark:text-slate-400">
              <span>{isFlipped ? 'Answer & Formula' : 'Prompt / Question'}</span>
              <span className="inline-flex items-center gap-1">
                <RotateCw className="w-3.5 h-3.5" />
                <span>Click card to flip</span>
              </span>
            </div>

            <div className="my-4 text-slate-900 dark:text-slate-100">
              <MarkdownMath content={isFlipped ? currentItem.card.back : currentItem.card.front} />
            </div>

            <div className="text-xs text-slate-400 dark:text-slate-500">
              {isFlipped ? 'Click again to return to question' : 'Think of your answer first, then flip'}
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={cardIndex === 0}
                onClick={() => {
                  setCardIndex((i) => Math.max(0, i - 1));
                  setIsFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded-lg disabled:opacity-40"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>
              <button
                type="button"
                disabled={cardIndex === orderedCards.length - 1}
                onClick={() => {
                  setCardIndex((i) => Math.min(orderedCards.length - 1, i + 1));
                  setIsFlipped(false);
                }}
                className="inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 bg-slate-50 dark:bg-[#16221B] hover:bg-slate-100 dark:hover:bg-[#1C2A22] border border-slate-200 dark:border-[#24342B] rounded-lg disabled:opacity-40"
              >
                <span>Next</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => handleToggleMastered(currentItem.originalIdx)}
              className={`inline-flex items-center gap-1.5 min-h-[38px] px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors ${
                masteredIndexes[currentItem.originalIdx]
                  ? 'bg-[#1B5832] text-white border-[#1B5832] shadow-xs'
                  : 'bg-[#EEF8F1] dark:bg-[#17291E] text-[#1B5832] dark:text-[#86EFAC] border-[#CBE6D4] dark:border-[#2C4736] hover:bg-[#E1F3E7] dark:hover:bg-[#1E3527]'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>
                {masteredIndexes[currentItem.originalIdx] ? 'Mastered' : 'Mark as Mastered'}
              </span>
            </button>
          </div>
        </section>
      )}

      {/* Saved Decks List */}
      <section className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl shadow-[0_1px_2px_rgba(15,23,42,0.04)] overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 dark:border-[#1F2E25]">
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Saved Flashcard Decks ({decks.length})
          </h3>
        </div>
        {decks.length === 0 ? (
          <div className="p-8 text-center text-xs text-slate-500 dark:text-slate-400">
            No flashcard decks saved yet. Generate a deck above for fast active-recall revision.
          </div>
        ) : (
          <div className="divide-y divide-slate-100 dark:divide-[#1F2E25]">
            {decks.map((deck) => (
              <div
                key={deck.id}
                className={`p-4 flex items-center justify-between gap-3 ${
                  activeDeck?.id === deck.id ? 'bg-[#EEF8F1]/60 dark:bg-[#14231A]' : ''
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                    {deck.courseCode} · {deck.cards.length} cards · {deck.masteredCount} mastered
                  </div>
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate mt-0.5">
                    {deck.topic}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => openDeck(deck.id)}
                    className="min-h-[36px] px-3.5 py-1.5 text-xs font-semibold bg-[#1B5832] hover:bg-[#144426] text-white rounded-xl transition-colors"
                  >
                    Study Deck
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteSafe(deck.id)}
                    title="Delete deck"
                    className="p-1.5 text-slate-400 dark:text-slate-500 hover:text-rose-600 dark:hover:text-rose-400 rounded-lg"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
