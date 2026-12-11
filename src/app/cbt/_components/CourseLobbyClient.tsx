"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ClipboardList,
  Clock,
  Database,
  Layers,
  Play,
  Sparkles,
  Timer,
  Zap,
} from "lucide-react";

import {
  DEFAULT_PROFILE,
  loadStudentProfile,
  saveAttemptRecord,
  saveStudentProfile,
} from "@/lib/cbt/student-profile";
import {
  DEPARTMENTS,
  LEVELS,
  QUESTION_KIND_LABELS,
  type AttemptMode,
  type AttemptState,
  type CourseSummary,
  type DepartmentType,
  type Difficulty,
  type LevelType,
  type QuestionKind,
} from "@/lib/cbt/types";

interface CourseLobbyClientProps {
  course: CourseSummary;
}

const QUESTION_PRESETS = [10, 20, 40, 60, 100];

export default function CourseLobbyClient({ course }: CourseLobbyClientProps) {
  const router = useRouter();
  const maxAvailable = course.questionCount;

  const [mode, setMode] = useState<AttemptMode>("exam");
  const [questionCount, setQuestionCount] = useState<number>(
    Math.min(40, Math.max(10, maxAvailable || 20)),
  );
  const [durationMinutes, setDurationMinutes] = useState<number>(30);
  const [topic, setTopic] = useState<string>("");
  const [difficulty, setDifficulty] = useState<Difficulty | "">("");
  const [questionKind, setQuestionKind] = useState<QuestionKind | "">("");

  const [studentName, setStudentName] = useState(DEFAULT_PROFILE.studentName);
  const [matricNo, setMatricNo] = useState(DEFAULT_PROFILE.matricNo);
  const [department, setDepartment] = useState<DepartmentType>(course.departments[0] ?? "CSC");
  const [level, setLevel] = useState<LevelType>(course.level);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = loadStudentProfile();
    if (saved.studentName) setStudentName(saved.studentName);
    if (saved.matricNo) setMatricNo(saved.matricNo);
    if (saved.department) setDepartment(saved.department);
    if (saved.level) setLevel(saved.level);

    const onUpdate = () => {
      const latest = loadStudentProfile();
      setStudentName(latest.studentName);
      setMatricNo(latest.matricNo);
      setDepartment(latest.department);
      setLevel(latest.level);
    };
    window.addEventListener("cissa-profile-updated", onUpdate);
    return () => window.removeEventListener("cissa-profile-updated", onUpdate);
  }, []);

  const handleSelectCount = (count: number) => {
    const capped = Math.min(count, maxAvailable || count);
    setQuestionCount(capped);
    setDurationMinutes(Math.max(10, Math.round(capped * 0.75)));
  };

  const handleStart = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (studentName.trim().length < 2) {
      setError("Please enter your full name so your attempt record can be saved.");
      return;
    }
    if (matricNo.trim().length < 2) {
      setError("Please enter your Matric No. or Student Handle.");
      return;
    }
    if (maxAvailable === 0) {
      setError("This course does not have any questions imported yet.");
      return;
    }

    saveStudentProfile({
      studentName: studentName.trim(),
      matricNo: matricNo.trim().toUpperCase(),
      department,
      level,
    });

    setSubmitting(true);
    try {
      const res = await fetch("/api/cbt/attempts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          courseCode: course.code,
          mode,
          questionCount,
          durationMinutes,
          topic,
          difficulty,
          questionKind,
          studentName: studentName.trim(),
          matricNo: matricNo.trim().toUpperCase(),
          department,
          level,
        }),
      });
      const data = (await res.json()) as { attempt?: AttemptState; error?: string };
      if (!res.ok || !data.attempt) {
        throw new Error(data.error || "Unable to start session.");
      }
      saveAttemptRecord(data.attempt);
      router.push(`/cbt/attempt/${data.attempt.id}`);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to start CBT session.");
      setSubmitting(false);
    }
  };

  return (
    <main className="min-h-screen pt-22 pb-16 sm:pt-26 md:pt-32">
      <div className="container mx-auto max-w-6xl px-4 space-y-6 sm:space-y-8">
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <Link
            href="/cbt"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-base-300 bg-base-100 px-4 py-2 text-xs font-semibold text-base-content hover:bg-base-200 transition-colors"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>All Courses</span>
          </Link>

          <Link
            href="/cbt/records"
            className="inline-flex min-h-10 items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-xs font-semibold text-primary hover:bg-primary/15 transition-colors"
          >
            <ClipboardList className="h-4 w-4" />
            <span>My Attempt Records</span>
          </Link>
        </div>

        {/* Course Banner */}
        <section className="rounded-3xl border border-base-300/80 bg-base-200/45 p-5 sm:p-8">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                {course.departments.map((d) => (
                  <span
                    key={d}
                    className="rounded-full bg-primary/10 px-3 py-0.5 text-xs font-semibold text-primary"
                  >
                    {d}
                  </span>
                ))}
                <span className="rounded-full bg-base-100 px-3 py-0.5 text-xs font-medium text-base-content/75">
                  {course.level} Level
                </span>
                <span className="rounded-full bg-base-100 px-3 py-0.5 text-xs font-medium text-base-content/75 capitalize">
                  {course.semester === "all" ? "All Semesters" : `${course.semester} Semester`}
                </span>
              </div>
              <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-4xl">
                {course.code} — {course.title}
              </h1>
            </div>

            <div className="grid grid-cols-2 gap-3 shrink-0">
              <div className="rounded-2xl border border-base-300 bg-base-100 px-4 sm:px-5 py-3 text-center">
                <div className="text-lg sm:text-xl font-bold text-primary">
                  {course.questionCount.toLocaleString()}
                </div>
                <div className="text-[0.7rem] font-medium text-base-content/60">Questions</div>
              </div>
              <div className="rounded-2xl border border-base-300 bg-base-100 px-4 sm:px-5 py-3 text-center">
                <div className="text-lg sm:text-xl font-bold text-base-content">
                  {course.topics.length}
                </div>
                <div className="text-[0.7rem] font-medium text-base-content/60">Topics</div>
              </div>
            </div>
          </div>
        </section>

        <div className="grid gap-6 lg:grid-cols-12">
          {/* Left: Session Setup */}
          <form
            onSubmit={handleStart}
            className="lg:col-span-7 rounded-3xl border border-base-300/80 bg-base-100 p-4 sm:p-6 md:p-8 shadow-xs space-y-5 sm:space-y-6"
          >
            <div>
              <h2 className="text-xl font-bold text-base-content">Configure CBT Session</h2>
              <p className="text-xs sm:text-sm text-base-content/65 mt-0.5">
                Questions are randomly sampled on the server from the {course.code} bank.
              </p>
            </div>

            {/* Mode Selection */}
            <div className="grid gap-3 sm:grid-cols-2">
              <button
                type="button"
                onClick={() => setMode("exam")}
                className={`flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-all ${
                  mode === "exam"
                    ? "border-primary bg-primary/10 shadow-xs"
                    : "border-base-300 bg-base-100 hover:bg-base-200/40"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-base-content">
                  <Timer className={`h-4 w-4 ${mode === "exam" ? "text-primary" : "opacity-60"}`} />
                  <span>Timed Exam</span>
                </div>
                <p className="text-xs text-base-content/70">
                  Countdown timer, server-verified grading, and full score breakdown on submit.
                </p>
              </button>

              <button
                type="button"
                onClick={() => setMode("practice")}
                className={`flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-all ${
                  mode === "practice"
                    ? "border-primary bg-primary/10 shadow-xs"
                    : "border-base-300 bg-base-100 hover:bg-base-200/40"
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-base-content">
                  <Sparkles
                    className={`h-4 w-4 ${mode === "practice" ? "text-primary" : "opacity-60"}`}
                  />
                  <span>Practice Mode</span>
                </div>
                <p className="text-xs text-base-content/70">
                  Instant answer reveal &amp; explanations as you go, with no timer pressure.
                </p>
              </button>
            </div>

            {/* Question Count */}
            <div className="space-y-2">
              <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-wider text-base-content/70">
                <span>Number of Questions</span>
                <span>Max: {Math.min(100, maxAvailable)}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {QUESTION_PRESETS.filter((n) => n <= Math.max(10, maxAvailable)).map((n) => (
                  <button
                    key={n}
                    type="button"
                    onClick={() => handleSelectCount(n)}
                    className={`min-h-10 rounded-full px-4 py-1.5 text-sm font-semibold transition-all ${
                      questionCount === n
                        ? "bg-primary text-white shadow-xs"
                        : "border border-base-300 bg-base-100 hover:bg-base-200"
                    }`}
                  >
                    {n} Qs
                  </button>
                ))}
              </div>
            </div>

            {/* Duration & Filters */}
            <div className="grid gap-3.5 sm:grid-cols-3">
              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/70">
                  <Clock className="h-3.5 w-3.5" />
                  <span>Duration (mins)</span>
                </label>
                <input
                  type="number"
                  min={5}
                  max={180}
                  disabled={mode === "practice"}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Math.max(5, Number(e.target.value) || 15))}
                  className="input input-bordered w-full h-11 text-base sm:text-sm disabled:opacity-50"
                />
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/70">
                  <Layers className="h-3.5 w-3.5" />
                  <span>Topic</span>
                </label>
                <select
                  className="select select-bordered w-full h-11 text-base sm:text-sm"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                >
                  <option value="">All Topics (Random)</option>
                  {course.topics.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-1.5">
                <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/70">
                  <Zap className="h-3.5 w-3.5" />
                  <span>Difficulty</span>
                </label>
                <select
                  className="select select-bordered w-full h-11 text-base sm:text-sm"
                  value={difficulty}
                  onChange={(e) => setDifficulty(e.target.value as Difficulty | "")}
                >
                  <option value="">Mixed</option>
                  <option value="easy">Easy</option>
                  <option value="medium">Medium</option>
                  <option value="hard">Hard</option>
                </select>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-base-content/70">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Question Format</span>
              </label>
              {course.code.startsWith("GST") ? (
                <div className="flex min-h-11 items-center rounded-xl border border-base-300 bg-base-200/40 px-4 py-2 text-xs sm:text-sm font-medium text-base-content/80">
                  Multiple Choice Only (Unilorin GST CBT Format — A–D Options)
                </div>
              ) : (
                <select
                  className="select select-bordered w-full h-11 text-base sm:text-sm"
                  value={questionKind}
                  onChange={(e) => setQuestionKind(e.target.value as QuestionKind | "")}
                >
                  <option value="">All Formats (MCQ, Fill-in-Gap, Theory, Computed App, Ordering)</option>
                  {(Object.keys(QUESTION_KIND_LABELS) as QuestionKind[]).map((k) => (
                    <option key={k} value={k}>
                      {QUESTION_KIND_LABELS[k]}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Student Identity */}
            <div className="rounded-2xl border border-base-300/80 bg-base-200/40 p-4 space-y-3">
              <div className="text-xs font-bold uppercase tracking-wider text-base-content/70">
                Student Details (Saved to Your Record)
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <input
                  type="text"
                  placeholder="Full Name (e.g. Amina Yusuf)"
                  className="input input-bordered w-full h-11 bg-base-100 text-base sm:text-sm"
                  value={studentName}
                  onChange={(e) => setStudentName(e.target.value)}
                />
                <input
                  type="text"
                  placeholder="Matric No. (e.g. 22/52HA014)"
                  className="input input-bordered w-full h-11 bg-base-100 text-base sm:text-sm uppercase"
                  value={matricNo}
                  onChange={(e) => setMatricNo(e.target.value)}
                />
                <select
                  className="select select-bordered w-full h-11 bg-base-100 text-base sm:text-sm"
                  value={department}
                  onChange={(e) => setDepartment(e.target.value as DepartmentType)}
                >
                  {DEPARTMENTS.map((d) => (
                    <option key={d} value={d}>
                      {d} Dept
                    </option>
                  ))}
                </select>
                <select
                  className="select select-bordered w-full h-11 bg-base-100 text-base sm:text-sm"
                  value={level}
                  onChange={(e) => setLevel(e.target.value as LevelType)}
                >
                  {LEVELS.map((l) => (
                    <option key={l} value={l}>
                      {l} Level
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {error ? (
              <p className="rounded-2xl bg-error/10 px-4 py-3 text-sm font-medium text-error">
                {error}
              </p>
            ) : null}

            <button
              type="submit"
              disabled={submitting || maxAvailable === 0}
              className="btn btn-primary w-full rounded-full text-base font-semibold h-12 shadow-md"
            >
              <Play className="h-4 w-4 fill-current" />
              <span>
                {submitting
                  ? "Sampling Questions..."
                  : mode === "exam"
                    ? `Start Timed ${course.code} Exam (${questionCount} Qs)`
                    : `Start Practice Session (${questionCount} Qs)`}
              </span>
            </button>
          </form>

          {/* Right: Course Topics & User Record Info */}
          <aside className="lg:col-span-5 rounded-3xl border border-base-300/80 bg-base-100 p-6 shadow-xs flex flex-col justify-between gap-5">
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Database className="h-5 w-5 text-primary" />
                <h2 className="text-lg font-bold text-base-content">
                  Question Bank &amp; Records
                </h2>
              </div>

              <div className="rounded-2xl border border-base-300/70 bg-base-200/35 p-4 space-y-2 text-xs sm:text-sm text-base-content/80">
                <p className="font-semibold text-base-content">How your records are saved</p>
                <p>
                  Your profile (<span className="font-mono">Matric No.</span>, name, department,
                  level) and every exam or practice session are saved to your browser&apos;s
                  persistent records and verified via signed session tokens.
                </p>
                <p>
                  You can inspect all past scores, resume unfinished sessions, or review your
                  answers anytime on the{" "}
                  <Link href="/cbt/records" className="font-semibold text-primary hover:underline">
                    My Records
                  </Link>{" "}
                  page.
                </p>
              </div>

              {course.topics.length > 0 ? (
                <div className="space-y-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-base-content/65">
                    Available Topics ({course.topics.length})
                  </h3>
                  <div className="flex flex-wrap gap-1.5">
                    {course.topics.map((t) => (
                      <button
                        key={t}
                        type="button"
                        onClick={() => setTopic((prev) => (prev === t ? "" : t))}
                        className={`rounded-full px-3 py-1 text-xs font-medium transition-colors ${
                          topic === t
                            ? "bg-primary text-white"
                            : "bg-base-200/80 text-base-content/75 hover:bg-base-200"
                        }`}
                      >
                        {t}
                      </button>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <Link
              href="/cbt/records"
              className="btn btn-outline rounded-full w-full"
            >
              <ClipboardList className="h-4 w-4 text-primary" />
              <span>Open My Stored Records</span>
            </Link>
          </aside>
        </div>
      </div>
    </main>
  );
}
