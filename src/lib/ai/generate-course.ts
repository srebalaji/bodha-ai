import type { z } from "zod";
import type { LanguageOption } from "@/lib/languages";
import { getSarvamClient, SARVAM_MODELS } from "@/lib/sarvam";
import {
  CourseOutlineSchema,
  GeneratedCourseSchema,
  SingleChapterContentSchema,
  type GeneratedCourse,
} from "@/lib/schemas/course";

function extractJsonString(raw: string): string {
  const trimmed = raw.trim();
  const fenced = trimmed.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fenced?.[1]) {
    return fenced[1].trim();
  }
  const firstBrace = trimmed.indexOf("{");
  const lastBrace = trimmed.lastIndexOf("}");
  if (firstBrace !== -1 && lastBrace > firstBrace) {
    return trimmed.slice(firstBrace, lastBrace + 1);
  }
  return trimmed;
}

function getLanguageStyleInstruction(language: LanguageOption): string {
  if (language.isHinglish) {
    return `Write all titles, descriptions, summaries, narration_text, and visual labels/details in natural conversational Hinglish (Devanagari Hindi with natural English technical terms like 'Load Balancer (लोड बैलेंसर)' so TTS pronounces them clearly).`;
  }
  if (language.code === "en-IN") {
    return `Write all course content in crisp, engaging Indian English.`;
  }
  return `Write all titles, descriptions, summaries, narration_text, and visual labels/details in natural, everyday ${language.label} (${language.nativeLabel}) using its native script. Avoid stiff/archaic translations: keep common technical or finance terms recognizable alongside the ${language.label} explanation.`;
}

function parseJsonSafe(raw: string): unknown {
  const extracted = extractJsonString(raw);
  try {
    return JSON.parse(extracted);
  } catch {
    // Strip accidental trailing commas before ] or }
    const cleaned = extracted.replace(/,\s*([}\]])/g, "$1");
    return JSON.parse(cleaned);
  }
}

