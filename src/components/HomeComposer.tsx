"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  ChevronDown,
  FileText,
  Globe,
  Link2,
  Loader2,
  Plus,
  Search,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { SUPPORTED_LANGUAGES, type LanguageOption } from "@/lib/languages";

const GENERATION_STEPS = [
  "Extracting content from PDFs & YouTube transcript...",
  "Structuring chapters, mother-tongue visuals & video scripts (Sarvam 105B)...",
  "Building English chapter gate quizzes...",
];

export function HomeComposer() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const langDropdownRef = useRef<HTMLDivElement>(null);

  const [files, setFiles] = useState<File[]>([]);
  const [youtubeUrls, setYoutubeUrls] = useState<string[]>([]);
  const [pastedText, setPastedText] = useState("");
  const [focusTopic, setFocusTopic] = useState("");
  const [showPasteFallback, setShowPasteFallback] = useState(false);

  const [isDragging, setIsDragging] = useState(false);
  const [plusOpen, setPlusOpen] = useState(false);
  const [showYtInput, setShowYtInput] = useState(false);
  const [ytDraft, setYtDraft] = useState("");

  const [langOpen, setLangOpen] = useState(false);
  const [langQuery, setLangQuery] = useState("");
  const [selectedLang, setSelectedLang] = useState<LanguageOption>(SUPPORTED_LANGUAGES[0]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    function handleOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setPlusOpen(false);
        setShowYtInput(false);
      }
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPlusOpen(false);
        setShowYtInput(false);
        setLangOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (!isSubmitting) {
      setStepIdx(0);
      return;
    }
    const timer = setInterval(() => {
      setStepIdx((prev) => (prev < GENERATION_STEPS.length - 1 ? prev + 1 : prev));
    }, 6500);
    return () => clearInterval(timer);
  }, [isSubmitting]);

  const filteredLanguages = useMemo(() => {
    const q = langQuery.trim().toLowerCase();
    if (!q) return SUPPORTED_LANGUAGES;
    return SUPPORTED_LANGUAGES.filter(
      (l) =>
        l.label.toLowerCase().includes(q) ||
        l.nativeLabel.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q),
    );
  }, [langQuery]);

  function addFiles(incoming: FileList | null) {
    if (!incoming) return;
    const pdfs = Array.from(incoming).filter(
      (f) => f.type === "application/pdf" || f.name.toLowerCase().endsWith(".pdf"),
    );
    if (pdfs.length === 0) {
      setErrorMsg("Only PDF files are supported right now.");
      return;
    }
    setErrorMsg(null);
    setFiles((prev) => [...prev, ...pdfs]);
  }

  function handleAddYouTube() {
    const trimmed = ytDraft.trim();
    if (!trimmed) return;
    setErrorMsg(null);
    setYoutubeUrls((prev) => (prev.includes(trimmed) ? prev : [...prev, trimmed]));
    setYtDraft("");
    setShowYtInput(false);
    setPlusOpen(false);
  }

  async function handleCreateCourse() {
    if (files.length === 0 && youtubeUrls.length === 0 && !pastedText.trim()) {
      setErrorMsg("Add at least one PDF, YouTube link, or pasted transcript.");
      return;
    }

    setIsSubmitting(true);
    setErrorMsg(null);

    try {
      const fd = new FormData();
      fd.set("languageId", selectedLang.id);
      fd.set("sourceLanguage", "en-IN");
      if (focusTopic.trim()) fd.set("focusTopic", focusTopic.trim());
      for (const f of files) fd.append("files", f);
      for (const u of youtubeUrls) fd.append("youtubeUrls", u);
      if (pastedText.trim()) fd.set("pastedText", pastedText.trim());

      const res = await fetch("/api/courses", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; courseId?: string; error?: string };
      if (!res.ok || !data.courseId) {
        throw new Error(data.error || "Failed to generate course.");
      }

      router.push(`/courses/${data.courseId}`);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Something went wrong.");
      setIsSubmitting(false);
    }
  }

  const hasSources = files.length > 0 || youtubeUrls.length > 0 || pastedText.trim().length > 0;

  return (
    <div className="mx-auto flex max-w-3xl flex-col items-center px-6 py-16 md:py-24">
      <h1 className="text-center font-serif text-4xl font-medium tracking-tight text-[var(--text-primary)] md:text-5xl">
        Build a personalized video course in minutes
      </h1>
      <p className="mt-3 max-w-xl text-center text-base text-[var(--text-secondary)]">
        Drop PDFs or add a YouTube link with transcript to learn bite-sized chapters in your Indian
        mother tongue.
      </p>

      {/* Single Composer Card */}
      <div className="mt-10 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 shadow-[0_4px_20px_-4px_rgba(20,30,27,0.06)]">
        <input
          ref={fileInputRef}
          type="file"
          accept=".pdf,application/pdf"
          multiple
          className="hidden"
          onChange={(e) => {
            addFiles(e.target.files);
            e.target.value = "";
          }}
        />

        {/* Drag & Drop Box */}
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setIsDragging(false);
            addFiles(e.dataTransfer.files);
          }}
          className={`relative flex min-h-[150px] flex-col items-center justify-center rounded-xl border border-dashed p-5 transition-colors ${
            isDragging
              ? "border-[var(--accent-primary)] bg-[var(--accent-soft)]/45"
              : "border-[var(--border-strong)] bg-[var(--bg-canvas)]/45"
          }`}
        >
          <div className="flex flex-wrap items-center justify-center gap-3 text-center">
            <Upload className="h-5 w-5 text-[var(--text-secondary)]" />
            <span className="text-sm text-[var(--text-secondary)]">
              Drag and drop PDFs here, or add a source
            </span>

            {/* Plus Button + Floating Popover */}
            <div ref={popoverRef} className="relative">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => {
                  setPlusOpen((prev) => !prev);
                  setShowYtInput(false);
                }}
                aria-label="Add files or YouTube link"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--accent-soft)] text-[var(--accent-primary)] transition-transform hover:scale-105 hover:bg-[var(--accent-primary)] hover:text-white disabled:opacity-50"
              >
                <Plus className={`h-4 w-4 transition-transform ${plusOpen ? "rotate-45" : ""}`} />
              </button>

              {plusOpen && (
                <div className="absolute left-1/2 top-full z-30 mt-2 w-72 -translate-x-1/2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-1.5 shadow-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setPlusOpen(false);
                      fileInputRef.current?.click();
                    }}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <FileText className="h-4 w-4 text-[var(--accent-primary)]" />
                    <div>
                      <div className="font-medium">Upload Files</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        PDF textbooks, notes, papers
                      </div>
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => setShowYtInput((prev) => !prev)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left text-sm text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                  >
                    <Link2 className="h-4 w-4 text-[var(--accent-amber)]" />
                    <div>
                      <div className="font-medium">YouTube Link</div>
                      <div className="text-xs text-[var(--text-secondary)]">
                        Paste video link with transcript
                      </div>
                    </div>
                  </button>

                  {showYtInput && (
                    <div className="mt-1.5 border-t border-[var(--border-hairline)] p-2">
                      <div className="flex gap-1.5">
                        <input
                          type="url"
                          value={ytDraft}
                          onChange={(e) => setYtDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              handleAddYouTube();
                            }
                          }}
                          placeholder="https://youtube.com/watch?v=..."
                          className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1.5 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                          autoFocus
                        />
                        <button
                          type="button"
                          onClick={handleAddYouTube}
                          className="shrink-0 rounded-lg bg-[var(--accent-primary)] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[var(--accent-primary-hover)]"
                        >
                          Add
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* Attached Source Chips */}
          {hasSources && (
            <div className="mt-4 flex w-full flex-wrap justify-center gap-2">
              {files.map((file, idx) => (
                <span
                  key={`${file.name}-${idx}`}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
                >
                  <FileText className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
                  <span className="max-w-[180px] truncate">{file.name}</span>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    aria-label={`Remove ${file.name}`}
                    onClick={() => setFiles((prev) => prev.filter((_, i) => i !== idx))}
                    className="ml-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}

              {youtubeUrls.map((url) => (
                <span
                  key={url}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]"
                >
                  <Link2 className="h-3.5 w-3.5 text-[var(--accent-amber)]" />
                  <span className="max-w-[210px] truncate">{url}</span>
                  <button
                    type="button"
                    disabled={isSubmitting}
                    aria-label={`Remove ${url}`}
                    onClick={() => setYoutubeUrls((prev) => prev.filter((u) => u !== url))}
                    className="ml-0.5 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                </span>
              ))}
            </div>
          )}

          {/* Optional Paste Transcript / Focus Toggle */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => setShowPasteFallback((prev) => !prev)}
            className="mt-3 text-xs text-[var(--text-secondary)] underline-offset-2 hover:text-[var(--text-primary)] hover:underline"
          >
            {showPasteFallback
              ? "Hide transcript & focus options"
              : "Or paste transcript / focus topic"}
          </button>

          {showPasteFallback && (
            <div className="mt-2.5 w-full space-y-2">
              <input
                type="text"
                value={focusTopic}
                onChange={(e) => setFocusTopic(e.target.value)}
                placeholder="Optional focus topic (e.g., Chapter 3 Replication & Consensus)"
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
              <textarea
                value={pastedText}
                onChange={(e) => setPastedText(e.target.value)}
                rows={3}
                placeholder="Paste lecture transcript or study notes here..."
                className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>
          )}
        </div>

        {/* Bottom Control Bar: Searchable Language Dropdown + Create Course */}
        <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-[var(--border-hairline)] pt-3">
          <div ref={langDropdownRef} className="relative">
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => setLangOpen((prev) => !prev)}
              aria-expanded={langOpen}
              className="inline-flex items-center gap-2 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-sm font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-60"
            >
              <Globe className="h-4 w-4 text-[var(--accent-primary)]" />
              <span className="indic-text">
                {selectedLang.nativeLabel} · {selectedLang.label}
              </span>
              <ChevronDown className="h-4 w-4 text-[var(--text-secondary)]" />
            </button>

            {langOpen && (
              <div className="absolute left-0 top-full z-30 mt-2 w-72 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-2 shadow-xl">
                <div className="relative mb-1.5">
                  <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[var(--text-secondary)]" />
                  <input
                    type="text"
                    value={langQuery}
                    onChange={(e) => setLangQuery(e.target.value)}
                    placeholder="Search language..."
                    className="w-full rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] py-1.5 pl-8 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    autoFocus
                  />
                </div>
                <div className="max-h-56 overflow-y-auto py-1">
                  {filteredLanguages.length === 0 ? (
                    <div className="px-3 py-2 text-xs text-[var(--text-secondary)]">
                      No matching language
                    </div>
                  ) : (
                    filteredLanguages.map((lang) => {
                      const active = lang.id === selectedLang.id;
                      return (
                        <button
                          key={lang.id}
                          type="button"
                          onClick={() => {
                            setSelectedLang(lang);
                            setLangOpen(false);
                            setLangQuery("");
                          }}
                          className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-xs transition-colors ${
                            active
                              ? "bg-[var(--accent-soft)] font-medium text-[var(--accent-primary)]"
                              : "text-[var(--text-primary)] hover:bg-[var(--bg-subtle)]"
                          }`}
                        >
                          <span className="indic-text">
                            {lang.nativeLabel}{" "}
                            <span className="text-[var(--text-secondary)]">· {lang.label}</span>
                          </span>
                          {active && <Check className="h-3.5 w-3.5 shrink-0" />}
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleCreateCourse}
            disabled={isSubmitting}
            className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Building Course...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                Create Course
              </>
            )}
          </button>
        </div>
      </div>

      {isSubmitting && (
        <div className="mt-5 w-full rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5">
          <div className="flex items-center gap-2.5 text-sm font-medium text-[var(--text-primary)]">
            <Loader2 className="h-4 w-4 animate-spin text-[var(--accent-primary)]" />
            <span>Creating your {selectedLang.label} video course...</span>
          </div>
          <div className="mt-3 space-y-2">
            {GENERATION_STEPS.map((label, idx) => {
              const done = idx < stepIdx;
              const active = idx === stepIdx;
              return (
                <div
                  key={label}
                  className={`flex items-center gap-2.5 text-xs ${
                    active
                      ? "font-medium text-[var(--accent-primary)]"
                      : done
                        ? "text-[var(--status-pass)]"
                        : "text-[var(--text-secondary)]"
                  }`}
                >
                  <span
                    className={`h-2 w-2 rounded-full ${
                      active
                        ? "bg-[var(--accent-primary)]"
                        : done
                          ? "bg-[var(--status-pass)]"
                          : "bg-[var(--border-strong)]"
                    }`}
                  />
                  <span>{label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {errorMsg && (
        <div className="mt-4 w-full rounded-xl border border-[var(--status-error)]/25 bg-[var(--status-error-soft)] px-4 py-3 text-sm text-[var(--status-error)]">
          {errorMsg}
        </div>
      )}
    </div>
  );
}
