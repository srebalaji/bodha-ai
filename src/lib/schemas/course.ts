import { z } from "zod";

export const VisualTemplateEnum = z.enum([
  "flow_steps",
  "timeline",
  "hierarchy_tree",
  "comparison_cards",
  "annotated_scene_card",
]);

export type VisualTemplate = z.infer<typeof VisualTemplateEnum>;

export const VisualItemSchema = z.object({
  step_or_date: z.string().min(1),
  label: z.string().min(1),
  sublabel: z.string().optional().default(""),
  detail: z.string().min(1),
  comparison_left: z.string().optional().default(""),
  comparison_right: z.string().optional().default(""),
});

export type VisualItem = z.infer<typeof VisualItemSchema>;

export const VisualSpecSchema = z.object({
  template: VisualTemplateEnum,
  title: z.string().min(1),
  left_title: z.string().optional().default(""),
  right_title: z.string().optional().default(""),
  items: z.array(VisualItemSchema).min(2).max(6),
});

export type VisualSpec = z.infer<typeof VisualSpecSchema>;

export const SceneSchema = z.object({
  scene_title: z.string().min(1),
  narration_text: z.string().min(20),
  visual: VisualSpecSchema,
});

export type LessonScene = z.infer<typeof SceneSchema>;

export const LessonSchema = z.object({
  title: z.string().min(1),
  scenes: z.array(SceneSchema).min(2).max(5),
});

export const McqQuestionSchema = z.object({
  question: z.string().min(5),
  options: z.array(z.string().min(1)).length(4),
  correct_index: z.number().int().min(0).max(3),
  explanation: z.string().min(5),
});

export const OpenEndedQuestionSchema = z.object({
  prompt: z.string().min(10),
  rubric: z.string().min(10),
  sample_answer: z.string().min(10),
});

export const ChapterQuizSchema = z.object({
  mcqs: z.array(McqQuestionSchema).min(2).max(5),
  open_ended: z.array(OpenEndedQuestionSchema).min(1).max(3),
});

export type ChapterQuiz = z.infer<typeof ChapterQuizSchema>;

export const ChapterSchema = z.object({
  title: z.string().min(1),
  summary: z.string().min(5),
  keyterms: z.array(z.string().min(1)).min(3).max(25),
  lessons: z.array(LessonSchema).min(2).max(4),
  quiz: ChapterQuizSchema,
});

export const GeneratedCourseSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(5),
  chapters: z.array(ChapterSchema).min(2).max(5),
});

export type GeneratedCourse = z.infer<typeof GeneratedCourseSchema>;

export const CourseOutlineSchema = z.object({
  title: z.string().min(2),
  description: z.string().min(5),
  chapters: z
    .array(
      z.object({
        title: z.string().min(1),
        summary: z.string().min(5),
        focus_notes: z.string().min(5),
        keyterms: z.array(z.string().min(1)).min(3).max(20),
        lesson_titles: z.array(z.string().min(1)).min(2).max(3),
      }),
    )
    .min(2)
    .max(4),
});

export const SingleChapterContentSchema = z.object({
  lessons: z.array(LessonSchema).min(2).max(4),
  quiz: ChapterQuizSchema,
});

export const OUTLINE_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["title", "description", "chapters"],
  properties: {
    title: { type: "string" },
    description: { type: "string" },
    chapters: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "summary", "focus_notes", "keyterms", "lesson_titles"],
        properties: {
          title: { type: "string" },
          summary: { type: "string" },
          focus_notes: { type: "string" },
          keyterms: { type: "array", items: { type: "string" } },
          lesson_titles: { type: "array", items: { type: "string" } },
        },
      },
    },
  },
} as const;

export const SINGLE_CHAPTER_JSON_SCHEMA = {
  type: "object",
  additionalProperties: false,
  required: ["lessons", "quiz"],
  properties: {
    lessons: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["title", "scenes"],
        properties: {
          title: { type: "string" },
          scenes: {
            type: "array",
            items: {
              type: "object",
              additionalProperties: false,
              required: ["scene_title", "narration_text", "visual"],
              properties: {
                scene_title: { type: "string" },
                narration_text: { type: "string" },
                visual: {
                  type: "object",
                  additionalProperties: false,
                  required: ["template", "title", "left_title", "right_title", "items"],
                  properties: {
                    template: {
                      type: "string",
                      enum: [
                        "flow_steps",
                        "timeline",
                        "hierarchy_tree",
                        "comparison_cards",
                        "annotated_scene_card",
                      ],
                    },
                    title: { type: "string" },
                    left_title: { type: "string" },
                    right_title: { type: "string" },
                    items: {
                      type: "array",
                      items: {
                        type: "object",
                        additionalProperties: false,
                        required: [
                          "step_or_date",
                          "label",
                          "sublabel",
                          "detail",
                          "comparison_left",
                          "comparison_right",
                        ],
                        properties: {
                          step_or_date: { type: "string" },
                          label: { type: "string" },
                          sublabel: { type: "string" },
                          detail: { type: "string" },
                          comparison_left: { type: "string" },
                          comparison_right: { type: "string" },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    },
    quiz: {
      type: "object",
      additionalProperties: false,
      required: ["mcqs", "open_ended"],
      properties: {
        mcqs: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["question", "options", "correct_index", "explanation"],
            properties: {
              question: { type: "string" },
              options: { type: "array", items: { type: "string" } },
              correct_index: { type: "integer" },
              explanation: { type: "string" },
            },
          },
        },
        open_ended: {
          type: "array",
          items: {
            type: "object",
            additionalProperties: false,
            required: ["prompt", "rubric", "sample_answer"],
            properties: {
              prompt: { type: "string" },
              rubric: { type: "string" },
              sample_answer: { type: "string" },
            },
          },
        },
      },
    },
  },
} as const;
