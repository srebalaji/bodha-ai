import { notFound } from "next/navigation";
import { LessonStudio } from "@/components/LessonStudio";
import { getLessonStudioPayload } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function LessonStudioPage({
  params,
}: {
  params: Promise<{ id: string; lessonId: string }>;
}) {
  const { id, lessonId } = await params;
  const payload = getLessonStudioPayload(id, lessonId);

  if (!payload || !payload.chapter.is_unlocked) {
    notFound();
  }

  return <LessonStudio initial={payload} />;
}
