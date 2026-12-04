export type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((e: { error: string }) => void) | null;
};

/**
 * The Web Speech API requires a full BCP-47 locale tag (e.g. "en-US",
 * "hi-IN") — a bare language code like "en" or "hi" is not reliably
 * recognized and can cause recognition to silently fail (starts listening,
 * never returns a result, then just ends). This maps our short app-level
 * language codes (see language.ts) to the locale tag speech recognition
 * actually needs.
 */
const SPEECH_LOCALES: Record<string, string> = {
  en: "en-US",
  hi: "hi-IN",
  bn: "bn-IN",
  ta: "ta-IN",
  te: "te-IN",
  mr: "mr-IN",
  gu: "gu-IN",
  kn: "kn-IN",
  ml: "ml-IN",
  pa: "pa-IN",
  ur: "ur-IN",
  es: "es-ES",
  fr: "fr-FR",
  ar: "ar-SA",
};

function toSpeechLocale(lang: string): string {
  return SPEECH_LOCALES[lang] ?? "en-US";
}

/**
 * Wraps the browser's SpeechRecognition (Chrome/Edge) or webkitSpeechRecognition
 * (Safari). Returns null where unsupported (notably Firefox) — callers should
 * fall back to text input in that case.
 */
export function getRecognizer(lang: string): SpeechRecognitionLike | null {
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = toSpeechLocale(lang);
  rec.continuous = true;
  rec.interimResults = false;
  return rec;
}