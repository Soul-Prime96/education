import { createFileRoute } from "@tanstack/react-router";
import { grokText, parseJsonLoose } from "@/lib/xai.server";

export const Route = createFileRoute("/api/v1/summarize")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let file: File | null = null;
        try {
          const form = await request.formData();
          const value = form.get("file");
          if (value instanceof File) file = value;
        } catch {
          return new Response("Expected multipart/form-data", { status: 400 });
        }
        if (!file) return new Response("file is required", { status: 400 });
        if (file.size > 15 * 1024 * 1024)
          return new Response("PDF too large (max 15MB)", { status: 413 });

        let text = "";
        try {
          const { extractText, getDocumentProxy } = await import("unpdf");
          const buffer = new Uint8Array(await file.arrayBuffer());
          const pdf = await getDocumentProxy(buffer);
          const result = await extractText(pdf, { mergePages: true });
          text = String(result.text ?? "").trim();
        } catch (err) {
          return new Response(
            `Could not read the PDF: ${err instanceof Error ? err.message : "unknown error"}`,
            { status: 422 },
          );
        }

        if (!text) return new Response("No selectable text found in this PDF", { status: 422 });

        try {
          const raw = await grokText([
            {
              role: "system",
              content:
                'You summarise study material. Reply ONLY with JSON: {"summary": string, "key_points": string[]}. 4-8 concise key points.',
            },
            { role: "user", content: text.slice(0, 40000) },
          ]);
          const parsed = parseJsonLoose<{ summary: string; key_points: string[] }>(raw);
          if (!parsed?.summary) throw new Error("Unexpected model response");
          return Response.json({
            summary: parsed.summary,
            key_points: Array.isArray(parsed.key_points) ? parsed.key_points : [],
          });
        } catch (err) {
          return new Response(err instanceof Error ? err.message : "Upstream error", {
            status: 502,
          });
        }
      },
    },
  },
});
