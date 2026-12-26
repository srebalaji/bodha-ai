"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function Navbar() {
  const pathname = usePathname();
  const isHome = pathname === "/";
  const isCourses = pathname.startsWith("/courses");

  return (
    <header className="sticky top-0 z-30 h-16 border-b border-[var(--border-hairline)] bg-[var(--bg-canvas)]/95 backdrop-blur-sm">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between px-6">
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-primary)] transition-opacity hover:opacity-85"
        >
          <span className="flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--accent-primary)]">
            <svg
              width="18"
              height="18"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.9"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <path d="M2 6s3-2 10 2c7-4 10-2 10-2v13s-3-2-10 2c-7-4-10-2-10-2V6z" />
              <path d="M12 8v13" />
              <path d="M12 8c0-2.5 2-4.5 4.5-4.5 0 2.5-2 4.5-4.5 4.5z" />
            </svg>
          </span>
          <span className="font-serif text-xl font-medium tracking-tight">BodhaAI</span>
        </Link>

        <nav className="flex h-full items-center gap-7" aria-label="Primary">
          <Link
            href="/"
            className={`relative flex h-full items-center text-sm font-medium transition-colors ${
              isHome
                ? "text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Home
            {isHome && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--accent-primary)]" />
            )}
          </Link>
          <Link
            href="/courses"
            className={`relative flex h-full items-center text-sm font-medium transition-colors ${
              isCourses
                ? "text-[var(--text-primary)]"
                : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            }`}
          >
            Courses
            {isCourses && (
              <span className="absolute inset-x-0 bottom-0 h-0.5 rounded-full bg-[var(--accent-primary)]" />
            )}
          </Link>
        </nav>
      </div>
    </header>
  );
}
