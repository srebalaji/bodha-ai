"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Loader2,
  Mic,
  RotateCcw,
  Sparkles,
  Type,
  X,
} from "lucide-react";
import { AudioAnswerRecorder } from "@/components/AudioAnswerRecorder";
import type { ChapterQuizPayload } from "@/lib/quiz";
import type { QuizEvaluationResult } from "@/lib/schemas/quiz";

interface ChapterQuizWorkspaceProps {
  initial: ChapterQuizPayload;
}

export function ChapterQuizWorkspace({ initial }: ChapterQuizWorkspaceProps) {
  const mcqs = initial.quiz.mcqs;
  const openEnded = initial.quiz.open_ended;
  const totalQuestions = mcqs.length + openEnded.length;

  const [activeIdx, setActiveIdx] = useState(0);
  const [mcqAnswers, setMcqAnswers] = useState<number[]>(() =>
    Array(mcqs.length).fill(-1),
  );
  const [openAnswers, setOpenAnswers] = useState<
    Array<{ mode: "text" | "voice"; text: string }>
  >(() =>
    openEnded.map(() => ({ mode: "voice" as const, text: "" })),
  );

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<QuizEvaluationResult | null>(
    initial.latestAttempt,
  );

  const backHref = initial.backLessonId
    ? `/courses/${initial.course.id}/lessons/${initial.backLessonId}`
    : `/courses/${initial.course.id}`;

  const isMcq = activeIdx < mcqs.length;
  const openIdx = activeIdx - mcqs.length;

  const isQuestionAnswered = (idx: number): boolean => {
    if (idx < mcqs.length) return mcqAnswers[idx] >= 0;
    const oIdx = idx - mcqs.length;
    return (openAnswers[oIdx]?.text.trim().length ?? 0) > 0;
  };

  const answeredCount = Array.from({ length: totalQuestions }, (_, i) =>
    isQuestionAnswered(i),
  ).filter(Boolean).length;

  const progressPct =
    totalQuestions > 0 ? Math.round(((activeIdx + 1) / totalQuestions) * 100) : 100;

  async function handleSubmitQuiz() {
    if (answeredCount < totalQuestions) {
      setSubmitError(
        `Please answer all ${totalQuestions} questions before submitting (${answeredCount}/${totalQuestions} answered).`,
      );
      return;
    }

    setIsSubmitting(true);
    setSubmitError(null);
    try {
      const res = await fetch(`/api/chapters/${initial.chapter.id}/quiz/submit`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mcqAnswers,
          openEndedAnswers: openAnswers.map((ans, index) => ({
            index,
            mode: ans.mode,
            answerText: ans.text.trim(),
          })),
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        evaluation?: QuizEvaluationResult;
        error?: string;
      };
      if (!res.ok || !data.evaluation) {
        throw new Error(data.error || "Could not evaluate quiz.");
      }
      setEvaluation(data.evaluation);
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : "Quiz submission failed.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleRetry() {
    setEvaluation(null);
    setActiveIdx(0);
    setSubmitError(null);
  }

  return (
    <div className="mx-auto max-w-6xl px-6 py-6">
      {/* Quiz Sub-Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--border-hairline)] pb-4">
        <div className="flex flex-wrap items-center gap-2.5 text-sm text-[var(--text-secondary)]">
          <Link
            href={backHref}
            className="inline-flex items-center gap-1 font-medium hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Lesson
          </Link>
          <span>|</span>
          <span className="font-medium text-[var(--text-primary)]">
            Chapter {initial.chapter.order_index} Quiz (English Only)
          </span>
          <span>•</span>
          <span>
            {initial.nextChapter
              ? `Pass ≥ 70% to unlock Chapter ${initial.nextChapter.order_index}`
              : "Pass ≥ 70% to complete course"}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <span className="font-mono text-xs font-medium text-[var(--text-primary)]">
            Question {activeIdx + 1} of {totalQuestions}
          </span>
          <div className="h-2 w-28 overflow-hidden rounded-full bg-[var(--bg-subtle)]">
            <div
              className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </div>

      {/* 2-Column Split Layout */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.35fr_1fr]">
        {/* Left Card: Question Workspace */}
        <section className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-[0_2px_12px_-4px_rgba(20,30,27,0.04)]">
          <div>
            {/* Question Stepper Pills */}
            <div className="flex flex-wrap items-center gap-2">
              {Array.from({ length: totalQuestions }, (_, idx) => {
                const answered = isQuestionAnswered(idx);
                const active = idx === activeIdx;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                      active
                        ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                        : answered
                          ? "border-[var(--status-pass)]/30 bg-[var(--status-pass-soft)] text-[var(--status-pass)]"
                          : "border-[var(--border-hairline)] bg-[var(--bg-canvas)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                    }`}
                  >
                    <span>Q{idx + 1}</span>
                    {answered && !active && <Check className="h-3 w-3" />}
                    {active && <span className="ml-0.5 text-[10px] opacity-90">Active</span>}
                  </button>
                );
              })}
            </div>

            {/* Question Type Badge */}
            <div className="mt-5">
              <span className="inline-flex rounded-full bg-[var(--accent-soft)] px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-primary)]">
                {isMcq
                  ? "Multiple Choice • English"
                  : "Open-Ended Concept Check • English"}
              </span>
            </div>

            {/* Question Content */}
            {isMcq ? (
              <div className="mt-4">
                <h1 className="text-xl font-semibold leading-snug text-[var(--text-primary)]">
                  {mcqs[activeIdx].question}
                </h1>

                <div className="mt-5 space-y-2.5">
                  {mcqs[activeIdx].options.map((opt, optIdx) => {
                    const selected = mcqAnswers[activeIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() =>
                          setMcqAnswers((prev) =>
                            prev.map((val, i) => (i === activeIdx ? optIdx : val)),
                          )
                        }
                        className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm transition-colors ${
                          selected
                            ? "border-[var(--accent-primary)] bg-[var(--accent-soft)] font-medium text-[var(--text-primary)]"
                            : "border-[var(--border-hairline)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-[var(--border-strong)] hover:bg-[var(--bg-canvas)]"
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                            selected
                              ? "border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white"
                              : "border-[var(--border-strong)] text-[var(--text-secondary)]"
                          }`}
                        >
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            ) : (
              <div className="mt-4">
                <h1 className="text-xl font-semibold leading-snug text-[var(--text-primary)]">
                  {openEnded[openIdx].prompt}
                </h1>

                {/* Mode Toggle */}
                <div className="mt-4 inline-flex rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-1">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAnswers((prev) =>
                        prev.map((a, i) => (i === openIdx ? { ...a, mode: "text" } : a)),
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      openAnswers[openIdx]?.mode === "text"
                        ? "bg-[var(--accent-primary)] text-white"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Type className="h-3.5 w-3.5" />
                    Type Answer
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setOpenAnswers((prev) =>
                        prev.map((a, i) => (i === openIdx ? { ...a, mode: "voice" } : a)),
                      )
                    }
                    className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
                      openAnswers[openIdx]?.mode === "voice"
                        ? "bg-[var(--accent-primary)] text-white"
                        : "text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                    }`}
                  >
                    <Mic className="h-3.5 w-3.5" />
                    Record Voice
                  </button>
                </div>

                <div className="mt-4">
                  {openAnswers[openIdx]?.mode === "voice" ? (
                    <AudioAnswerRecorder
                      key={openIdx}
                      chapterId={initial.chapter.id}
                      transcript={openAnswers[openIdx].text}
                      onTranscriptChange={(text) =>
                        setOpenAnswers((prev) =>
                          prev.map((a, i) => (i === openIdx ? { ...a, text } : a)),
                        )
                      }
                    />
                  ) : (
                    <textarea
                      value={openAnswers[openIdx]?.text ?? ""}
                      onChange={(e) =>
                        setOpenAnswers((prev) =>
                          prev.map((a, i) =>
                            i === openIdx ? { ...a, text: e.target.value } : a,
                          ),
                        )
                      }
                      rows={5}
                      placeholder="Write your explanation in English..."
                      className="w-full rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)] focus:border-[var(--accent-primary)] focus:outline-none"
                    />
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Bottom Controls */}
          <div className="mt-6 border-t border-[var(--border-hairline)] pt-4">
            {submitError && (
              <div className="mb-3 rounded-xl bg-[var(--status-error-soft)] px-3.5 py-2.5 text-xs text-[var(--status-error)]">
                {submitError}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={activeIdx === 0}
                  onClick={() => setActiveIdx((prev) => Math.max(0, prev - 1))}
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </button>
                <button
                  type="button"
                  disabled={activeIdx >= totalQuestions - 1}
                  onClick={() =>
                    setActiveIdx((prev) => Math.min(totalQuestions - 1, prev + 1))
                  }
                  className="inline-flex items-center gap-1 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)] disabled:opacity-40"
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleSubmitQuiz}
                className="inline-flex items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Judging with Sarvam 105B...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Submit Quiz ({answeredCount}/{totalQuestions})
                  </>
                )}
              </button>
            </div>
          </div>
        </section>

        {/* Right Card: LLM Judgement Panel */}
        <aside className="flex flex-col justify-between rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-6 shadow-[0_2px_12px_-4px_rgba(20,30,27,0.04)]">
          <div>
            <h2 className="font-serif text-2xl font-medium text-[var(--text-primary)]">
              LLM Judgement
            </h2>

            {!evaluation ? (
              <div className="mt-4 space-y-4 text-sm text-[var(--text-secondary)]">
                <p>
                  Answer all {totalQuestions} English questions ({mcqs.length} MCQs +{" "}
                  {openEnded.length} Concept Check{openEnded.length > 1 ? "s" : ""}) and
                  submit for instant evaluation.
                </p>

                <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)] p-4 text-xs space-y-2">
                  <div className="font-semibold text-[var(--text-primary)]">
                    How BodhaAI Judges Your Quiz
                  </div>
                  <p>• Spoken voice answers are transcribed by Saaras v4 using chapter keyterms.</p>
                  <p>• Sarvam 105B grades your explanation against the chapter rubric.</p>
                  <p>• Score ≥ 70% unlocks the next chapter on your Course Roadmap.</p>
                </div>
              </div>
            ) : (
              <div className="mt-4 space-y-5">
                {/* Score Banner */}
                <div
                  className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-4 py-3 ${
                    evaluation.passed
                      ? "border-[var(--status-pass)]/30 bg-[var(--status-pass-soft)] text-[var(--status-pass)]"
                      : "border-[var(--accent-amber)]/30 bg-[var(--accent-amber-soft)] text-[var(--accent-amber)]"
                  }`}
                >
                  <span className="inline-flex items-center gap-1.5 text-base font-semibold">
                    <Sparkles className="h-4 w-4" />
                    {evaluation.overallScore}% •{" "}
                    {evaluation.passed ? "Passed!" : "Needs Review"}
                  </span>

                  {evaluation.passed && evaluation.unlockedNextChapterId && (
                    <span className="rounded-full bg-white/80 px-2.5 py-0.5 text-xs font-medium text-[var(--status-pass)]">
                      Chapter {initial.chapter.order_index + 1} Unlocked
                    </span>
                  )}
                </div>

                {/* What You Nailed */}
                <div>
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-primary)]">
                    What You Nailed
                  </div>
                  <ul className="mt-2 space-y-2">
                    {evaluation.whatYouNailed.map((point, idx) => (
                      <li
                        key={idx}
                        className="flex items-start gap-2 text-xs text-[var(--text-primary)]"
                      >
                        <span className="mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-[var(--status-pass)] text-white">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* One Thing to Sharpen */}
                <div className="rounded-xl border-l-4 border-[var(--accent-amber)] bg-[var(--accent-amber-soft)]/55 p-3.5">
                  <div className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[var(--accent-amber)]">
                    <Lightbulb className="h-3.5 w-3.5" />
                    One Thing to Sharpen
                  </div>
                  <p className="mt-1 text-xs text-[var(--text-primary)]">
                    {evaluation.oneThingToSharpen}
                  </p>
                </div>

                {/* Question Breakdown */}
                <div className="space-y-2 border-t border-[var(--border-hairline)] pt-3">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-[var(--text-secondary)]">
                    Question Breakdown
                  </div>
                  <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                    {evaluation.mcqResults.map((m) => (
                      <div
                        key={`mcq-${m.index}`}
                        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between font-medium text-[var(--text-primary)]">
                          <span>Q{m.index + 1} (MCQ)</span>
                          <span
                            className={`inline-flex items-center gap-1 ${
                              m.isCorrect
                                ? "text-[var(--status-pass)]"
                                : "text-[var(--status-error)]"
                            }`}
                          >
                            {m.isCorrect ? (
                              <>
                                <Check className="h-3 w-3" /> Correct
                              </>
                            ) : (
                              <>
                                <X className="h-3 w-3" /> Incorrect
                              </>
                            )}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                          {m.explanation}
                        </p>
                      </div>
                    ))}

                    {evaluation.openEndedResults.map((o) => (
                      <div
                        key={`open-${o.index}`}
                        className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/60 p-2.5 text-xs"
                      >
                        <div className="flex items-center justify-between font-medium text-[var(--text-primary)]">
                          <span>
                            Q{mcqs.length + o.index + 1} ({o.mode === "voice" ? "Voice" : "Text"})
                          </span>
                          <span className="font-mono text-[var(--accent-primary)]">
                            {o.score}% • {o.verdict}
                          </span>
                        </div>
                        <p className="mt-1 text-[11px] text-[var(--text-secondary)]">
                          {o.feedback}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Panel Bottom CTA */}
          {evaluation && (
            <div className="mt-6 flex flex-wrap gap-2.5">
              {evaluation.passed && evaluation.nextChapterFirstLessonId ? (
                <Link
                  href={`/courses/${initial.course.id}/lessons/${evaluation.nextChapterFirstLessonId}`}
                  className="flex w-full items-center justify-center rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  Continue to Chapter {initial.chapter.order_index + 1} →
                </Link>
              ) : evaluation.passed ? (
                <Link
                  href={`/courses/${initial.course.id}`}
                  className="flex w-full items-center justify-center rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  View Completed Roadmap →
                </Link>
              ) : (
                <button
                  type="button"
                  onClick={handleRetry}
                  className="flex w-full items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 py-2.5 text-sm font-medium text-white hover:bg-[var(--accent-primary-hover)]"
                >
                  <RotateCcw className="h-4 w-4" />
                  Retry Quiz
                </button>
              )}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
