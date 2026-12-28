import { NextResponse } from "next/server";
import { getChapterQuizPayload } from "@/lib/quiz";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id: chapterId } = await params;
  const { searchParams } = new URL(request.url);
  const courseId = searchParams.get("courseId") ?? "";

  const payload = getChapterQuizPayload(courseId, chapterId);
  if (!payload) {
    return NextResponse.json({ error: "Chapter quiz not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, ...payload });
}
