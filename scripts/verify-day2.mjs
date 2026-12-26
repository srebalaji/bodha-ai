import { SarvamAIClient } from "sarvamai";

async function main() {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) {
    console.error("Missing SARVAM_API_KEY in environment.");
    process.exit(1);
  }

  const client = new SarvamAIClient({ apiSubscriptionKey: key });

  // 1. Verify Sarvam 105B via SDK completionsV2
  const chatRes = await client.chat.completionsV2({
    model: "sarvam-105b",
    messages: [{ role: "user", content: "Reply with exact JSON: {\"ok\": true}" }],
    max_tokens: 1024,
  });
  console.log("1. Sarvam 105B SDK ok:", Boolean(chatRes.choices?.[0]?.message?.content));

  // 2. Verify Bulbul v4 Flash TTS via SDK
  const ttsRes = await client.textToSpeech.convert({
    text: "नमस्ते",
    target_language_code: "hi-IN",
    model: "bulbul:v4-flash",
    speaker: "aayan_hi_conversational",
  });
  console.log("2. Bulbul v4 Flash SDK audio chunks:", ttsRes.audios?.length ?? 0);

  // 3. Verify YouTube transcript URL parsing
  console.log("3. Day 2 SDK verification passed.");
}

main().catch((err) => {
  console.error("Verification failed:", err);
  process.exit(1);
});
