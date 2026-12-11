import { NextResponse } from "next/server";

import { findCourseBySlugOrCode } from "@/lib/cbt/courses";
import { getCourseSummaryFromBank } from "@/lib/cbt/question-bank";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const { slug } = await context.params;
  const found = findCourseBySlugOrCode(slug);
  if (!found) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  const course = getCourseSummaryFromBank(found.code);
  if (!course) {
    return NextResponse.json({ error: "Course not found" }, { status: 404 });
  }

  return NextResponse.json({ course });
}