async function call105BJson<T>(params: {
  prompt: string;
  schema: z.ZodType<T>;
  maxTokens: number;
  timeoutInSeconds: number;
  label: string;
}): Promise<T> {
  const client = getSarvamClient();
  let lastError: unknown;

  for (let attempt = 0; attempt < 3; attempt++) {
    try {
      const response = await client.chat.completionsV2(
        {
          model: SARVAM_MODELS.LLM,
          messages: [
            {
              role: "system",
              content:
                "You are BodhaAI's curriculum engine. Keep internal reasoning brief and respond ONLY with a single valid JSON object (no markdown fences, no commentary). Never use double quotes inside a string value—use single quotes instead. Never use '...' placeholders.",
            },
            { role: "user", content: params.prompt },
          ],
          reasoning_effort: "low",
          max_tokens: params.maxTokens,
          temperature: 0.2,
        },
        { timeoutInSeconds: params.timeoutInSeconds },
      );

      const rawContent = response.choices?.[0]?.message?.content;
      if (!rawContent) {
        const reason = response.choices?.[0]?.finish_reason ?? "unknown";
        throw new Error(
          `Sarvam 105B returned empty content for ${params.label} (finish_reason=${reason}).`,
        );
      }

      if (rawContent.includes('"..."')) {
        throw new Error(`Model returned placeholder text for ${params.label}.`);
      }

      const parsed = parseJsonSafe(rawContent);
      return params.schema.parse(parsed);
    } catch (err) {
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error(`Failed to generate valid JSON for ${params.label}.`);
}

/**
 * Generates a structured, multi-chapter mother-tongue video course with English quizzes
 * using a fast 2-step pipeline (Course Outline -> Parallel Chapter Generation) on Sarvam 105B.
 */
export async function generateCourseFromContext(
  sourceContext: string,
  language: LanguageOption,
  focusTopic?: string,
): Promise<GeneratedCourse> {
  if (!sourceContext.trim()) {
    throw new Error("Source context is empty. Cannot generate course.");
  }

  const styleInstruction = getLanguageStyleInstruction(language);
  const focusLine = focusTopic?.trim()
    ? `\nLearner's specific focus/goal: "${focusTopic.trim()}". Prioritize concepts matching this goal.\n`
    : "";

  const outlinePrompt = `Design a 3-chapter video course outline from the source material below.
${focusLine}
TARGET TEACHING LANGUAGE: ${language.label} (${language.nativeLabel}, code: ${language.code}).
${styleInstruction}

Return ONLY a JSON object with this exact shape:
{
  "title": "Course title in ${language.label}",
  "description": "1-2 sentence course description in ${language.label}",
  "chapters": [
    {
      "title": "Chapter title in ${language.label}",
      "summary": "1-2 sentence summary in ${language.label}",
      "focus_notes": "Concise English notes on which source concepts belong in this chapter",
      "keyterms": ["8 to 12 English technical/domain keywords for speech recognition"],
      "lesson_titles": ["Lesson 1 title in ${language.label}", "Lesson 2 title in ${language.label}"]
    }
  ]
}

Rules:
- Generate exactly 3 chapters.
- Each chapter must have exactly 2 lesson_titles.

SOURCE MATERIAL:
${sourceContext}`;

  const outline = await call105BJson({
    prompt: outlinePrompt,
    schema: CourseOutlineSchema,
    maxTokens: 4500,
    timeoutInSeconds: 120,
    label: "course_outline",
  });

  const chapters = await Promise.all(
    outline.chapters.map(async (ch, chIdx) => {
      const chapterPrompt = `Create Chapter ${chIdx + 1} ("${ch.title}") for the course "${outline.title}".
TARGET TEACHING LANGUAGE FOR LESSONS & VISUALS: ${language.label} (${language.nativeLabel}, code: ${language.code}).
${styleInstruction}

Chapter Focus Notes: ${ch.focus_notes}
Required Lesson Titles (in ${language.label}):
${ch.lesson_titles.map((t, i) => `${i + 1}. ${t}`).join("\n")}

Return ONLY a JSON object with this exact structure (note: "lessons" and "quiz" are top-level keys):
{
  "lessons": [
    {
      "title": "Exact lesson title in ${language.label}",
      "scenes": [
        {
          "scene_title": "Short scene title in ${language.label}",
          "narration_text": "Natural spoken tutor script in ${language.label} (150-260 chars, no markdown).",
          "visual": {
            "template": "flow_steps",
            "title": "Visual diagram title in ${language.label}",
            "left_title": "",
            "right_title": "",
            "items": [
              {
                "step_or_date": "Step 1",
                "label": "Node label in ${language.label} + key English term",
                "sublabel": "Short subtitle in ${language.label}",
                "detail": "1-2 sentence explanation in ${language.label} shown when learner clicks this block.",
                "comparison_left": "",
                "comparison_right": ""
              }
            ]
          }
        }
      ]
    }
  ],
  "quiz": {
    "mcqs": [
      {
        "question": "English multiple-choice question?",
        "options": ["Option A", "Option B", "Option C", "Option D"],
        "correct_index": 1,
        "explanation": "Concise English explanation."
      }
    ],
    "open_ended": [
      {
        "prompt": "English open-ended question asking learner to explain a concept in their own words?",
        "rubric": "Key points an accurate English answer must mention.",
        "sample_answer": "A clear 2-sentence English model answer."
      }
    ]
  }
}

STRICT RULES:
- Generate exactly ${ch.lesson_titles.length} lessons, each with 3 scenes.
- Keep narration_text concise (120-220 chars) and each visual item detail to 1 crisp sentence.
- For each scene's visual.template, pick the best fit among: "flow_steps", "timeline", "hierarchy_tree", "comparison_cards", "annotated_scene_card". Include 3 items per visual.
- If template is "comparison_cards", fill left_title, right_title, comparison_left, comparison_right. Otherwise set them to "".
- "quiz" MUST be strictly in English (en-IN) with 3 mcqs (4 options each) and 2 open_ended questions.

RELEVANT SOURCE EXCERPT:
${sourceContext.slice(0, 14000)}`;

      const parsedChapter = await call105BJson({
        prompt: chapterPrompt,
        schema: SingleChapterContentSchema,
        maxTokens: 14000,
        timeoutInSeconds: 180,
        label: `chapter_${chIdx + 1}`,
      });

      return {
        title: ch.title,
        summary: ch.summary,
        keyterms: ch.keyterms,
        lessons: parsedChapter.lessons,
        quiz: parsedChapter.quiz,
      };
    }),
  );

  return GeneratedCourseSchema.parse({
    title: outline.title,
    description: outline.description,
    chapters,
  });
}
