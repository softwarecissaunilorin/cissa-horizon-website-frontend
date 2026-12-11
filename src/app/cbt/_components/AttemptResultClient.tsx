"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  ClipboardList,
  Clock,
  Flag,
  RotateCcw,
  XCircle,
} from "lucide-react";

import { toCourseSlug } from "@/lib/cbt/courses";
import { formatTimeShort, saveAttemptRecord } from "@/lib/cbt/student-profile";
import {
  QUESTION_KIND_LABELS,
  type AttemptResultSummary,
  type QuestionEvaluation,
  type QuestionWithAnswer,
} from "@/lib/cbt/types";

interface AttemptResultClientProps {
  result: AttemptResultSummary;
}

const OPTION_LETTERS = ["A", "B", "C", "D"];

function getQuestionEvaluation(
  result: AttemptResultSummary,
  q: QuestionWithAnswer,
): QuestionEvaluation {
  const existing = result.evaluations?.[String(q.id)];
  if (existing) return existing;
  const chosen = result.answers[String(q.id)];
  if (typeof chosen !== "number") {
    return { score: 0, status: "unanswered", feedback: "Unanswered" };
  }
  return chosen === q.correctIndex
    ? { score: 1, status: "correct", feedback: "Correct option selected." }
    : { score: 0, status: "wrong", feedback: "Incorrect option selected." };
}

