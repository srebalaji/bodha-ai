export interface IngestedSourceInput {
  type: "pdf" | "youtube" | "text";
  label: string;
  rawRef: string;
  extractedText: string;
}

const DEFAULT_MAX_CHARS = 42_000;

/**
 * Combines multiple ingested PDF, YouTube, or pasted-text sources into a balanced
 * context block within the prompt budget for Sarvam 105B.
 */
export function normalizeSourcesContext(
  sources: IngestedSourceInput[],
  maxTotalChars: number = DEFAULT_MAX_CHARS,
): string {
  const nonEmpty = sources.filter((s) => s.extractedText.trim().length > 0);
  if (nonEmpty.length === 0) {
    return "";
  }

  const perSourceBudget = Math.max(4000, Math.floor(maxTotalChars / nonEmpty.length));

  return nonEmpty
    .map((src, idx) => {
      const cleaned = src.extractedText
        .replace(/\r\n/g, "\n")
        .replace(/\n{3,}/g, "\n\n")
        .trim();

      const sliced =
        cleaned.length > perSourceBudget
          ? `${cleaned.slice(0, perSourceBudget)}\n\n[...truncated for context budget...]`
          : cleaned;

      return `### Source ${idx + 1} (${src.type.toUpperCase()}): ${src.label}\n${sliced}`;
    })
    .join("\n\n---\n\n");
}
