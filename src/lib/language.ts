import { useEffect, useState } from "react";

export const LANGUAGES = [
  { code: "en", label: "English", tts: "English" },
  { code: "hi", label: "हिन्दी (Hindi)", tts: "Hindi" },
  { code: "bn", label: "বাংলা (Bengali)", tts: "Bengali" },
  { code: "ta", label: "தமிழ் (Tamil)", tts: "Tamil" },
  { code: "te", label: "తెలుగు (Telugu)", tts: "Telugu" },
  { code: "mr", label: "मराठी (Marathi)", tts: "Marathi" },
  { code: "gu", label: "ગુજરાતી (Gujarati)", tts: "Gujarati" },
  { code: "kn", label: "ಕನ್ನಡ (Kannada)", tts: "Kannada" },
  { code: "ml", label: "മലയാളം (Malayalam)", tts: "Malayalam" },
  { code: "pa", label: "ਪੰਜਾਬੀ (Punjabi)", tts: "Punjabi" },
  { code: "ur", label: "اردو (Urdu)", tts: "Urdu" },
  { code: "es", label: "Español", tts: "Spanish" },
  { code: "fr", label: "Français", tts: "French" },
  { code: "ar", label: "العربية", tts: "Arabic" },
] as const;

export type LanguageCode = (typeof LANGUAGES)[number]["code"];

const KEY = "sv.language";

export function languageName(code: string) {
  return LANGUAGES.find((l) => l.code === code)?.tts ?? "English";
}

/** Persisted app-wide language preference. */
export function useLanguage() {
  const [language, setLanguageState] = useState<string>("en");

  useEffect(() => {
    const stored = window.localStorage.getItem(KEY);
    if (stored) setLanguageState(stored);
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      if (detail) setLanguageState(detail);
    };
    window.addEventListener("sv:language", onChange);
    return () => window.removeEventListener("sv:language", onChange);
  }, []);

  const setLanguage = (code: string) => {
    window.localStorage.setItem(KEY, code);
    setLanguageState(code);
    window.dispatchEvent(new CustomEvent("sv:language", { detail: code }));
  };

  return { language, setLanguage, name: languageName(language) };
}
