import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import { ensureDemoCoursesSeeded } from "@/db/seed";

const DATA_DIR = process.env.BODHA_DATA_DIR
  ? path.resolve(process.env.BODHA_DATA_DIR)
  : path.join(process.cwd(), ".data");
const DB_PATH = path.join(DATA_DIR, "bodha.db");

let dbInstance: Database.Database | null = null;

export function getDataDir(): string {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  return DATA_DIR;
}

/**
 * Returns the singleton SQLite database connection with schema initialized.
 */
export function getDb(): Database.Database {
  if (dbInstance) {
    return dbInstance;
  }

  getDataDir();
  const db = new Database(DB_PATH);
  db.pragma("journal_mode = WAL");
  db.pragma("foreign_keys = ON");

  db.exec(`
    CREATE TABLE IF NOT EXISTS courses (
      id TEXT PRIMARY KEY,
      title TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      language_id TEXT NOT NULL,
      language_code TEXT NOT NULL,
      is_hinglish INTEGER NOT NULL DEFAULT 0,
      status TEXT NOT NULL DEFAULT 'ready',
      error_message TEXT,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS sources (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      type TEXT NOT NULL CHECK(type IN ('pdf', 'youtube', 'text')),
      label TEXT NOT NULL,
      raw_ref TEXT NOT NULL DEFAULT '',
      extracted_text TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS chapters (
      id TEXT PRIMARY KEY,
      course_id TEXT NOT NULL REFERENCES courses(id) ON DELETE CASCADE,
      order_index INTEGER NOT NULL,
      title TEXT NOT NULL,
      summary TEXT NOT NULL DEFAULT '',
      keyterms_json TEXT NOT NULL DEFAULT '[]',
      is_unlocked INTEGER NOT NULL DEFAULT 0,
      is_completed INTEGER NOT NULL DEFAULT 0,
      best_score REAL
    );

    CREATE TABLE IF NOT EXISTS lessons (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      order_index INTEGER NOT NULL,
      title TEXT NOT NULL,
      scenes_json TEXT NOT NULL DEFAULT '[]',
      transcript_text TEXT NOT NULL DEFAULT '',
      audio_manifest_json TEXT NOT NULL DEFAULT '[]',
      is_completed INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS quizzes (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      questions_json TEXT NOT NULL DEFAULT '[]'
    );

    CREATE TABLE IF NOT EXISTS quiz_attempts (
      id TEXT PRIMARY KEY,
      chapter_id TEXT NOT NULL REFERENCES chapters(id) ON DELETE CASCADE,
      answers_json TEXT NOT NULL,
      overall_score REAL NOT NULL,
      passed INTEGER NOT NULL,
      judgements_json TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS app_meta (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    );
  `);

  ensureDemoCoursesSeeded(db);
  dbInstance = db;
  return db;
}
