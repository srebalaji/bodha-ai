import { NextResponse } from "next/server";
import { evaluateAndRecordChapterQuiz } from "@/lib/quiz";
import { QuizSubmitRequestSchema } from "@/lib/schemas/quiz";

export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: chapterId } = await params;
    const body = await request.json();
    const parsed = QuizSubmitRequestSchema.parse(body);

    const evaluation = await evaluateAndRecordChapterQuiz({
      chapterId,
      mcqAnswers: parsed.mcqAnswers,
      openEndedAnswers: parsed.openEndedAnswers,
    });

    return NextResponse.json({ ok: true, evaluation });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to submit chapter quiz.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
