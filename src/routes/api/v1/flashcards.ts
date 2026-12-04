import { createFileRoute } from "@tanstack/react-router";
import { grokText, parseJsonLoose } from "@/lib/xai.server";

export const Route = createFileRoute("/api/v1/flashcards")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let text = "";
        try {
          const body = (await request.json()) as { text?: string };
          text = (body.text ?? "").trim();
        } catch {
          return new Response("Invalid JSON body", { status: 400 });
        }
        if (!text) return new Response("text is required", { status: 400 });

        try {
          const raw = await grokText([
            {
              role: "system",
              content:
                'Create study flashcards. Reply ONLY with JSON: {"flashcards": [{"question": string, "answer": string}]}. Between 5 and 12 cards, short and exam-focused.',
            },
            { role: "user", content: text.slice(0, 20000) },
          ]);
          const parsed = parseJsonLoose<
            { flashcards?: Array<{ question: string; answer: string }> } | Array<{ question: string; answer: string }>
          >(raw);
          const cards = Array.isArray(parsed) ? parsed : (parsed?.flashcards ?? []);
          if (!cards.length) throw new Error("Unexpected model response");
          return Response.json({ flashcards: cards });
        } catch (err) {
          return new Response(err instanceof Error ? err.message : "Upstream error", {
            status: 502,
          });
        }
      },
    },
  },
});
