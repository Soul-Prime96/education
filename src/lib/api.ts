import axios from "axios";

import { languageName } from "@/lib/language";
import { getDialectLabel } from "@/lib/dialect";

/**
 * Empty string = same-origin built-in API routes.
 */
export const API_BASE_URL =
  (import.meta.env["VITE_API_BASE_URL"] as string | undefined)?.replace(
    /\/$/,
    "",
  ) ?? "";

export const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    "Content-Type": "application/json",
  },
});

export type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

export type SummaryResult = {
  summary: string;
  key_points: string[];
};

export type DiagramResult = {
  explanation: string;
  labels?: string[];
};

export type Flashcard = {
  question: string;
  answer: string;
};

export type Conversation = {
  id: string;
  title: string;
  created_at: string;
  messages: ChatMessage[];
};

/* -------------------------------------------------------------------------- */
/*                              DEMO FALLBACKS                                */
/* -------------------------------------------------------------------------- */

/**
 * Demo fallback responses.
 *
 * The response language follows the currently selected
 * language in the application.
 */
export const dummy = {
  chatReply: (prompt: string, language = "English") => {
    const normalizedLanguage = language.toLowerCase();

    /*
     * Hindi fallback
     */
    if (
      normalizedLanguage.includes("hindi") ||
      normalizedLanguage.includes("हिन्दी") ||
      normalizedLanguage.includes("हिंदी")
    ) {
      return `डेमो मोड — बैकएंड अभी उपलब्ध नहीं है, इसलिए यह एक उदाहरण उत्तर है।

आपने पूछा: "${prompt}"

शिक्षावाणी AI सामान्य रूप से आपके प्रश्न को आसान भाषा में चरण-दर-चरण समझाएगा, एक वास्तविक जीवन का उदाहरण देगा और अंत में एक छोटा सा सारांश देगा।

कृपया बैकएंड उपलब्ध होने पर दोबारा प्रयास करें ताकि आपको वास्तविक AI उत्तर मिल सके।`;
    }

    /*
     * Bengali fallback
     */
    if (
      normalizedLanguage.includes("bengali") ||
      normalizedLanguage.includes("বাংলা")
    ) {
      return `ডেমো মোড — ব্যাকএন্ড এখন উপলব্ধ নয়, তাই এটি একটি নমুনা উত্তর।

আপনি জিজ্ঞাসা করেছেন: "${prompt}"

শিক্ষাবাণী AI সাধারণত আপনার প্রশ্নটি সহজ ভাষায় ধাপে ধাপে ব্যাখ্যা করবে, একটি বাস্তব জীবনের উদাহরণ দেবে এবং শেষে একটি সংক্ষিপ্ত সারাংশ দেবে।`;
    }

    /*
     * Tamil fallback
     */
    if (
      normalizedLanguage.includes("tamil") ||
      normalizedLanguage.includes("தமிழ்")
    ) {
      return `டெமோ பயன்முறை — பின்தள சேவை தற்போது கிடைக்கவில்லை, எனவே இது ஒரு மாதிரி பதில்.

நீங்கள் கேட்டது: "${prompt}"

ShikshaVaani AI பொதுவாக உங்கள் கேள்வியை எளிய முறையில் படிப்படியாக விளக்கி, ஒரு நிஜ வாழ்க்கை உதாரணத்தையும் சுருக்கத்தையும் வழங்கும்.`;
    }

    /*
     * Telugu fallback
     */
    if (
      normalizedLanguage.includes("telugu") ||
      normalizedLanguage.includes("తెలుగు")
    ) {
      return `డెమో మోడ్ — బ్యాకెండ్ ప్రస్తుతం అందుబాటులో లేదు, కాబట్టి ఇది ఒక నమూనా సమాధానం.

మీరు అడిగింది: "${prompt}"

ShikshaVaani AI సాధారణంగా మీ ప్రశ్నను సులభమైన భాషలో దశలవారీగా వివరిస్తుంది, ఒక నిజ జీవిత ఉదాహరణను మరియు చిన్న సారాంశాన్ని అందిస్తుంది.`;
    }

    /*
     * Marathi fallback
     */
    if (
      normalizedLanguage.includes("marathi") ||
      normalizedLanguage.includes("मराठी")
    ) {
      return `डेमो मोड — बॅकएंड सध्या उपलब्ध नाही, त्यामुळे हा एक नमुना उत्तर आहे.

तुम्ही विचारले: "${prompt}"

ShikshaVaani AI सामान्यतः तुमचा प्रश्न सोप्या भाषेत टप्प्याटप्प्याने समजावून सांगेल, एक वास्तविक उदाहरण देईल आणि शेवटी छोटा सारांश देईल.`;
    }

    /*
     * Gujarati fallback
     */
    if (
      normalizedLanguage.includes("gujarati") ||
      normalizedLanguage.includes("ગુજરાતી")
    ) {
      return `ડેમો મોડ — બેકએન્ડ હાલમાં ઉપલબ્ધ નથી, તેથી આ એક નમૂનાનો જવાબ છે.

તમે પૂછ્યું: "${prompt}"

ShikshaVaani AI સામાન્ય રીતે તમારા પ્રશ્નને સરળ ભાષામાં પગલું-દર-પગલું સમજાવશે, વાસ્તવિક જીવનનું ઉદાહરણ આપશે અને અંતે ટૂંકો સારાંશ આપશે.`;
    }

    /*
     * Default English fallback
     */
    return `Demo mode — the backend is unavailable, so here is a sample answer.

You asked: "${prompt}"

ShikshaVaani AI would normally break this down step by step, give a simple explanation, a real-world example, and a short recap so the concept sticks.

Please try again when the backend is available.`;
  },

  summary: {
    summary:
      "Demo summary: This document introduces photosynthesis as the process by which green plants convert light energy into chemical energy, outlining the light-dependent and light-independent reactions and their role in the carbon cycle.",

    key_points: [
      "Chlorophyll in chloroplasts absorbs light energy.",
      "Light reactions split water and release oxygen.",
      "The Calvin cycle fixes CO2 into glucose.",
      "Photosynthesis underpins nearly all food chains.",
    ],
  } satisfies SummaryResult,

  diagram: {
    explanation:
      "Demo explanation: The diagram shows a labelled cross-section. The outer boundary encloses the main structures, with arrows indicating the direction of flow between each stage. Each labelled part performs a distinct function that contributes to the overall process.",

    labels: ["Input", "Processing stage", "Output"],
  } satisfies DiagramResult,

  flashcards: [
    {
      question: "What is photosynthesis?",
      answer:
        "The process plants use to convert light energy into chemical energy stored as glucose.",
    },
    {
      question: "Where do the light reactions occur?",
      answer:
        "In the thylakoid membranes of the chloroplast.",
    },
    {
      question: "What gas is released during photosynthesis?",
      answer:
        "Oxygen, produced from the splitting of water.",
    },
    {
      question: "What is the Calvin cycle?",
      answer:
        "The light-independent reactions that fix carbon dioxide into sugars.",
    },
  ] satisfies Flashcard[],

  history: [
    {
      id: "demo-1",
      title: "Explain Newton's laws simply",
      created_at: new Date(
        Date.now() - 3600_000,
      ).toISOString(),

      messages: [
        {
          id: "m1",
          role: "user",
          content: "Explain Newton's laws simply",
        },
        {
          id: "m2",
          role: "assistant",
          content:
            "Newton's three laws describe motion: inertia, F = ma, and action-reaction pairs.",
        },
      ],
    },

    {
      id: "demo-2",
      title: "Summary of the Indian freedom struggle",
      created_at: new Date(
        Date.now() - 86_400_000,
      ).toISOString(),

      messages: [
        {
          id: "m3",
          role: "user",
          content:
            "Give me a quick overview of the Indian freedom struggle.",
        },
        {
          id: "m4",
          role: "assistant",
          content:
            "It spanned 1857 to 1947, moving from armed revolt to mass non-violent movements led by the Indian National Congress.",
        },
      ],
    },
  ] satisfies Conversation[],
};

