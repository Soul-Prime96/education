import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/auth_/callback")({
  ssr: false,
  head: () => ({
    meta: [
      { title: "Signing you in — ShikshaVaani AI" },
      { name: "description", content: "Completing your secure sign-in to ShikshaVaani AI." },
      { property: "og:title", content: "Signing you in — ShikshaVaani AI" },
      { property: "og:description", content: "Completing your secure sign-in to ShikshaVaani AI." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CallbackPage,
});

function safeNext(raw: string | null) {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) return "/chat";
  return raw;
}

function CallbackPage() {
  const navigate = useNavigate();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      const url = new URL(window.location.href);
      const next = safeNext(url.searchParams.get("next"));
      const oauthError = url.searchParams.get("error_description") ?? url.searchParams.get("error");

      if (oauthError) {
        if (!cancelled) setError(oauthError);
        return;
      }

      try {
        // 1) Already have a session (detectSessionInUrl may have consumed it).
        const existing = await supabase.auth.getSession();
        if (existing.data.session) {
          if (!cancelled) window.location.replace(next);
          return;
        }

        // 2) PKCE: ?code=... — exchange it for a session.
        const code = url.searchParams.get("code");
        if (code) {
          const { error: exErr } = await supabase.auth.exchangeCodeForSession(code);
          if (exErr) throw exErr;
          if (!cancelled) window.location.replace(next);
          return;
        }

        // 3) Implicit: #access_token=...&refresh_token=...
        const hash = new URLSearchParams(window.location.hash.replace(/^#/, ""));
        const access_token = hash.get("access_token");
        const refresh_token = hash.get("refresh_token");
        if (access_token && refresh_token) {
          const { error: setErr } = await supabase.auth.setSession({ access_token, refresh_token });
          if (setErr) throw setErr;
          if (!cancelled) window.location.replace(next);
          return;
        }

        if (!cancelled) setError("No sign-in details were returned. Please try signing in again.");
      } catch (err) {
        if (!cancelled) setError(err instanceof Error ? err.message : "Sign-in failed");
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-soft-gradient px-4">
      <div className="w-full max-w-sm rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
        {error ? (
          <>
            <h1 className="text-lg font-semibold">Couldn't complete sign-in</h1>
            <p className="mt-2 text-sm text-muted-foreground">{error}</p>
            <a
              href="/auth"
              className="mt-5 inline-flex items-center justify-center rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
            >
              Back to sign in
            </a>
          </>
        ) : (
          <>
            <Loader2 className="mx-auto size-6 animate-spin text-primary" />
            <p className="mt-4 text-sm text-muted-foreground">Signing you in…</p>
          </>
        )}
      </div>
    </div>
  );
}
