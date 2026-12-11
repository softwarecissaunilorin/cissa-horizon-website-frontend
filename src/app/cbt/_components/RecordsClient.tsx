"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ClipboardList,
  Clock,
  PlayCircle,
  Search,
  UserCircle2,
} from "lucide-react";

import {
  formatTimeShort,
  getLocalStudentRecords,
  loadStudentProfile,
  saveStudentProfile,
} from "@/lib/cbt/student-profile";
import type { StudentRecordsResponse } from "@/lib/cbt/types";

export default function RecordsClient() {
  const [matricInput, setMatricInput] = useState("");
  const [activeMatric, setActiveMatric] = useState("");
  const [data, setData] = useState<StudentRecordsResponse | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const loadRecords = useCallback(async (matric: string, syncProfile = false) => {
    const clean = matric.trim().toUpperCase();
    if (clean.length < 2) {
      setData(null);
      setActiveMatric("");
      return;
    }

    setLoading(true);
    setError("");
    try {
      const local = getLocalStudentRecords(clean);
      let student = local.student;

      if (!student) {
        const res = await fetch(`/api/cbt/students?matricNo=${encodeURIComponent(clean)}`);
        if (res.ok) {
          const remote = (await res.json()) as StudentRecordsResponse;
          if (remote.student) student = remote.student;
        }
      }

      setData({ ...local, student });
      setActiveMatric(clean);

      if (syncProfile && student) {
        saveStudentProfile({
          studentName: student.studentName,
          matricNo: student.matricNo,
          department: student.department,
          level: student.level,
        });
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load records.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const profile = loadStudentProfile();
    if (profile.matricNo) {
      setMatricInput(profile.matricNo);
      void loadRecords(profile.matricNo, false);
    }

    const onProfileUpdated = () => {
      const latest = loadStudentProfile();
      if (latest.matricNo) {
        setMatricInput(latest.matricNo);
        void loadRecords(latest.matricNo, false);
      }
    };
    window.addEventListener("cissa-profile-updated", onProfileUpdated);
    return () => window.removeEventListener("cissa-profile-updated", onProfileUpdated);
  }, [loadRecords]);

  const handleLookup = (e: React.FormEvent) => {
    e.preventDefault();
    if (matricInput.trim().length < 2) {
      setError("Enter a valid Matric No. or student handle.");
      return;
    }
    void loadRecords(matricInput, true);
  };

  return (
    <main className="min-h-screen pt-22 pb-16 sm:pt-26 md:pt-32">
      <div className="container mx-auto max-w-6xl px-4 space-y-6 sm:space-y-8">
        {/* Header & Lookup */}
        <section className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3.5 py-1 text-xs font-semibold text-primary">
              <ClipboardList className="h-3.5 w-3.5" />
              Saved Student Records
            </span>
            <h1 className="text-2xl font-bold tracking-tight text-base-content sm:text-4xl md:text-5xl">
              My CBT Records
            </h1>
            <p className="text-sm sm:text-base text-base-content/70 max-w-2xl">
              Your student profile and CBT attempts are saved in this browser under your Matric
              No. Enter yours below to view scores, resume sessions, or review answers.
            </p>
          </div>

          <form onSubmit={handleLookup} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 w-full md:w-auto">
            <label className="input input-bordered flex h-11 items-center gap-2 bg-base-100 w-full sm:w-56">
              <Search className="h-4 w-4 opacity-60 shrink-0" />
              <input
                type="text"
                placeholder="Matric No. (e.g. 22/52HA014)"
                className="uppercase w-full text-base sm:text-sm"
                value={matricInput}
                onChange={(e) => setMatricInput(e.target.value)}
              />
            </label>
            <button type="submit" className="btn btn-primary rounded-full px-5 min-h-11 w-full sm:w-auto">
              Load Records
            </button>
          </form>
        </section>

        {error ? (
          <div className="rounded-2xl bg-error/10 px-4 py-3 text-sm font-medium text-error">
            {error}
          </div>
        ) : null}

        {loading ? (
          <div className="rounded-3xl border border-base-300/80 bg-base-100 p-12 text-center text-sm text-base-content/65">
            Loading stored records...
          </div>
        ) : !activeMatric ? (
          <div className="rounded-3xl border border-dashed border-base-300 bg-base-200/30 p-12 text-center space-y-3">
            <UserCircle2 className="mx-auto h-10 w-10 text-primary/70" />
            <h2 className="text-lg font-bold text-base-content">No Student Selected Yet</h2>
            <p className="text-sm text-base-content/70 max-w-md mx-auto">
              Enter your Matric No. above or set your Student Profile from the top bar, then take any
              course CBT to build your record history.
            </p>
            <Link href="/cbt" className="btn btn-primary rounded-full px-6">
              <BookOpen className="h-4 w-4" />
              <span>Browse Courses</span>
            </Link>
          </div>
        ) : data ? (
          <>
            {/* Student Summary & Stats */}
            <section className="rounded-3xl border border-base-300/80 bg-base-200/45 p-4 sm:p-6 space-y-4 sm:space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 sm:h-12 sm:w-12 shrink-0 items-center justify-center rounded-2xl bg-primary/10 text-primary">
                    <UserCircle2 className="h-6 w-6" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-lg sm:text-xl font-bold text-base-content truncate">
                      {data.student?.studentName ?? activeMatric}
                    </h2>
                    <p className="text-xs font-mono text-base-content/65 truncate">
                      {activeMatric}
                      {data.student
                        ? ` • ${data.student.department} • ${data.student.level} Level`
                        : " • Not registered yet"}
                    </p>
                  </div>
                </div>

                <Link href="/cbt" className="btn btn-primary btn-sm min-h-10 rounded-full px-5 w-full sm:w-auto">
                  <span>Start New CBT</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
                <div className="rounded-2xl border border-base-300 bg-base-100 p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-base-content/60">Total Attempts</div>
                  <div className="mt-1 text-xl sm:text-2xl font-bold text-base-content">
                    {data.stats.totalAttempts}
                  </div>
                </div>
                <div className="rounded-2xl border border-base-300 bg-base-100 p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-base-content/60">
                    Courses Attempted
                  </div>
                  <div className="mt-1 text-xl sm:text-2xl font-bold text-base-content">
                    {data.stats.coursesAttempted}
                  </div>
                </div>
                <div className="rounded-2xl border border-base-300 bg-base-100 p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-base-content/60">Average Score</div>
                  <div className="mt-1 text-xl sm:text-2xl font-bold text-primary">
                    {data.stats.averageScore !== null ? `${data.stats.averageScore}%` : "—"}
                  </div>
                </div>
                <div className="rounded-2xl border border-base-300 bg-base-100 p-3.5 sm:p-4">
                  <div className="text-[11px] sm:text-xs font-semibold text-base-content/60">Best Score</div>
                  <div className="mt-1 text-xl sm:text-2xl font-bold text-emerald-700">
                    {data.stats.bestScore !== null ? `${data.stats.bestScore}%` : "—"}
                  </div>
                </div>
              </div>
            </section>

            {/* Attempt History: Cards on Mobile, Table on Desktop */}
            <section className="overflow-hidden rounded-3xl border border-base-300/80 bg-base-100 shadow-xs">
              {data.attempts.length === 0 ? (
                <div className="p-8 sm:p-12 text-center space-y-3">
                  <p className="text-sm text-base-content/65">
                    No CBT attempts recorded yet for{" "}
                    <span className="font-mono font-semibold">{activeMatric}</span>.
                  </p>
                  <Link href="/cbt" className="btn btn-primary btn-sm min-h-10 rounded-full px-5">
                    Take Your First Course CBT
                  </Link>
                </div>
              ) : (
                <>
                  {/* Mobile Cards */}
                  <div className="divide-y divide-base-200 md:hidden">
                    {data.attempts.map((a) => {
                      const isDone = a.submittedAt !== null;
                      const dateStr = new Date(a.submittedAt ?? a.startedAt).toLocaleString();
                      return (
                        <div key={a.id} className="p-4 space-y-3">
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <div className="font-bold text-base text-base-content">{a.courseCode}</div>
                              <div className="text-xs text-base-content/65 line-clamp-1">
                                {a.courseTitle}
                              </div>
                            </div>
                            <span
                              className={`shrink-0 rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold capitalize ${
                                a.mode === "exam"
                                  ? "bg-primary/10 text-primary"
                                  : "bg-accent/15 text-teal-800"
                              }`}
                            >
                              {a.mode}
                            </span>
                          </div>

                          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                            <div>
                              {isDone ? (
                                <span className="font-bold text-primary">
                                  {a.scorePercent}% ({a.correctCount}/{a.questionCount})
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 font-semibold text-amber-700">
                                  <Clock className="h-3.5 w-3.5" /> In progress
                                </span>
                              )}
                            </div>
                            <div className="text-base-content/65 font-mono">
                              {a.questionCount} Qs • {a.elapsedSeconds !== null ? formatTimeShort(a.elapsedSeconds) : "—"}
                            </div>
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-1">
                            <span className="text-[11px] text-base-content/55 truncate">{dateStr}</span>
                            {isDone ? (
                              <Link
                                href={`/cbt/attempt/${a.id}/result`}
                                className="btn btn-outline btn-xs min-h-8 rounded-full px-3.5 text-primary border-primary/30 font-semibold shrink-0"
                              >
                                <CheckCircle2 className="h-3.5 w-3.5" />
                                <span>Review</span>
                              </Link>
                            ) : (
                              <Link
                                href={`/cbt/attempt/${a.id}`}
                                className="btn btn-primary btn-xs min-h-8 rounded-full px-3.5 font-semibold shrink-0"
                              >
                                <PlayCircle className="h-3.5 w-3.5" />
                                <span>Resume</span>
                              </Link>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Desktop Table */}
                  <div className="hidden md:block overflow-x-auto">
                    <table className="table">
                      <thead>
                        <tr className="bg-base-200/60 text-xs uppercase tracking-wider text-base-content/70">
                          <th>Course</th>
                          <th>Mode</th>
                          <th>Score</th>
                          <th>Questions</th>
                          <th>Duration</th>
                          <th>Date</th>
                          <th className="text-right">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.attempts.map((a) => {
                          const isDone = a.submittedAt !== null;
                          const dateStr = new Date(a.submittedAt ?? a.startedAt).toLocaleString();
                          return (
                            <tr key={a.id} className="hover:bg-base-200/40">
                              <td>
                                <div className="font-bold text-base-content">{a.courseCode}</div>
                                <div className="text-xs text-base-content/60 max-w-[220px] truncate">
                                  {a.courseTitle}
                                </div>
                              </td>
                              <td>
                                <span
                                  className={`rounded-full px-2.5 py-0.5 text-[0.7rem] font-semibold capitalize ${
                                    a.mode === "exam"
                                      ? "bg-primary/10 text-primary"
                                      : "bg-accent/15 text-teal-800"
                                  }`}
                                >
                                  {a.mode}
                                </span>
                              </td>
                              <td>
                                {isDone ? (
                                  <span className="font-bold text-primary">
                                    {a.scorePercent}% ({a.correctCount}/{a.questionCount})
                                  </span>
                                ) : (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                                    <Clock className="h-3.5 w-3.5" /> In progress
                                  </span>
                                )}
                              </td>
                              <td className="text-xs">{a.questionCount} Qs</td>
                              <td className="text-xs font-mono">
                                {a.elapsedSeconds !== null ? formatTimeShort(a.elapsedSeconds) : "—"}
                              </td>
                              <td className="text-xs text-base-content/65 whitespace-nowrap">
                                {dateStr}
                              </td>
                              <td className="text-right">
                                {isDone ? (
                                  <Link
                                    href={`/cbt/attempt/${a.id}/result`}
                                    className="btn btn-ghost btn-xs rounded-full text-primary font-semibold"
                                  >
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                    <span>Review</span>
                                  </Link>
                                ) : (
                                  <Link
                                    href={`/cbt/attempt/${a.id}`}
                                    className="btn btn-primary btn-xs rounded-full font-semibold"
                                  >
                                    <PlayCircle className="h-3.5 w-3.5" />
                                    <span>Resume</span>
                                  </Link>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </>
              )}
            </section>
          </>
        ) : null}
      </div>
    </main>
  );
}
