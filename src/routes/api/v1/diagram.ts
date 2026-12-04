import { createFileRoute } from "@tanstack/react-router";
import { grokText, parseJsonLoose, XAI_VISION_MODEL } from "@/lib/xai.server";

export const Route = createFileRoute("/api/v1/diagram")({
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
        if (!file.type.startsWith("image/"))
          return new Response("Only image uploads are supported", { status: 415 });
        if (file.size > 10 * 1024 * 1024)
          return new Response("Image too large (max 10MB)", { status: 413 });

        const bytes = new Uint8Array(await file.arrayBuffer());
        let binary = "";
        for (let i = 0; i < bytes.length; i += 8192) {
          binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
        }
        const dataUrl = `data:${file.type};base64,${btoa(binary)}`;

        try {
          const raw = await grokText(
            [
              {
                role: "system",
                content:
                  'You explain educational diagrams for students. Reply ONLY with JSON: {"explanation": string, "labels": string[]}.',
              },
              {
                role: "user",
                content: [
                  { type: "text", text: "Explain this diagram clearly for a student." },
                  { type: "image_url", image_url: { url: dataUrl } },
                ],
              },
            ],
            XAI_VISION_MODEL,
          );
          const parsed = parseJsonLoose<{ explanation: string; labels?: string[] }>(raw);
          const explanation = parsed?.explanation ?? raw.trim();
          if (!explanation) throw new Error("Empty model response");
          return Response.json({
            explanation,
            labels: Array.isArray(parsed?.labels) ? parsed.labels : [],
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
