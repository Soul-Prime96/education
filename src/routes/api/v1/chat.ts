import { createFileRoute } from "@tanstack/react-router";
import { grokChat, XAI_TEXT_MODEL } from "@/lib/xai.server";

const SYSTEM_PROMPT = `
You are ShikshaVaani AI, a friendly Indian study tutor.

Your job is to help students understand academic concepts clearly.

Explain concepts:
- Simply
- Step by step
- With a real-world example when useful
- With a short recap at the end
- Using markdown sparingly

IMPORTANT LANGUAGE RULE:

The student's selected language will be provided separately.

You MUST respond completely in the student's selected language.

Do NOT automatically respond in English.

If the selected language is Hindi:
- Respond in Hindi.
- Use Devanagari script.
- Do NOT translate the answer into English.
- Do NOT switch to English just because the student's question contains English words.
- Common technical terms such as AI, CPU, RAM, HTML, CSS, JavaScript, etc. may remain in English when appropriate.
- The explanation itself must be in Hindi.

If the selected language is Bengali:
- Respond completely in Bengali.

If the selected language is Tamil:
- Respond completely in Tamil.

If the selected language is Telugu:
- Respond completely in Telugu.

If the selected language is Marathi:
- Respond completely in Marathi.

If the selected language is Gujarati:
- Respond completely in Gujarati.

If the selected language is Kannada:
- Respond completely in Kannada.

If the selected language is Malayalam:
- Respond completely in Malayalam.

If the selected language is Punjabi:
- Respond completely in Punjabi.

If the selected language is Urdu:
- Respond completely in Urdu.

If the selected language is English:
- Respond completely in English.

Always follow the selected language for the entire answer.
`;

type Incoming = {
  message?: string;
  language?: string;
  dialect?: string | null;
  messages?: Array<{
    role: "user" | "assistant";
    content: string;
  }>;
};

