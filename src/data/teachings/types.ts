export interface BuiltInWorkedExample {
  title: string;
  problem: string;
  solution: string;
}

export interface BuiltInPracticeQuestion {
  question: string;
  answer: string;
}

export interface ModuleSeed {
  summary: string;
  learningObjectives: string[];
  coreTeaching: string;
  keyFormulasOrRules: string[];
  workedExamples: BuiltInWorkedExample[];
  examPitfalls: string[];
  practiceQuestions: BuiltInPracticeQuestion[];
  quickCheck?: BuiltInPracticeQuestion;
  nigerianContext: string;
}

export interface BuiltInModuleTeaching {
  courseCode: string;
  moduleIndex: number;
  topic: string;
  summary: string;
  learningObjectives: string[];
  coreTeaching: string;
  keyFormulasOrRules: string[];
  workedExamples: BuiltInWorkedExample[];
  examPitfalls: string[];
  practiceQuestions: BuiltInPracticeQuestion[];
  quickCheck: BuiltInPracticeQuestion;
  nigerianContext: string;
}
