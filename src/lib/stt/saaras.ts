import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import { getSarvamClient, SARVAM_MODELS } from "@/lib/sarvam";

const execFileAsync = promisify(execFile);

export interface SaarasTranscribeResult {
  transcript: string;
  languageCode: string;
}

async function convertTo16kMonoWav(inputPath: string, wavPath: string): Promise<boolean> {
  try {
    await execFileAsync(
      "ffmpeg",
      ["-y", "-i", inputPath, "-ac", "1", "-ar", "16000", "-f", "wav", wavPath],
      { timeout: 15000 },
    );
    return fs.existsSync(wavPath) && fs.statSync(wavPath).size > 44;
  } catch {
    return false;
  }
}

/**
 * Transcribes a spoken English quiz answer (<= 30s) using Saaras v4
 * with chapter-specific keyterm biasing.
 */
export async function transcribeQuizAudio(params: {
  audioBuffer: Buffer;
  fileName: string;
  keyterms?: string[];
}): Promise<SaarasTranscribeResult> {
  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "bodha-stt-"));
  const ext = path.extname(params.fileName || "answer.webm") || ".webm";
  const rawPath = path.join(tmpDir, `raw${ext}`);
  const wavPath = path.join(tmpDir, "normalized.wav");

  try {
    fs.writeFileSync(rawPath, params.audioBuffer);
    const converted = await convertTo16kMonoWav(rawPath, wavPath);
    const fileToSend = converted ? wavPath : rawPath;

    const cleanKeyterms = (params.keyterms ?? [])
      .map((t) => t.trim().slice(0, 64))
      .filter(Boolean)
      .slice(0, 50);

    const client = getSarvamClient();
    const response = await client.speechToText.transcribe({
      file: fs.createReadStream(fileToSend),
      model: SARVAM_MODELS.STT,
      mode: "transcribe",
      language_code: "en-IN",
      ...(cleanKeyterms.length > 0 ? { keyterms: cleanKeyterms } : {}),
    });

    const transcript = response.transcript?.trim() ?? "";
    if (!transcript) {
      throw new Error("No speech detected in the recording. Please try speaking again.");
    }

    return {
      transcript,
      languageCode: response.language_code ?? "en-IN",
    };
  } finally {
    fs.rmSync(tmpDir, { recursive: true, force: true });
  }
}
