export interface IngestedSourceInput {
  type: "pdf" | "youtube" | "text";
  label: string;
  rawRef: string;
  extractedText: string;
}

const DEFAULT_MAX_CHARS = 42_000;

function sampleBalancedText(text: string, budget: number): string {
  if (text.length <= budget) {
    return text;
  }

  // For full-length books (>120k chars), skip front-matter/TOC bloat (~5%) and
  // sample 3 evenly spaced sections so chapters reflect actual core content.
  if (text.length > 120_000) {
    const startOffset = Math.floor(text.length * 0.06);
    const usable = text.slice(startOffset);
    const chunkSize = Math.floor(budget / 3);
    const midOffset = Math.floor(usable.length * 0.42);
    const lateOffset = Math.max(0, usable.length - chunkSize - Math.floor(usable.length * 0.08));

    return [
      usable.slice(0, chunkSize),
      usable.slice(midOffset, midOffset + chunkSize),
      usable.slice(lateOffset, lateOffset + chunkSize),
    ].join("\n\n[...section break...]\n\n");
  }

  const head = Math.floor(budget * 0.7);
  const tail = budget - head;
  return `${text.slice(0, head)}\n\n[...middle omitted...]\n\n${text.slice(text.length - tail)}`;
}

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

      const sliced = sampleBalancedText(cleaned, perSourceBudget);
      return `### Source ${idx + 1} (${src.type.toUpperCase()}): ${src.label}\n${sliced}`;
    })
    .join("\n\n---\n\n");
}
