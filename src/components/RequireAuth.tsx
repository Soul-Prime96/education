import { Link } from "@tanstack/react-router";
import { Loader2, Lock, Sparkles } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

/** Gates content behind a Supabase session — or the local demo bypass. */
export function RequireAuth({ children }: { children: ReactNode }) {
  const { user, loading, enterDemoMode } = useAuth();

  if (loading) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center text-muted-foreground">
        <Loader2 className="size-5 animate-spin" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-md rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-accent text-accent-foreground">
          <Lock className="size-5" />
        </span>
        <h2 className="mt-4 text-lg font-semibold">Sign in to continue</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          This feature is personalised to your account, so you need an account to use it.
        </p>
        <Button asChild className="mt-5 w-full">
          <Link to="/auth">Sign in or create account</Link>
        </Button>
        <Button variant="outline" className="mt-2.5 w-full gap-2" onClick={enterDemoMode}>
          <Sparkles className="size-4" />
          Continue as demo (skip sign-in)
        </Button>
        <p className="mt-3 text-xs text-muted-foreground">
          Demo mode doesn't save your chats permanently — sign in for that.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}
