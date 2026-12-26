import Link from "next/link";
import { getDb } from "@/db";

export const dynamic = "force-dynamic";

interface CourseRow {
  id: string;
  title: string;
  language_id: string;
  language_code: string;
  status: string;
  chapter_count: number;
  passed_count: number;
}

export default function CoursesPage() {
  const db = getDb();
  const courses = db
    .prepare(
      `SELECT c.id, c.title, c.language_id, c.language_code, c.status,
              COUNT(DISTINCT ch.id) AS chapter_count,
              SUM(CASE WHEN ch.is_completed = 1 THEN 1 ELSE 0 END) AS passed_count
       FROM courses c
       LEFT JOIN chapters ch ON ch.course_id = c.id
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
    )
    .all() as CourseRow[];

  return (
    <div className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="font-serif text-3xl font-medium tracking-tight text-[var(--text-primary)]">
          Your Courses
        </h1>
        <Link
          href="/"
          className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
        >
          + New Course
        </Link>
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
            Go to Home →
          </Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => {
            const pct =
              course.chapter_count > 0
                ? Math.round((course.passed_count / course.chapter_count) * 100)
                : 0;
            return (
              <div
                key={course.id}
                className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 transition-colors hover:border-[var(--accent-primary)]/50"
              >
                <div>
                  <span className="inline-flex rounded-full bg-[var(--bg-subtle)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
                    {course.language_code}
                  </span>
                  <h2 className="mt-3 font-serif text-xl font-medium text-[var(--text-primary)]">
                    {course.title}
                  </h2>
                  <p className="mt-1 text-xs text-[var(--text-secondary)]">
                    {course.chapter_count} Chapters
                  </p>
                </div>

                <div className="mt-6">
                  <div className="flex items-center gap-3">
                    <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                      <div
                        className="h-full rounded-full bg-[var(--accent-primary)]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="font-mono text-xs text-[var(--text-secondary)]">{pct}%</span>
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
