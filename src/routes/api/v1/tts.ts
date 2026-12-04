import { createFileRoute } from "@tanstack/react-router";

/** CAMB.AI voice ids (numeric). Overridable via env. */
const CAMB_VOICES = {
  male: Number(process.env['CAMB_VOICE_MALE'] ?? 147319), // Silas Blackwood
  female: Number(process.env['CAMB_VOICE_FEMALE'] ?? 147319), // Silas Blackwood (requested)
} as const;

/** App language code -> CAMB.AI target language id. */
const CAMB_LANGUAGES: Record<string, number> = {
  en: 1,
  hi: 81,
  bn: 23,
  ta: 125,
  te: 129,
  mr: 101,
  gu: 79,
  kn: 93,
  ml: 99,
  pa: 148,
  ur: 133,
  es: 54,
  fr: 76,
  ar: 16,
};

const ELEVEN_VOICES = {
  male: "6MoEUz34rbRrmmyxgRm4",
  female: "VZyYADHcMi33m0wO9zD1",
} as const;

async function cambTts(text: string, gender: "male" | "female", language: string) {
  const key = process.env['CAMB_AI_API_KEY'];
  if (!key) return null;

  const res = await fetch("https://client.camb.ai/apis/tts-stream", {
    method: "POST",
    headers: { "x-api-key": key, "Content-Type": "application/json" },
    body: JSON.stringify({
      text,
      voice_id: CAMB_VOICES[gender],
      language: CAMB_LANGUAGES[language] ?? 1,
      output_format: "mp3",
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(`[tts] CAMB.AI ${res.status}: ${detail.slice(0, 300)}`);
    return null;
  }
  return res.body;
}

async function elevenTts(text: string, gender: "male" | "female") {
  const key = process.env['ELEVENLABS_API_KEY'];
  if (!key) return null;

  const res = await fetch(
    `https://api.elevenlabs.io/v1/text-to-speech/${ELEVEN_VOICES[gender]}?output_format=mp3_44100_128`,
    {
      method: "POST",
      headers: { "xi-api-key": key, "Content-Type": "application/json" },
      body: JSON.stringify({
        text,
        model_id: "eleven_multilingual_v2",
        voice_settings: { stability: 0.5, similarity_boost: 0.75 },
      }),
    },
  );

  if (!res.ok) {
    const detail = await res.text().catch(() => "");
    console.error(`[tts] ElevenLabs ${res.status}: ${detail.slice(0, 300)}`);
    return null;
  }
  return res.body;
}

export const Route = createFileRoute("/api/v1/tts")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let text = "";
        let gender: "male" | "female" = "female";
        let language = "en";
        try {
          const body = (await request.json()) as {
            text?: string;
            gender?: string;
            language?: string;
          };
          text = (body.text ?? "").trim().slice(0, 2500);
          if (body.gender === "male" || body.gender === "female") gender = body.gender;
          if (typeof body.language === "string" && body.language) language = body.language;
        } catch {
          return new Response("Invalid JSON body", { status: 400 });
        }
        if (!text) return new Response("text is required", { status: 400 });

        const stream = (await cambTts(text, gender, language)) ?? (await elevenTts(text, gender));

        if (!stream) {
          // Client falls back to the browser's built-in speech synthesis.
          return new Response("TTS unavailable", { status: 503 });
        }

        return new Response(stream, {
          headers: { "Content-Type": "audio/mpeg", "Cache-Control": "no-cache" },
        });
      },
    },
  },
});
