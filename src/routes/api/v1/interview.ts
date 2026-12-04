import { createFileRoute } from "@tanstack/react-router";
import { grokText, parseJsonLoose } from "@/lib/xai.server";

type Body = {
  mode?: "questions" | "evaluate";
  topic?: string;
  language?: string;
  count?: number;
  answers?: Array<{ question: string; answer: string }>;
};

export const Route = createFileRoute("/api/v1/interview")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: Body;
        try {
          body = (await request.json()) as Body;
        } catch {
          return new Response("Invalid JSON body", { status: 400 });
        }

        const language = body.language ?? "English";
        const topic = (body.topic ?? "").trim();

        try {
          // Two AI calls per session only: one to plan questions, one to grade.
          if (body.mode === "evaluate") {
            const answers = (body.answers ?? []).slice(0, 10);
            if (!answers.length) return new Response("answers required", { status: 400 });
            const raw = await grokText([
              {
                role: "system",
                content:
                  `You are an oral-exam examiner. Grade the whole session at once in ${language}. ` +
                  'Reply ONLY with JSON: {"score":number (0-10),"feedback":string,"weakTopics":[string],"perQuestion":[{"verdict":"good"|"partial"|"weak","tip":string}]}. ' +
                  "weakTopics must be short English sub-topic labels. Keep feedback under 90 words.",
              },
              {
                role: "user",
                content: answers
                  .map((a, i) => `Q${i + 1}: ${a.question}\nA${i + 1}: ${a.answer || "(no answer)"}`)
                  .join("\n\n")
                  .slice(0, 8000),
              },
            ]);
            const parsed = parseJsonLoose<Record<string, unknown>>(raw);
            if (!parsed) throw new Error("Unexpected model response");
            return Response.json(parsed);
          }

          if (!topic) return new Response("topic is required", { status: 400 });
          const count = Math.min(Math.max(body.count ?? 5, 3), 8);
          const raw = await grokText([
            {
              role: "system",
              content:
                `Act as a mock interviewer. Produce ${count} spoken-style interview questions in ${language} about the given topic, ordered easy to hard. ` +
                'Reply ONLY with JSON: {"questions":[{"question":string,"topic":string}]}. "topic" is a short English sub-topic label.',
            },
            { role: "user", content: topic.slice(0, 400) },
          ]);
          const parsed = parseJsonLoose<{ questions?: unknown[] } | unknown[]>(raw);
          const questions = (Array.isArray(parsed) ? parsed : (parsed?.questions ?? [])) as Array<{
            question: string;
            topic: string;
          }>;
          if (!questions.length) throw new Error("Unexpected model response");
          return Response.json({ questions });
        } catch (err) {
          return new Response(err instanceof Error ? err.message : "Upstream error", { status: 502 });
        }
      },
    },
  },
});
