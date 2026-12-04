import { createFileRoute } from "@tanstack/react-router";
import { grokText, parseJsonLoose } from "@/lib/xai.server";

type Body = {
  subject?: string;
  language?: string;
  weakTopics?: string[];
  count?: number;
};

export const Route = createFileRoute("/api/v1/quiz")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: Body;
        try {
          body = (await request.json()) as Body;
        } catch {
          return new Response("Invalid JSON body", { status: 400 });
        }

        const subject = (body.subject ?? "").trim();
        if (!subject) return new Response("subject is required", { status: 400 });
        const language = body.language ?? "English";
        const count = Math.min(Math.max(body.count ?? 6, 3), 10);
        const weak = (body.weakTopics ?? []).filter(Boolean).slice(0, 5);

        const focus = weak.length
          ? `The student scores poorly in these topics: ${weak.join(", ")}. At least 70% of the questions must target those weak topics; make them progressively harder.`
          : "Cover a balanced spread of the core sub-topics.";

        try {
          const raw = await grokText([
            {
              role: "system",
              content:
                `Write ${count} multiple-choice quiz questions in ${language}. ${focus} ` +
                'Reply ONLY with JSON: {"questions":[{"question":string,"options":[string,string,string,string],"answer":number,"topic":string,"explanation":string}]}. ' +
                '"answer" is the 0-based index of the correct option. "topic" is a short sub-topic label in English (reused consistently).',
            },
            { role: "user", content: `Subject: ${subject.slice(0, 400)}` },
          ]);
          const parsed = parseJsonLoose<{ questions?: unknown[] } | unknown[]>(raw);
          const questions = (Array.isArray(parsed) ? parsed : (parsed?.questions ?? [])) as Array<{
            question: string;
            options: string[];
            answer: number;
            topic: string;
          }>;
          const valid = questions.filter(
            (q) => q && Array.isArray(q.options) && q.options.length >= 2 && typeof q.answer === "number",
          );
          if (!valid.length) throw new Error("Unexpected model response");
          return Response.json({ questions: valid });
        } catch (err) {
          return new Response(err instanceof Error ? err.message : "Upstream error", { status: 502 });
        }
      },
    },
  },
});
