import { parseLlmJson } from "@/lib/ai/json-utils";
import { getSarvamClient, SARVAM_MODELS } from "@/lib/sarvam";
import type { ChapterQuiz } from "@/lib/schemas/course";
import {
  LlmJudgementBatchSchema,
  type LlmJudgementBatch,
} from "@/lib/schemas/quiz";

/**
 * Uses Sarvam 105B to evaluate all open-ended English quiz answers against chapter rubrics
 * and produce clear, encouraging tutor judgement.
 */
export async function judgeOpenEndedAnswers(params: {
  chapterTitle: string;
  chapterSummary: string;
  questions: ChapterQuiz["open_ended"];
  answers: Array<{ index: number; mode: "text" | "voice"; answerText: string }>;
  mcqSummary: { correctCount: number; totalCount: number };
}): Promise<LlmJudgementBatch> {
  const qaBlocks = params.questions.map((q, idx) => {
    const ans = params.answers.find((a) => a.index === idx);
    const learnerText = ans?.answerText?.trim() || "(No answer provided)";
    return `Question ${idx}:
Prompt: ${q.prompt}
Rubric: ${q.rubric}
Model Answer: ${q.sample_answer}
Learner Answer (${ans?.mode ?? "text"}): ${learnerText}`;
  });

  const prompt = `You are BodhaAI's English quiz evaluator for Chapter "${params.chapterTitle}".
Chapter Summary: ${params.chapterSummary}
MCQ Performance: ${params.mcqSummary.correctCount} / ${params.mcqSummary.totalCount} correct.

Evaluate the learner's open-ended answers STRICTLY IN ENGLISH. Be fair, constructive, and tolerant of minor speech-to-text phrasing quirks when the core concept is understood.

${qaBlocks.join("\n\n---\n\n")}

Return ONLY a valid JSON object (no markdown fences, use single quotes inside strings if quoting) with this exact shape:
{
  "items": [
    {
      "index": 0,
      "score": 85,
      "verdict": "Correct",
      "feedback": "1-2 sentence English judgement explaining what was right and what was missed."
    }
  ],
  "what_you_nailed": [
    "Concise bullet 1 of concepts the learner demonstrated well",
    "Concise bullet 2"
  ],
  "one_thing_to_sharpen": "One clear, actionable tip in English to strengthen understanding."
}

Rules:
- "verdict" must be one of: "Correct" (>=75), "Partially Correct" (40-74), or "Needs Review" (<40).
- If an answer is "(No answer provided)", give score 0 and verdict "Needs Review".
- Include one item in "items" for each question index (0..${params.questions.length - 1}).`;

  const client = getSarvamClient();
  let lastError: unknown;

  for (let attempt = 0; attempt < 2; attempt++) {
    try {
      const response = await client.chat.completionsV2(
        {
          model: SARVAM_MODELS.LLM,
          messages: [
            {
              role: "system",
              content:
                "You are an encouraging, accurate tutor judge. Keep internal reasoning brief and output ONLY a single valid JSON object.",
            },
            { role: "user", content: prompt },
          ],
          reasoning_effort: "low",
          max_tokens: 10000,
          temperature: 0.2,
        },
        { timeoutInSeconds: 120 },
      );

      const raw = response.choices?.[0]?.message?.content;
      if (!raw) {
        const reason = response.choices?.[0]?.finish_reason ?? "unknown";
        throw new Error(`Sarvam 105B returned empty judgement (finish_reason=${reason}).`);
      }

      const parsed = parseLlmJson(raw);
      return LlmJudgementBatchSchema.parse(parsed);
    } catch (err) {
      console.warn(`[105B:judge_quiz] attempt ${attempt + 1} failed:`, err);
      lastError = err;
    }
  }

  throw lastError instanceof Error
    ? lastError
    : new Error("Failed to evaluate open-ended quiz answers.");
}
