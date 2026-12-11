import { cookies } from "next/headers";
import { NextResponse } from "next/server";

import { DEPARTMENTS, LEVELS, type DepartmentType, type LevelType, type StudentRecord } from "@/lib/cbt/types";

export const dynamic = "force-dynamic";

const STUDENT_COOKIE = "cissa_student_profile";

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const matricNo = (searchParams.get("matricNo") ?? "").trim().toUpperCase();
  if (matricNo.length < 2) {
    return NextResponse.json(
      { error: "Please provide a valid Matric No. or student handle." },
      { status: 400 },
    );
  }

  const cookieStore = await cookies();
  const raw = cookieStore.get(STUDENT_COOKIE)?.value;
  let student: StudentRecord | null = null;
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as StudentRecord;
      if (parsed.matricNo === matricNo) {
        student = parsed;
      }
    } catch {
      // ignore invalid cookie
    }
  }

  return NextResponse.json({
    student,
    stats: {
      totalAttempts: 0,
      completedExams: 0,
      completedPractice: 0,
      coursesAttempted: 0,
      averageScore: null,
      bestScore: null,
    },
    attempts: [],
  });
}

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<{
      studentName: string;
      matricNo: string;
      department: DepartmentType;
      level: LevelType;
    }>;

    const studentName = (body.studentName ?? "").trim();
    const matricNo = (body.matricNo ?? "").trim().toUpperCase();
    if (studentName.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 },
      );
    }
    if (matricNo.length < 2) {
      return NextResponse.json(
        { error: "Matric No. / handle must be at least 2 characters." },
        { status: 400 },
      );
    }

    const department: DepartmentType = DEPARTMENTS.includes(body.department as DepartmentType)
      ? (body.department as DepartmentType)
      : "CSC";
    const level: LevelType = LEVELS.includes(body.level as LevelType)
      ? (body.level as LevelType)
      : "100";

    const now = Date.now();
    const student: StudentRecord = {
      studentName,
      matricNo,
      department,
      level,
      createdAt: now,
      updatedAt: now,
    };

    const response = NextResponse.json({ student }, { status: 200 });
    response.cookies.set(STUDENT_COOKIE, JSON.stringify(student), {
      httpOnly: false,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 365,
    });
    return response;
  } catch (err) {
    console.error("POST /api/students error:", err);
    return NextResponse.json(
      { error: "Failed to save student profile." },
      { status: 500 },
    );
  }
}
