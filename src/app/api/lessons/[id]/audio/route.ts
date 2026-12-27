import fs from "node:fs";
import { NextResponse } from "next/server";
import { ensureLessonAudio, getLessonAudioFilePath } from "@/lib/tts/bulbul";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const manifest = await ensureLessonAudio(id);
    return NextResponse.json({ ok: true, manifest });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to generate lesson audio.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const { searchParams } = new URL(request.url);
  const sceneParam = Number(searchParams.get("scene") ?? "0");
  const sceneIndex = Number.isInteger(sceneParam) && sceneParam >= 0 ? sceneParam : 0;

  const filePath = getLessonAudioFilePath(id, sceneIndex);
  if (!fs.existsSync(filePath)) {
    return NextResponse.json({ error: "Audio clip not generated yet." }, { status: 404 });
  }

  const buffer = fs.readFileSync(filePath);
  return new NextResponse(buffer, {
    status: 200,
    headers: {
      "Content-Type": "audio/wav",
      "Content-Length": String(buffer.length),
      "Cache-Control": "public, max-age=3600",
    },
  });
}
