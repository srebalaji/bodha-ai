import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { transcribeQuizAudio } from "@/lib/stt/saaras";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const audioFile = formData.get("audio");
    const chapterId = String(formData.get("chapterId") ?? "").trim();

    if (!(audioFile instanceof File) || audioFile.size === 0) {
      return NextResponse.json({ error: "Please record or upload an audio clip." }, { status: 400 });
    }

    let keyterms: string[] = [];
    if (chapterId) {
      const db = getDb();
      const row = db
        .prepare(`SELECT keyterms_json FROM chapters WHERE id = ?`)
        .get(chapterId) as { keyterms_json: string } | undefined;
      if (row?.keyterms_json) {
        keyterms = JSON.parse(row.keyterms_json) as string[];
      }
    }

    const audioBuffer = Buffer.from(await audioFile.arrayBuffer());
    const result = await transcribeQuizAudio({
      audioBuffer,
      fileName: audioFile.name || "recording.webm",
      keyterms,
    });

    return NextResponse.json({
      ok: true,
      transcript: result.transcript,
      languageCode: result.languageCode,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Audio transcription failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
