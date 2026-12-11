import CourseCatalogClient from "@/app/cbt/_components/CourseCatalogClient";
import { listCoursesCatalogSummaries } from "@/lib/cbt/question-bank";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const courses = listCoursesCatalogSummaries();
  return <CourseCatalogClient courses={courses} />;
}
