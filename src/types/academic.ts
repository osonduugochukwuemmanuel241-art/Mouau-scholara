import type { Timestamp } from 'firebase/firestore';

export type AcademicLevel =
  | '100 Level'
  | '200 Level'
  | '300 Level'
  | '400 Level'
  | '500 Level'
  | '600 Level (DVM)'
  | 'Postgraduate';

export type SemesterName = 'First Semester' | 'Second Semester';

export type OutputMode =
  | 'Step-by-Step Solution'
  | 'Concept & Lecture Explainer'
  | 'Code & Lab Implementation'
  | 'Essay & Case Brief'
  | 'Exam Practice Generator';

export type AssignmentStatus = 'pending' | 'solved' | 'submitted';

export interface StudentProfile {
  uid: string;
  email: string;
  fullName: string;
  matricNumber?: string;
  collegeId: string;
  department: string;
  level: AcademicLevel;
  semester: SemesterName;
  currentStreak?: number;
  longestStreak?: number;
  lastStudyDate?: string;
  totalStudyDays?: number;
  cyberTrackEnabled?: boolean;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface CourseEnrollment {
  id: string;
  studentId: string;
  courseCode: string;
  courseTitle: string;
  collegeId: string;
  department: string;
  level: string;
  units: number;
  createdAt?: Timestamp | unknown;
}

export interface AttachmentData {
  name: string;
  mimeType: string;
  data: string;
  previewUrl?: string;
}

export interface KeyConcept {
  name: string;
  formulaOrRule: string;
  explanation: string;
}

export interface AcademicSolution {
  title: string;
  finalAnswer: string;
  stepByStep: string;
  keyConcepts: KeyConcept[];
  verificationChecklist: string[];
}

export interface StudentAssignment {
  id: string;
  studentId: string;
  courseCode: string;
  courseTitle: string;
  collegeId: string;
  level: string;
  mode: OutputMode;
  title: string;
  question: string;
  dueDate: string;
  status: AssignmentStatus;
  finalAnswer: string;
  stepByStep: string;
  keyConcepts: KeyConcept[];
  verificationChecklist: string[];
  attachmentName?: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface FollowUpMessage {
  id: string;
  studentId: string;
  role: 'user' | 'tutor';
  text: string;
  createdAt?: Timestamp | unknown;
}

export interface PracticeQuestion {
  question: string;
  answer: string;
}

export interface GeneratedLecture {
  topic: string;
  overview: string;
  learningObjectives: string[];
  lectureNotes: string;
  workedExamples: string;
  practiceQuestions: PracticeQuestion[];
}

export interface CourseLecture {
  id: string;
  studentId: string;
  courseCode: string;
  courseTitle: string;
  collegeId: string;
  level: string;
  topic: string;
  overview: string;
  lectureNotes: string;
  workedExamples: string;
  learningObjectives: string[];
  practiceQuestions: PracticeQuestion[];
  createdAt?: Timestamp | unknown;
}

export interface CbtQuestion {
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  topicTag: string;
}

export interface CbtAttempt {
  id: string;
  studentId: string;
  courseCode: string;
  courseTitle: string;
  topic: string;
  totalQuestions: number;
  correctCount: number;
  scorePercent: number;
  durationSeconds: number;
  weakTopics: string[];
  createdAt?: Timestamp | unknown;
}

export type LetterGrade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F';

export interface GpaCourseRow {
  courseCode: string;
  units: number;
  grade: LetterGrade;
  score: number;
}

export interface GpaRecord {
  id: string;
  studentId: string;
  semesterLabel: string;
  gpa: number;
  totalUnits: number;
  totalPoints: number;
  courses: GpaCourseRow[];
  createdAt?: Timestamp | unknown;
}

export interface FlashcardItem {
  front: string;
  back: string;
}

export interface FlashcardDeck {
  id: string;
  studentId: string;
  courseCode: string;
  courseTitle: string;
  topic: string;
  cards: FlashcardItem[];
  masteredCount: number;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface TimetableItem {
  id: string;
  studentId: string;
  kind: 'class' | 'exam';
  courseCode: string;
  title: string;
  dayOfWeek: string;
  startTime: string;
  endTime: string;
  examDate: string;
  venue: string;
  slotType: string;
  createdAt?: Timestamp | unknown;
}

export type CyberDifficulty = 'Fundamental' | 'Easy' | 'Medium' | 'Hard';
export type CyberTrackId = 'pre-security' | 'web-pentest' | 'network-redteam' | 'soc-forensics';

export interface CyberTaskPublic {
  taskId: string;
  title: string;
  briefing: string;
  questionPrompt: string;
  answerFormat: string;
  hint: string;
  xp: number;
}

export interface CyberRoomPublic {
  id: string;
  kind: 'room';
  trackId: CyberTrackId;
  title: string;
  subtitle: string;
  difficulty: CyberDifficulty;
  estimatedMinutes: number;
  targetIp: string;
  os: 'Linux' | 'Web App' | 'Network' | 'SOC Telemetry';
  skills: string[];
  coverImage: string;
  remediationSummary: string;
  tasks: CyberTaskPublic[];
}

export interface CyberMachinePublic {
  id: string;
  kind: 'machine';
  trackId: CyberTrackId;
  title: string;
  subtitle: string;
  difficulty: CyberDifficulty;
  os: 'Linux' | 'Web App';
  targetIp: string;
  userXp: number;
  rootXp: number;
  skills: string[];
  coverImage: string;
  briefing: string;
  methodologyChecklist: string[];
  hints: {
    recon: string;
    foothold: string;
    privesc: string;
  };
  remediationSummary: string;
}

export interface CyberProgress {
  id: string;
  studentId: string;
  itemId: string;
  kind: 'room' | 'machine';
  completedTasks: string[];
  userFlagCaptured: boolean;
  rootFlagCaptured: boolean;
  xpEarned: number;
  notes: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface CyberPublicProfile {
  id: string;
  uid: string;
  handle: string;
  rankTitle: string;
  xp: number;
  roomsSolved: number;
  machinesSolved: number;
  isPublic: boolean;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface CyberTerminalSessionState {
  targetId: string;
  targetIp: string;
  hostContext: 'attackbox' | 'target-user' | 'target-root';
  cwd: string;
  username: string;
  hostname: string;
  discoveredPorts: number[];
  unlockedPaths: string[];
}

export interface AttendanceSession {
  id: string;
  studentId: string;
  courseCode: string;
  courseTitle: string;
  venue: string;
  lecturerName: string;
  rotationSeconds: number;
  isOpen: boolean;
  attendeeCount: number;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface AttendanceRecord {
  id: string;
  studentId: string;
  sessionId: string;
  attendeeName: string;
  matricNumber: string;
  department: string;
  level: string;
  email: string;
  checkedInAtMs: number;
  createdAt?: Timestamp | unknown;
}

export interface AttendanceAdmin {
  id: string;
  email: string;
  note: string;
  addedByUid: string;
  addedByEmail: string;
  createdAt?: Timestamp | unknown;
}

export interface SavedLectureHall {
  id: string;
  name: string;
  collegeOrZone: string;
  lat: number;
  lng: number;
  defaultRadiusMeters: number;
  scannedByUid: string;
  scannedByEmail: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface RegisteredUserEntry {
  id: string;
  uid: string;
  email: string;
  fullName: string;
  department: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export type UserPortalRole = 'student' | 'course_rep';

export interface CourseRepGateConfig {
  accessSecret: string;
  periodSeconds: number;
  grantHours: number;
  secretVersion: number;
  updatedByEmail: string;
  updatedAt?: Timestamp | unknown;
}

export interface CourseRepSettings {
  periodSeconds: number;
  grantHours: number;
  secretVersion: number;
  updatedAt?: Timestamp | unknown;
}

export interface RegisteredCourseRep {
  id: string;
  repKey: string;
  matricNumber: string;
  fullName: string;
  normalizedName: string;
  email?: string;
  isActive: boolean;
  createdByEmail: string;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface CourseRepVerification {
  id: string;
  uid: string;
  email: string;
  fullName: string;
  matricNumber: string;
  repKey: string;
  photoHash: string;
  cameraVerified: boolean;
  verifiedCode: string;
  secretVersion: number;
  grantHours: number;
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export type NoteAttachmentKind = 'none' | 'pdf' | 'image';

export interface SchoolNote {
  id: string;
  noteId: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  weekOrTopic: string;
  department: string;
  level: string;
  content: string;
  resourceUrl: string;
  attachmentKind?: NoteAttachmentKind;
  attachmentName?: string;
  attachmentMimeType?: string;
  attachmentSize?: number;
  attachmentChunkCount?: number;
  isPublished: boolean;
  uploadedByUid: string;
  uploadedByName: string;
  uploadedByRole: 'Course Rep' | 'Coordinator';
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface SchoolAssignment {
  id: string;
  assignmentId: string;
  courseCode: string;
  courseTitle: string;
  title: string;
  instructions: string;
  dueDate: string;
  department: string;
  level: string;
  resourceUrl: string;
  isPublished: boolean;
  uploadedByUid: string;
  uploadedByName: string;
  uploadedByRole: 'Course Rep' | 'Coordinator';
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export type AnnouncementCategory = 'general' | 'venue' | 'reschedule' | 'poll';

export interface ClassAnnouncement {
  id: string;
  announcementId: string;
  category: AnnouncementCategory;
  courseCode: string;
  title: string;
  body: string;
  department: string;
  level: string;
  isPinned: boolean;
  isPublished: boolean;
  pollOptions: string[];
  pollClosed: boolean;
  createdByUid: string;
  createdByName: string;
  createdByRole: 'Course Rep' | 'Coordinator';
  createdAt?: Timestamp | unknown;
  updatedAt?: Timestamp | unknown;
}

export interface AnnouncementVote {
  id: string;
  announcementId: string;
  voterUid: string;
  optionIndex: number;
  updatedAt?: Timestamp | unknown;
}

