import { createFileRoute } from "@tanstack/react-router";
import { getSupabaseServer } from "@/lib/supabase.server";

export const Route = createFileRoute("/api/v1/history")({
  server: {
    handlers: {
      GET: async () => {
        try {
          const supabase = getSupabaseServer();
          const { data, error } = await supabase
            .from("conversations")
            .select("id, title, created_at, messages")
            .order("created_at", { ascending: false })
            .limit(50);
          if (error) {
            console.warn("[history] unavailable:", error.message);
            return Response.json({ conversations: [], unavailable: true });
          }
          return Response.json({ conversations: data ?? [] });
        } catch (err) {
          console.warn("[history] failed:", err);
          return Response.json({ conversations: [], unavailable: true });
        }
      },
    },
  },
});
