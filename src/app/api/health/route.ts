import { NextResponse } from "next/server";
import { getDb } from "@/db";
import { SUPPORTED_LANGUAGES } from "@/lib/languages";

export async function GET() {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) AS count FROM courses").get() as { count: number };

  return NextResponse.json({
    ok: true,
    sarvamKeyConfigured: Boolean(process.env.SARVAM_API_KEY?.trim()),
    supportedLanguagesCount: SUPPORTED_LANGUAGES.length,
    indianLanguagesCount: SUPPORTED_LANGUAGES.filter((l) => l.isIndianLanguage && !l.isHinglish)
      .length,
    coursesCount: row.count,
  });
}
