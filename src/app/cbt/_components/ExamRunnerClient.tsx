"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flag,
  GripVertical,
  LayoutGrid,
  Send,
  Sparkles,
  X,
  XCircle,
} from "lucide-react";

import { gradeQuestionAnswer } from "@/lib/cbt/semantic-grader";
import { formatDuration, saveAttemptRecord } from "@/lib/cbt/student-profile";
import {
  QUESTION_KIND_LABELS,
  type AttemptResultSummary,
  type AttemptState,
  type QuestionKind,
  type QuestionWithAnswer,
  type StudentAnswerValue,
} from "@/lib/cbt/types";

interface ExamRunnerClientProps {
  initialAttempt: AttemptState;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

const KIND_BADGE_STYLES: Record<QuestionKind, string> = {
  mcq: "bg-primary/10 text-primary border border-primary/20",
  fill_gap: "bg-amber-500/15 text-amber-800 border border-amber-500/30",
  theory: "bg-teal-500/15 text-teal-800 border border-teal-500/30",
  application: "bg-sky-500/15 text-sky-800 border border-sky-500/30",
  ordering: "bg-orange-500/15 text-orange-800 border border-orange-500/30",
};

function isAnswerProvided(val: StudentAnswerValue | undefined): boolean {
  if (typeof val === "number") return true;
  if (typeof val === "string") return val.trim().length > 0;
  if (Array.isArray(val)) return val.length > 0;
  return false;
}

export default function ExamRunnerClient({ initialAttempt }: ExamRunnerClientProps) {
  const router = useRouter();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, StudentAnswerValue>>(
    initialAttempt.answers,
  );
  const [flagged, setFlagged] = useState<number[]>(initialAttempt.flagged);
  const [practiceCheckedIds, setPracticeCheckedIds] = useState<Record<string, boolean>>({});
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [remainingSeconds, setRemainingSeconds] = useState<number>(() => {
    if (!initialAttempt.expiresAt) return 0;
    return Math.max(0, Math.floor((initialAttempt.expiresAt - Date.now()) / 1000));
  });
  const [saveState, setSaveState] = useState<"saved" | "saving" | "error">("saved");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [navigatorOpen, setNavigatorOpen] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const submittedOnceRef = useRef(false);
  const tokenRef = useRef(initialAttempt.attemptToken);
  const answersRef = useRef(answers);
  const flaggedRef = useRef(flagged);
  answersRef.current = answers;
  flaggedRef.current = flagged;

  useEffect(() => {
    saveAttemptRecord(initialAttempt);
    if (initialAttempt.submittedAt !== null) {
      router.replace(`/cbt/attempt/${initialAttempt.id}/result`);
    }
  }, [initialAttempt, router]);

  const submitAttemptNow = useCallback(async () => {
    if (submittedOnceRef.current) return;
    submittedOnceRef.current = true;
    setSubmitting(true);
    setConfirmOpen(false);
    try {
      const res = await fetch(`/api/cbt/attempts/${initialAttempt.id}/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          attemptToken: tokenRef.current,
          answers: answersRef.current,
          flagged: flaggedRef.current,
        }),
      });
      const data = (await res.json().catch(() => ({}))) as { result?: AttemptResultSummary };
      if (!res.ok || !data.result) {
        submittedOnceRef.current = false;
        setSubmitting(false);
        return;
      }
      saveAttemptRecord(data.result);
      router.replace(`/cbt/attempt/${initialAttempt.id}/result`);
    } catch {
      submittedOnceRef.current = false;
      setSubmitting(false);
    }
  }, [initialAttempt.id, router]);

  // Countdown timer for exam mode
  useEffect(() => {
    if (initialAttempt.mode !== "exam" || !initialAttempt.expiresAt) return;

    const tick = () => {
      const left = Math.max(0, Math.floor((initialAttempt.expiresAt! - Date.now()) / 1000));
      setRemainingSeconds(left);
      if (left <= 0 && !submittedOnceRef.current) {
        void submitAttemptNow();
      }
    };

    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [initialAttempt.expiresAt, initialAttempt.mode, submitAttemptNow]);

  // Debounced auto-save to localStorage and signed cookie
  const saveTimerRef = useRef<number | null>(null);
  const persistProgress = useCallback(
    (nextAnswers: Record<string, StudentAnswerValue>, nextFlagged: number[]) => {
      saveAttemptRecord({
        ...initialAttempt,
        attemptToken: tokenRef.current,
        answers: nextAnswers,
        flagged: nextFlagged,
      });
      setSaveState("saving");
      if (saveTimerRef.current) window.clearTimeout(saveTimerRef.current);
      saveTimerRef.current = window.setTimeout(async () => {
        try {
          const res = await fetch(`/api/cbt/attempts/${initialAttempt.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              attemptToken: tokenRef.current,
              answers: nextAnswers,
              flagged: nextFlagged,
            }),
          });
          const data = (await res.json().catch(() => ({}))) as { attemptToken?: string };
          if (res.ok && data.attemptToken) {
            tokenRef.current = data.attemptToken;
          }
          setSaveState(res.ok ? "saved" : "error");
        } catch {
          setSaveState("error");
        }
      }, 350);
    },
    [initialAttempt],
  );

  const currentQuestion = initialAttempt.questions[currentIndex];
  const answeredCount = useMemo(
    () =>
      initialAttempt.questions.filter((q) => isAnswerProvided(answers[String(q.id)])).length,
    [answers, initialAttempt.questions],
  );
  const totalCount = initialAttempt.questions.length;
  const unansweredCount = totalCount - answeredCount;

  const updateAnswer = useCallback(
    (value: StudentAnswerValue | undefined) => {
      if (!currentQuestion || submitting) return;
      const key = String(currentQuestion.id);
      const nextAnswers = { ...answersRef.current };
      if (value === undefined || (typeof value === "string" && value === "")) {
        delete nextAnswers[key];
      } else {
        nextAnswers[key] = value;
      }
      setAnswers(nextAnswers);
      setPracticeCheckedIds((prev) => {
        if (!prev[key]) return prev;
        const copy = { ...prev };
        delete copy[key];
        return copy;
      });
      persistProgress(nextAnswers, flaggedRef.current);
    },
    [currentQuestion, persistProgress, submitting],
  );

  const selectOption = useCallback(
    (optionIndex: number) => {
      if (!currentQuestion || currentQuestion.kind !== "mcq" || submitting) return;
      updateAnswer(optionIndex);
    },
    [currentQuestion, submitting, updateAnswer],
  );

  const toggleFlag = useCallback(() => {
    if (!currentQuestion || submitting) return;
    const qId = currentQuestion.id;
    const exists = flaggedRef.current.includes(qId);
    const nextFlagged = exists
      ? flaggedRef.current.filter((id) => id !== qId)
      : [...flaggedRef.current, qId];
    setFlagged(nextFlagged);
    persistProgress(answersRef.current, nextFlagged);
  }, [currentQuestion, persistProgress, submitting]);

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (confirmOpen || submitting) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;

      const key = e.key.toLowerCase();
      if (key === "arrowright" || key === "n") {
        setCurrentIndex((i) => Math.min(totalCount - 1, i + 1));
      } else if (key === "arrowleft" || key === "p") {
        setCurrentIndex((i) => Math.max(0, i - 1));
      } else if (key === "f") {
        toggleFlag();
      } else if (key === "1" || key === "a") {
        selectOption(0);
      } else if (key === "2" || key === "b") {
        selectOption(1);
      } else if (key === "3" || key === "c") {
        selectOption(2);
      } else if (key === "4" || key === "d") {
        selectOption(3);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [confirmOpen, selectOption, submitting, toggleFlag, totalCount]);

  if (!currentQuestion) {
    return null;
  }

  const currentAnswer = answers[String(currentQuestion.id)];
  const selectedOption = typeof currentAnswer === "number" ? currentAnswer : undefined;
  const isFlagged = flagged.includes(currentQuestion.id);
  const isPractice = initialAttempt.mode === "practice";
  const practiceQuestion = isPractice ? (currentQuestion as QuestionWithAnswer) : null;
  const hasAnsweredCurrent = isAnswerProvided(currentAnswer);
  const isInteractiveChecked =
    currentQuestion.kind === "mcq"
      ? hasAnsweredCurrent
      : Boolean(practiceCheckedIds[String(currentQuestion.id)]);
  const practiceEvaluation =
    isPractice && practiceQuestion && isInteractiveChecked
      ? gradeQuestionAnswer(practiceQuestion, currentAnswer)
      : null;

  const orderingItems = currentQuestion.items ?? [];
  const currentOrderIndices: number[] =
    currentQuestion.kind === "ordering"
      ? Array.isArray(currentAnswer) && currentAnswer.length === orderingItems.length
        ? currentAnswer
        : orderingItems.map((_, idx) => idx)
      : [];

  const moveOrderItem = (pos: number, targetPos: number) => {
    if (
      targetPos < 0 ||
      targetPos >= currentOrderIndices.length ||
      pos === targetPos ||
      submitting
    ) {
      return;
    }
    const next = [...currentOrderIndices];
    const [moved] = next.splice(pos, 1);
    next.splice(targetPos, 0, moved);
    updateAnswer(next);
  };

  const isLowTime = initialAttempt.mode === "exam" && remainingSeconds <= 300;
  const isCriticalTime = initialAttempt.mode === "exam" && remainingSeconds <= 60;
  const progressPercent = totalCount > 0 ? Math.round((answeredCount / totalCount) * 100) : 0;

  return (
    <div className="min-h-screen pb-24 lg:pb-16">
      {/* Sticky Exam Top Bar */}
      <header className="sticky top-0 z-30 border-b border-base-300 bg-base-100/95 shadow-xs backdrop-blur-xl">
        <div className="container mx-auto flex max-w-7xl items-center justify-between gap-2 sm:gap-3 px-3 py-2.5 sm:px-4 sm:py-3">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5 sm:gap-2">
              <span className="text-sm sm:text-lg font-bold text-base-content truncate">
                {initialAttempt.courseCode}
              </span>
              <span
                className={`rounded-full px-2 sm:px-2.5 py-0.5 text-[0.65rem] sm:text-[0.68rem] font-bold uppercase shrink-0 ${
                  isPractice
                    ? "bg-teal-500/15 text-teal-800"
                    : "bg-primary/10 text-primary"
                }`}
              >
                {isPractice ? "Practice" : "Exam"}
              </span>
              <span className="hidden sm:inline text-xs text-base-content/55">
                {saveState === "saving"
                  ? "Saving..."
                  : saveState === "error"
                    ? "Retry saving..."
                    : "Saved"}
              </span>
            </div>
            <p className="truncate text-[11px] sm:text-xs text-base-content/65">
              {initialAttempt.studentName} ({initialAttempt.matricNo})
            </p>
          </div>

          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setNavigatorOpen(true)}
              aria-label="Open question navigator"
              className="inline-flex h-9 items-center gap-1.5 rounded-full border border-base-300 bg-base-100 px-2.5 text-xs font-semibold text-base-content hover:bg-base-200 lg:hidden"
            >
              <LayoutGrid className="h-3.5 w-3.5 text-primary" />
              <span>
                {answeredCount}/{totalCount}
              </span>
            </button>

            {initialAttempt.mode === "exam" ? (
              <div
                className={`inline-flex h-9 sm:h-auto items-center gap-1.5 sm:gap-2 rounded-full border px-2.5 sm:px-4 py-1 sm:py-1.5 font-mono text-xs sm:text-base font-bold ${
                  isCriticalTime
                    ? "border-error bg-error/10 text-error animate-pulse"
                    : isLowTime
                      ? "border-amber-500 bg-amber-500/15 text-amber-900"
                      : "border-base-300 bg-base-200/70 text-base-content"
                }`}
              >
                <Clock className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                <span>{formatDuration(remainingSeconds)}</span>
              </div>
            ) : (
              <div className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-base-300 bg-base-200/60 px-3.5 py-1.5 text-xs font-semibold">
                <Sparkles className="h-3.5 w-3.5 text-primary" />
                <span>Untimed Practice</span>
              </div>
            )}

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              disabled={submitting}
              className="btn btn-primary btn-sm sm:btn-md h-9 min-h-9 sm:h-11 rounded-full px-3.5 sm:px-5 font-semibold"
            >
              <Send className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
              <span>{submitting ? "Grading..." : "Submit"}</span>
            </button>
          </div>
        </div>
        <div className="h-1 w-full bg-base-200">
          <div
            className="h-full bg-primary transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </header>

      <div className="container mx-auto max-w-7xl px-3 sm:px-4 pt-4 sm:pt-6">
        <div className="grid gap-6 lg:grid-cols-12">
          {/* Question Card */}
          <section className="lg:col-span-8 space-y-5">
            <div className="rounded-3xl border border-base-300/80 bg-base-100 p-4 sm:p-6 md:p-8 shadow-xs space-y-5 sm:space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                  <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-bold text-primary">
                    Question {currentIndex + 1} of {totalCount}
                  </span>
                  <span
                    className={`rounded-full px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-bold ${KIND_BADGE_STYLES[currentQuestion.kind]}`}
                  >
                    {QUESTION_KIND_LABELS[currentQuestion.kind]}
                  </span>
                  <span className="rounded-full bg-base-200 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-medium text-base-content/75">
                    {currentQuestion.topic}
                  </span>
                  <span className="rounded-full bg-base-200 px-2.5 sm:px-3 py-1 text-[11px] sm:text-xs font-medium capitalize text-base-content/70">
                    {currentQuestion.difficulty}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={toggleFlag}
                  className={`inline-flex min-h-9 items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-all ${
                    isFlagged
                      ? "border-amber-500 bg-amber-500/15 text-amber-900"
                      : "border-base-300 bg-base-100 text-base-content/70 hover:bg-base-200"
                  }`}
                >
                  <Flag className={`h-3.5 w-3.5 ${isFlagged ? "fill-amber-500 text-amber-600" : ""}`} />
                  <span>{isFlagged ? "Flagged" : "Flag"}</span>
                </button>
              </div>

              <h2 className="text-base sm:text-xl font-semibold leading-relaxed text-base-content">
                {currentQuestion.stem}
              </h2>

              {/* Question Body by Kind */}
              {currentQuestion.kind === "mcq" ? (
                <div className="space-y-3">
                  {currentQuestion.options.map((optionText, idx) => {
                    const isSelected = selectedOption === idx;
                    const showPracticeResult = isPractice && hasAnsweredCurrent && practiceQuestion;
                    const isCorrectOpt =
                      showPracticeResult && practiceQuestion.correctIndex === idx;
                    const isWrongSelected =
                      showPracticeResult && isSelected && practiceQuestion.correctIndex !== idx;

                    let styleClass =
                      "border-base-300 bg-base-100 hover:border-primary/50 hover:bg-base-200/40";
                    if (isCorrectOpt) {
                      styleClass = "border-success bg-success/10 text-base-content";
                    } else if (isWrongSelected) {
                      styleClass = "border-error bg-error/10 text-base-content";
                    } else if (isSelected) {
                      styleClass = "border-primary bg-primary/10 text-base-content shadow-xs";
                    }

                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => selectOption(idx)}
                        className={`flex min-h-13 w-full items-center gap-3 sm:gap-3.5 rounded-2xl border p-3.5 sm:p-4 text-left transition-all active:scale-[0.995] ${styleClass}`}
                      >
                        <span
                          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-xl text-xs font-bold ${
                            isCorrectOpt
                              ? "bg-success text-white"
                              : isWrongSelected
                                ? "bg-error text-white"
                                : isSelected
                                  ? "bg-primary text-white"
                                  : "bg-base-200 text-base-content/75"
                          }`}
                        >
                          {OPTION_LETTERS[idx] ?? idx + 1}
                        </span>
                        <span className="flex-1 text-sm sm:text-base font-medium leading-snug">
                          {optionText}
                        </span>
                        {isCorrectOpt ? (
                          <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                        ) : isWrongSelected ? (
                          <XCircle className="h-5 w-5 shrink-0 text-error" />
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              ) : currentQuestion.kind === "ordering" ? (
                <div className="space-y-3">
                  {currentQuestion.hint ? (
                    <p className="text-xs text-base-content/65">{currentQuestion.hint}</p>
                  ) : null}
                  <div className="space-y-2.5">
                    {currentOrderIndices.map((itemIdx, pos) => (
                      <div
                        key={itemIdx}
                        draggable={!submitting}
                        onDragStart={() => setDragIndex(pos)}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={() => {
                          if (dragIndex !== null) moveOrderItem(dragIndex, pos);
                          setDragIndex(null);
                        }}
                        className={`flex items-center gap-3 rounded-2xl border p-3.5 transition-all ${
                          hasAnsweredCurrent
                            ? "border-primary/45 bg-primary/5"
                            : "border-base-300 bg-base-100"
                        }`}
                      >
                        <GripVertical className="h-4 w-4 shrink-0 text-base-content/40 cursor-grab" />
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-primary/15 text-xs font-bold text-primary">
                          {pos + 1}
                        </span>
                        <span className="flex-1 text-sm sm:text-base font-medium text-base-content">
                          {orderingItems[itemIdx]}
                        </span>
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={() => moveOrderItem(pos, pos - 1)}
                            disabled={pos === 0 || submitting}
                            aria-label="Move step up"
                            className="btn btn-ghost btn-sm btn-square h-9 w-9 disabled:opacity-30"
                          >
                            <ArrowUp className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveOrderItem(pos, pos + 1)}
                            disabled={pos === currentOrderIndices.length - 1 || submitting}
                            aria-label="Move step down"
                            className="btn btn-ghost btn-sm btn-square h-9 w-9 disabled:opacity-30"
                          >
                            <ArrowDown className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    {!hasAnsweredCurrent ? (
                      <button
                        type="button"
                        onClick={() => updateAnswer(currentOrderIndices)}
                        className="btn btn-outline btn-sm rounded-full gap-1.5"
                      >
                        <Check className="h-3.5 w-3.5" />
                        <span>Lock In Current Order</span>
                      </button>
                    ) : (
                      <span className="text-xs font-semibold text-success">
                        Order recorded ({orderingItems.length} steps)
                      </span>
                    )}
                    {isPractice && hasAnsweredCurrent ? (
                      <button
                        type="button"
                        onClick={() =>
                          setPracticeCheckedIds((prev) => ({
                            ...prev,
                            [String(currentQuestion.id)]: true,
                          }))
                        }
                        className="btn btn-primary btn-sm rounded-full"
                      >
                        Check Order
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : currentQuestion.kind === "theory" ? (
                <div className="space-y-3">
                  {currentQuestion.hint ? (
                    <p className="rounded-xl bg-accent/10 px-3.5 py-2 text-xs text-base-content/80">
                      {currentQuestion.hint}
                    </p>
                  ) : null}
                  <textarea
                    rows={5}
                    value={typeof currentAnswer === "string" ? currentAnswer : ""}
                    onChange={(e) => updateAnswer(e.target.value)}
                    placeholder={
                      currentQuestion.placeholder ??
                      "Write your definition, explanation, or list items clearly..."
                    }
                    className="textarea textarea-bordered w-full rounded-2xl text-base leading-relaxed focus:border-primary"
                  />
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-base-content/60">
                    <span>
                      Words:{" "}
                      {typeof currentAnswer === "string" && currentAnswer.trim()
                        ? currentAnswer.trim().split(/\s+/).length
                        : 0}
                    </span>
                    {isPractice && hasAnsweredCurrent ? (
                      <button
                        type="button"
                        onClick={() =>
                          setPracticeCheckedIds((prev) => ({
                            ...prev,
                            [String(currentQuestion.id)]: true,
                          }))
                        }
                        className="btn btn-primary btn-sm rounded-full"
                      >
                        Check My Theory Answer
                      </button>
                    ) : null}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  {currentQuestion.hint ? (
                    <p className="text-xs text-base-content/65">{currentQuestion.hint}</p>
                  ) : null}
                  <input
                    type="text"
                    value={typeof currentAnswer === "string" ? currentAnswer : ""}
                    onChange={(e) => updateAnswer(e.target.value)}
                    placeholder={currentQuestion.placeholder ?? "Enter your answer..."}
                    className="input input-bordered w-full rounded-2xl font-mono text-base h-12 focus:border-primary"
                  />
                  {isPractice && hasAnsweredCurrent ? (
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() =>
                          setPracticeCheckedIds((prev) => ({
                            ...prev,
                            [String(currentQuestion.id)]: true,
                          }))
                        }
                        className="btn btn-primary btn-sm rounded-full"
                      >
                        Check Answer
                      </button>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Instant Evaluation & Explanation in Practice Mode */}
              {practiceEvaluation && practiceQuestion ? (
                <div
                  className={`rounded-2xl border p-4 text-sm space-y-2 ${
                    practiceEvaluation.status === "correct"
                      ? "border-success/40 bg-success/10"
                      : practiceEvaluation.status === "partial"
                        ? "border-info/40 bg-info/10"
                        : "border-warning/40 bg-warning/10"
                  }`}
                >
                  <div className="font-bold flex flex-wrap items-center justify-between gap-2">
                    <span>
                      {practiceQuestion.kind === "mcq"
                        ? practiceEvaluation.status === "correct"
                          ? "Correct!"
                          : `Correct Answer: ${OPTION_LETTERS[practiceQuestion.correctIndex]}`
                        : practiceEvaluation.feedback}
                    </span>
                    {practiceQuestion.kind !== "mcq" ? (
                      <span className="rounded-full bg-base-100/80 px-2.5 py-0.5 text-xs font-bold">
                        {Math.round(practiceEvaluation.score * 100)}% Mark
                      </span>
                    ) : null}
                  </div>
                  {practiceEvaluation.matchedPoints && practiceEvaluation.matchedPoints.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {practiceEvaluation.matchedPoints.map((pt) => (
                        <span
                          key={pt}
                          className="rounded-full bg-success/20 px-2.5 py-0.5 text-xs font-medium text-success"
                        >
                          ✓ {pt}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {practiceEvaluation.missingPoints && practiceEvaluation.missingPoints.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {practiceEvaluation.missingPoints.map((pt) => (
                        <span
                          key={pt}
                          className="rounded-full bg-warning/25 px-2.5 py-0.5 text-xs font-medium"
                        >
                          Missing: {pt}
                        </span>
                      ))}
                    </div>
                  ) : null}
                  {practiceQuestion.modelAnswer ? (
                    <p className="text-xs sm:text-sm font-medium text-base-content">
                      <span className="font-bold">Model Answer: </span>
                      {practiceQuestion.modelAnswer}
                    </p>
                  ) : null}
                  {practiceQuestion.explanation &&
                  practiceQuestion.explanation !== practiceQuestion.modelAnswer ? (
                    <p className="text-base-content/80">{practiceQuestion.explanation}</p>
                  ) : null}
                </div>
              ) : null}

              {/* Navigation Footer (Desktop / Tablet) */}
              <div className="hidden lg:flex items-center justify-between border-t border-base-200 pt-4">
                <button
                  type="button"
                  onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
                  disabled={currentIndex === 0}
                  className="btn btn-outline rounded-full px-5 disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  <span>Previous</span>
                </button>

                <span className="text-xs text-base-content/55">
                  Keys: A–D to answer • ←/→ to navigate • F to flag
                </span>

                {currentIndex < totalCount - 1 ? (
                  <button
                    type="button"
                    onClick={() => setCurrentIndex((i) => Math.min(totalCount - 1, i + 1))}
                    className="btn btn-primary rounded-full px-6"
                  >
                    <span>Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setConfirmOpen(true)}
                    className="btn btn-primary rounded-full px-6"
                  >
                    <span>Finish &amp; Submit</span>
                    <Send className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>
          </section>

          {/* Question Palette (Desktop Sidebar) */}
          <aside className="hidden lg:block lg:col-span-4 space-y-4">
            <div className="rounded-3xl border border-base-300/80 bg-base-100 p-5 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-bold uppercase tracking-wider text-base-content/75">
                  Question Navigator
                </h3>
                <span className="text-xs font-semibold text-primary">
                  {answeredCount}/{totalCount} answered
                </span>
              </div>

              <div className="grid grid-cols-5 gap-2 max-h-[380px] overflow-y-auto pr-1">
                {initialAttempt.questions.map((q, idx) => {
                  const isCurrent = idx === currentIndex;
                  const isAns = isAnswerProvided(answers[String(q.id)]);
                  const isFlg = flagged.includes(q.id);

                  let btnStyle = "border-base-300 bg-base-100 text-base-content/75 hover:bg-base-200";
                  if (isCurrent) {
                    btnStyle = "border-primary bg-primary text-white ring-2 ring-primary/30";
                  } else if (isFlg) {
                    btnStyle = "border-amber-500 bg-amber-500/20 text-amber-900 font-bold";
                  } else if (isAns) {
                    btnStyle = "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 font-bold";
                  }

                  return (
                    <button
                      key={q.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`flex h-9 items-center justify-center rounded-xl border text-xs font-semibold transition-all ${btnStyle}`}
                    >
                      {idx + 1}
                    </button>
                  );
                })}
              </div>

              <div className="flex flex-wrap gap-3 border-t border-base-200 pt-3 text-[0.7rem] text-base-content/70">
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-primary" /> Current
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-emerald-500/25 border border-emerald-500/50" /> Answered
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded bg-amber-500/30 border border-amber-500" /> Flagged (
                  {flagged.length})
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="h-3 w-3 rounded border border-base-300 bg-base-100" /> Unanswered (
                  {unansweredCount})
                </span>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Mobile Sticky Bottom Navigation Bar */}
      <div
        className="fixed inset-x-0 bottom-0 z-30 border-t border-base-300 bg-base-100/95 px-3 py-2.5 shadow-[0_-8px_24px_rgba(20,15,10,0.08)] backdrop-blur-xl lg:hidden"
        style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 0.625rem)" }}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
            disabled={currentIndex === 0}
            className="btn btn-outline min-h-11 rounded-full px-4 disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            <span>Prev</span>
          </button>

          <button
            type="button"
            onClick={() => setNavigatorOpen(true)}
            className="inline-flex min-h-11 items-center gap-1.5 rounded-full border border-base-300 bg-base-200/70 px-3.5 text-xs font-bold text-base-content active:scale-95"
          >
            <LayoutGrid className="h-3.5 w-3.5 text-primary" />
            <span>
              {currentIndex + 1} / {totalCount}
            </span>
          </button>

          {currentIndex < totalCount - 1 ? (
            <button
              type="button"
              onClick={() => setCurrentIndex((i) => Math.min(totalCount - 1, i + 1))}
              className="btn btn-primary min-h-11 rounded-full px-5"
            >
              <span>Next</span>
              <ChevronRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="btn btn-primary min-h-11 rounded-full px-5"
            >
              <span>Submit</span>
              <Send className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile Question Navigator Sheet */}
      {navigatorOpen ? (
        <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 backdrop-blur-xs lg:hidden">
          <div
            className="w-full max-w-lg rounded-t-3xl border border-base-300 bg-base-100 p-5 shadow-2xl space-y-4 max-h-[82vh] flex flex-col"
            style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)" }}
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-base font-bold text-base-content">Question Navigator</h3>
                <p className="text-xs text-base-content/65">
                  {answeredCount} of {totalCount} answered • {flagged.length} flagged
                </p>
              </div>
              <button
                type="button"
                onClick={() => setNavigatorOpen(false)}
                aria-label="Close navigator"
                className="btn btn-circle btn-ghost btn-sm"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid grid-cols-5 gap-2 overflow-y-auto py-1">
              {initialAttempt.questions.map((q, idx) => {
                const isCurrent = idx === currentIndex;
                const isAns = isAnswerProvided(answers[String(q.id)]);
                const isFlg = flagged.includes(q.id);

                let btnStyle = "border-base-300 bg-base-100 text-base-content/80";
                if (isCurrent) {
                  btnStyle = "border-primary bg-primary text-white ring-2 ring-primary/30";
                } else if (isFlg) {
                  btnStyle = "border-amber-500 bg-amber-500/20 text-amber-900 font-bold";
                } else if (isAns) {
                  btnStyle = "border-emerald-500/40 bg-emerald-500/15 text-emerald-800 font-bold";
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => {
                      setCurrentIndex(idx);
                      setNavigatorOpen(false);
                    }}
                    className={`flex h-11 items-center justify-center rounded-xl border text-sm font-semibold transition-all ${btnStyle}`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-3 border-t border-base-200 pt-3 text-xs text-base-content/70">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-primary" /> Current
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-emerald-500/25 border border-emerald-500/50" /> Answered
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-3 w-3 rounded bg-amber-500/30 border border-amber-500" /> Flagged
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {/* Submit Confirmation Modal */}
      {confirmOpen ? (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 p-0 sm:p-4 backdrop-blur-xs">
          <div
            className="w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-base-300 bg-base-100 p-5 sm:p-6 shadow-2xl space-y-4"
            style={{ paddingBottom: "calc(env(safe-area-inset-bottom, 0px) + 1.25rem)" }}
          >
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-base-content">Submit {initialAttempt.courseCode}?</h2>
                <p className="text-xs text-base-content/65">
                  Your responses will be graded immediately on the server.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 rounded-2xl bg-base-200/60 p-3 text-center">
              <div>
                <div className="text-lg font-bold text-emerald-700">{answeredCount}</div>
                <div className="text-[0.7rem] text-base-content/65">Answered</div>
              </div>
              <div>
                <div className="text-lg font-bold text-base-content">{unansweredCount}</div>
                <div className="text-[0.7rem] text-base-content/65">Unanswered</div>
              </div>
              <div>
                <div className="text-lg font-bold text-amber-700">{flagged.length}</div>
                <div className="text-[0.7rem] text-base-content/65">Flagged</div>
              </div>
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="btn btn-ghost rounded-full min-h-11"
              >
                Keep Reviewing
              </button>
              <button
                type="button"
                onClick={() => void submitAttemptNow()}
                disabled={submitting}
                className="btn btn-primary rounded-full px-6 min-h-11"
              >
                {submitting ? "Submitting..." : "Confirm Submit"}
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
