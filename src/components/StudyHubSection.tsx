import React from 'react';
import { BarChart3, Calculator, CalendarDays, ClipboardCheck, Layers } from 'lucide-react';
import {
  AcademicLevel,
  CbtAttempt,
  CbtQuestion,
  CourseEnrollment,
  CourseLecture,
  FlashcardDeck,
  FlashcardItem,
  GpaCourseRow,
  GpaRecord,
  StudentAssignment,
  TimetableItem,
} from '../types/academic';
import { CbtSimulatorSection } from './CbtSimulatorSection';
import { FlashcardsSection } from './FlashcardsSection';
import { GpaCalculatorSection } from './GpaCalculatorSection';
import { StudyInsightsSection } from './StudyInsightsSection';
import { TimetableSection } from './TimetableSection';

export type StudyHubTab = 'cbt' | 'gpa' | 'flashcards' | 'timetable' | 'insights';

interface StudyHubSectionProps {
  activeTab: StudyHubTab;
  onChangeTab: (tab: StudyHubTab) => void;
  courseCode: string;
  courseTitle: string;
  collegeId: string;
  level: AcademicLevel;
  currentStreak: number;
  enrollments: CourseEnrollment[];
  lectures: CourseLecture[];
  assignments: StudentAssignment[];
  cbtAttempts: CbtAttempt[];
  gpaRecords: GpaRecord[];
  flashcardDecks: FlashcardDeck[];
  timetableItems: TimetableItem[];
  onGenerateCbt: (params: {
    courseCode: string;
    courseTitle: string;
    collegeName: string;
    level: string;
    topic: string;
    questionCount: number;
  }) => Promise<CbtQuestion[]>;
  onSaveCbtAttempt: (attempt: {
    courseCode: string;
    courseTitle: string;
    topic: string;
    totalQuestions: number;
    correctCount: number;
    scorePercent: number;
    durationSeconds: number;
    weakTopics: string[];
  }) => Promise<void>;
  onDeleteCbtAttempt: (attemptId: string) => Promise<void>;
  onSaveGpaRecord: (record: {
    semesterLabel: string;
    gpa: number;
    totalUnits: number;
    totalPoints: number;
    courses: GpaCourseRow[];
  }) => Promise<void>;
  onDeleteGpaRecord: (recordId: string) => Promise<void>;
  onGenerateFlashcards: (params: {
    courseCode: string;
    courseTitle: string;
    level: string;
    topic: string;
    lectureExcerpt?: string;
  }) => Promise<FlashcardItem[]>;
  onSaveFlashcardDeck: (deck: {
    courseCode: string;
    courseTitle: string;
    topic: string;
    cards: FlashcardItem[];
  }) => Promise<string>;
  onUpdateFlashcardMastered: (deckId: string, masteredCount: number) => Promise<void>;
  onDeleteFlashcardDeck: (deckId: string) => Promise<void>;
  onAddTimetableItem: (item: {
    kind: 'class' | 'exam';
    courseCode: string;
    title: string;
    dayOfWeek: string;
    startTime: string;
    endTime: string;
    examDate: string;
    venue: string;
    slotType: string;
  }) => Promise<void>;
  onDeleteTimetableItem: (itemId: string) => Promise<void>;
  onStudyTopicInTeachings: (courseCode: string, courseTitle: string, topic: string) => void;
  onPracticeCbt: (courseCode: string, courseTitle: string) => void;
}

export const StudyHubSection: React.FC<StudyHubSectionProps> = ({
  activeTab,
  onChangeTab,
  courseCode,
  courseTitle,
  collegeId,
  level,
  currentStreak,
  enrollments,
  lectures,
  assignments,
  cbtAttempts,
  gpaRecords,
  flashcardDecks,
  timetableItems,
  onGenerateCbt,
  onSaveCbtAttempt,
  onDeleteCbtAttempt,
  onSaveGpaRecord,
  onDeleteGpaRecord,
  onGenerateFlashcards,
  onSaveFlashcardDeck,
  onUpdateFlashcardMastered,
  onDeleteFlashcardDeck,
  onAddTimetableItem,
  onDeleteTimetableItem,
  onStudyTopicInTeachings,
  onPracticeCbt,
}) => {
  const tabs: Array<{ id: StudyHubTab; label: string; icon: React.ReactNode }> = [
    { id: 'cbt', label: 'CBT Exam Simulator', icon: <ClipboardCheck className="w-3.5 h-3.5" /> },
    { id: 'gpa', label: '5.0 GPA & CGPA', icon: <Calculator className="w-3.5 h-3.5" /> },
    { id: 'flashcards', label: 'Flashcards', icon: <Layers className="w-3.5 h-3.5" /> },
    { id: 'timetable', label: 'Timetable & Countdowns', icon: <CalendarDays className="w-3.5 h-3.5" /> },
    { id: 'insights', label: 'Progress & Insights', icon: <BarChart3 className="w-3.5 h-3.5" /> },
  ];

  return (
    <div className="space-y-5 sm:space-y-6">
      <div
        role="tablist"
        aria-label="Study Hub tools"
        className="bg-white dark:bg-[#121C16] border border-slate-200/90 dark:border-[#24342B] rounded-2xl p-1.5 flex items-center gap-1 overflow-x-auto no-scrollbar"
      >
        {tabs.map((t) => {
          const active = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => onChangeTab(t.id)}
              className={`inline-flex items-center gap-2 min-h-[40px] px-4 py-2 text-[13px] rounded-xl transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#1B5832] text-white font-semibold'
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-50 dark:hover:bg-[#1A2920] font-medium'
              }`}
            >
              <span className={active ? 'text-white' : 'text-slate-400 dark:text-slate-500'}>{t.icon}</span>
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {activeTab === 'cbt' && (
        <CbtSimulatorSection
          courseCode={courseCode}
          courseTitle={courseTitle}
          collegeId={collegeId}
          level={level}
          enrollments={enrollments}
          attempts={cbtAttempts}
          onGenerateQuiz={onGenerateCbt}
          onSaveAttempt={onSaveCbtAttempt}
          onDeleteAttempt={onDeleteCbtAttempt}
          onStudyTopic={onStudyTopicInTeachings}
        />
      )}

      {activeTab === 'gpa' && (
        <GpaCalculatorSection
          enrollments={enrollments}
          records={gpaRecords}
          onSaveRecord={onSaveGpaRecord}
          onDeleteRecord={onDeleteGpaRecord}
        />
      )}

      {activeTab === 'flashcards' && (
        <FlashcardsSection
          courseCode={courseCode}
          courseTitle={courseTitle}
          level={level}
          enrollments={enrollments}
          lectures={lectures}
          decks={flashcardDecks}
          onGenerateFlashcards={onGenerateFlashcards}
          onSaveDeck={onSaveFlashcardDeck}
          onUpdateMasteredCount={onUpdateFlashcardMastered}
          onDeleteDeck={onDeleteFlashcardDeck}
        />
      )}

      {activeTab === 'timetable' && (
        <TimetableSection
          enrollments={enrollments}
          assignments={assignments}
          items={timetableItems}
          onAddItem={onAddTimetableItem}
          onDeleteItem={onDeleteTimetableItem}
        />
      )}

      {activeTab === 'insights' && (
        <StudyInsightsSection
          currentStreak={currentStreak}
          enrollments={enrollments}
          lectures={lectures}
          cbtAttempts={cbtAttempts}
          flashcardDecks={flashcardDecks}
          assignments={assignments}
          onStudyModule={onStudyTopicInTeachings}
          onPracticeCbt={onPracticeCbt}
        />
      )}
    </div>
  );
};
