/** Server-only helpers for talking to Lovable AI through the AI SDK. */

import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { streamText } from "ai";

const LOVABLE_AI_BASE_URL = "https://ai.gateway.lovable.dev/v1";
const DEFAULT_MODEL = "google/gemini-3.7-flash";

// Kept under the existing names so the feature routes do not need a rewrite.
export const XAI_TEXT_MODEL = DEFAULT_MODEL;
export const XAI_VISION_MODEL = DEFAULT_MODEL;

export type GrokMessage = {
  role: "system" | "user" | "assistant";
  content:
    | string
    | Array<
        | { type: "text"; text: string }
        | { type: "image_url"; image_url: { url: string } }
      >;
};

function getLovableAiKey() {
  const key = process.env["LOVABLE_API_KEY"];
  if (!key) throw new Error("Missing LOVABLE_API_KEY");
  return key;
}

function getModel(model?: string) {
  const selectedModel = model ?? process.env["LOVABLE_AI_MODEL"] ?? DEFAULT_MODEL;
  const gateway = createOpenAICompatible({
    name: "lovable-ai",
    baseURL: LOVABLE_AI_BASE_URL,
    headers: {
      "Lovable-API-Key": getLovableAiKey(),
      "X-Lovable-AIG-SDK": "vercel-ai-sdk",
    },
  });

  return gateway(selectedModel);
}

function toModelMessages(messages: GrokMessage[]) {
  return messages.map((message) => ({
    role: message.role,
    content:
      typeof message.content === "string"
        ? message.content
        : message.content.map((part) =>
            part.type === "text"
              ? { type: "text" as const, text: part.text }
              : { type: "image" as const, image: part.image_url.url },
          ),
  }));
}

export async function grokChat(opts: {
  messages: GrokMessage[];
  model?: string;
  stream?: boolean;
  temperature?: number;
}) {
  const result = streamText({
    model: getModel(opts.model),
    messages: toModelMessages(opts.messages),
    temperature: opts.temperature ?? 0.4,
  });

  if (opts.stream === false) {
    return new Response(await result.text, {
      headers: { "Content-Type": "text/plain; charset=utf-8" },
    });
  }

  const encoder = new TextEncoder();
  const body = new ReadableStream<Uint8Array>({
    async start(controller) {
      try {
        for await (const text of result.textStream) {
          controller.enqueue(
            encoder.encode(`data: ${JSON.stringify({ content: text })}\n\n`),
          );
        }
        controller.enqueue(encoder.encode("data: [DONE]\n\n"));
        controller.close();
      } catch (error) {
        controller.error(error);
      }
    },
  });

  return new Response(body, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}

/** Non-streaming call that returns the assistant text. */
export async function grokText(
  messages: GrokMessage[],
  model?: string,
): Promise<string> {
  const result = streamText({
    model: getModel(model),
    messages: toModelMessages(messages),
    temperature: 0.4,
  });

  return result.text;
}

/** Extracts the first JSON object/array found in a model response. */
export function parseJsonLoose<T>(raw: string): T | null {
  const cleaned = raw.replace(/```json/gi, "```").split("```").join("\n");
  const start = cleaned.search(/[[{]/);
  if (start === -1) return null;
  const end = Math.max(cleaned.lastIndexOf("}"), cleaned.lastIndexOf("]"));
  if (end <= start) return null;
  try {
    return JSON.parse(cleaned.slice(start, end + 1)) as T;
  } catch {
    return null;
  }
}
