import { CoursesGrid } from "@/components/CoursesGrid";
import { listCoursesWithProgress } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default function CoursesPage() {
  const courses = listCoursesWithProgress();
  return <CoursesGrid courses={courses} />;
}
