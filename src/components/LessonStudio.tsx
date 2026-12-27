"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  ChevronRight,
  Diamond,
  Loader2,
  Lock,
  Pause,
  Play,
  Volume2,
} from "lucide-react";
import { VisualStage } from "@/components/VisualStage";
import type { AudioManifestEntry, LessonStudioPayload } from "@/lib/courses";

function formatTime(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const mins = Math.floor(totalSec / 60);
  const secs = totalSec % 60;
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

export function LessonStudio({ initial }: { initial: LessonStudioPayload }) {
  const audioRef = useRef<HTMLAudioElement>(null);

  const [manifest, setManifest] = useState<AudioManifestEntry[]>(initial.lesson.audioManifest);
  const [audioLoading, setAudioLoading] = useState(initial.lesson.audioManifest.length === 0);
  const [audioError, setAudioError] = useState<string | null>(null);

  const [activeSceneIdx, setActiveSceneIdx] = useState(0);
  const [sceneTimeMs, setSceneTimeMs] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5>(1);
  const [selectedNodeIdx, setSelectedNodeIdx] = useState<number | null>(null);
  const [lessonCompleted, setLessonCompleted] = useState(initial.lesson.is_completed);

  const [expandedChapters, setExpandedChapters] = useState<Record<string, boolean>>({
    [initial.chapter.id]: true,
  });

  // Load or generate Bulbul WAV audio manifest for this lesson
  useEffect(() => {
    let cancelled = false;
    async function loadAudio() {
      if (initial.lesson.audioManifest.length === initial.lesson.scenes.length) {
        setAudioLoading(false);
        return;
      }
      setAudioLoading(true);
      setAudioError(null);
      try {
        const res = await fetch(`/api/lessons/${initial.lesson.id}/audio`, {
          method: "POST",
        });
        const data = (await res.json()) as {
          ok?: boolean;
          manifest?: AudioManifestEntry[];
          error?: string;
        };
        if (!res.ok || !data.manifest) {
          throw new Error(data.error || "Could not load Bulbul voice narration.");
        }
        if (!cancelled) {
          setManifest(data.manifest);
        }
      } catch (err) {
        if (!cancelled) {
          setAudioError(err instanceof Error ? err.message : "Audio unavailable.");
        }
      } finally {
        if (!cancelled) setAudioLoading(false);
      }
    }
    loadAudio();
    return () => {
      cancelled = true;
    };
  }, [initial.lesson.id, initial.lesson.audioManifest.length, initial.lesson.scenes.length]);

  const timeline = useMemo(() => {
    if (manifest.length === initial.lesson.scenes.length && manifest.length > 0) {
      return manifest;
    }
    let cursor = 0;
    return initial.lesson.scenes.map((_, idx) => {
      const dur = 20_000;
      const item: AudioManifestEntry = {
        sceneIndex: idx,
        startMs: cursor,
        endMs: cursor + dur,
        durationMs: dur,
        audioUrl: "",
      };
      cursor += dur;
      return item;
    });
  }, [manifest, initial.lesson.scenes]);

  const totalDurationMs = timeline[timeline.length - 1]?.endMs ?? 60_000;
  const activeSceneMeta = timeline[activeSceneIdx] ?? timeline[0];
  const currentElapsedMs = (activeSceneMeta?.startMs ?? 0) + sceneTimeMs;
  const activeScene = initial.lesson.scenes[activeSceneIdx] ?? initial.lesson.scenes[0];

  // Sync audio element playback rate & source when scene changes
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.playbackRate = playbackRate;
  }, [playbackRate]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !activeSceneMeta?.audioUrl) return;

    if (audio.getAttribute("src") !== activeSceneMeta.audioUrl) {
      audio.src = activeSceneMeta.audioUrl;
      audio.load();
    }
    audio.playbackRate = playbackRate;
    if (isPlaying) {
      audio.play().catch(() => setIsPlaying(false));
    }
  }, [activeSceneIdx, activeSceneMeta?.audioUrl, isPlaying, playbackRate]);

  // Keyboard Space toggles play/pause
  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA") return;
      if (e.code === "Space") {
        e.preventDefault();
        togglePlay();
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  });

  function togglePlay() {
    const audio = audioRef.current;
    if (!activeSceneMeta?.audioUrl) return;

    if (isPlaying) {
      audio?.pause();
      setIsPlaying(false);
    } else {
      setSelectedNodeIdx(null);
      setIsPlaying(true);
      audio?.play().catch(() => setIsPlaying(false));
    }
  }

  function jumpToScene(index: number, autoPlay: boolean = true) {
    setActiveSceneIdx(index);
    setSceneTimeMs(0);
    setSelectedNodeIdx(null);
    const audio = audioRef.current;
    if (audio) {
      audio.currentTime = 0;
    }
    if (autoPlay && timeline[index]?.audioUrl) {
      setIsPlaying(true);
    }
  }

  function handleInspectNode(nodeIdx: number | null) {
    if (nodeIdx !== null && isPlaying) {
      audioRef.current?.pause();
      setIsPlaying(false);
    }
    setSelectedNodeIdx(nodeIdx);
  }

  async function markComplete() {
    if (lessonCompleted) return;
    setLessonCompleted(true);
    await fetch(`/api/lessons/${initial.lesson.id}/complete`, { method: "POST" }).catch(() => {});
  }

  function handleSceneEnded() {
    if (activeSceneIdx < initial.lesson.scenes.length - 1) {
      jumpToScene(activeSceneIdx + 1, true);
    } else {
      setIsPlaying(false);
      setSceneTimeMs(activeSceneMeta?.durationMs ?? 0);
      markComplete();
    }
  }

  const cycleSpeed = () => {
    setPlaybackRate((prev) => (prev === 1 ? 1.25 : prev === 1.25 ? 1.5 : 1));
  };

  return (
    <div className="mx-auto flex min-h-[calc(100vh-64px)] max-w-[1440px] flex-col px-4 py-4 lg:px-6">
      {/* Hidden audio player */}
      <audio
        ref={audioRef}
        onTimeUpdate={(e) => setSceneTimeMs(e.currentTarget.currentTime * 1000)}
        onEnded={handleSceneEnded}
      />

      {/* Studio Sub-Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 pb-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-[var(--text-secondary)]">
          <Link
            href={`/courses/${initial.course.id}`}
            className="inline-flex items-center gap-1 font-medium hover:text-[var(--text-primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Roadmap
          </Link>
          <span>|</span>
          <span className="indic-text font-medium text-[var(--text-primary)]">
            {initial.course.title} • {initial.course.language.nativeLabel}{" "}
            {initial.course.language.label}
          </span>
          <span>|</span>
          <span className="indic-text">
            Ch {initial.chapter.order_index}: {initial.chapter.title}
          </span>
        </div>

        <div className="flex items-center gap-2.5">
          {initial.nextLessonId && (
            <Link
              href={`/courses/${initial.course.id}/lessons/${initial.nextLessonId}`}
              className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-3.5 py-2 text-xs font-medium text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
            >
              Next Lesson →
            </Link>
          )}
          <Link
            href={`/courses/${initial.course.id}/chapters/${initial.chapter.id}/quiz`}
            className="rounded-xl bg-[var(--accent-primary)] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[var(--accent-primary-hover)]"
          >
            Take English Quiz →
          </Link>
        </div>
      </div>

      {/* 3-Pane Scrimba Studio Grid */}
      <div className="grid flex-1 grid-cols-1 gap-4 lg:grid-cols-[250px_1fr_330px]">
        {/* Left Pane: Course Playlist */}
        <aside className="order-3 flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:order-1">
          <div className="font-serif text-lg font-medium text-[var(--text-primary)]">
            Course Playlist
          </div>
          <div className="mt-1 text-[11px] font-medium uppercase tracking-wider text-[var(--text-secondary)]">
            Course Outline
          </div>

          <div className="mt-3 flex-1 space-y-2 overflow-y-auto">
            {initial.playlist.map((ch) => {
              const isOpen = expandedChapters[ch.id] ?? ch.id === initial.chapter.id;
              return (
                <div
                  key={ch.id}
                  className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/45 p-2"
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedChapters((prev) => ({ ...prev, [ch.id]: !isOpen }))
                    }
                    className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[var(--text-primary)]"
                  >
                    <span className="flex items-center gap-1.5 truncate">
                      {isOpen ? (
                        <ChevronDown className="h-3.5 w-3.5 shrink-0" />
                      ) : (
                        <ChevronRight className="h-3.5 w-3.5 shrink-0" />
                      )}
                      <span className="indic-text truncate">
                        Ch {ch.order_index}: {ch.title}
                      </span>
                    </span>
                    {ch.is_completed ? (
                      <Check className="h-3.5 w-3.5 shrink-0 text-[var(--status-pass)]" />
                    ) : !ch.is_unlocked ? (
                      <Lock className="h-3.5 w-3.5 shrink-0 text-[var(--text-secondary)]" />
                    ) : null}
                  </button>

                  {isOpen && ch.is_unlocked && (
                    <div className="mt-2 space-y-1 pl-2">
                      {ch.lessons.map((l) => {
                        const isActive = l.id === initial.lesson.id;
                        const done = isActive ? lessonCompleted : l.is_completed;
                        return (
                          <Link
                            key={l.id}
                            href={`/courses/${initial.course.id}/lessons/${l.id}`}
                            className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-1.5 text-xs ${
                              isActive
                                ? "bg-[var(--accent-soft)] font-medium text-[var(--accent-primary)]"
                                : "text-[var(--text-secondary)] hover:bg-[var(--bg-subtle)] hover:text-[var(--text-primary)]"
                            }`}
                          >
                            <span className="indic-text flex items-center gap-1.5 truncate">
                              {isActive ? (
                                <Volume2 className="h-3.5 w-3.5 shrink-0" />
                              ) : done ? (
                                <Check className="h-3.5 w-3.5 shrink-0 text-[var(--status-pass)]" />
                              ) : (
                                <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--border-strong)]" />
                              )}
                              <span className="truncate">{l.title}</span>
                            </span>
                          </Link>
                        );
                      })}

                      <Link
                        href={`/courses/${initial.course.id}/chapters/${ch.id}/quiz`}
                        className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-[var(--accent-amber)] hover:bg-[var(--accent-amber-soft)]/50"
                      >
                        <Diamond className="h-3 w-3 fill-current" />
                        <span>English Quiz Checkpoint</span>
                      </Link>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </aside>

        {/* Center Pane: Interactive Visual Stage */}
        <section className="order-1 flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-5 md:p-6 lg:order-2">
          {activeScene && (
            <VisualStage
              visual={activeScene.visual}
              selectedIndex={selectedNodeIdx}
              onSelectNode={handleInspectNode}
            />
          )}
        </section>

        {/* Right Pane: Synced Native Transcript */}
        <aside className="order-2 flex flex-col rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-4 lg:order-3">
          <div className="flex items-center justify-between gap-2">
            <h2 className="indic-text font-serif text-lg font-medium text-[var(--text-primary)]">
              Native Transcript ({initial.course.language.nativeLabel})
            </h2>
          </div>

          <div className="mt-3 flex-1 space-y-2.5 overflow-y-auto pr-1">
            {initial.lesson.scenes.map((scene, idx) => {
              const meta = timeline[idx];
              const isActive = idx === activeSceneIdx;
              return (
                <button
                  key={idx}
                  type="button"
                  onClick={() => jumpToScene(idx, true)}
                  className={`w-full rounded-xl border-l-[3px] p-3 text-left transition-colors ${
                    isActive
                      ? "border-l-[var(--accent-primary)] bg-[var(--accent-soft)]"
                      : "border-l-transparent bg-[var(--bg-canvas)]/55 hover:bg-[var(--bg-subtle)]"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs text-[var(--text-secondary)]">
                      {formatTime(meta?.startMs ?? 0)}
                    </span>
                    <span className="indic-text text-[11px] font-medium text-[var(--accent-primary)]">
                      {scene.scene_title}
                    </span>
                  </div>
                  <p className="indic-text mt-1.5 text-sm text-[var(--text-primary)]">
                    {scene.narration_text}
                  </p>
                </button>
              );
            })}
          </div>
        </aside>
      </div>

      {/* Full-Width Scrimba Segmented Bottom Timeline Bar */}
      <div className="mt-4 rounded-2xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] px-4 py-3 shadow-[0_2px_12px_-4px_rgba(20,30,27,0.05)]">
        <div className="flex flex-wrap items-center gap-4">
          <button
            type="button"
            disabled={audioLoading || Boolean(audioError)}
            onClick={togglePlay}
            aria-label={isPlaying ? "Pause lesson" : "Play lesson"}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[var(--accent-primary)] text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-50"
          >
            {audioLoading ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : isPlaying ? (
              <Pause className="h-4 w-4 fill-current" />
            ) : (
              <Play className="ml-0.5 h-4 w-4 fill-current" />
            )}
          </button>

          <div className="shrink-0 font-mono text-xs text-[var(--text-primary)]">
            {formatTime(currentElapsedMs)}{" "}
            <span className="text-[var(--text-secondary)]">/ {formatTime(totalDurationMs)}</span>
          </div>

          {/* Segmented Scene Progress Track */}
          <div className="flex min-w-[200px] flex-1 items-center gap-1.5">
            {timeline.map((seg, idx) => {
              const isPast = idx < activeSceneIdx;
              const isCurrent = idx === activeSceneIdx;
              const fillPct = isPast
                ? 100
                : isCurrent
                  ? Math.min(100, Math.round((sceneTimeMs / seg.durationMs) * 100))
                  : 0;
              return (
                <button
                  key={idx}
                  type="button"
                  title={`Scene ${idx + 1}: ${initial.lesson.scenes[idx]?.scene_title ?? ""}`}
                  onClick={() => jumpToScene(idx, true)}
                  className="group relative flex h-5 flex-1 items-center"
                >
                  <div className="h-2 w-full overflow-hidden rounded-full bg-[var(--bg-subtle)]">
                    <div
                      className="h-full rounded-full bg-[var(--accent-primary)] transition-all"
                      style={{ width: `${fillPct}%` }}
                    />
                  </div>
                  <Diamond
                    className={`ml-1 h-3 w-3 shrink-0 ${
                      isCurrent || isPast
                        ? "fill-[var(--accent-primary)] text-[var(--accent-primary)]"
                        : "fill-[var(--border-strong)] text-[var(--border-strong)]"
                    }`}
                  />
                </button>
              );
            })}

            <Link
              href={`/courses/${initial.course.id}/chapters/${initial.chapter.id}/quiz`}
              className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-[var(--accent-amber-soft)] px-2.5 py-1 text-xs font-medium text-[var(--accent-amber)] hover:opacity-90"
            >
              <Diamond className="h-3 w-3 fill-current" />
              Quiz
            </Link>
          </div>

          <button
            type="button"
            onClick={cycleSpeed}
            className="rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-2.5 py-1 font-mono text-xs font-medium text-[var(--text-primary)] hover:border-[var(--border-strong)]"
          >
            {playbackRate}x
          </button>

          <div className="indic-text inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-hairline)] bg-[var(--bg-canvas)] px-3 py-1 text-xs font-medium text-[var(--text-primary)]">
            <Volume2 className="h-3.5 w-3.5 text-[var(--accent-primary)]" />
            <span>
              {audioLoading
                ? "Generating Bulbul audio..."
                : audioError
                  ? "Audio unavailable"
                  : `Bulbul Voice • ${initial.course.language.nativeLabel}`}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
