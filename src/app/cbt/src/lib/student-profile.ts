import { toCourseSlug } from "./courses";
import type {
  AttemptHistoryItem,
  AttemptState,
  DepartmentType,
  LevelType,
  StudentProfile,
  StudentRecord,
  StudentRecordsResponse,
} from "./types";

const PROFILE_STORAGE_KEY = "cissa_cbt_student_profile_v1";
const STUDENTS_STORAGE_KEY = "cissa_cbt_students_v1";
const ATTEMPTS_STORAGE_KEY = "cissa_cbt_attempts_v1";

export const DEFAULT_PROFILE: StudentProfile = {
  studentName: "",
  matricNo: "",
  department: "CSC",
  level: "100",
};

export function loadStudentProfile(): StudentProfile {
  if (typeof window === "undefined") return DEFAULT_PROFILE;
  try {
    const raw = window.localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<StudentProfile>;
    return {
      studentName: parsed.studentName ?? "",
      matricNo: parsed.matricNo ?? "",
      department: (parsed.department as DepartmentType) || "CSC",
      level: (parsed.level as LevelType) || "100",
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

function loadStudentsMap(): Record<string, StudentRecord> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(STUDENTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Record<string, StudentRecord>) : {};
  } catch {
    return {};
  }
}

function loadAllAttempts(): AttemptHistoryItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(ATTEMPTS_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as AttemptHistoryItem[]) : [];
  } catch {
    return [];
  }
}

export function saveStudentProfile(profile: StudentProfile): void {
  if (typeof window === "undefined") return;
  try {
    const normalizedMatric = profile.matricNo.trim().toUpperCase();
    const cleanProfile: StudentProfile = {
      ...profile,
      studentName: profile.studentName.trim(),
      matricNo: normalizedMatric,
    };
    window.localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(cleanProfile));

    if (normalizedMatric.length >= 2) {
      const students = loadStudentsMap();
      const existing = students[normalizedMatric];
      const now = Date.now();
      students[normalizedMatric] = {
        ...cleanProfile,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now,
      };
      window.localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
    }

    window.dispatchEvent(new CustomEvent("cissa-profile-updated", { detail: cleanProfile }));
  } catch {
    // ignore storage errors
  }
}

export function saveAttemptRecord(attempt: AttemptState): void {
  if (typeof window === "undefined") return;
  try {
    const matricNo = attempt.matricNo.trim().toUpperCase();
    const item: AttemptHistoryItem = {
      id: attempt.id,
      attemptToken: attempt.attemptToken,
      courseCode: attempt.courseCode,
      courseSlug: toCourseSlug(attempt.courseCode),
      courseTitle: attempt.courseTitle,
      mode: attempt.mode,
      studentName: attempt.studentName,
      matricNo,
      department: attempt.department,
      level: attempt.level,
      questionCount: attempt.questionCount,
      durationSeconds: attempt.durationSeconds,
      startedAt: attempt.startedAt,
      expiresAt: attempt.expiresAt,
      submittedAt: attempt.submittedAt,
      elapsedSeconds: attempt.elapsedSeconds,
      correctCount: attempt.correctCount,
      earnedMarks: attempt.earnedMarks ?? null,
      scorePercent: attempt.scorePercent,
      answers: attempt.answers,
      flagged: attempt.flagged,
    };

    const list = loadAllAttempts();
    const idx = list.findIndex((a) => a.id === item.id);
    if (idx >= 0) {
      list[idx] = { ...list[idx], ...item, attemptToken: item.attemptToken ?? list[idx].attemptToken };
    } else {
      list.unshift(item);
    }

    window.localStorage.setItem(ATTEMPTS_STORAGE_KEY, JSON.stringify(list.slice(0, 200)));

    if (matricNo.length >= 2) {
      const students = loadStudentsMap();
      const existing = students[matricNo];
      const now = Date.now();
      students[matricNo] = {
        studentName: attempt.studentName,
        matricNo,
        department: attempt.department,
        level: attempt.level,
        createdAt: existing?.createdAt ?? attempt.startedAt,
        updatedAt: now,
      };
      window.localStorage.setItem(STUDENTS_STORAGE_KEY, JSON.stringify(students));
    }
  } catch {
    // ignore storage errors
  }
}

export function getAttemptRecordById(id: string): AttemptHistoryItem | null {
  const list = loadAllAttempts();
  return list.find((a) => a.id === id) ?? null;
}

export function getLocalStudentRecords(matricNo: string): StudentRecordsResponse {
  const cleanMatric = matricNo.trim().toUpperCase();
  const students = loadStudentsMap();
  const attempts = loadAllAttempts()
    .filter((a) => a.matricNo === cleanMatric)
    .sort((a, b) => b.startedAt - a.startedAt);

  const completed = attempts.filter((a) => a.submittedAt !== null && a.scorePercent !== null);
  const completedExams = completed.filter((a) => a.mode === "exam").length;
  const completedPractice = completed.filter((a) => a.mode === "practice").length;
  const coursesAttempted = new Set(attempts.map((a) => a.courseCode)).size;

  const scores = completed.map((a) => a.scorePercent as number);
  const averageScore =
    scores.length > 0
      ? Math.round((scores.reduce((acc, s) => acc + s, 0) / scores.length) * 10) / 10
      : null;
  const bestScore = scores.length > 0 ? Math.max(...scores) : null;

  let student: StudentRecord | null = students[cleanMatric] ?? null;
  if (!student && attempts.length > 0) {
    const latest = attempts[0];
    student = {
      studentName: latest.studentName,
      matricNo: cleanMatric,
      department: latest.department,
      level: latest.level,
      createdAt: latest.startedAt,
      updatedAt: latest.submittedAt ?? latest.startedAt,
    };
  }

  return {
    student,
    stats: {
      totalAttempts: attempts.length,
      completedExams,
      completedPractice,
      coursesAttempted,
      averageScore,
      bestScore,
    },
    attempts,
  };
}

export function formatDuration(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const h = Math.floor(safe / 3600);
  const m = Math.floor((safe % 3600) / 60);
  const s = safe % 60;
  if (h > 0) {
    return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatTimeShort(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds));
  const m = Math.floor(safe / 60);
  const s = safe % 60;
  if (m === 0) return `${s}s`;
  return `${m}m ${s}s`;
}
