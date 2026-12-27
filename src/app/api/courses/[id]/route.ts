import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { getCourseDetail } from "@/lib/courses";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const course = getCourseDetail(id);
  if (!course) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true, course });
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;
  const db = getDb();
  const result = db.prepare(`DELETE FROM courses WHERE id = ?`).run(id);
  if (result.changes === 0) {
    return NextResponse.json({ error: "Course not found." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
