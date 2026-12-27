"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Search } from "lucide-react";
import type { CourseListItem } from "@/lib/courses";
import { getLanguageById } from "@/lib/languages";

interface CoursesGridProps {
  courses: CourseListItem[];
}

export function CoursesGrid({ courses }: CoursesGridProps) {
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return courses;
    return courses.filter((c) => {
      const lang = getLanguageById(c.language_id);
      return (
        c.title.toLowerCase().includes(q) ||
        lang.label.toLowerCase().includes(q) ||
        lang.nativeLabel.toLowerCase().includes(q)
      );
    });
  }, [courses, query]);

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--text-primary)] md:text-4xl">
          Your Courses
        </h1>

        <div className="relative w-full sm:w-72">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-secondary)]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search courses..."
            className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] py-2 pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      </div>

      {courses.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-12 text-center">
          <h2 className="font-serif text-xl font-medium text-[var(--text-primary)]">
            No courses yet
          </h2>
          <p className="mt-2 text-sm text-[var(--text-secondary)]">
            Upload a PDF or paste a YouTube link on the Home tab to generate your first
            mother-tongue video course.
          </p>
          <Link
            href="/"
            className="mt-6 inline-flex items-center rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)]"
          >
            Create a Course →
          </Link>
        </div>
      ) : filtered.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-10 text-center text-sm text-[var(--text-secondary)]">
          No courses match &ldquo;{query}&rdquo;.
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((course) => {
            const lang = getLanguageById(course.language_id);
            const pct =
              course.chapter_count > 0
                ? Math.round((course.passed_count / course.chapter_count) * 100)
                : 0;
            const isCompleted = course.chapter_count > 0 && course.passed_count === course.chapter_count;
            const isNotStarted = course.completed_lesson_count === 0 && course.passed_count === 0;

            const studioHref = course.first_active_lesson_id
              ? `/courses/${course.id}/lessons/${course.first_active_lesson_id}`
              : `/courses/${course.id}`;

            return (
              <div
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-[0_2px_12px_-4px_rgba(20,30,27,0.04)] transition-colors hover:border-[var(--accent-primary)]/50"
              >
                <div>
                  <span className="indic-text inline-flex rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                    {lang.nativeLabel} {lang.label}
                  </span>

                  <Link href={`/courses/${course.id}`} className="mt-3 block">
                    <h2 className="indic-text font-serif text-xl font-medium text-[var(--text-primary)] hover:text-[var(--accent-primary)]">
                      {course.title}
                    </h2>
                  </Link>

                  <p className="mt-1.5 text-xs text-[var(--text-secondary)]">
                    {course.chapter_count} Chapters • {course.lesson_count} Video Lessons
                  </p>
                </div>

                <div className="mt-6">
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className={`h-full rounded-full transition-all ${
                          isCompleted ? "bg-[var(--status-pass)]" : "bg-[var(--accent-primary)]"
                        }`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span
                      className={`shrink-0 text-xs font-medium ${
                        isCompleted
                          ? "text-[var(--status-pass)]"
                          : isNotStarted
                            ? "text-[var(--accent-amber)]"
                            : "font-mono text-[var(--text-secondary)]"
                      }`}
                    >
                      {isCompleted
                        ? "Completed 100%"
                        : isNotStarted
                          ? "Not Started"
                          : `${pct}%`}
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-sm font-medium">
                    <Link
                      href={studioHref}
                      className="text-[var(--accent-primary)] hover:text-[var(--accent-primary-hover)]"
                    >
                      {isCompleted ? "Review Studio →" : "Open Studio →"}
                    </Link>
                    <Link
                      href={`/courses/${course.id}`}
                      className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    >
                      Roadmap
                    </Link>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
