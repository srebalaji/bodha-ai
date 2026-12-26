import { SarvamAIClient } from "sarvamai";

export const SARVAM_BASE_URL = "https://api.sarvam.ai";

export const SARVAM_MODELS = {
  DOC_AI: "sarvam-vision-v1",
  LLM: "sarvam-105b",
  STT: "saaras:v4",
  TTS: "bulbul:v4-flash",
} as const;

let cachedClient: SarvamAIClient | null = null;
let cachedKey: string | null = null;

/**
 * Returns the configured Sarvam API key from the server environment.
 * Throws explicitly if SARVAM_API_KEY is missing.
 */
export function getSarvamApiKey(): string {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) {
    throw new Error(
      "SARVAM_API_KEY is not set. Add it to .env.local or your shell environment.",
    );
  }
  return key;
}

/**
 * Returns a singleton SarvamAIClient authenticated via api-subscription-key.
 */
export function getSarvamClient(): SarvamAIClient {
  const key = getSarvamApiKey();
  if (!cachedClient || cachedKey !== key) {
    cachedClient = new SarvamAIClient({ apiSubscriptionKey: key });
    cachedKey = key;
  }
  return cachedClient;
}
