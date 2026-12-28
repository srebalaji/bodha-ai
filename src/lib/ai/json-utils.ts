import { jsonrepair } from "jsonrepair";

/**
 * Extracts a JSON object string from raw LLM output (stripping markdown fences if present).
 */
export function extractJsonString(raw: string): string {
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

/**
 * Parses LLM JSON output, repairing minor syntax defects (unescaped quotes, trailing commas)
 * via `jsonrepair` if strict JSON.parse fails.
 */
export function parseLlmJson(raw: string): unknown {
  const extracted = extractJsonString(raw);
  try {
    return JSON.parse(extracted);
  } catch {
    return JSON.parse(jsonrepair(extracted));
  }
}