export default function AttemptResultClient({ result }: AttemptResultClientProps) {
  const [filter, setFilter] = useState<"all" | "wrong" | "correct" | "flagged">("all");
  const courseSlug = toCourseSlug(result.courseCode);

  useEffect(() => {
    saveAttemptRecord(result);
  }, [result]);

  const topicBreakdown = useMemo(() => {
    const map = new Map<string, { total: number; earned: number }>();
    for (const q of result.questions) {
      const entry = map.get(q.topic) ?? { total: 0, earned: 0 };
      entry.total += 1;
      entry.earned += getQuestionEvaluation(result, q).score;
      map.set(q.topic, entry);
    }
    return [...map.entries()].map(([topic, stats]) => ({
      topic,
      total: stats.total,
      correct: Number(stats.earned.toFixed(1)),
      percent: Math.round((stats.earned / stats.total) * 100),
    }));
  }, [result]);

  const filteredQuestions = useMemo(() => {
    return result.questions
      .map((q, index) => ({ q, index, ev: getQuestionEvaluation(result, q) }))
      .filter(({ q, ev }) => {
        if (filter === "wrong") return ev.status !== "correct";
        if (filter === "correct") return ev.status === "correct";
        if (filter === "flagged") return result.flagged.includes(q.id);
        return true;
      });
  }, [filter, result]);

  const displayMarks = result.earnedMarks ?? result.correctCount ?? 0;

  const score = result.scorePercent ?? 0;
  const grade =
    score >= 70
      ? "A (Distinction)"
      : score >= 60
        ? "B (Very Good)"
        : score >= 50
          ? "C (Credit)"
          : score >= 45
            ? "D (Pass)"
            : "Needs Practice";

  return (
    <main className="min-h-screen pt-22 pb-16 sm:pt-26 md:pt-32">
      <div className="container mx-auto max-w-6xl px-4 space-y-6 sm:space-y-8">
        {/* Result Hero */}
        <section className="rounded-3xl border border-base-300/80 bg-gradient-to-br from-base-100 via-base-200/60 to-primary/10 p-5 sm:p-8 md:p-10 shadow-xs space-y-5 sm:space-y-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-bold text-primary">
                <Award className="h-3.5 w-3.5" />
                {result.mode === "exam" ? "Timed Exam Recorded" : "Practice Session Complete"}
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-4xl">
                {result.courseCode} — {result.courseTitle}
              </h1>
              <p className="text-xs sm:text-sm text-base-content/70">
                {result.studentName} ({result.matricNo}) • {result.department} {result.level}L
              </p>
            </div>

            <div className="flex items-center justify-center gap-4 rounded-3xl border border-base-300 bg-base-100 px-6 py-4 shadow-xs self-start md:self-auto">
              <div className="text-center">
                <div className="text-3xl sm:text-4xl font-extrabold text-primary">{score}%</div>
                <div className="text-xs font-semibold text-base-content/65">{grade}</div>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl border border-base-300 bg-base-100 p-3.5 sm:p-4">
              <div className="text-[11px] sm:text-xs font-semibold text-base-content/60">Earned Marks</div>
              <div className="mt-1 text-xl sm:text-2xl font-bold text-base-content">
                {displayMarks} / {result.questionCount}
              </div>
            </div>

            <div className="rounded-2xl border border-base-300 bg-base-100 p-3.5 sm:p-4">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs font-semibold text-base-content/60">
                <Clock className="h-3.5 w-3.5" />
                <span>Completion Time</span>
              </div>
              <div className="mt-1 text-xl sm:text-2xl font-bold text-base-content">
                {formatTimeShort(result.elapsedSeconds ?? 0)}
              </div>
            </div>

            <div className="col-span-2 sm:col-span-1 rounded-2xl border border-base-300 bg-base-100 p-3.5 sm:p-4">
              <div className="text-[11px] sm:text-xs font-semibold text-base-content/60">Standing</div>
              <div className="mt-1 text-xl sm:text-2xl font-bold text-emerald-700">{grade}</div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
            <Link
              href={`/cbt/courses/${courseSlug}`}
              className="btn btn-primary rounded-full px-6 min-h-11"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Take Another {result.courseCode} Set</span>
            </Link>
            <Link
              href="/cbt/records"
              className="btn btn-outline rounded-full px-6 min-h-11"
            >
              <ClipboardList className="h-4 w-4 text-primary" />
              <span>View My Records</span>
            </Link>
            <Link href="/cbt" className="btn btn-ghost rounded-full min-h-11">
              All Courses
            </Link>
          </div>
        </section>

        {/* Topic Breakdown */}
        {topicBreakdown.length > 0 ? (
          <section className="rounded-3xl border border-base-300/80 bg-base-100 p-6 shadow-xs space-y-4">
            <h2 className="text-lg font-bold text-base-content">Performance by Topic</h2>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {topicBreakdown.map((item) => (
                <div
                  key={item.topic}
                  className="rounded-2xl border border-base-300/70 bg-base-200/30 p-4 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2 text-sm font-semibold">
                    <span className="truncate">{item.topic}</span>
                    <span className="text-primary">
                      {item.correct}/{item.total} ({item.percent}%)
                    </span>
                  </div>
                  <progress
                    className="progress progress-primary w-full"
                    value={item.percent}
                    max={100}
                  />
                </div>
              ))}
            </div>
          </section>
        ) : null}

        {/* Question-by-Question Review */}
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-base-content">Answer Review</h2>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  { id: "all", label: `All (${result.questions.length})` },
                  { id: "wrong", label: "Incorrect" },
                  { id: "correct", label: "Correct" },
                  { id: "flagged", label: `Flagged (${result.flagged.length})` },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilter(tab.id)}
                  className={`rounded-full px-4 py-1.5 text-xs font-semibold transition-all ${
                    filter === tab.id
                      ? "bg-primary text-white"
                      : "border border-base-300 bg-base-100 hover:bg-base-200"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {filteredQuestions.length === 0 ? (
            <div className="rounded-3xl border border-dashed border-base-300 p-10 text-center text-sm text-base-content/60">
              No questions match this filter.
            </div>
          ) : (
            <div className="space-y-4">
              {filteredQuestions.map(({ q, index, ev }) => {
                const chosen = result.answers[String(q.id)];
                const isCorrect = ev.status === "correct";
                const isPartial = ev.status === "partial";
                const isFlagged = result.flagged.includes(q.id);
                const kindLabel = QUESTION_KIND_LABELS[q.kind ?? "mcq"];

                return (
                  <article
                    key={q.id}
                    className="rounded-3xl border border-base-300/80 bg-base-100 p-4 sm:p-6 shadow-xs space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-base-200 px-3 py-0.5 text-xs font-bold">
                          Q{index + 1}
                        </span>
                        <span className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary">
                          {kindLabel}
                        </span>
                        <span className="rounded-full bg-base-200/70 px-3 py-0.5 text-xs font-medium text-base-content/75">
                          {q.topic}
                        </span>
                        {isFlagged ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-warning/20 px-2.5 py-0.5 text-xs font-semibold">
                            <Flag className="h-3 w-3" /> Flagged
                          </span>
                        ) : null}
                      </div>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-0.5 text-xs font-bold ${
                          isCorrect
                            ? "bg-success/15 text-success"
                            : isPartial
                              ? "bg-info/15 text-info"
                              : "bg-error/15 text-error"
                        }`}
                      >
                        {isCorrect ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Correct ({ev.score} mk)
                          </>
                        ) : isPartial ? (
                          <>
                            <CheckCircle2 className="h-3.5 w-3.5" /> Partial ({ev.score} mk)
                          </>
                        ) : (
                          <>
                            <XCircle className="h-3.5 w-3.5" />{" "}
                            {ev.status === "unanswered" ? "Unanswered" : "Incorrect"}
                          </>
                        )}
                      </span>
                    </div>

                    <h3 className="text-base sm:text-lg font-semibold text-base-content">
                      {q.stem}
                    </h3>

                    {(q.kind ?? "mcq") === "mcq" ? (
                      <div className="grid gap-2 sm:grid-cols-2">
                        {q.options.map((opt, idx) => {
                          const isAnswer = idx === q.correctIndex;
                          const isChosen = idx === chosen;
                          let cls = "border-base-300 bg-base-100";
                          if (isAnswer) cls = "border-success bg-success/10 font-semibold";
                          else if (isChosen) cls = "border-error bg-error/10";

                          return (
                            <div
                              key={idx}
                              className={`flex items-center gap-2.5 rounded-2xl border px-3.5 py-2.5 text-sm ${cls}`}
                            >
                              <span className="font-bold">{OPTION_LETTERS[idx]}.</span>
                              <span className="flex-1">{opt}</span>
                              {isAnswer ? (
                                <span className="text-xs font-bold text-success">Correct</span>
                              ) : isChosen ? (
                                <span className="text-xs font-bold text-error">Your pick</span>
                              ) : null}
                            </div>
                          );
                        })}
                      </div>
                    ) : q.kind === "ordering" ? (
                      <div className="grid gap-3 sm:grid-cols-2 text-xs sm:text-sm">
                        <div className="rounded-2xl border border-base-300 bg-base-200/35 p-3.5 space-y-1.5">
                          <div className="font-bold text-base-content/75">Your Arranged Order</div>
                          {Array.isArray(chosen) && q.items ? (
                            <ol className="space-y-1 list-decimal list-inside">
                              {chosen.map((itemIdx, pos) => {
                                const expectedAtPos = q.correctOrder?.[pos];
                                const ok = itemIdx === expectedAtPos;
                                return (
                                  <li
                                    key={pos}
                                    className={ok ? "text-success font-medium" : "text-error"}
                                  >
                                    {q.items?.[itemIdx]}
                                  </li>
                                );
                              })}
                            </ol>
                          ) : (
                            <p className="text-base-content/55 italic">No sequence recorded.</p>
                          )}
                        </div>
                        <div className="rounded-2xl border border-success/40 bg-success/10 p-3.5 space-y-1.5">
                          <div className="font-bold text-success">Correct Order</div>
                          {q.correctOrder && q.items ? (
                            <ol className="space-y-1 list-decimal list-inside text-base-content">
                              {q.correctOrder.map((itemIdx, pos) => (
                                <li key={pos}>{q.items?.[itemIdx]}</li>
                              ))}
                            </ol>
                          ) : (
                            <p>{q.modelAnswer}</p>
                          )}
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-3 text-xs sm:text-sm">
                        <div className="grid gap-3 sm:grid-cols-2">
                          <div className="rounded-2xl border border-base-300 bg-base-200/35 p-3.5 space-y-1">
                            <div className="font-bold text-base-content/75">Your Response</div>
                            <p className="whitespace-pre-wrap text-base-content">
                              {typeof chosen === "string" && chosen.trim()
                                ? chosen
                                : "No response submitted."}
                            </p>
                          </div>
                          <div className="rounded-2xl border border-success/40 bg-success/10 p-3.5 space-y-1">
                            <div className="font-bold text-success">
                              Model / Accepted Answer
                            </div>
                            <p className="text-base-content">
                              {q.modelAnswer ?? q.acceptedAnswers?.join(" / ")}
                            </p>
                          </div>
                        </div>

                        <div className="rounded-2xl border border-base-300/80 bg-base-100 p-3 space-y-2">
                          <div className="font-semibold text-base-content">{ev.feedback}</div>
                          {ev.matchedPoints && ev.matchedPoints.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {ev.matchedPoints.map((pt) => (
                                <span
                                  key={pt}
                                  className="rounded-full bg-success/15 px-2.5 py-0.5 text-xs font-medium text-success"
                                >
                                  ✓ {pt}
                                </span>
                              ))}
                            </div>
                          ) : null}
                          {ev.missingPoints && ev.missingPoints.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {ev.missingPoints.map((pt) => (
                                <span
                                  key={pt}
                                  className="rounded-full bg-warning/20 px-2.5 py-0.5 text-xs font-medium"
                                >
                                  Missing: {pt}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {q.explanation && q.explanation !== q.modelAnswer ? (
                      <div className="rounded-2xl bg-base-200/50 px-4 py-3 text-xs sm:text-sm text-base-content/80">
                        <span className="font-bold text-base-content">Explanation: </span>
                        {q.explanation}
                      </div>
                    ) : null}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
