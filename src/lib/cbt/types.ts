export type DepartmentType = "CSC" | "IFT" | "LIS" | "MAC" | "TCS";
export type LevelType = "100" | "200" | "300" | "400";
export type SemesterType = "harmattan" | "rain" | "all";
export type Difficulty = "easy" | "medium" | "hard";
export type AttemptMode = "exam" | "practice";
export type QuestionKind = "mcq" | "fill_gap" | "theory" | "application" | "ordering";
export type StudentAnswerValue = number | string | number[];

export const QUESTION_KIND_LABELS: Record<QuestionKind, string> = {
  mcq: "Multiple Choice",
  fill_gap: "Fill in the Gap",
  theory: "Theory & Essay",
  application: "Computed Application",
  ordering: "Arrange in Order",
};

export const DEPARTMENTS: DepartmentType[] = ["CSC", "IFT", "LIS", "MAC", "TCS"];
export const LEVELS: LevelType[] = ["100", "200", "300", "400"];
export const SEMESTERS: { value: Exclude<SemesterType, "all">; label: string }[] = [
  { value: "harmattan", label: "Harmattan" },
  { value: "rain", label: "Rain" },
];

export interface CourseCatalogItem {
  code: string;
  slug: string;
  title: string;
  departments: DepartmentType[];
  level: LevelType;
  semester: SemesterType;
}

export interface CourseSummary extends CourseCatalogItem {
  questionCount: number;
  attemptCount: number;
  avgScore: number | null;
  topScore: number | null;
  topics: string[];
}

export interface StudentProfile {
  studentName: string;
  matricNo: string;
  department: DepartmentType;
  level: LevelType;
}

export interface StudentRecord extends StudentProfile {
  createdAt: number;
  updatedAt: number;
}

export interface QuestionEvaluation {
  score: number;
  status: "correct" | "partial" | "wrong" | "unanswered";
  feedback: string;
  matchedPoints?: string[];
  missingPoints?: string[];
}

export interface RubricConceptGroup {
  label: string;
  aliases: string[];
}

export interface QuestionRubric {
  type: Exclude<QuestionKind, "mcq">;
  acceptedAnswers?: string[];
  numericAnswer?: {
    value: number;
    tolerance: number;
    unitAliases?: string[];
  };
  conceptGroups?: RubricConceptGroup[];
  examplePool?: RubricConceptGroup[];
  minExamples?: number;
  minConceptsForFull?: number;
  correctOrder?: number[];
}

export interface AttemptHistoryItem {
  id: string;
  attemptToken?: string;
  courseCode: string;
  courseSlug: string;
  courseTitle: string;
  mode: AttemptMode;
  studentName: string;
  matricNo: string;
  department: DepartmentType;
  level: LevelType;
  questionCount: number;
  durationSeconds: number;
  startedAt: number;
  expiresAt: number | null;
  submittedAt: number | null;
  elapsedSeconds: number | null;
  correctCount: number | null;
  earnedMarks?: number | null;
  scorePercent: number | null;
  answers?: Record<string, StudentAnswerValue>;
  flagged?: number[];
}

export interface StudentRecordsResponse {
  student: StudentRecord | null;
  stats: {
    totalAttempts: number;
    completedExams: number;
    completedPractice: number;
    coursesAttempted: number;
    averageScore: number | null;
    bestScore: number | null;
  };
  attempts: AttemptHistoryItem[];
}

export interface QuestionPublic {
  id: number;
  courseCode: string;
  topic: string;
  difficulty: Difficulty;
  kind: QuestionKind;
  stem: string;
  options: string[];
  items?: string[];
  placeholder?: string;
  hint?: string;
}

export interface QuestionWithAnswer extends QuestionPublic {
  correctIndex: number;
  explanation: string | null;
  modelAnswer?: string;
  acceptedAnswers?: string[];
  correctOrder?: number[];
  rubric?: QuestionRubric;
}

export interface AttemptState {
  id: string;
  attemptToken?: string;
  courseCode: string;
  courseTitle: string;
  mode: AttemptMode;
  studentName: string;
  matricNo: string;
  department: DepartmentType;
  level: LevelType;
  questionCount: number;
  durationSeconds: number;
  startedAt: number;
  expiresAt: number | null;
  submittedAt: number | null;
  elapsedSeconds: number | null;
  correctCount: number | null;
  earnedMarks?: number | null;
  scorePercent: number | null;
  answers: Record<string, StudentAnswerValue>;
  flagged: number[];
  evaluations?: Record<string, QuestionEvaluation>;
  questions: (QuestionPublic | QuestionWithAnswer)[];
}

export interface AttemptResultSummary extends AttemptState {
  questions: QuestionWithAnswer[];
}
