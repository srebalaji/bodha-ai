import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { ingestPdfBuffer } from "@/lib/ingest/pdf";
import { ingestYouTubeUrl } from "@/lib/ingest/youtube";
import { normalizeSourcesContext, type IngestedSourceInput } from "@/lib/ingest/normalize";

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const sourceLanguage = String(formData.get("sourceLanguage") ?? "en-IN").trim() || "en-IN";
    const youtubeUrls = formData
      .getAll("youtubeUrls")
      .map((v) => String(v).trim())
      .filter(Boolean);
    const pastedText = String(formData.get("pastedText") ?? "").trim();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0 && youtubeUrls.length === 0 && !pastedText) {
      return NextResponse.json(
        { error: "Provide at least one PDF, YouTube URL, or pasted transcript." },
        { status: 400 },
      );
    }

    const sources: Array<IngestedSourceInput & { id: string; charCount: number; preview: string }> =
      [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const parsed = await ingestPdfBuffer(buffer, file.name, sourceLanguage);
      sources.push({
        id: crypto.randomUUID(),
        type: "pdf",
        label: parsed.fileName,
        rawRef: parsed.storedPath,
        extractedText: parsed.markdown,
        charCount: parsed.markdown.length,
        preview: parsed.markdown.slice(0, 240),
      });
    }

    for (const url of youtubeUrls) {
      const yt = await ingestYouTubeUrl(url);
      sources.push({
        id: crypto.randomUUID(),
        type: "youtube",
        label: yt.title,
        rawRef: yt.url,
        extractedText: yt.transcript,
        charCount: yt.transcript.length,
        preview: yt.transcript.slice(0, 240),
      });
    }

    if (pastedText) {
      sources.push({
        id: crypto.randomUUID(),
        type: "text",
        label: "Pasted Notes / Transcript",
        rawRef: "",
        extractedText: pastedText,
        charCount: pastedText.length,
        preview: pastedText.slice(0, 240),
      });
    }

    const combinedContext = normalizeSourcesContext(sources);

    return NextResponse.json({
      ok: true,
      sources,
      combinedCharCount: combinedContext.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Ingestion failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
