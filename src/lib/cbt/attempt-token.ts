import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";

import { COURSE_BY_CODE } from "@/lib/cbt/courses";
import {
  getQuestionsByIds,
  sampleQuestionsForAttempt,
  toPublicQuestion,
  toQuestionWithAnswer,
} from "@/lib/cbt/question-bank";
import { gradeQuestionAnswer } from "@/lib/cbt/semantic-grader";
import type {
  AttemptMode,
  AttemptResultSummary,
  AttemptState,
  DepartmentType,
  Difficulty,
  LevelType,
  QuestionEvaluation,
  QuestionKind,
  StudentAnswerValue,
} from "@/lib/cbt/types";

export const ACTIVE_ATTEMPT_COOKIE = "cissa_active_attempt";

const SIGNING_SECRET =
  process.env.ATTEMPT_SIGNING_SECRET || "cissa-bit-cbt-stateless-v1-secret";

export interface SignedAttemptPayload {
  id: string;
  courseCode: string;
  mode: AttemptMode;
  studentName: string;
  matricNo: string;
  department: DepartmentType;
  level: LevelType;
  questionIds: number[];
  durationSeconds: number;
  startedAt: number;
  expiresAt: number | null;
  answers?: Record<string, StudentAnswerValue>;
  flagged?: number[];
  submittedAt?: number | null;
  elapsedSeconds?: number | null;
  correctCount?: number | null;
  earnedMarks?: number | null;
  scorePercent?: number | null;
}

export function createCookieSafeToken(payload: SignedAttemptPayload, fullToken: string): string {
  if (fullToken.length <= 3600) return fullToken;
  const slimPayload: SignedAttemptPayload = {
    ...payload,
    answers: undefined,
  };
  return signAttemptPayload(slimPayload);
}

export function signAttemptPayload(payload: SignedAttemptPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), "utf8").toString("base64url");
  const sig = createHmac("sha256", SIGNING_SECRET).update(encoded).digest("base64url");
  return `${encoded}.${sig}`;
}

export function verifyAttemptToken(token: string | undefined | null): SignedAttemptPayload | null {
  if (!token || !token.includes(".")) return null;
  const dot = token.indexOf(".");
  const encoded = token.slice(0, dot);
  const sig = token.slice(dot + 1);
  if (!encoded || !sig) return null;

  const expected = createHmac("sha256", SIGNING_SECRET).update(encoded).digest("base64url");
  const sigBuf = Buffer.from(sig);
  const expBuf = Buffer.from(expected);
  if (sigBuf.length !== expBuf.length || !timingSafeEqual(sigBuf, expBuf)) {
    return null;
  }

  try {
    return JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SignedAttemptPayload;
  } catch {
    return null;
  }
}

export interface CreateStatelessAttemptInput {
  courseCode: string;
  mode: AttemptMode;
  questionCount: number;
  durationMinutes: number;
  topic?: string;
  difficulty?: Difficulty | "";
  questionKind?: QuestionKind | "";
  studentName: string;
  matricNo: string;
  department: DepartmentType;
  level: LevelType;
}

export function createStatelessAttempt(input: CreateStatelessAttemptInput): {
  attempt: AttemptState;
  token: string;
  payload: SignedAttemptPayload;
} {
  const selected = sampleQuestionsForAttempt(
    input.courseCode,
    input.questionCount,
    input.topic,
    input.difficulty,
    input.questionKind,
  );

  const actualCount = selected.length;
  const durationSeconds = Math.max(60, Math.min(180 * 60, input.durationMinutes * 60));
  const startedAt = Date.now();
  const expiresAt = input.mode === "exam" ? startedAt + durationSeconds * 1000 : null;
  const id = randomUUID();
  const normalizedMatric = input.matricNo.trim().toUpperCase();
  const cleanName = input.studentName.trim();

  const payload: SignedAttemptPayload = {
    id,
    courseCode: input.courseCode,
    mode: input.mode,
    studentName: cleanName,
    matricNo: normalizedMatric,
    department: input.department,
    level: input.level,
    questionIds: selected.map((q) => q.id),
    durationSeconds,
    startedAt,
    expiresAt,
    answers: {},
    flagged: [],
    submittedAt: null,
    elapsedSeconds: null,
    correctCount: null,
    scorePercent: null,
  };

  const token = signAttemptPayload(payload);
  const courseTitle = COURSE_BY_CODE.get(input.courseCode)?.title ?? input.courseCode;

  const attempt: AttemptState = {
    id,
    attemptToken: token,
    courseCode: input.courseCode,
    courseTitle,
    mode: input.mode,
    studentName: cleanName,
    matricNo: normalizedMatric,
    department: input.department,
    level: input.level,
    questionCount: actualCount,
    durationSeconds,
    startedAt,
    expiresAt,
    submittedAt: null,
    elapsedSeconds: null,
    correctCount: null,
    scorePercent: null,
    answers: {},
    flagged: [],
    questions:
      input.mode === "practice"
        ? selected.map(toQuestionWithAnswer)
        : selected.map(toPublicQuestion),
  };

  return { attempt, token, payload };
}

