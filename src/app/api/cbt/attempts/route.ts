import { NextResponse } from "next/server";

import {
  ACTIVE_ATTEMPT_COOKIE,
  createCookieSafeToken,
  createStatelessAttempt,
} from "@/lib/cbt/attempt-token";
import { findCourseBySlugOrCode } from "@/lib/cbt/courses";
import {
  DEPARTMENTS,
  LEVELS,
  type AttemptMode,
  type DepartmentType,
  type Difficulty,
  type LevelType,
  type QuestionKind,
} from "@/lib/cbt/types";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<{
      courseCode: string;
      mode: AttemptMode;
      questionCount: number;
      durationMinutes: number;
      topic: string;
      difficulty: Difficulty | "";
      questionKind: QuestionKind | "";
      studentName: string;
      matricNo: string;
      department: DepartmentType;
      level: LevelType;
    }>;

    const course = body.courseCode ? findCourseBySlugOrCode(body.courseCode) : undefined;
    if (!course) {
      return NextResponse.json({ error: "Invalid course selected." }, { status: 400 });
    }

    const studentName = (body.studentName ?? "").trim();
    const matricNo = (body.matricNo ?? "").trim();
    if (studentName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your display name (at least 2 characters)." },
        { status: 400 },
      );
    }
    if (matricNo.length < 2) {
      return NextResponse.json(
        { error: "Please enter your Matric No. or Student Handle." },
        { status: 400 },
      );
    }

    const mode: AttemptMode = body.mode === "practice" ? "practice" : "exam";
    const department: DepartmentType = DEPARTMENTS.includes(body.department as DepartmentType)
      ? (body.department as DepartmentType)
      : course.departments[0];
    const level: LevelType = LEVELS.includes(body.level as LevelType)
      ? (body.level as LevelType)
      : course.level;

    const questionCount = Number(body.questionCount) || 20;
    const durationMinutes =
      Number(body.durationMinutes) || Math.max(10, Math.round(questionCount * 0.75));

    const { attempt, token, payload } = createStatelessAttempt({
      courseCode: course.code,
      mode,
      questionCount,
      durationMinutes,
      topic: body.topic,
      difficulty: body.difficulty,
      questionKind: body.questionKind,
      studentName,
      matricNo,
      department,
      level,
    });

    const response = NextResponse.json({ attempt }, { status: 201 });
    response.cookies.set(ACTIVE_ATTEMPT_COOKIE, createCookieSafeToken(payload, token), {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });
    return response;
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to start CBT session.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
