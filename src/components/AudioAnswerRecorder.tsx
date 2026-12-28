"use client";

import { useEffect, useRef, useState } from "react";
import { Loader2, Mic, Square } from "lucide-react";

const MAX_RECORD_SECONDS = 30;
const BAR_COUNT = 22;

interface AudioAnswerRecorderProps {
  chapterId: string;
  transcript: string;
  onTranscriptChange: (text: string) => void;
}

export function AudioAnswerRecorder({
  chapterId,
  transcript,
  onTranscriptChange,
}: AudioAnswerRecorderProps) {
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);

  const [isRecording, setIsRecording] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bars, setBars] = useState<number[]>(() => Array(BAR_COUNT).fill(0.22));

  useEffect(() => {
    return () => {
      cleanupAudioResources();
    };
  }, []);

  function cleanupAudioResources() {
    if (timerRef.current) clearInterval(timerRef.current);
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    streamRef.current?.getTracks().forEach((t) => t.stop());
    audioCtxRef.current?.close().catch(() => {});
    timerRef.current = null;
    rafRef.current = null;
    streamRef.current = null;
    audioCtxRef.current = null;
  }

  async function startRecording() {
    setErrorMsg(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
        ? "audio/webm;codecs=opus"
        : MediaRecorder.isTypeSupported("audio/webm")
          ? "audio/webm"
          : "";

      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          chunksRef.current.push(event.data);
        }
      };
      recorder.onstop = () => {
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || "audio/webm",
        });
        cleanupAudioResources();
        setBars(Array(BAR_COUNT).fill(0.22));
        transcribeBlob(blob);
      };

      mediaRecorderRef.current = recorder;
      recorder.start();
      setIsRecording(true);
      setElapsedSec(0);

      // Live waveform bars via Web Audio AnalyserNode
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        const ctx = new AudioCtx();
        audioCtxRef.current = ctx;
        const source = ctx.createMediaStreamSource(stream);
        const analyser = ctx.createAnalyser();
        analyser.fftSize = 64;
        source.connect(analyser);
        const dataArray = new Uint8Array(analyser.frequencyBinCount);

        const updateBars = () => {
          analyser.getByteFrequencyData(dataArray);
          const nextBars = Array.from({ length: BAR_COUNT }, (_, idx) => {
            const val = dataArray[idx % dataArray.length] ?? 0;
            return Math.max(0.18, Math.min(1, val / 180));
          });
          setBars(nextBars);
          rafRef.current = requestAnimationFrame(updateBars);
        };
        rafRef.current = requestAnimationFrame(updateBars);
      }

      timerRef.current = setInterval(() => {
        setElapsedSec((prev) => {
          if (prev + 1 >= MAX_RECORD_SECONDS) {
            stopRecording();
            return MAX_RECORD_SECONDS;
          }
          return prev + 1;
        });
      }, 1000);
    } catch {
      setErrorMsg("Microphone access was denied or unavailable. You can switch to Type Answer.");
    }
  }

  function stopRecording() {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }

  async function transcribeBlob(blob: Blob) {
    if (blob.size === 0) return;
    setIsTranscribing(true);
    setErrorMsg(null);
    try {
      const ext = blob.type.includes("mp4") ? "mp4" : "webm";
      const fd = new FormData();
      fd.set("audio", blob, `answer.${ext}`);
      fd.set("chapterId", chapterId);

      const res = await fetch("/api/quiz/transcribe", { method: "POST", body: fd });
      const data = (await res.json()) as { ok?: boolean; transcript?: string; error?: string };
      if (!res.ok || !data.transcript) {
        throw new Error(data.error || "Could not transcribe audio.");
      }

      onTranscriptChange(
        transcript.trim() ? `${transcript.trim()} ${data.transcript}` : data.transcript,
      );
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : "Transcription failed.");
    } finally {
      setIsTranscribing(false);
    }
  }

  return (
    <div className="space-y-3 rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-canvas)]/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <button
            type="button"
            disabled={isTranscribing}
            onClick={isRecording ? stopRecording : startRecording}
            aria-label={isRecording ? "Stop recording" : "Start voice recording"}
            className={`relative flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-white transition-all ${
              isRecording
                ? "bg-[var(--status-error)] ring-4 ring-[var(--status-error)]/25"
                : "bg-[var(--accent-primary)] hover:bg-[var(--accent-primary-hover)]"
            } disabled:opacity-60`}
          >
            {isTranscribing ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isRecording ? (
              <Square className="h-4 w-4 fill-current" />
            ) : (
              <Mic className="h-5 w-5" />
            )}
          </button>

          {/* Waveform Bars */}
          <div className="flex h-10 items-center gap-1" aria-hidden="true">
            {bars.map((height, idx) => (
              <span
                key={idx}
                className={`w-1 rounded-full transition-all duration-75 ${
                  isRecording
                    ? "bg-[var(--accent-primary)]"
                    : "bg-[var(--border-strong)]"
                }`}
                style={{ height: `${Math.round(height * 34)}px` }}
              />
            ))}
          </div>
        </div>

        <div className="font-mono text-xs font-medium text-[var(--text-primary)]">
          00:{String(elapsedSec).padStart(2, "0")}{" "}
          <span className="text-[var(--text-secondary)]">/ 00:{MAX_RECORD_SECONDS}</span>
        </div>
      </div>

      <div className="text-xs text-[var(--text-secondary)]">
        {isTranscribing
          ? "Transcribing your English response via Saaras v4..."
          : isRecording
            ? "Speak clearly in English (up to 30s). Click Stop when done."
            : "Click the microphone to record your answer in English."}
      </div>

      <div className="rounded-xl border border-[var(--border-hairline)] bg-[var(--bg-surface)] p-3">
        <div className="mb-1.5 flex items-center justify-between text-[11px] font-medium text-[var(--text-secondary)]">
          <span>Transcribed via Saaras (you can edit before submitting):</span>
        </div>
        <textarea
          value={transcript}
          onChange={(e) => onTranscriptChange(e.target.value)}
          rows={3}
          placeholder="Your spoken answer transcript will appear here..."
          className="w-full resize-none bg-transparent text-sm text-[var(--text-primary)] placeholder:text-[var(--text-secondary)]/70 focus:outline-none"
        />
      </div>

      {errorMsg && (
        <div className="rounded-lg bg-[var(--status-error-soft)] px-3 py-2 text-xs text-[var(--status-error)]">
          {errorMsg}
        </div>
      )}
    </div>
  );
}
