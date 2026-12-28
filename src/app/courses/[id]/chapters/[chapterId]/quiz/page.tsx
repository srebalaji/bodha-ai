import { notFound } from "next/navigation";
import { ChapterQuizWorkspace } from "@/components/ChapterQuizWorkspace";
import { getChapterQuizPayload } from "@/lib/quiz";

export const dynamic = "force-dynamic";

export default async function ChapterQuizPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const { id, chapterId } = await params;
  const payload = getChapterQuizPayload(id, chapterId);

  if (!payload || !payload.chapter.is_unlocked) {
    notFound();
  }

  return <ChapterQuizWorkspace initial={payload} />;
}
