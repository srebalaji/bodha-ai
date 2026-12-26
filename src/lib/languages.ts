export interface LanguageOption {
  id: string;
  code:
    | "hi-IN"
    | "bn-IN"
    | "ta-IN"
    | "te-IN"
    | "gu-IN"
    | "kn-IN"
    | "ml-IN"
    | "mr-IN"
    | "pa-IN"
    | "od-IN"
    | "en-IN";
  label: string;
  nativeLabel: string;
  isHinglish: boolean;
  isIndianLanguage: boolean;
  bulbulSpeaker: string;
}

/**
 * Supported languages across Document AI, Sarvam 105B, Saaras v4 (REST), and Bulbul v4 Flash.
 * Odia consistently uses `od-IN` across REST endpoints (`or` in the Bulbul speaker tag).
 */
export const SUPPORTED_LANGUAGES: readonly LanguageOption[] = [
  {
    id: "hi-IN",
    code: "hi-IN",
    label: "Hindi",
    nativeLabel: "हिन्दी",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "aayan_hi_conversational",
  },
  {
    id: "hinglish",
    code: "hi-IN",
    label: "Hinglish (Hindi + English)",
    nativeLabel: "हिंग्लिश",
    isHinglish: true,
    isIndianLanguage: true,
    bulbulSpeaker: "ishita_enhi_companion",
  },
  {
    id: "ta-IN",
    code: "ta-IN",
    label: "Tamil",
    nativeLabel: "தமிழ்",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "gokul_ta_narration",
  },
  {
    id: "te-IN",
    code: "te-IN",
    label: "Telugu",
    nativeLabel: "తెలుగు",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "kavitha_te_conversation",
  },
  {
    id: "bn-IN",
    code: "bn-IN",
    label: "Bengali",
    nativeLabel: "বাংলা",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "roopa_bn_conversational",
  },
  {
    id: "mr-IN",
    code: "mr-IN",
    label: "Marathi",
    nativeLabel: "मराठी",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "ishita_mr_conversational",
  },
  {
    id: "gu-IN",
    code: "gu-IN",
    label: "Gujarati",
    nativeLabel: "ગુજરાતી",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "pooja_gu_conversational",
  },
  {
    id: "kn-IN",
    code: "kn-IN",
    label: "Kannada",
    nativeLabel: "ಕನ್ನಡ",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "chaitra_kn_conversation",
  },
  {
    id: "ml-IN",
    code: "ml-IN",
    label: "Malayalam",
    nativeLabel: "മലയാളം",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "anagha_ml_companion",
  },
  {
    id: "pa-IN",
    code: "pa-IN",
    label: "Punjabi",
    nativeLabel: "ਪੰਜਾਬੀ",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "anand_pa_conversation",
  },
  {
    id: "od-IN",
    code: "od-IN",
    label: "Odia",
    nativeLabel: "ଓଡ଼ିଆ",
    isHinglish: false,
    isIndianLanguage: true,
    bulbulSpeaker: "jyotirmayee_or_edtech",
  },
  {
    id: "en-IN",
    code: "en-IN",
    label: "English (India)",
    nativeLabel: "English",
    isHinglish: false,
    isIndianLanguage: false,
    bulbulSpeaker: "aparna_en_edtech",
  },
] as const;

export function getLanguageById(id: string): LanguageOption {
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.id === id) ??
    SUPPORTED_LANGUAGES.find((lang) => lang.code === id) ??
    SUPPORTED_LANGUAGES[0]
  );
}
