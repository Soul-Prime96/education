import { createClient } from "@supabase/supabase-js";

/**
 * Server-side Supabase client using the publishable key.
 * The project is an external (BYO) Supabase instance, so all access relies on
 * the RLS policies configured there. Failures are handled by callers.
 */
export function getSupabaseServer() {
  const url =
    process.env['SUPABASE_URL'] ?? "https://oxokmbqiaucplynsomzz.supabase.co";
  const key =
    process.env['SUPABASE_PUBLISHABLE_KEY'] ??
    "sb_publishable_Ms0ZK_uijMFh-TC2gQ9AEg_7TZxYUMd";

  return createClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
    global: {
      fetch: (input, init) => {
        const headers = new Headers(init?.headers);
        if (key.startsWith("sb_") && headers.get("Authorization") === `Bearer ${key}`) {
          headers.delete("Authorization");
        }
        headers.set("apikey", key);
        return fetch(input, { ...init, headers });
      },
    },
  });
}

export type StoredConversation = {
  id: string;
  title: string;
  created_at: string;
  messages: Array<{ id: string; role: "user" | "assistant"; content: string }>;
};

/** Best-effort persistence — never throws so chat keeps working without a table. */
export async function saveConversation(conv: StoredConversation) {
  try {
    const supabase = getSupabaseServer();
    const { error } = await supabase.from("conversations").upsert(conv);
    if (error) console.warn("[history] save skipped:", error.message);
  } catch (err) {
    console.warn("[history] save failed:", err);
  }
}
