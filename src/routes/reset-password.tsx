import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { KeyRound, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const Route = createFileRoute("/reset-password")({
  head: () => ({
    meta: [
      { title: "Set a new password — ShikshaVaani AI" },
      { name: "description", content: "Choose a new password for your ShikshaVaani AI account." },
      { property: "og:title", content: "Set a new password — ShikshaVaani AI" },
      { property: "og:description", content: "Choose a new password for your ShikshaVaani AI account." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const navigate = useNavigate();

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    toast.success("Password updated.");
    void navigate({ to: "/chat", replace: true });
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-soft-gradient px-4">
      <form
        onSubmit={onSubmit}
        className="w-full max-w-md rounded-3xl border border-border bg-card p-8 shadow-lift"
      >
        <span className="flex size-11 items-center justify-center rounded-2xl bg-hero-gradient text-primary-foreground">
          <KeyRound className="size-5" />
        </span>
        <h1 className="font-display mt-5 text-2xl font-bold">Set a new password</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Open this page from the reset link in your email, then choose a new password.
        </p>

        <div className="mt-6 space-y-1.5">
          <Label htmlFor="new-password">New password</Label>
          <Input
            id="new-password"
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
          />
        </div>

        <Button type="submit" className="mt-5 w-full" disabled={busy}>
          {busy ? <Loader2 className="size-4 animate-spin" /> : "Update password"}
        </Button>
      </form>
    </div>
  );
}
