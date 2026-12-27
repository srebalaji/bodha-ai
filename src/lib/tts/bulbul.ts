import fs from "node:fs";
import path from "node:path";
import { getDataDir, getDb } from "@/db";
import type { AudioManifestEntry } from "@/lib/courses";
import { getLanguageById } from "@/lib/languages";
import { getSarvamClient, SARVAM_MODELS } from "@/lib/sarvam";
import type { LessonScene } from "@/lib/schemas/course";

/**
 * Reads RIFF WAVE fmt/data headers to return the exact audio duration in milliseconds.
 */
export function parseWavDurationMs(buf: Buffer): number {
  if (buf.length < 44 || buf.toString("ascii", 0, 4) !== "RIFF") {
    return 15_000;
  }

  let byteRate = 0;
  let dataSize = 0;
  let offset = 12;

  while (offset + 8 <= buf.length) {
    const chunkId = buf.toString("ascii", offset, offset + 4);
    const chunkSize = buf.readUInt32LE(offset + 4);

    if (chunkId === "fmt " && offset + 20 <= buf.length) {
      byteRate = buf.readUInt32LE(offset + 16);
    } else if (chunkId === "data") {
      dataSize = chunkSize;
      break;
    }

    offset += 8 + chunkSize + (chunkSize % 2);
  }

  if (byteRate > 0 && dataSize > 0) {
    return Math.max(1500, Math.round((dataSize / byteRate) * 1000));
  }
  return 15_000;
}

export function getLessonAudioFilePath(lessonId: string, sceneIndex: number): string {
  const dir = path.join(getDataDir(), "audio", lessonId);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  return path.join(dir, `scene-${sceneIndex}.wav`);
}

/**
 * Ensures Bulbul v4 Flash WAV audio exists for every scene in a lesson,
 * persists exact millisecond timestamps to SQLite, and returns the manifest.
 */
export async function ensureLessonAudio(lessonId: string): Promise<AudioManifestEntry[]> {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT l.id, l.scenes_json, l.audio_manifest_json, c.language_id
       FROM lessons l
       JOIN chapters ch ON ch.id = l.chapter_id
       JOIN courses c ON c.id = ch.course_id
       WHERE l.id = ?`,
    )
    .get(lessonId) as
    | {
        id: string;
        scenes_json: string;
        audio_manifest_json: string;
        language_id: string;
      }
    | undefined;

  if (!row) {
    throw new Error("Lesson not found.");
  }

  const scenes = JSON.parse(row.scenes_json) as LessonScene[];
  const existingManifest = JSON.parse(row.audio_manifest_json || "[]") as AudioManifestEntry[];

  const allFilesExist =
    existingManifest.length === scenes.length &&
    existingManifest.every((_, idx) => fs.existsSync(getLessonAudioFilePath(lessonId, idx)));

  if (allFilesExist) {
    return existingManifest;
  }

  const language = getLanguageById(row.language_id);
  const client = getSarvamClient();
  const manifest: AudioManifestEntry[] = [];
  let cursorMs = 0;

  for (let i = 0; i < scenes.length; i++) {
    const filePath = getLessonAudioFilePath(lessonId, i);
    const text = scenes[i].narration_text.slice(0, 2400).trim();

    let wavBuffer: Buffer;
    if (fs.existsSync(filePath)) {
      wavBuffer = fs.readFileSync(filePath);
    } else {
      const tts = await client.textToSpeech.convert({
        text,
        language_code: language.code as never,
        model: SARVAM_MODELS.TTS,
        speaker: language.bulbulSpeaker as never,
        pace: 1.0,
        enable_preprocessing: true,
      });

      const base64Audio = tts.audios?.[0];
      if (!base64Audio) {
        throw new Error(`Bulbul returned empty audio for scene ${i + 1}.`);
      }

      wavBuffer = Buffer.from(base64Audio, "base64");
      fs.writeFileSync(filePath, wavBuffer);
    }

    const durationMs = parseWavDurationMs(wavBuffer);
    manifest.push({
      sceneIndex: i,
      startMs: cursorMs,
      endMs: cursorMs + durationMs,
      durationMs,
      audioUrl: `/api/lessons/${lessonId}/audio?scene=${i}`,
    });
    cursorMs += durationMs;
  }

  db.prepare(`UPDATE lessons SET audio_manifest_json = ? WHERE id = ?`).run(
    JSON.stringify(manifest),
    lessonId,
  );

  return manifest;
}
