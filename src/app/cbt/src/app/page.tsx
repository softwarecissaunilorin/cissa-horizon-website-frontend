import CourseCatalogClient from "@/components/CourseCatalogClient";
import { listCoursesCatalogSummaries } from "@/lib/question-bank";

export const dynamic = "force-dynamic";

export default function HomePage() {
  const courses = listCoursesCatalogSummaries();
  return <CourseCatalogClient courses={courses} />;
}
