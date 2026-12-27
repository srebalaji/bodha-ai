import { NextResponse } from "next/server";
import { generateCourseFromContext } from "@/lib/ai/generate-course";
import { createCourseRecord, listCoursesWithProgress } from "@/lib/courses";
import { normalizeSourcesContext, type IngestedSourceInput } from "@/lib/ingest/normalize";
import { ingestPdfBuffer } from "@/lib/ingest/pdf";
import { ingestYouTubeUrl } from "@/lib/ingest/youtube";
import { getLanguageById } from "@/lib/languages";

export const maxDuration = 180;

export async function GET() {
  const courses = listCoursesWithProgress();
  return NextResponse.json({ ok: true, courses });
}

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const languageId = String(formData.get("languageId") ?? "hi-IN").trim();
    const focusTopic = String(formData.get("focusTopic") ?? "").trim();
    const sourceLanguage = String(formData.get("sourceLanguage") ?? "en-IN").trim() || "en-IN";

    const youtubeUrls = formData
      .getAll("youtubeUrls")
      .map((v) => String(v).trim())
      .filter(Boolean);
    const pastedText = String(formData.get("pastedText") ?? "").trim();
    const files = formData.getAll("files").filter((f): f is File => f instanceof File && f.size > 0);

    if (files.length === 0 && youtubeUrls.length === 0 && !pastedText) {
      return NextResponse.json(
        { error: "Please attach at least one PDF, YouTube link, or pasted transcript." },
        { status: 400 },
      );
    }

    const language = getLanguageById(languageId);
    const sources: IngestedSourceInput[] = [];

    for (const file of files) {
      const buffer = Buffer.from(await file.arrayBuffer());
      const parsed = await ingestPdfBuffer(buffer, file.name, sourceLanguage);
      sources.push({
        type: "pdf",
        label: parsed.fileName,
        rawRef: parsed.storedPath,
        extractedText: parsed.markdown,
      });
    }

    for (const url of youtubeUrls) {
      const yt = await ingestYouTubeUrl(url);
      sources.push({
        type: "youtube",
        label: yt.title,
        rawRef: yt.url,
        extractedText: yt.transcript,
      });
    }

    if (pastedText) {
      sources.push({
        type: "text",
        label: "Pasted Notes / Transcript",
        rawRef: "",
        extractedText: pastedText,
      });
    }

    const combinedContext = normalizeSourcesContext(sources);
    if (!combinedContext) {
      return NextResponse.json(
        { error: "No readable text could be extracted from the provided sources." },
        { status: 400 },
      );
    }

    const generated = await generateCourseFromContext(combinedContext, language, focusTopic);
    const courseId = createCourseRecord({ generated, language, sources });

    return NextResponse.json({
      ok: true,
      courseId,
      title: generated.title,
      chaptersCount: generated.chapters.length,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to create course.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
