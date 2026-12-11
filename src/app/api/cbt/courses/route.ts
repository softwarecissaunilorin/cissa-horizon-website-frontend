import { NextResponse } from "next/server";

import { listCoursesCatalogSummaries } from "@/lib/cbt/question-bank";

export const dynamic = "force-dynamic";

export async function GET() {
  const courses = listCoursesCatalogSummaries();
  return NextResponse.json({ courses });
}