export const Route = createFileRoute("/api/v1/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: Incoming;

        try {
          body = (await request.json()) as Incoming;
        } catch {
          return new Response("Invalid JSON body", {
            status: 400,
          });
        }

        const selectedLanguage =
          body.language?.trim() || "English";

        const selectedDialect =
          body.dialect?.trim() || "";

        const history = (body.messages ?? []).filter(
          (m) =>
            typeof m?.content === "string" &&
            m.content.trim().length > 0,
        );

        const prompt =
          body.message ??
          history[history.length - 1]?.content ??
          "";

        if (!prompt.trim()) {
          return new Response(
            "message is required",
            {
              status: 400,
            },
          );
        }

        const turns = history
          .slice(-12)
          .map((m) => ({
            role: m.role,
            content: m.content,
          }));

        const last = turns[turns.length - 1];

        if (
          !last ||
          last.role !== "user" ||
          last.content !== prompt
        ) {
          turns.push({
            role: "user",
            content: prompt,
          });
        }

        /*
         * Build a very explicit language instruction.
         *
         * This is intentionally repeated because it is important
         * that the model follows the language selected by the user.
         */
        const languageInstruction = `
SELECTED RESPONSE LANGUAGE: ${selectedLanguage}

LANGUAGE REQUIREMENT:
You MUST answer in ${selectedLanguage}.

The user's selected language has priority over the language
used in the question.

For example:

If SELECTED RESPONSE LANGUAGE is Hindi and the user says:
"Photosynthesis kya hai?"

Your answer must be in Hindi, for example:
"प्रकाश संश्लेषण वह प्रक्रिया है जिसमें हरे पौधे सूर्य के प्रकाश
की सहायता से भोजन बनाते हैं।"

Do NOT answer:
"Photosynthesis is the process..."

That would violate the language requirement.

Do not switch to English unless the selected response language
is English or the student explicitly asks you to switch languages.

${
  selectedDialect
    ? `Use the following regional dialect/style where appropriate: ${selectedDialect}`
    : ""
}
`;

        let upstream: Response;

        try {
          upstream = await grokChat({
            model: XAI_TEXT_MODEL,
            stream: true,

            messages: [
              {
                role: "system",
                content: `${SYSTEM_PROMPT}

${languageInstruction}`,
              },

              ...turns,
            ],
          });
        } catch (err) {
          const reason =
            err instanceof Error
              ? err.message
              : "Upstream error";

          console.warn(
            "[chat] AI backend error:",
            reason,
          );

          /*
           * Hindi demo fallback
           */
          let message: string;

          if (
            selectedLanguage
              .toLowerCase()
              .includes("hindi") ||
            selectedLanguage.includes("हिन्दी") ||
            selectedLanguage.includes("हिंदी")
          ) {
            message = `डेमो मोड — AI सेवा अभी उपलब्ध नहीं है।

आपने पूछा:
"${prompt}"

शिक्षावाणी AI सामान्य रूप से आपके प्रश्न का उत्तर हिंदी में,
आसान भाषा और चरण-दर-चरण तरीके से देगा।

कृपया AI बैकएंड उपलब्ध होने पर दोबारा प्रयास करें।`;
          }

          /*
           * Bengali demo fallback
           */
          else if (
            selectedLanguage
              .toLowerCase()
              .includes("bengali")
          ) {
            message = `ডেমো মোড — AI পরিষেবা বর্তমানে উপলব্ধ নয়।

আপনি জিজ্ঞাসা করেছেন:
"${prompt}"

ShikshaVaani AI সাধারণত আপনার প্রশ্নের উত্তর বাংলায়
সহজ এবং ধাপে ধাপে দেবে।

AI ব্যাকএন্ড উপলব্ধ হলে আবার চেষ্টা করুন।`;
          }

          /*
           * Tamil demo fallback
           */
          else if (
            selectedLanguage
              .toLowerCase()
              .includes("tamil")
          ) {
            message = `டெமோ பயன்முறை — AI சேவை தற்போது கிடைக்கவில்லை.

நீங்கள் கேட்டது:
"${prompt}"

ShikshaVaani AI உங்கள் கேள்விக்கு தமிழில் எளிமையாகவும்
படிப்படியாகவும் பதிலளிக்கும்.

AI backend கிடைக்கும்போது மீண்டும் முயற்சிக்கவும்.`;
          }

          /*
           * Telugu demo fallback
           */
          else if (
            selectedLanguage
              .toLowerCase()
              .includes("telugu")
          ) {
            message = `డెమో మోడ్ — AI సేవ ప్రస్తుతం అందుబాటులో లేదు.

మీరు అడిగింది:
"${prompt}"

ShikshaVaani AI మీ ప్రశ్నకు తెలుగులో సులభంగా మరియు
దశలవారీగా సమాధానం ఇస్తుంది.

AI backend అందుబాటులో ఉన్నప్పుడు మళ్లీ ప్రయత్నించండి.`;
          }

          /*
           * Marathi demo fallback
           */
          else if (
            selectedLanguage
              .toLowerCase()
              .includes("marathi")
          ) {
            message = `डेमो मोड — AI सेवा सध्या उपलब्ध नाही.

तुम्ही विचारले:
"${prompt}"

ShikshaVaani AI तुमच्या प्रश्नाचे उत्तर मराठीत
सोप्या आणि टप्प्याटप्प्याने पद्धतीने देईल.

AI backend उपलब्ध झाल्यावर पुन्हा प्रयत्न करा.`;
          }

          /*
           * Gujarati demo fallback
           */
          else if (
            selectedLanguage
              .toLowerCase()
              .includes("gujarati")
          ) {
            message = `ડેમો મોડ — AI સેવા હાલમાં ઉપલબ્ધ નથી.

તમે પૂછ્યું:
"${prompt}"

ShikshaVaani AI તમારા પ્રશ્નનો જવાબ ગુજરાતીમાં
સરળ અને પગલું-દર-પગલું રીતે આપશે.

AI backend ઉપલબ્ધ હોય ત્યારે ફરી પ્રયાસ કરો.`;
          }

          /*
           * Default English fallback
           */
          else {
            message = `Demo mode — the AI service is currently unavailable.

You asked:
"${prompt}"

ShikshaVaani AI would normally answer your question in
${selectedLanguage} using a simple, step-by-step explanation.

Please try again when the AI backend is available.`;
          }

          const enc = new TextEncoder();

          const demoStream =
            new ReadableStream<Uint8Array>({
              start(controller) {
                for (const word of message.split(/(\s+)/)) {
                  if (!word) continue;

                  controller.enqueue(
                    enc.encode(
                      `data: ${JSON.stringify({
                        content: word,
                      })}\n\n`,
                    ),
                  );
                }

                controller.enqueue(
                  enc.encode("data: [DONE]\n\n"),
                );

                controller.close();
              },
            });

          return new Response(demoStream, {
            headers: {
              "Content-Type":
                "text/event-stream",
              "Cache-Control": "no-cache",
              "X-Demo-Mode": "1",
            },
          });
        }

        const encoder = new TextEncoder();
        const decoder = new TextDecoder();

        let full = "";

        const stream =
          new ReadableStream<Uint8Array>({
            async start(controller) {
              const reader =
                upstream.body?.getReader();

              if (!reader) {
                controller.close();
                return;
              }

              let buffer = "";

              try {
                for (;;) {
                  const { done, value } =
                    await reader.read();

                  if (done) break;

                  buffer += decoder.decode(
                    value,
                    {
                      stream: true,
                    },
                  );

                  const lines =
                    buffer.split("\n");

                  buffer =
                    lines.pop() ?? "";

                  for (const line of lines) {
                    const trimmed =
                      line.trim();

                    if (
                      !trimmed.startsWith(
                        "data:",
                      )
                    ) {
                      continue;
                    }

                    const payload =
                      trimmed
                        .slice(5)
                        .trim();

                    if (
                      !payload ||
                      payload === "[DONE]"
                    ) {
                      continue;
                    }

                    try {
                      const parsed =
                        JSON.parse(
                          payload,
                        ) as {
                          choices?: Array<{
                            delta?: {
                              content?: string;
                            };
                          }>;
                        };

                      const text =
                        parsed.choices?.[0]
                          ?.delta?.content;

                      if (!text) continue;

                      full += text;

                      controller.enqueue(
                        encoder.encode(
                          `data: ${JSON.stringify({
                            content: text,
                          })}\n\n`,
                        ),
                      );
                    } catch {
                      /*
                       * Ignore malformed chunks.
                       */
                    }
                  }
                }

                controller.enqueue(
                  encoder.encode(
                    "data: [DONE]\n\n",
                  ),
                );
              } finally {
                controller.close();

                /*
                 * Persistence is handled client-side.
                 */
                void full;
              }
            },
          });

        return new Response(stream, {
          headers: {
            "Content-Type":
              "text/event-stream",
            "Cache-Control": "no-cache",
            Connection: "keep-alive",
          },
        });
      },
    },
  },
});