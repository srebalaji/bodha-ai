import crypto from "node:crypto";
import { getDb } from "@/db";
import { judgeOpenEndedAnswers } from "@/lib/ai/judge-quiz";
import { getLanguageById, type LanguageOption } from "@/lib/languages";
import type { ChapterQuiz } from "@/lib/schemas/course";
import type {
  McqResult,
  OpenEndedResult,
  QuizEvaluationResult,
} from "@/lib/schemas/quiz";

export const PASS_THRESHOLD = 70;

export interface ChapterQuizPayload {
  course: {
    id: string;
    title: string;
    language: LanguageOption;
  };
  chapter: {
    id: string;
    order_index: number;
    title: string;
    summary: string;
    keyterms: string[];
    is_unlocked: boolean;
    is_completed: boolean;
    best_score: number | null;
  };
  backLessonId: string | null;
  nextChapter: {
    id: string;
    order_index: number;
    title: string;
    firstLessonId: string | null;
  } | null;
  quiz: {
    mcqs: Array<{ question: string; options: string[] }>;
    open_ended: Array<{ prompt: string }>;
  };
  latestAttempt: QuizEvaluationResult | null;
}

export function getChapterQuizPayload(
  courseId: string,
  chapterId: string,
): ChapterQuizPayload | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT ch.id, ch.course_id, ch.order_index, ch.title, ch.summary, ch.keyterms_json,
              ch.is_unlocked, ch.is_completed, ch.best_score,
              c.title AS course_title, c.language_id,
              q.questions_json
       FROM chapters ch
       JOIN courses c ON c.id = ch.course_id
       JOIN quizzes q ON q.chapter_id = ch.id
       WHERE ch.id = ? AND c.id = ?`,
    )
    .get(chapterId, courseId) as
    | {
        id: string;
        course_id: string;
        order_index: number;
        title: string;
        summary: string;
        keyterms_json: string;
        is_unlocked: number;
        is_completed: number;
        best_score: number | null;
        course_title: string;
        language_id: string;
        questions_json: string;
      }
    | undefined;

  if (!row) return null;

  const fullQuiz = JSON.parse(row.questions_json) as ChapterQuiz;

  const lastLesson = db
    .prepare(`SELECT id FROM lessons WHERE chapter_id = ? ORDER BY order_index DESC LIMIT 1`)
    .get(chapterId) as { id: string } | undefined;

  const nextChapterRow = db
    .prepare(
      `SELECT id, order_index, title FROM chapters WHERE course_id = ? AND order_index = ?`,
    )
    .get(courseId, row.order_index + 1) as
    | { id: string; order_index: number; title: string }
    | undefined;

  const nextFirstLesson = nextChapterRow
    ? (db
        .prepare(`SELECT id FROM lessons WHERE chapter_id = ? ORDER BY order_index ASC LIMIT 1`)
        .get(nextChapterRow.id) as { id: string } | undefined)
    : undefined;

  const attemptRow = db
    .prepare(
      `SELECT judgements_json FROM quiz_attempts WHERE chapter_id = ? ORDER BY created_at DESC LIMIT 1`,
    )
    .get(chapterId) as { judgements_json: string } | undefined;

  return {
    course: {
      id: row.course_id,
      title: row.course_title,
      language: getLanguageById(row.language_id),
    },
    chapter: {
      id: row.id,
      order_index: row.order_index,
      title: row.title,
      summary: row.summary,
      keyterms: JSON.parse(row.keyterms_json) as string[],
      is_unlocked: row.is_unlocked === 1,
      is_completed: row.is_completed === 1,
      best_score: row.best_score,
    },
    backLessonId: lastLesson?.id ?? null,
    nextChapter: nextChapterRow
      ? {
          id: nextChapterRow.id,
          order_index: nextChapterRow.order_index,
          title: nextChapterRow.title,
          firstLessonId: nextFirstLesson?.id ?? null,
        }
      : null,
    quiz: {
      // Strip correct_index/rubrics from client payload before submission
      mcqs: fullQuiz.mcqs.map((m) => ({
        question: m.question,
        options: m.options,
      })),
      open_ended: fullQuiz.open_ended.map((o) => ({
        prompt: o.prompt,
      })),
    },
    latestAttempt: attemptRow
      ? (JSON.parse(attemptRow.judgements_json) as QuizEvaluationResult)
      : null,
  };
}

export async function evaluateAndRecordChapterQuiz(params: {
  chapterId: string;
  mcqAnswers: number[];
  openEndedAnswers: Array<{ index: number; mode: "text" | "voice"; answerText: string }>;
}): Promise<QuizEvaluationResult> {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT ch.id, ch.course_id, ch.order_index, ch.title, ch.summary, ch.best_score,
              q.questions_json
       FROM chapters ch
       JOIN quizzes q ON q.chapter_id = ch.id
       WHERE ch.id = ?`,
    )
    .get(params.chapterId) as
    | {
        id: string;
        course_id: string;
        order_index: number;
        title: string;
        summary: string;
        best_score: number | null;
        questions_json: string;
      }
    | undefined;

  if (!row) {
    throw new Error("Chapter quiz not found.");
  }

  const fullQuiz = JSON.parse(row.questions_json) as ChapterQuiz;

  // 1. Score MCQs deterministically
  const mcqResults: McqResult[] = fullQuiz.mcqs.map((q, idx) => {
    const selectedIndex = params.mcqAnswers[idx] ?? -1;
    const isCorrect = selectedIndex === q.correct_index;
    return {
      index: idx,
      question: q.question,
      options: q.options,
      selectedIndex,
      correctIndex: q.correct_index,
      isCorrect,
      explanation: q.explanation,
    };
  });

  const correctMcqCount = mcqResults.filter((m) => m.isCorrect).length;

  // 2. Judge open-ended answers via Sarvam 105B
  const llmBatch = await judgeOpenEndedAnswers({
    chapterTitle: row.title,
    chapterSummary: row.summary,
    questions: fullQuiz.open_ended,
    answers: params.openEndedAnswers,
    mcqSummary: { correctCount: correctMcqCount, totalCount: mcqResults.length },
  });

  const openEndedResults: OpenEndedResult[] = fullQuiz.open_ended.map((q, idx) => {
    const submitted = params.openEndedAnswers.find((a) => a.index === idx);
    const judged = llmBatch.items.find((j) => j.index === idx) ?? {
      score: 0,
      verdict: "Needs Review" as const,
      feedback: "No evaluation returned.",
    };
    return {
      index: idx,
      prompt: q.prompt,
      mode: submitted?.mode ?? "text",
      answerText: submitted?.answerText ?? "",
      score: Math.round(judged.score),
      verdict: judged.verdict,
      feedback: judged.feedback,
      sampleAnswer: q.sample_answer,
    };
  });

  // 3. Proportional weighted total across all questions
  const totalQuestions = mcqResults.length + openEndedResults.length;
  const mcqPoints = correctMcqCount * 100;
  const openEndedPoints = openEndedResults.reduce((sum, item) => sum + item.score, 0);
  const overallScore =
    totalQuestions > 0 ? Math.round((mcqPoints + openEndedPoints) / totalQuestions) : 0;
  const passed = overallScore >= PASS_THRESHOLD;

  let unlockedNextChapterId: string | null = null;
  let unlockedNextChapterTitle: string | null = null;
  let nextChapterFirstLessonId: string | null = null;

  const nextChapter = db
    .prepare(
      `SELECT id, title FROM chapters WHERE course_id = ? AND order_index = ?`,
    )
    .get(row.course_id, row.order_index + 1) as { id: string; title: string } | undefined;

  if (nextChapter) {
    unlockedNextChapterId = nextChapter.id;
    unlockedNextChapterTitle = nextChapter.title;
    const firstLesson = db
      .prepare(`SELECT id FROM lessons WHERE chapter_id = ? ORDER BY order_index ASC LIMIT 1`)
      .get(nextChapter.id) as { id: string } | undefined;
    nextChapterFirstLessonId = firstLesson?.id ?? null;
  }

  const evaluation: QuizEvaluationResult = {
    overallScore,
    passed,
    mcqResults,
    openEndedResults,
    whatYouNailed: llmBatch.what_you_nailed,
    oneThingToSharpen: llmBatch.one_thing_to_sharpen,
    unlockedNextChapterId: passed ? unlockedNextChapterId : null,
    unlockedNextChapterTitle: passed ? unlockedNextChapterTitle : null,
    nextChapterFirstLessonId: passed ? nextChapterFirstLessonId : null,
  };

  const persistTx = db.transaction(() => {
    db.prepare(
      `INSERT INTO quiz_attempts (id, chapter_id, answers_json, overall_score, passed, judgements_json, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ).run(
      crypto.randomUUID(),
      params.chapterId,
      JSON.stringify({
        mcqAnswers: params.mcqAnswers,
        openEndedAnswers: params.openEndedAnswers,
      }),
      overallScore,
      passed ? 1 : 0,
      JSON.stringify(evaluation),
      new Date().toISOString(),
    );

    const best = Math.max(row.best_score ?? 0, overallScore);
    if (passed) {
      db.prepare(`UPDATE chapters SET is_completed = 1, best_score = ? WHERE id = ?`).run(
        best,
        params.chapterId,
      );
      if (nextChapter) {
        db.prepare(`UPDATE chapters SET is_unlocked = 1 WHERE id = ?`).run(nextChapter.id);
      }
    } else {
      db.prepare(`UPDATE chapters SET best_score = ? WHERE id = ?`).run(best, params.chapterId);
    }
  });

  persistTx();
  return evaluation;
}
