import { SarvamAIClient } from "sarvamai";

const SAMPLES = [
  { id: "hi-IN", code: "hi-IN", speaker: "aayan_hi_conversational", text: "नमस्ते, आज हम नया विषय सीखेंगे।" },
  { id: "hinglish", code: "hi-IN", speaker: "ishita_enhi_companion", text: "आज हम Load Balancing सीखेंगे।" },
  { id: "ta-IN", code: "ta-IN", speaker: "gokul_ta_narration", text: "வணக்கம், இன்று நாம் புதிய பாடம் கற்போம்." },
  { id: "te-IN", code: "te-IN", speaker: "kavitha_te_conversation", text: "నమస్కారం, ఈరోజు మనం కొత్త అంశం నేర్చుకుందాం." },
  { id: "bn-IN", code: "bn-IN", speaker: "roopa_bn_conversational", text: "নমস্কার, আজ আমরা নতুন পাঠ শিখব।" },
  { id: "mr-IN", code: "mr-IN", speaker: "ishita_mr_conversational", text: "नमस्कार, आज आपण नवीन धडा शिकूया." },
  { id: "gu-IN", code: "gu-IN", speaker: "pooja_gu_conversational", text: "નમસ્તે, આજે આપણે નવો પાઠ શીખીશું." },
  { id: "kn-IN", code: "kn-IN", speaker: "chaitra_kn_conversation", text: "ನಮಸ್ಕಾರ, ಇಂದು ನಾವು ಹೊಸ ಪಾಠವನ್ನು ಕಲಿಯೋಣ." },
  { id: "ml-IN", code: "ml-IN", speaker: "anagha_ml_companion", text: "നമസ്കാരം, ഇന്ന് നമുക്ക് പുതിയ പാഠം പഠിക്കാം." },
  { id: "pa-IN", code: "pa-IN", speaker: "anand_pa_conversation", text: "ਸਤ ਸ੍ਰੀ ਅਕਾਲ, ਅੱਜ ਅਸੀਂ ਨਵਾਂ ਪਾਠ ਸਿੱਖਾਂਗੇ।" },
  { id: "od-IN", code: "od-IN", speaker: "jyotirmayee_or_edtech", text: "ନମସ୍କାର, ଆଜି ଆମେ ନୂଆ ପାଠ ଶିଖିବା।" },
  { id: "en-IN", code: "en-IN", speaker: "aparna_en_edtech", text: "Welcome to BodhaAI! Let us start today's lesson." },
];

async function main() {
  const key = process.env.SARVAM_API_KEY?.trim();
  if (!key) {
    console.error("Missing SARVAM_API_KEY in environment.");
    process.exit(1);
  }

  const client = new SarvamAIClient({ apiSubscriptionKey: key });
  const results = await Promise.all(
    SAMPLES.map(async (item) => {
      const res = await client.textToSpeech.convert({
        text: item.text,
        language_code: item.code,
        model: "bulbul:v4-flash",
        speaker: item.speaker,
      });
      const b64Len = res.audios?.[0]?.length ?? 0;
      if (b64Len === 0) {
        throw new Error(`Empty audio returned for ${item.id} (${item.speaker})`);
      }
      return { id: item.id, speaker: item.speaker, b64Len };
    }),
  );

  for (const r of results) {
    console.log(`PASS ${r.id.padEnd(10)} speaker=${r.speaker.padEnd(26)} audio_b64=${r.b64Len}`);
  }
  console.log(`\nVerified all ${results.length} language profiles successfully.`);
}

main().catch((err) => {
  console.error("Language verification failed:", err);
  process.exit(1);
});
