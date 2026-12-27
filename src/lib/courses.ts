import crypto from "node:crypto";
import { getDb } from "@/db";
import type { IngestedSourceInput } from "@/lib/ingest/normalize";
import { getLanguageById, type LanguageOption } from "@/lib/languages";
import type { ChapterQuiz, GeneratedCourse, LessonScene } from "@/lib/schemas/course";

export interface CourseListItem {
  id: string;
  title: string;
  description: string;
  language_id: string;
  language_code: string;
  is_hinglish: number;
  status: string;
  created_at: string;
  chapter_count: number;
  passed_count: number;
  lesson_count: number;
  completed_lesson_count: number;
  first_active_chapter_id: string | null;
  first_active_lesson_id: string | null;
}

export interface AudioManifestEntry {
  sceneIndex: number;
  startMs: number;
  endMs: number;
  durationMs: number;
  audioUrl: string;
}

export interface CourseChapterSummary {
  id: string;
  course_id: string;
  order_index: number;
  title: string;
  summary: string;
  keyterms: string[];
  is_unlocked: boolean;
  is_completed: boolean;
  best_score: number | null;
  lessons: Array<{
    id: string;
    order_index: number;
    title: string;
    is_completed: boolean;
  }>;
}

export interface CourseDetail {
  id: string;
  title: string;
  description: string;
  language: LanguageOption;
  status: string;
  created_at: string;
  sources: Array<{
    id: string;
    type: "pdf" | "youtube" | "text";
    label: string;
    raw_ref: string;
  }>;
  chapters: CourseChapterSummary[];
}

export interface LessonStudioPayload {
  course: {
    id: string;
    title: string;
    language: LanguageOption;
  };
  chapter: {
    id: string;
    order_index: number;
    title: string;
    is_unlocked: boolean;
    is_completed: boolean;
  };
  lesson: {
    id: string;
    order_index: number;
    title: string;
    is_completed: boolean;
    scenes: LessonScene[];
    audioManifest: AudioManifestEntry[];
  };
  playlist: CourseChapterSummary[];
  nextLessonId: string | null;
}

