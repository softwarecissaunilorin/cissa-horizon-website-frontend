import { notFound } from "next/navigation";

import CourseLobbyClient from "@/app/cbt/_components/CourseLobbyClient";
import { findCourseBySlugOrCode } from "@/lib/cbt/courses";
import { getCourseSummaryFromBank } from "@/lib/cbt/question-bank";

export const dynamic = "force-dynamic";

export default async function CoursePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const found = findCourseBySlugOrCode(slug);
  if (!found) notFound();

  const course = getCourseSummaryFromBank(found.code);
  if (!course) notFound();

  return <CourseLobbyClient course={course} />;
}
