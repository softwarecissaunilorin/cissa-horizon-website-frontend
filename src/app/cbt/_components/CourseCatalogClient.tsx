"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, ClipboardList, Database, Flame, Search } from "lucide-react";

import { normalizeSearch } from "@/lib/cbt/courses";
import {
  DEPARTMENTS,
  LEVELS,
  SEMESTERS,
  type CourseSummary,
  type DepartmentType,
  type LevelType,
  type SemesterType,
} from "@/lib/cbt/types";

interface CourseCatalogClientProps {
  courses: CourseSummary[];
}

export default function CourseCatalogClient({ courses }: CourseCatalogClientProps) {
  const [search, setSearch] = useState("");
  const [department, setDepartment] = useState<DepartmentType | "">("");
  const [level, setLevel] = useState<LevelType | "">("");
  const [semester, setSemester] = useState<Exclude<SemesterType, "all"> | "">("");

  const totalQuestions = useMemo(
    () => courses.reduce((sum, c) => sum + c.questionCount, 0),
    [courses],
  );
  const activeCourses = useMemo(
    () => courses.filter((c) => c.questionCount > 0).length,
    [courses],
  );

  const filtered = useMemo(() => {
    const q = normalizeSearch(search);
    return courses.filter((c) => {
      if (department && !c.departments.includes(department)) return false;
      if (level && c.level !== level) return false;
      if (semester && c.semester !== semester && c.semester !== "all") return false;
      if (q) {
        const hay = normalizeSearch(`${c.code} ${c.title} ${c.departments.join(" ")}`);
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [courses, search, department, level, semester]);

  return (
    <main className="min-h-screen pt-24 pb-20 md:pt-32">
      <div className="container mx-auto max-w-7xl px-4 space-y-8 sm:space-y-10">
        {/* Hero Header */}
        <section className="relative overflow-hidden rounded-3xl border border-primary/25 bg-gradient-to-br from-base-200/90 via-base-200/60 to-primary/15 p-6 sm:p-10 shadow-[0_0_48px_-14px_rgba(99,102,241,0.35)] backdrop-blur-md">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full bg-primary/20 blur-3xl"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-24 left-1/3 h-56 w-56 rounded-full bg-secondary/15 blur-3xl"
          />
          <div className="relative max-w-3xl space-y-4">
            <span className="inline-flex items-center gap-2 rounded-full border border-primary/30 bg-primary/15 px-3.5 py-1 text-xs font-semibold text-secondary shadow-[0_0_18px_rgba(56,189,248,0.22)]">
              <Flame className="h-3.5 w-3.5 text-secondary" />
              CISSA Exam Prep &amp; Practice Portal
            </span>
            <h1 className="text-3xl font-bold tracking-tight text-base-content sm:text-5xl">
              Master your courses. Track every attempt.
            </h1>
            <p className="text-sm sm:text-base text-base-content/75 max-w-2xl">
              Take randomized timed CBT exams or instant-feedback practice sessions drawn from
              extensive CISSA course question banks, with all scores and answer reviews saved to
              your student record.
            </p>

            <div className="flex flex-wrap items-center gap-2.5 sm:gap-3 pt-2">
              <div className="inline-flex items-center gap-2 rounded-2xl border border-base-300/90 bg-base-100/70 px-3.5 py-2 text-xs sm:text-sm font-semibold backdrop-blur-xs">
                <Database className="h-4 w-4 text-secondary" />
                <span>{totalQuestions.toLocaleString()} Questions</span>
              </div>
              <div className="inline-flex items-center gap-2 rounded-2xl border border-base-300/90 bg-base-100/70 px-3.5 py-2 text-xs sm:text-sm font-semibold backdrop-blur-xs">
                <BookOpen className="h-4 w-4 text-secondary" />
                <span>{activeCourses} Courses</span>
              </div>
              <Link
                href="/cbt/records"
                className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-2 text-xs sm:text-sm font-semibold text-primary-content shadow-[0_0_24px_-4px_rgba(99,102,241,0.65)] transition-all hover:brightness-110 active:scale-95"
              >
                <ClipboardList className="h-4 w-4" />
                <span>View My Records</span>
              </Link>
            </div>
          </div>
        </section>

        {/* Filters: Mobile = Full-width Search Block + Single Block of 3 Compact Pills */}
        <section
          aria-label="Filter courses"
          className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-3"
        >
          <label className="input input-bordered flex h-12 w-full items-center gap-2.5 rounded-2xl border-base-300/90 bg-base-200/75 px-4 shadow-[0_0_28px_-14px_rgba(99,102,241,0.4)] backdrop-blur-md lg:flex-1">
            <Search className="h-4 w-4 shrink-0 text-secondary/80" aria-hidden="true" />
            <input
              type="search"
              className="grow text-sm placeholder:text-base-content/45"
              placeholder="Search course code or title (e.g. COS 101)"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </label>

          <div className="grid w-full grid-cols-3 gap-1.5 rounded-2xl border border-base-300/80 bg-base-200/65 p-1.5 shadow-[0_0_24px_-14px_rgba(56,189,248,0.28)] backdrop-blur-md lg:w-auto lg:shrink-0 lg:rounded-full lg:px-2">
            <select
              className={`select select-sm h-9 min-h-9 w-full rounded-full border ps-2.5 pe-6 sm:ps-3 sm:pe-7 text-[11px] sm:text-xs font-medium transition-all ${
                department
                  ? "border-primary/70 bg-primary/20 text-base-content shadow-[0_0_14px_rgba(99,102,241,0.35)]"
                  : "border-base-300/70 bg-base-100/80 text-base-content/85"
              }`}
              aria-label="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value as DepartmentType | "")}
            >
              <option value="">All Depts</option>
              {DEPARTMENTS.map((d) => (
                <option key={d} value={d}>
                  {d}
                </option>
              ))}
            </select>

            <select
              className={`select select-sm h-9 min-h-9 w-full rounded-full border ps-2.5 pe-6 sm:ps-3 sm:pe-7 text-[11px] sm:text-xs font-medium transition-all ${
                level
                  ? "border-primary/70 bg-primary/20 text-base-content shadow-[0_0_14px_rgba(99,102,241,0.35)]"
                  : "border-base-300/70 bg-base-100/80 text-base-content/85"
              }`}
              aria-label="Level"
              value={level}
              onChange={(e) => setLevel(e.target.value as LevelType | "")}
            >
              <option value="">All Levels</option>
              {LEVELS.map((l) => (
                <option key={l} value={l}>
                  {l}L
                </option>
              ))}
            </select>

            <select
              className={`select select-sm h-9 min-h-9 w-full rounded-full border ps-2.5 pe-6 sm:ps-3 sm:pe-7 text-[11px] sm:text-xs font-medium transition-all ${
                semester
                  ? "border-primary/70 bg-primary/20 text-base-content shadow-[0_0_14px_rgba(99,102,241,0.35)]"
                  : "border-base-300/70 bg-base-100/80 text-base-content/85"
              }`}
              aria-label="Semester"
              value={semester}
              onChange={(e) => setSemester(e.target.value as Exclude<SemesterType, "all"> | "")}
            >
              <option value="">All Sem.</option>
              {SEMESTERS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </section>

        {/* Course Grid */}
        {filtered.length === 0 ? (
          <div className="flex min-h-56 items-center justify-center rounded-3xl border border-dashed border-base-300 bg-base-200/35 text-center text-base-content/60">
            No courses match your filters.
          </div>
        ) : (
          <section className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((course) => {
              const semesterLabel =
                course.semester === "all"
                  ? "All Semesters"
                  : course.semester === "harmattan"
                    ? "Harmattan"
                    : "Rain";

              return (
                <article
                  key={course.code}
                  className="group relative flex h-full flex-col justify-between gap-5 rounded-3xl border border-base-300/85 bg-base-200/55 p-5 sm:p-6 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.6)] backdrop-blur-sm transition-all duration-300 hover:-translate-y-1 hover:border-primary/55 hover:bg-base-200/80 hover:shadow-[0_0_36px_-10px_rgba(99,102,241,0.45)]"
                >
                  <div className="space-y-3.5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex flex-wrap gap-1.5">
                        {course.departments.map((dept) => (
                          <span
                            key={dept}
                            className="rounded-full border border-primary/25 bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-secondary"
                          >
                            {dept}
                          </span>
                        ))}
                      </div>
                      <span className="rounded-full border border-base-300/80 bg-base-100/75 px-2.5 py-0.5 text-xs font-semibold text-base-content/80">
                        {course.questionCount.toLocaleString()} Qs
                      </span>
                    </div>

                    <div>
                      <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-base-content transition-colors group-hover:text-secondary">
                        {course.code}
                      </h2>
                      <p className="mt-0.5 line-clamp-2 text-xs sm:text-sm text-base-content/70">
                        {course.title}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5 text-xs text-base-content/75">
                      <span className="rounded-full border border-base-300/60 bg-base-100/60 px-2.5 py-0.5 font-medium">
                        {course.level} Level
                      </span>
                      <span className="rounded-full border border-base-300/60 bg-base-100/60 px-2.5 py-0.5 font-medium">
                        {semesterLabel}
                      </span>
                      {course.avgScore !== null ? (
                        <span className="rounded-full bg-success/15 px-2.5 py-0.5 font-semibold text-success">
                          Avg: {course.avgScore}%
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div className="pt-1">
                    <Link
                      href={`/cbt/courses/${course.slug}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-4 py-2.5 text-xs sm:text-sm font-semibold text-primary-content shadow-[0_0_20px_-4px_rgba(99,102,241,0.55)] transition-all hover:brightness-110 hover:shadow-[0_0_26px_-2px_rgba(99,102,241,0.75)] active:scale-95"
                    >
                      <span>Start CBT</span>
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  </div>
                </article>
              );
            })}
          </section>
        )}
      </div>
    </main>
  );
}