export function createCourseRecord(params: {
  generated: GeneratedCourse;
  language: LanguageOption;
  sources: IngestedSourceInput[];
}): string {
  const db = getDb();
  const courseId = crypto.randomUUID();
  const now = new Date().toISOString();

  const insertAll = db.transaction(() => {
    db.prepare(
      `INSERT INTO courses (id, title, description, language_id, language_code, is_hinglish, status, created_at)
       VALUES (?, ?, ?, ?, ?, ?, 'ready', ?)`,
    ).run(
      courseId,
      params.generated.title,
      params.generated.description,
      params.language.id,
      params.language.code,
      params.language.isHinglish ? 1 : 0,
      now,
    );

    const insertSource = db.prepare(
      `INSERT INTO sources (id, course_id, type, label, raw_ref, extracted_text, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
    );
    for (const src of params.sources) {
      insertSource.run(
        crypto.randomUUID(),
        courseId,
        src.type,
        src.label,
        src.rawRef,
        src.extractedText,
        now,
      );
    }

    const insertChapter = db.prepare(
      `INSERT INTO chapters (id, course_id, order_index, title, summary, keyterms_json, is_unlocked, is_completed)
       VALUES (?, ?, ?, ?, ?, ?, ?, 0)`,
    );
    const insertLesson = db.prepare(
      `INSERT INTO lessons (id, chapter_id, order_index, title, scenes_json, transcript_text, audio_manifest_json, is_completed)
       VALUES (?, ?, ?, ?, ?, ?, '[]', 0)`,
    );
    const insertQuiz = db.prepare(
      `INSERT INTO quizzes (id, chapter_id, questions_json)
       VALUES (?, ?, ?)`,
    );

    params.generated.chapters.forEach((chapter, chIdx) => {
      const chapterId = crypto.randomUUID();
      insertChapter.run(
        chapterId,
        courseId,
        chIdx + 1,
        chapter.title,
        chapter.summary,
        JSON.stringify(chapter.keyterms),
        chIdx === 0 ? 1 : 0,
      );

      chapter.lessons.forEach((lesson, lIdx) => {
        const transcriptText = lesson.scenes.map((s) => s.narration_text).join("\n\n");
        insertLesson.run(
          crypto.randomUUID(),
          chapterId,
          lIdx + 1,
          lesson.title,
          JSON.stringify(lesson.scenes),
          transcriptText,
        );
      });

      const quizPayload: ChapterQuiz = chapter.quiz;
      insertQuiz.run(crypto.randomUUID(), chapterId, JSON.stringify(quizPayload));
    });
  });

  insertAll();
  return courseId;
}

export function listCoursesWithProgress(): CourseListItem[] {
  const db = getDb();
  const rows = db
    .prepare(
      `SELECT c.id, c.title, c.description, c.language_id, c.language_code, c.is_hinglish, c.status, c.created_at,
              COUNT(DISTINCT ch.id) AS chapter_count,
              COALESCE(SUM(CASE WHEN ch.is_completed = 1 THEN 1 ELSE 0 END), 0) AS passed_count
       FROM courses c
       LEFT JOIN chapters ch ON ch.course_id = c.id
       GROUP BY c.id
       ORDER BY c.created_at DESC`,
    )
    .all() as Array<
    Omit<
      CourseListItem,
      "lesson_count" | "completed_lesson_count" | "first_active_chapter_id" | "first_active_lesson_id"
    >
  >;

  return rows.map((course) => {
    const lessonCounts = db
      .prepare(
        `SELECT COUNT(*) AS total,
                COALESCE(SUM(CASE WHEN l.is_completed = 1 THEN 1 ELSE 0 END), 0) AS done
         FROM lessons l
         JOIN chapters ch ON ch.id = l.chapter_id
         WHERE ch.course_id = ?`,
      )
      .get(course.id) as { total: number; done: number };

    const activeChapter = db
      .prepare(
        `SELECT id FROM chapters
         WHERE course_id = ? AND is_unlocked = 1
         ORDER BY is_completed ASC, order_index ASC
         LIMIT 1`,
      )
      .get(course.id) as { id: string } | undefined;

    const activeLesson = activeChapter
      ? (db
          .prepare(
            `SELECT id FROM lessons
             WHERE chapter_id = ?
             ORDER BY is_completed ASC, order_index ASC
             LIMIT 1`,
          )
          .get(activeChapter.id) as { id: string } | undefined)
      : undefined;

    return {
      ...course,
      lesson_count: lessonCounts.total,
      completed_lesson_count: lessonCounts.done,
      first_active_chapter_id: activeChapter?.id ?? null,
      first_active_lesson_id: activeLesson?.id ?? null,
    };
  });
}

function loadCoursePlaylist(courseId: string): CourseChapterSummary[] {
  const db = getDb();
  const chapters = db
    .prepare(
      `SELECT id, course_id, order_index, title, summary, keyterms_json, is_unlocked, is_completed, best_score
       FROM chapters WHERE course_id = ? ORDER BY order_index ASC`,
    )
    .all(courseId) as Array<{
    id: string;
    course_id: string;
    order_index: number;
    title: string;
    summary: string;
    keyterms_json: string;
    is_unlocked: number;
    is_completed: number;
    best_score: number | null;
  }>;

  const lessonStmt = db.prepare(
    `SELECT id, order_index, title, is_completed
     FROM lessons WHERE chapter_id = ? ORDER BY order_index ASC`,
  );

  return chapters.map((ch) => {
    const lessons = lessonStmt.all(ch.id) as Array<{
      id: string;
      order_index: number;
      title: string;
      is_completed: number;
    }>;
    return {
      id: ch.id,
      course_id: ch.course_id,
      order_index: ch.order_index,
      title: ch.title,
      summary: ch.summary,
      keyterms: JSON.parse(ch.keyterms_json) as string[],
      is_unlocked: ch.is_unlocked === 1,
      is_completed: ch.is_completed === 1,
      best_score: ch.best_score,
      lessons: lessons.map((l) => ({
        id: l.id,
        order_index: l.order_index,
        title: l.title,
        is_completed: l.is_completed === 1,
      })),
    };
  });
}

export function getCourseDetail(courseId: string): CourseDetail | null {
  const db = getDb();
  const row = db
    .prepare(
      `SELECT id, title, description, language_id, status, created_at
       FROM courses WHERE id = ?`,
    )
    .get(courseId) as
    | {
        id: string;
        title: string;
        description: string;
        language_id: string;
        status: string;
        created_at: string;
      }
    | undefined;

  if (!row) return null;

  const sources = db
    .prepare(`SELECT id, type, label, raw_ref FROM sources WHERE course_id = ? ORDER BY created_at ASC`)
    .all(courseId) as Array<{
    id: string;
    type: "pdf" | "youtube" | "text";
    label: string;
    raw_ref: string;
  }>;

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    language: getLanguageById(row.language_id),
    status: row.status,
    created_at: row.created_at,
    sources,
    chapters: loadCoursePlaylist(courseId),
  };
}

export function getLessonStudioPayload(
  courseId: string,
  lessonId: string,
): LessonStudioPayload | null {
  const db = getDb();
  const lessonRow = db
    .prepare(
      `SELECT l.id, l.chapter_id, l.order_index, l.title, l.scenes_json, l.audio_manifest_json, l.is_completed,
              ch.course_id, ch.order_index AS ch_order, ch.title AS ch_title, ch.is_unlocked, ch.is_completed AS ch_completed,
              c.title AS course_title, c.language_id
       FROM lessons l
       JOIN chapters ch ON ch.id = l.chapter_id
       JOIN courses c ON c.id = ch.course_id
       WHERE l.id = ? AND c.id = ?`,
    )
    .get(lessonId, courseId) as
    | {
        id: string;
        chapter_id: string;
        order_index: number;
        title: string;
        scenes_json: string;
        audio_manifest_json: string;
        is_completed: number;
        course_id: string;
        ch_order: number;
        ch_title: string;
        is_unlocked: number;
        ch_completed: number;
        course_title: string;
        language_id: string;
      }
    | undefined;

  if (!lessonRow) return null;

  const playlist = loadCoursePlaylist(courseId);
  const currentChapter = playlist.find((ch) => ch.id === lessonRow.chapter_id);
  const nextInChapter = currentChapter?.lessons.find(
    (l) => l.order_index === lessonRow.order_index + 1,
  );

  return {
    course: {
      id: lessonRow.course_id,
      title: lessonRow.course_title,
      language: getLanguageById(lessonRow.language_id),
    },
    chapter: {
      id: lessonRow.chapter_id,
      order_index: lessonRow.ch_order,
      title: lessonRow.ch_title,
      is_unlocked: lessonRow.is_unlocked === 1,
      is_completed: lessonRow.ch_completed === 1,
    },
    lesson: {
      id: lessonRow.id,
      order_index: lessonRow.order_index,
      title: lessonRow.title,
      is_completed: lessonRow.is_completed === 1,
      scenes: JSON.parse(lessonRow.scenes_json) as LessonScene[],
      audioManifest: JSON.parse(lessonRow.audio_manifest_json || "[]") as AudioManifestEntry[],
    },
    playlist,
    nextLessonId: nextInChapter?.id ?? null,
  };
}

export function markLessonCompleted(lessonId: string): void {
  const db = getDb();
  db.prepare(`UPDATE lessons SET is_completed = 1 WHERE id = ?`).run(lessonId);
}
