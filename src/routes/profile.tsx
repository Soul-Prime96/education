import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2, Save, ShieldCheck, User as UserIcon } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";

export const Route = createFileRoute("/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — ShikshaVaani AI" },
      {
        name: "description",
        content:
          "Manage your ShikshaVaani AI profile: display name, avatar, email and password settings.",
      },
      { property: "og:title", content: "Your profile — ShikshaVaani AI" },
      {
        property: "og:description",
        content: "Manage your ShikshaVaani AI display name, avatar and password.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  return (
    <PageShell
      title="Your profile"
      description="Update how you appear across ShikshaVaani AI and manage your account security."
    >
      <ProfileForm />
    </PageShell>
  );
}

function ProfileForm() {
  const { user } = useAuth();
  const [fullName, setFullName] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");
  const [password, setPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);

  useEffect(() => {
    if (!user) return;
    const meta = (user.user_metadata ?? {}) as Record<string, string | undefined>;
    setFullName(meta['full_name'] ?? meta['name'] ?? "");
    setAvatarUrl(meta['avatar_url'] ?? meta['picture'] ?? "");
  }, [user]);

  if (!user) return null;

  const initials = (fullName || user.email || "U").slice(0, 2).toUpperCase();
  const joined = user.created_at ? new Date(user.created_at).toLocaleDateString() : "—";
  const provider = (user.app_metadata?.['provider'] as string | undefined) ?? "email";

  async function saveProfile(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    setSaving(true);
    try {
      const { error } = await supabase.auth.updateUser({
        data: { full_name: fullName, avatar_url: avatarUrl },
      });
      if (error) throw error;

      const { error: profileError } = await supabase.from("profiles").upsert(
        {
          id: user.id,
          email: user.email ?? null,
          full_name: fullName || null,
          avatar_url: avatarUrl || null,
        },
        { onConflict: "id" },
      );
      if (profileError) console.warn("[profile] row sync skipped:", profileError.message);

      toast.success("Profile updated.");
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Could not update profile");
    } finally {
      setSaving(false);
    }
  }

  async function changePassword(e: React.FormEvent) {
    e.preventDefault();
    setChanging(true);
    const { error } = await supabase.auth.updateUser({ password });
    setChanging(false);
    if (error) {
      toast.error(error.message);
      return;
    }
    setPassword("");
    toast.success("Password changed.");
  }

  return (
    <div className="grid gap-6 md:grid-cols-[1fr_1.25fr]">
      <section className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <div className="flex items-center gap-4">
          {avatarUrl ? (
            <img
              src={avatarUrl}
              alt={`${fullName || "User"} avatar`}
              className="size-16 rounded-2xl object-cover"
              loading="lazy"
            />
          ) : (
            <span className="font-display flex size-16 items-center justify-center rounded-2xl bg-hero-gradient text-lg font-semibold text-primary-foreground">
              {initials}
            </span>
          )}
          <div className="min-w-0">
            <p className="truncate font-semibold">{fullName || "Unnamed learner"}</p>
            <p className="truncate text-sm text-muted-foreground">{user.email}</p>
          </div>
        </div>

        <dl className="mt-6 space-y-3 text-sm">
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Sign-in method</dt>
            <dd className="font-medium capitalize">{provider}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Member since</dt>
            <dd className="font-medium">{joined}</dd>
          </div>
          <div className="flex items-center justify-between gap-3">
            <dt className="text-muted-foreground">Email verified</dt>
            <dd className="inline-flex items-center gap-1 font-medium">
              <ShieldCheck className="size-4 text-primary" />
              {user.email_confirmed_at ? "Yes" : "Pending"}
            </dd>
          </div>
        </dl>
      </section>

      <div className="space-y-6">
        <form onSubmit={saveProfile} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display flex items-center gap-2 text-lg font-semibold">
            <UserIcon className="size-4 text-primary" /> Profile details
          </h2>

          <div className="mt-5 space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="full-name">Full name</Label>
              <Input
                id="full-name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Aarav Sharma"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="avatar">Avatar URL</Label>
              <Input
                id="avatar"
                value={avatarUrl}
                onChange={(e) => setAvatarUrl(e.target.value)}
                placeholder="https://…"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="email-readonly">Email</Label>
              <Input id="email-readonly" value={user.email ?? ""} readOnly disabled />
            </div>
          </div>

          <Button type="submit" className="mt-5 gap-2" disabled={saving}>
            {saving ? <Loader2 className="size-4 animate-spin" /> : <Save className="size-4" />}
            Save changes
          </Button>
        </form>

        <form onSubmit={changePassword} className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="font-display text-lg font-semibold">Change password</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Set a new password for email sign-in. Google accounts can use this to add a password.
          </p>
          <div className="mt-4 space-y-1.5">
            <Label htmlFor="new-pass">New password</Label>
            <Input
              id="new-pass"
              type="password"
              minLength={6}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
            />
          </div>
          <Button type="submit" variant="outline" className="mt-5" disabled={changing}>
            {changing ? <Loader2 className="size-4 animate-spin" /> : "Update password"}
          </Button>
        </form>
      </div>
    </div>
  );
}
