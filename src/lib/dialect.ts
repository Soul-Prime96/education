import { useEffect, useState } from "react";

export type Dialect = { code: string; label: string };

/**
 * Representative regional dialects/variants per language code.
 * This is a starting set for the demo — extend it as you validate coverage
 * with your backend / Bhashini's actual dialect support. Any language not
 * listed here simply has no dialect selector shown.
 */
export const DIALECTS: Record<string, Dialect[]> = {
  hi: [
    { code: "standard", label: "Standard Hindi (Khadi Boli)" },
    { code: "bhojpuri", label: "Bhojpuri" },
    { code: "haryanvi", label: "Haryanvi" },
    { code: "awadhi", label: "Awadhi" },
    { code: "braj", label: "Braj Bhasha" },
  ],
  bn: [
    { code: "standard", label: "Standard Bengali" },
    { code: "sylheti", label: "Sylheti" },
    { code: "rangpuri", label: "Rangpuri" },
  ],
  ta: [
    { code: "standard", label: "Standard Tamil" },
    { code: "madurai", label: "Madurai Tamil" },
    { code: "kongu", label: "Kongu Tamil" },
  ],
  te: [
    { code: "standard", label: "Standard Telugu" },
    { code: "telangana", label: "Telangana Telugu" },
    { code: "rayalaseema", label: "Rayalaseema Telugu" },
  ],
  mr: [
    { code: "standard", label: "Standard Marathi" },
    { code: "varhadi", label: "Varhadi" },
    { code: "khandeshi", label: "Khandeshi" },
  ],
  pa: [
    { code: "standard", label: "Standard Punjabi" },
    { code: "malwai", label: "Malwai" },
    { code: "majhi", label: "Majhi" },
  ],
  gu: [
    { code: "standard", label: "Standard Gujarati" },
    { code: "kathiyawadi", label: "Kathiyawadi" },
    { code: "surti", label: "Surti" },
  ],
};

function storageKey(languageCode: string) {
  return `sv.dialect.${languageCode}`;
}

export function dialectsFor(languageCode: string): Dialect[] {
  return DIALECTS[languageCode] ?? [];
}

/** Synchronous read for non-hook contexts (e.g. api.ts request builders). */
export function getStoredDialect(languageCode: string): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(storageKey(languageCode)) ?? "";
}

/** Human-readable dialect label to send to the backend, or "" for standard/none. */
export function getDialectLabel(languageCode: string): string {
  const code = getStoredDialect(languageCode);
  if (!code || code === "standard") return "";
  return dialectsFor(languageCode).find((d) => d.code === code)?.label ?? "";
}

/** Persisted dialect preference, scoped per language — mirrors useLanguage(). */
export function useDialect(languageCode: string) {
  const [dialect, setDialectState] = useState<string>(() => getStoredDialect(languageCode));

  useEffect(() => {
    setDialectState(getStoredDialect(languageCode));
    const onChange = (e: Event) => {
      const detail = (e as CustomEvent<{ language: string; dialect: string }>).detail;
      if (detail?.language === languageCode) setDialectState(detail.dialect);
    };
    window.addEventListener("sv:dialect", onChange);
    return () => window.removeEventListener("sv:dialect", onChange);
  }, [languageCode]);

  const setDialect = (code: string) => {
    window.localStorage.setItem(storageKey(languageCode), code);
    setDialectState(code);
    window.dispatchEvent(
      new CustomEvent("sv:dialect", { detail: { language: languageCode, dialect: code } }),
    );
  };

  return { dialect: dialect || "standard", setDialect };
}
