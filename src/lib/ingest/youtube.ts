import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { YoutubeTranscript } from "youtube-transcript";

const execFileAsync = promisify(execFile);

export interface YouTubeIngestResult {
  videoId: string;
  url: string;
  title: string;
  transcript: string;
}

/**
 * Extracts an 11-character YouTube video ID from standard watch, share, or shorts URLs.
 */
export function extractYouTubeVideoId(rawUrl: string): string | null {
  try {
    const parsed = new URL(rawUrl.trim());
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (host === "youtube.com" || host === "m.youtube.com") {
      const vParam = parsed.searchParams.get("v");
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }
      const segments = parsed.pathname.split("/").filter(Boolean);
      if (
        segments.length >= 2 &&
        (segments[0] === "shorts" || segments[0] === "embed" || segments[0] === "live") &&
        /^[a-zA-Z0-9_-]{11}$/.test(segments[1])
      ) {
        return segments[1];
      }
    }
  } catch {
    return null;
  }
  return null;
}

function stripVttFormatting(rawVtt: string): string {
  const lines = rawVtt
    .replace(/\r/g, "")
    .split("\n")
    .filter((line) => {
      const trimmed = line.trim();
      if (!trimmed) return false;
      if (trimmed === "WEBVTT" || trimmed.startsWith("Kind:") || trimmed.startsWith("Language:")) {
        return false;
      }
      if (/^\d{2}:\d{2}/.test(trimmed) && trimmed.includes("-->")) return false;
      if (/^\d+$/.test(trimmed)) return false;
      return true;
    })
    .map((line) => line.replace(/<[^>]+>/g, "").trim())
    .filter(Boolean);

  // Deduplicate adjacent identical caption lines produced by auto-captions
  const deduped: string[] = [];
  for (const line of lines) {
    if (deduped[deduped.length - 1] !== line) {
      deduped.push(line);
    }
  }
  return deduped.join(" ");
}

async function fetchTranscriptViaYtDlp(url: string, videoId: string): Promise<string | null> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bodha-yt-"));
  try {
    const outTemplate = path.join(tmpDir, "%(id)s.%(ext)s");
    await execFileAsync(
      "yt-dlp",
      [
        "--skip-download",
        "--write-subs",
        "--write-auto-subs",
        "--sub-langs",
        "en.*,en,hi.*",
        "--sub-format",
        "vtt",
        "-o",
        outTemplate,
        url,
      ],
      { timeout: 25000 },
    );

    const files = fs.readdirSync(tmpDir).filter((f) => f.startsWith(videoId) && f.endsWith(".vtt"));
    if (files.length === 0) return null;

    const raw = fs.readFileSync(path.join(tmpDir, files[0]), "utf-8");
    const cleaned = stripVttFormatting(raw);
    return cleaned || null;
  } catch {
    return null;
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}

async function fetchYouTubeTitle(url: string, videoId: string): Promise<string> {
  try {
    const res = await fetch(
      `https://www.youtube.com/oembed?url=${encodeURIComponent(url)}&format=json`,
      { signal: AbortSignal.timeout(5000) },
    );
    if (res.ok) {
      const data = (await res.json()) as { title?: string };
      if (data.title?.trim()) return data.title.trim();
    }
  } catch {
    // Fallback title below
  }
  return `YouTube Video (${videoId})`;
}

/**
 * Extracts captions/transcript from a YouTube URL using `youtube-transcript`,
 * falling back to `yt-dlp` if installed locally.
 */
export async function ingestYouTubeUrl(rawUrl: string): Promise<YouTubeIngestResult> {
  const videoId = extractYouTubeVideoId(rawUrl);
  if (!videoId) {
    throw new Error("Invalid YouTube URL. Please paste a valid youtube.com or youtu.be link.");
  }

  const canonicalUrl = `https://www.youtube.com/watch?v=${videoId}`;
  const titlePromise = fetchYouTubeTitle(canonicalUrl, videoId);

  let transcript = "";
  try {
    const segments = await YoutubeTranscript.fetchTranscript(videoId);
    transcript = segments
      .map((seg) => seg.text.replace(/\s+/g, " ").trim())
      .filter(Boolean)
      .join(" ");
  } catch {
    // Fallback handled below
  }

  if (!transcript) {
    const ytDlpTranscript = await fetchTranscriptViaYtDlp(canonicalUrl, videoId);
    if (ytDlpTranscript) {
      transcript = ytDlpTranscript;
    }
  }

  const title = await titlePromise;

  if (!transcript.trim()) {
    throw new Error(
      `Could not extract captions for "${title}". Please paste the video transcript manually.`,
    );
  }

  return {
    videoId,
    url: canonicalUrl,
    title,
    transcript: transcript.trim(),
  };
}
