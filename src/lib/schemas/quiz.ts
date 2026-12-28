import { z } from "zod";

export const OpenEndedAnswerInputSchema = z.object({
  index: z.number().int().min(0),
  mode: z.enum(["text", "voice"]),
  answerText: z.string(),
});

export const QuizSubmitRequestSchema = z.object({
  mcqAnswers: z.array(z.number().int().min(-1).max(3)),
  openEndedAnswers: z.array(OpenEndedAnswerInputSchema),
});

export const LlmSingleOpenEndedJudgementSchema = z.object({
  index: z.number().int().min(0),
  score: z.number().min(0).max(100),
  verdict: z.enum(["Correct", "Partially Correct", "Needs Review"]),
  feedback: z.string().min(5),
});

export const LlmJudgementBatchSchema = z.object({
  items: z.array(LlmSingleOpenEndedJudgementSchema).min(1),
  what_you_nailed: z.array(z.string().min(3)).min(1).max(4),
  one_thing_to_sharpen: z.string().min(5),
});

export type LlmJudgementBatch = z.infer<typeof LlmJudgementBatchSchema>;

export interface McqResult {
  index: number;
  question: string;
  options: string[];
  selectedIndex: number;
  correctIndex: number;
  isCorrect: boolean;
  explanation: string;
}

export interface OpenEndedResult {
  index: number;
  prompt: string;
  mode: "text" | "voice";
  answerText: string;
  score: number;
  verdict: "Correct" | "Partially Correct" | "Needs Review";
  feedback: string;
  sampleAnswer: string;
}

export interface QuizEvaluationResult {
  overallScore: number;
  passed: boolean;
  mcqResults: McqResult[];
  openEndedResults: OpenEndedResult[];
  whatYouNailed: string[];
  oneThingToSharpen: string;
  unlockedNextChapterId: string | null;
  unlockedNextChapterTitle: string | null;
  nextChapterFirstLessonId: string | null;
}
