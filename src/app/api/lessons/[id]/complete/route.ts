import { NextResponse } from "next/server";
import { markLessonCompleted } from "@/lib/courses";

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  markLessonCompleted(id);
  return NextResponse.json({ ok: true });
}