export function hydrateAttemptFromPayload(
  payload: SignedAttemptPayload,
  token?: string,
): AttemptState {
  const questions = getQuestionsByIds(payload.questionIds);
  const revealAnswers = payload.mode === "practice" || payload.submittedAt != null;
  const courseTitle = COURSE_BY_CODE.get(payload.courseCode)?.title ?? payload.courseCode;

  return {
    id: payload.id,
    attemptToken: token,
    courseCode: payload.courseCode,
    courseTitle,
    mode: payload.mode,
    studentName: payload.studentName,
    matricNo: payload.matricNo,
    department: payload.department,
    level: payload.level,
    questionCount: questions.length,
    durationSeconds: payload.durationSeconds,
    startedAt: payload.startedAt,
    expiresAt: payload.expiresAt,
    submittedAt: payload.submittedAt ?? null,
    elapsedSeconds: payload.elapsedSeconds ?? null,
    correctCount: payload.correctCount ?? null,
    earnedMarks: payload.earnedMarks ?? null,
    scorePercent: payload.scorePercent ?? null,
    answers: payload.answers ?? {},
    flagged: payload.flagged ?? [],
    questions: revealAnswers
      ? questions.map(toQuestionWithAnswer)
      : questions.map(toPublicQuestion),
  };
}

export function gradeStatelessAttempt(
  payload: SignedAttemptPayload,
  answers: Record<string, StudentAnswerValue>,
  flagged: number[],
): { result: AttemptResultSummary; updatedPayload: SignedAttemptPayload; token: string } {
  const questions = getQuestionsByIds(payload.questionIds);
  const now = Date.now();
  const rawElapsed = Math.max(1, Math.round((now - payload.startedAt) / 1000));
  const elapsedSeconds =
    payload.submittedAt != null && payload.elapsedSeconds != null
      ? payload.elapsedSeconds
      : payload.mode === "exam"
        ? Math.min(payload.durationSeconds, rawElapsed)
        : rawElapsed;

  const evaluations: Record<string, QuestionEvaluation> = {};
  let totalScore = 0;
  let correctCount = 0;

  for (const q of questions) {
    const ev = gradeQuestionAnswer(q, answers[String(q.id)]);
    evaluations[String(q.id)] = ev;
    totalScore += ev.score;
    if (ev.status === "correct") {
      correctCount += 1;
    }
  }

  const earnedMarks = Number(totalScore.toFixed(2));
  const scorePercent =
    questions.length > 0
      ? Math.round((totalScore / questions.length) * 1000) / 10
      : 0;

  const updatedPayload: SignedAttemptPayload = {
    ...payload,
    answers,
    flagged,
    submittedAt: payload.submittedAt ?? now,
    elapsedSeconds,
    correctCount,
    earnedMarks,
    scorePercent,
  };

  const token = signAttemptPayload(updatedPayload);
  const courseTitle = COURSE_BY_CODE.get(payload.courseCode)?.title ?? payload.courseCode;

  const result: AttemptResultSummary = {
    id: updatedPayload.id,
    attemptToken: token,
    courseCode: updatedPayload.courseCode,
    courseTitle,
    mode: updatedPayload.mode,
    studentName: updatedPayload.studentName,
    matricNo: updatedPayload.matricNo,
    department: updatedPayload.department,
    level: updatedPayload.level,
    questionCount: questions.length,
    durationSeconds: updatedPayload.durationSeconds,
    startedAt: updatedPayload.startedAt,
    expiresAt: updatedPayload.expiresAt,
    submittedAt: updatedPayload.submittedAt ?? now,
    elapsedSeconds,
    correctCount,
    earnedMarks,
    scorePercent,
    answers,
    flagged,
    evaluations,
    questions: questions.map(toQuestionWithAnswer),
  };

  return { result, updatedPayload, token };
}
