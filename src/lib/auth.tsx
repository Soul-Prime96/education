import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/lib/supabase";

type AuthValue = {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signOut: () => Promise<void>;
  /** True when the current "user" is the local demo bypass, not a real Supabase session. */
  isDemo: boolean;
  /** Activates demo mode: unlocks auth-gated pages without a real account/login. */
  enterDemoMode: () => void;
};

const DEMO_KEY = "sv.demoMode";

/** Synthetic user object used only for the local demo bypass — never sent to Supabase. */
const DEMO_USER = {
  id: "demo-user-local",
  email: "demo@shikshavaani.ai",
  user_metadata: { full_name: "Demo User" },
  app_metadata: {},
  aud: "authenticated",
  created_at: new Date().toISOString(),
} as unknown as User;

const AuthContext = createContext<AuthValue>({
  user: null,
  session: null,
  loading: true,
  signOut: async () => {},
  isDemo: false,
  enterDemoMode: () => {},
});

/** Creates/updates the user's profile row after login (best effort). */
async function syncProfile(user: User) {
  try {
    const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>;
    await supabase.from("profiles").upsert(
      {
        id: user.id,
        email: user.email ?? null,
        full_name: meta['full_name'] ?? meta['name'] ?? null,
        avatar_url: meta['avatar_url'] ?? meta['picture'] ?? null,
      },
      { onConflict: "id" },
    );
  } catch (err) {
    console.warn("[auth] profile sync skipped:", err);
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [demo, setDemo] = useState(false);

  useEffect(() => {
    // Restore demo mode across refreshes (until the user signs out of it).
    if (typeof window !== "undefined" && window.localStorage.getItem(DEMO_KEY) === "1") {
      setDemo(true);
    }

    let active = true;

    const { data: sub } = supabase.auth.onAuthStateChange((_event, next) => {
      if (!active) return;
      setSession(next);
      setLoading(false);
      if (next?.user) void syncProfile(next.user);
    });

    // Rescue an OAuth redirect that landed somewhere other than /auth/callback
    // (Supabase falls back to the project Site URL when a callback URL isn't allowlisted).
    async function rescueOAuthCode() {
      if (typeof window === "undefined") return;
      const url = new URL(window.location.href);
      const code = url.searchParams.get("code");
      if (!code || url.pathname.startsWith("/auth/callback")) return;
      try {
        const { error } = await supabase.auth.exchangeCodeForSession(code);
        if (!error) {
          url.searchParams.delete("code");
          url.searchParams.delete("state");
          window.history.replaceState({}, "", url.pathname + url.search + url.hash);
        }
      } catch (err) {
        console.warn("[auth] oauth code exchange failed:", err);
      }
    }

    void rescueOAuthCode().then(() =>
      supabase.auth.getSession().then(({ data }) => {
        if (!active) return;
        setSession(data.session);
        setLoading(false);
      }),
    );


    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  const value = useMemo<AuthValue>(() => {
    const realUser = session?.user ?? null;
    const isDemo = !realUser && demo;

    return {
      user: realUser ?? (isDemo ? DEMO_USER : null),
      session,
      loading,
      isDemo,
      enterDemoMode: () => {
        if (typeof window !== "undefined") window.localStorage.setItem(DEMO_KEY, "1");
        setDemo(true);
      },
      signOut: async () => {
        if (typeof window !== "undefined") {
          window.localStorage.removeItem(DEMO_KEY);
          window.localStorage.removeItem("sv.lastConversation");
        }
        setDemo(false);
        await supabase.auth.signOut();
        setSession(null);
      },
    };
  }, [session, loading, demo]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
