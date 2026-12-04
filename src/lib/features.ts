import { api, API_BASE_URL } from "@/lib/api";
import { getDialectLabel } from "@/lib/dialect";
import type { QuizQuestion } from "@/lib/quiz-store";

export type InterviewQuestion = {
  question: string;
  topic: string;
};

export type InterviewResult = {
  score: number;
  feedback: string;
  weakTopics?: string[];
  perQuestion?: Array<{
    verdict: string;
    tip: string;
  }>;
};

export const dummyQuiz: QuizQuestion[] = [
  {
    question: "Demo: Which organelle carries out photosynthesis?",
    options: ["Mitochondria", "Chloroplast", "Ribosome", "Nucleus"],
    answer: 1,
    topic: "Photosynthesis",
    explanation:
      "Chloroplasts contain chlorophyll, which absorbs light energy.",
  },
  {
    question: "Demo: What is the SI unit of force?",
    options: ["Joule", "Watt", "Newton", "Pascal"],
    answer: 2,
    topic: "Mechanics",
    explanation: "Force is measured in newtons (kg·m/s²).",
  },
  {
    question: "Demo: 15% of 200 is?",
    options: ["15", "20", "30", "35"],
    answer: 2,
    topic: "Percentages",
    explanation: "0.15 × 200 = 30.",
  },
];

export const dummyInterview: InterviewQuestion[] = [
  {
    question: "Demo: Introduce yourself and the subject you enjoy most.",
    topic: "Introduction",
  },
  {
    question: "Demo: Explain one concept from that subject in simple words.",
    topic: "Concept clarity",
  },
  {
    question: "Demo: Where would you apply that concept in daily life?",
    topic: "Application",
  },
];

/** Reads the currently selected dialect (if any) for the given language code. */
function currentDialect(): string | null {
  if (typeof window === "undefined") return null;

  const languageCode =
    window.localStorage.getItem("sv.language") ?? "en";

  return getDialectLabel(languageCode) || null;
}

export async function generateQuiz(input: {
  subject: string;
  language: string;
  weakTopics: string[];
  count?: number;
}): Promise<{ data: QuizQuestion[]; demo: boolean }> {
  try {
    const { data } = await api.post<{ questions: QuizQuestion[] }>(
      "/api/v1/quiz",
      {
        dialect: currentDialect(),
        ...input,
      },
    );

    if (!data.questions?.length) {
      throw new Error("Empty");
    }

    return {
      data: data.questions,
      demo: false,
    };
  } catch {
    return {
      data: dummyQuiz,
      demo: true,
    };
  }
}

export async function generateInterview(input: {
  topic: string;
  language: string;
  count?: number;
}): Promise<{ data: InterviewQuestion[]; demo: boolean }> {
  try {
    const { data } = await api.post<{ questions: InterviewQuestion[] }>(
      "/api/v1/interview",
      {
        mode: "questions",
        dialect: currentDialect(),
        ...input,
      },
    );

    if (!data.questions?.length) {
      throw new Error("Empty");
    }

    return {
      data: data.questions,
      demo: false,
    };
  } catch {
    return {
      data: dummyInterview,
      demo: true,
    };
  }
}

export async function evaluateInterview(input: {
  language: string;
  answers: Array<{
    question: string;
    answer: string;
  }>;
}): Promise<{ data: InterviewResult; demo: boolean }> {
  try {
    const { data } = await api.post<InterviewResult>(
      "/api/v1/interview",
      {
        mode: "evaluate",
        dialect: currentDialect(),
        ...input,
      },
    );

    return {
      data,
      demo: false,
    };
  } catch {
    return {
      data: {
        score: 6,
        feedback:
          "Demo feedback — the examiner is unavailable. Your answers covered the basics; add concrete examples and define key terms before explaining them.",
        weakTopics: ["Concept clarity"],
      },
      demo: true,
    };
  }
}

/* -------------------------------------------------------------------------- */
/*                              TEXT TO SPEECH                                */
/* -------------------------------------------------------------------------- */

let audioEl: HTMLAudioElement | null = null;
let speakToken = 0;

/**
 * Maps our app language codes to browser TTS locale codes.
 *
 * Hindi -> hi-IN
 * Bengali -> bn-IN
 * Tamil -> ta-IN
 * etc.
 */
const TTS_LOCALES: Record<string, string> = {
  en: "en-IN",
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

/** Returns a single reused <audio> element. */
function getAudioEl(): HTMLAudioElement {
  if (!audioEl) {
    audioEl = new Audio();
  }

  return audioEl;
}

/**
 * Unlocks audio playback.
 *
 * Must be called synchronously inside a user gesture
 * such as clicking the microphone button.
 */
export function primeAudio() {
  if (typeof window === "undefined") return;

  const el = getAudioEl();

  el.muted = true;

  void el
    .play()
    .then(() => {
      el.pause();
      el.muted = false;
    })
    .catch(() => {
      el.muted = false;
    });
}

/**
 * Speaks text with the CAMB.AI voice.
 *
 * If CAMB.AI is unavailable, it falls back to the
 * browser's SpeechSynthesis API.
 *
 * The selected application language is passed to the
 * TTS backend and also used for browser speech synthesis.
 */
export async function speak(
  text: string,
  gender: "male" | "female",
  language = "en",
): Promise<void> {
  if (typeof window === "undefined" || !text.trim()) {
    return;
  }

  stopSpeaking();

  const token = ++speakToken;

  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/tts`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        text,
        gender,
        language,
      }),
    });

    if (!res.ok) {
      throw new Error(`HTTP ${res.status}`);
    }

    if (token !== speakToken) {
      return;
    }

    const url = URL.createObjectURL(await res.blob());

    const el = getAudioEl();

    el.pause();
    el.muted = false;
    el.src = url;
    el.currentTime = 0;

    await el.play();

    await new Promise<void>((resolve) => {
      el.onended = () => resolve();
      el.onerror = () => resolve();
    });

    URL.revokeObjectURL(url);
  } catch {
    /*
     * CAMB.AI unavailable.
     *
     * Fall back to browser SpeechSynthesis.
     * IMPORTANT: Set the language here so Hindi text
     * is spoken using a Hindi voice.
     */

    if (token !== speakToken) {
      return;
    }

    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();

      const utterance = new SpeechSynthesisUtterance(text);

      // Use the currently selected application language.
      utterance.lang = TTS_LOCALES[language] ?? "en-IN";

      // Slightly slower makes educational explanations
      // easier to understand.
      utterance.rate = 0.9;
      utterance.pitch = 1;

      window.speechSynthesis.speak(utterance);
    }
  }
}

/**
 * Stops both CAMB.AI/browser audio and browser speech synthesis.
 */
export function stopSpeaking() {
  speakToken++;

  if (audioEl) {
    audioEl.onended = null;
    audioEl.onerror = null;
    audioEl.pause();
  }

  if (
    typeof window !== "undefined" &&
    "speechSynthesis" in window
  ) {
    window.speechSynthesis.cancel();
  }
}