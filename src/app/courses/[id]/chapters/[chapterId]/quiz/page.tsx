import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Mic, Sparkles } from "lucide-react";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

export default async function ChapterQuizPlaceholderPage({
  params,
}: {
  params: Promise<{ id: string; chapterId: string }>;
}) {
  const { id, chapterId } = await params;
  const db = getDb();
  const chapter = db
    .prepare(`SELECT id, order_index, title FROM chapters WHERE id = ? AND course_id = ?`)
    .get(chapterId, id) as { id: string; order_index: number; title: string } | undefined;

  if (!chapter) {
    notFound();
  }

  const firstLesson = db
    .prepare(`SELECT id FROM lessons WHERE chapter_id = ? ORDER BY order_index ASC LIMIT 1`)
    .get(chapterId) as { id: string } | undefined;

  return (
    <div className="mx-auto max-w-3xl px-6 py-14">
      <Link
        href={
          firstLesson
            ? `/courses/${id}/lessons/${firstLesson.id}`
            : `/courses/${id}`
        }
        className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
      >
        <ArrowLeft className="h-4 w-4" />
        Back to Lesson
      </Link>

      <div className="mt-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-8">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
          <Sparkles className="h-3.5 w-3.5" />
          English Chapter Gate Quiz • Coming in Day 4
        </span>
        <h1 className="indic-text mt-4 font-serif text-3xl font-medium text-[var(--text-primary)]">
          Chapter {chapter.order_index} Quiz: {chapter.title}
        </h1>
        <p className="mt-3 text-sm text-[var(--text-secondary)]">
          The English-only MCQ + Saaras voice answer + Sarvam 105B LLM Judgement workspace for this
          chapter is already generated in SQLite and will be wired up on Day 4.
        </p>

        <div className="mt-6 flex items-center gap-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-xs text-[var(--text-secondary)]">
          <Mic className="h-4 w-4 text-[var(--accent-primary)]" />
          <span>
            Ready in database: English MCQs, open-ended prompts, grading rubrics, and chapter
            keyterms for Saaras v4.
          </span>
        </div>
      </div>
    </div>
  );
}
