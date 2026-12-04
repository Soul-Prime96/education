import { useEffect, useState } from "react";

const KEYS = {
  dyslexicFont: "sv.a11y.dyslexicFont",
  bionicReading: "sv.a11y.bionicReading",
  highContrast: "sv.a11y.highContrast",
  largeText: "sv.a11y.largeText",
} as const;

function readBool(key: string): boolean {
  if (typeof window === "undefined") return false;
  return window.localStorage.getItem(key) === "1";
}

function applyToDocument(state: {
  dyslexicFont: boolean;
  bionicReading: boolean;
  highContrast: boolean;
  largeText: boolean;
}) {
  if (typeof document === "undefined") return;
  const cl = document.documentElement.classList;
  cl.toggle("font-dyslexic", state.dyslexicFont);
  cl.toggle("bionic-reading", state.bionicReading);
  cl.toggle("high-contrast", state.highContrast);
  cl.toggle("large-text", state.largeText);
}

/**
 * Persisted, app-wide accessibility preferences: OpenDyslexic font, Bionic
 * Reading, High Contrast (for low vision / light sensitivity / eye strain),
 * and Larger Text. Mirrors the pattern used by useLanguage().
 */
export function useAccessibility() {
  const [dyslexicFont, setDyslexicFontState] = useState(() => readBool(KEYS.dyslexicFont));
  const [bionicReading, setBionicReadingState] = useState(() => readBool(KEYS.bionicReading));
  const [highContrast, setHighContrastState] = useState(() => readBool(KEYS.highContrast));
  const [largeText, setLargeTextState] = useState(() => readBool(KEYS.largeText));

  useEffect(() => {
    applyToDocument({ dyslexicFont, bionicReading, highContrast, largeText });
  }, [dyslexicFont, bionicReading, highContrast, largeText]);

  useEffect(() => {
    const onChange = () => {
      setDyslexicFontState(readBool(KEYS.dyslexicFont));
      setBionicReadingState(readBool(KEYS.bionicReading));
      setHighContrastState(readBool(KEYS.highContrast));
      setLargeTextState(readBool(KEYS.largeText));
    };
    window.addEventListener("sv:a11y", onChange);
    return () => window.removeEventListener("sv:a11y", onChange);
  }, []);

  function makeSetter(key: string, setState: (v: boolean) => void) {
    return (value: boolean) => {
      window.localStorage.setItem(key, value ? "1" : "0");
      setState(value);
      window.dispatchEvent(new Event("sv:a11y"));
    };
  }

  return {
    dyslexicFont,
    setDyslexicFont: makeSetter(KEYS.dyslexicFont, setDyslexicFontState),
    bionicReading,
    setBionicReading: makeSetter(KEYS.bionicReading, setBionicReadingState),
    highContrast,
    setHighContrast: makeSetter(KEYS.highContrast, setHighContrastState),
    largeText,
    setLargeText: makeSetter(KEYS.largeText, setLargeTextState),
  };
}