export function isDemoError(error: unknown) {
  return Boolean(error);
}

/* -------------------------------------------------------------------------- */
/*                                  CHAT                                      */
/* -------------------------------------------------------------------------- */

/**
 * POST /api/v1/chat
 *
 * Streams the reply token by token when supported.
 */
export async function streamChat(
  messages: ChatMessage[],
  onChunk: (text: string) => void,
): Promise<{ demo: boolean }> {
  const prompt =
    messages[messages.length - 1]?.content ?? "";

  /*
   * Get the selected language from localStorage.
   *
   * Example:
   * en -> English
   * hi -> Hindi
   * bn -> Bengali
   */
  const languageCode =
    typeof window === "undefined"
      ? "en"
      : window.localStorage.getItem("sv.language") ?? "en";

  const languageLabel =
    typeof window === "undefined"
      ? "English"
      : languageName(languageCode);

  const dialect =
    typeof window === "undefined"
      ? ""
      : getDialectLabel(languageCode);

  try {
    const response = await fetch(
      `${API_BASE_URL}/api/v1/chat`,
      {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        body: JSON.stringify({
          message: prompt,

          /*
           * IMPORTANT:
           * Send the selected language to the backend.
           */
          language: languageLabel,

          dialect: dialect || null,

          messages: messages.map((m) => ({
            role: m.role,
            content: m.content,
          })),

          stream: true,
        }),
      },
    );

    if (!response.ok || !response.body) {
      throw new Error(`HTTP ${response.status}`);
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    let received = false;

    for (;;) {
      const { done, value } = await reader.read();

      if (done) break;

      const raw = decoder.decode(value, {
        stream: true,
      });

      for (const line of raw.split("\n")) {
        const trimmed = line.trim();

        if (!trimmed) continue;

        let text = trimmed.startsWith("data:")
          ? trimmed.slice(5).trim()
          : trimmed;

        if (text === "[DONE]") continue;

        try {
          const parsed = JSON.parse(text);

          text =
            parsed.content ??
            parsed.delta ??
            parsed.message ??
            parsed.response ??
            text;
        } catch {
          /*
           * Plain text chunk.
           */
        }

        received = true;

        onChunk(text);
      }
    }

    if (!received) {
      throw new Error("Empty response");
    }

    return {
      demo: false,
    };
  } catch {
    /*
     * Backend unavailable.
     *
     * IMPORTANT:
     * Pass languageLabel to dummy.chatReply().
     *
     * Previously this was:
     *
     * dummy.chatReply(prompt)
     *
     * which always produced English.
     */
    const fallback = dummy.chatReply(
      prompt,
      languageLabel,
    );

    for (const word of fallback.split(/(\s+)/)) {
      onChunk(word);

      await new Promise((resolve) =>
        setTimeout(resolve, 14),
      );
    }

    return {
      demo: true,
    };
  }
}

/* -------------------------------------------------------------------------- */
/*                               PDF SUMMARY                                  */
/* -------------------------------------------------------------------------- */

export async function summarizePdf(
  file: File,
): Promise<{
  data: SummaryResult;
  demo: boolean;
}> {
  const form = new FormData();

  form.append("file", file);

  try {
    const { data } =
      await api.post<SummaryResult>(
        "/api/v1/summarize",
        form,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

    return {
      data: {
        summary: data.summary ?? "",
        key_points: data.key_points ?? [],
      },
      demo: false,
    };
  } catch {
    return {
      data: dummy.summary,
      demo: true,
    };
  }
}

/* -------------------------------------------------------------------------- */
/*                            DIAGRAM EXPLANATION                             */
/* -------------------------------------------------------------------------- */

export async function explainDiagram(
  file: File,
): Promise<{
  data: DiagramResult;
  demo: boolean;
}> {
  const form = new FormData();

  form.append("file", file);

  try {
    const { data } =
      await api.post<DiagramResult>(
        "/api/v1/diagram",
        form,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        },
      );

    return {
      data,
      demo: false,
    };
  } catch {
    return {
      data: dummy.diagram,
      demo: true,
    };
  }
}

/* -------------------------------------------------------------------------- */
/*                              FLASHCARDS                                    */
/* -------------------------------------------------------------------------- */

export async function generateFlashcards(
  text: string,
): Promise<{
  data: Flashcard[];
  demo: boolean;
}> {
  try {
    const { data } =
      await api.post<
        Flashcard[] | { flashcards: Flashcard[] }
      >("/api/v1/flashcards", {
        text,
      });

    const cards = Array.isArray(data)
      ? data
      : data.flashcards ?? [];

    if (!cards.length) {
      throw new Error("Empty");
    }

    return {
      data: cards,
      demo: false,
    };
  } catch {
    return {
      data: dummy.flashcards,
      demo: true,
    };
  }
}

/* -------------------------------------------------------------------------- */
/*                                  HISTORY                                   */
/* -------------------------------------------------------------------------- */

export async function fetchHistory(): Promise<{
  data: Conversation[];
  demo: boolean;
}> {
  try {
    const { data } =
      await api.get<
        | Conversation[]
        | {
            conversations: Conversation[];
            unavailable?: boolean;
          }
      >("/api/v1/history");

    const list = Array.isArray(data)
      ? data
      : data.conversations ?? [];

    const unavailable =
      !Array.isArray(data) &&
      data.unavailable === true;

    if (unavailable) {
      return {
        data: dummy.history,
        demo: true,
      };
    }

    return {
      data: list,
      demo: false,
    };
  } catch {
    return {
      data: dummy.history,
      demo: true,
    };
  }
}