import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Check, FileText, Link2, Lock, Play, Sparkles } from "lucide-react";
import { getCourseDetail } from "@/lib/courses";

export const dynamic = "force-dynamic";

export default async function CourseRoadmapPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const course = getCourseDetail(id);
  if (!course) {
    notFound();
  }

  const passedCount = course.chapters.filter((ch) => ch.is_completed).length;
  const totalCount = course.chapters.length;
  const pct = totalCount > 0 ? Math.round((passedCount / totalCount) * 100) : 0;

  return (
    <div className="mx-auto max-w-4xl px-6 py-10">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Link
          href="/courses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Courses
        </Link>

        <span className="indic-text inline-flex items-center rounded-full border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-1 text-xs font-medium text-[var(--text-primary)]">
          {course.language.nativeLabel} · {course.language.label}
        </span>
      </div>

      {/* Course Header */}
      <div className="mt-6 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 md:p-8">
        <h1 className="indic-text font-serif text-3xl font-medium tracking-tight text-[var(--text-primary)]">
          {course.title}
        </h1>
        {course.description && (
          <p className="indic-text mt-2 text-sm text-[var(--text-secondary)]">
            {course.description}
          </p>
        )}

        <div className="mt-5">
          <div className="flex items-center justify-between text-xs font-medium text-[var(--text-secondary)]">
            <span>
              {passedCount} of {totalCount} Chapters Passed
            </span>
            <span className="font-mono">{pct}%</span>
          </div>
          <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>

        {course.sources.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {course.sources.map((src) => (
              <span
                key={src.id}
                className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 text-xs text-[var(--text-secondary)]"
              >
                {src.type === "youtube" ? (
                  <Link2 className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                ) : (
                  <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                )}
                <span className="max-w-[240px] truncate">{src.label}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Vertical Chapter-Gated Path */}
      <div className="relative mt-10 space-y-5 pl-9">
        <div
          aria-hidden="true"
          className="absolute bottom-6 left-[15px] top-6 w-0.5 bg-[var(--border-hairline)]"
        />

        {course.chapters.map((chapter) => {
          const nextLesson =
            chapter.lessons.find((l) => !l.is_completed) ?? chapter.lessons[0];
          const isPassed = chapter.is_completed;
          const isUnlocked = chapter.is_unlocked;

          return (
            <div key={chapter.id} className="relative">
              {/* Timeline Node Marker */}
              <span
                className={`absolute -left-9 top-6 flex h-8 w-8 items-center justify-center rounded-full border ${
                  isPassed
                    ? "border-[var(--status-pass)] bg-[var(--status-pass-soft)] text-[var(--status-pass)]"
                    : isUnlocked
                      ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] text-[var(--accent-primary)]"
                      : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-secondary)]"
                }`}
              >
                {isPassed ? (
                  <Check className="h-4 w-4" />
                ) : isUnlocked ? (
                  <Play className="h-3.5 w-3.5 fill-current" />
                ) : (
                  <Lock className="h-3.5 w-3.5" />
                )}
              </span>

              <div
                className={`rounded-2xl border bg-[var(--bg-surface)] p-6 transition-colors ${
                  isUnlocked && !isPassed
                    ? "border-[var(--accent-primary)] shadow-[0_4px_20px_-4px_rgba(15,118,110,0.12)]"
                    : !isUnlocked
                      ? "border-[var(--border-hairline)] opacity-75"
                      : "border-[var(--border-hairline)]"
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="text-xs font-medium uppercase tracking-wider text-[var(--text-secondary)]">
                      Chapter {chapter.order_index}
                    </div>
                    <h2 className="indic-text mt-1 font-serif text-xl font-medium text-[var(--text-primary)]">
                      {chapter.title}
                    </h2>
                  </div>

                  {isPassed ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--status-pass-soft)] px-3 py-1 text-xs font-medium text-[var(--status-pass)]">
                      <Check className="h-3.5 w-3.5" />
                      Passed{chapter.best_score !== null ? ` • ${Math.round(chapter.best_score)}%` : ""}
                    </span>
                  ) : isUnlocked ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--accent-soft)] px-3 py-1 text-xs font-medium text-[var(--accent-primary)]">
                      <Sparkles className="h-3 w-3" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-secondary)]">
                      <Lock className="h-3 w-3" />
                      Locked
                    </span>
                  )}
                </div>

                {chapter.summary && (
                  <p className="indic-text mt-2 text-sm text-[var(--text-secondary)]">
                    {chapter.summary}
                  </p>
                )}

                {isUnlocked ? (
                  <div className="mt-4">
                    <div className="space-y-1.5">
                      {chapter.lessons.map((lesson) => (
                        <Link
                          key={lesson.id}
                          href={`/courses/${course.id}/lessons/${lesson.id}`}
                          className="flex items-center justify-between rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/55 px-3.5 py-2 text-sm hover:border-[var(--accent-primary)]/60 hover:bg-[var(--accent-soft)]/35"
                        >
                          <span className="indic-text flex items-center gap-2 text-[var(--text-primary)]">
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-full text-[11px] font-medium ${
                                lesson.is_completed
                                  ? "bg-[var(--status-pass-soft)] text-[var(--status-pass)]"
                                  : "bg-[var(--bg-subtle)] text-[var(--text-secondary)]"
                              }`}
                            >
                              {lesson.is_completed ? "✓" : lesson.order_index}
                            </span>
                            {lesson.title}
                          </span>
                          <span className="text-xs font-medium text-[var(--accent-primary)]">
                            Watch →
                          </span>
                        </Link>
                      ))}
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-3">
                      {nextLesson && (
                        <Link
                          href={`/courses/${course.id}/lessons/${nextLesson.id}`}
                          className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)]"
                        >
                          {isPassed
                            ? "Review Chapter →"
                            : nextLesson.order_index > 1
                              ? `Continue Lesson ${nextLesson.order_index} →`
                              : "Start Video Lessons →"}
                        </Link>
                      )}
                      <Link
                        href={`/courses/${course.id}/chapters/${chapter.id}/quiz`}
                        className="inline-flex items-center rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                      >
                        Take English Quiz
                      </Link>
                    </div>
                  </div>
                ) : (
                  <p className="mt-3 text-xs text-[var(--text-secondary)]">
                    Pass Chapter {chapter.order_index - 1} English Quiz (≥ 70%) to unlock{" "}
                    {chapter.lessons.length} video lessons.
                  </p>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
