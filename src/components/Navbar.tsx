import { Link } from "@tanstack/react-router";
import {
  Accessibility,
  LogOut,
  Menu,
  Sparkles,
  User as UserIcon,
} from "lucide-react";
import { useState, type ReactNode } from "react";

import { AccessibilityOnboarding } from "@/components/AccessibilityOnboarding";
import { AccessibilityPanel } from "@/components/AccessibilityPanel";
import { DialectSelect } from "@/components/DialectSelect";
import { LanguageSelect } from "@/components/LanguageSelect";
import { RequireAuth } from "@/components/RequireAuth";
import { SettingsMenu } from "@/components/SettingsMenu";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

const NAV = [
  { to: "/", label: "Home" },
  { to: "/chat", label: "AI Chat" },
  { to: "/quiz", label: "Adaptive Quiz" },
  { to: "/interview", label: "Mock Interview" },
  { to: "/summarize", label: "PDF Summarizer" },
  { to: "/diagram", label: "Diagram Explainer" },
  { to: "/flashcards", label: "Flashcards" },
  { to: "/history", label: "History" },
] as const;

function AuthControls({ onNavigate }: { onNavigate?: () => void }) {
  const { user, loading, signOut } = useAuth();

  if (loading) {
    return (
      <div className="h-9 w-20 shrink-0 animate-pulse rounded-lg bg-muted" />
    );
  }

  if (!user) {
    return (
      <Button asChild size="sm" className="shrink-0" onClick={onNavigate}>
        <Link to="/auth">Sign in</Link>
      </Button>
    );
  }

  const label =
    (user.user_metadata?.["full_name"] as string | undefined) ??
    user.email ??
    "Account";

  return (
    <div className="flex shrink-0 items-center gap-2">
      <Link
        to="/profile"
        onClick={onNavigate}
        className="inline-flex max-w-[8rem] items-center gap-1.5 truncate rounded-lg bg-accent px-2.5 py-1.5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-80"
      >
        <UserIcon className="size-3.5 shrink-0" />
        <span className="truncate">{label}</span>
      </Link>

      <Button
        size="sm"
        variant="outline"
        className="shrink-0 gap-1.5"
        onClick={async () => {
          onNavigate?.();
          await signOut();
          window.location.href = "/";
        }}
      >
        <LogOut className="size-3.5" />
        Sign out
      </Button>
    </div>
  );
}

export function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-border/60 bg-background/75 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-2 px-4">
          {/* Logo */}
          <Link
            to="/"
            className="flex shrink-0 items-center gap-2"
            onClick={() => setOpen(false)}
          >
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-hero-gradient text-primary-foreground shadow-soft">
              <Sparkles className="size-4" />
            </span>

            <span className="font-display hidden text-lg font-semibold tracking-tight whitespace-nowrap sm:inline">
              ShikshaVaani<span className="text-primary"> AI</span>
            </span>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden min-w-0 items-center gap-0.5 overflow-x-auto xl:flex">
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                activeOptions={{ exact: item.to === "/" }}
                className="shrink-0 rounded-full px-3 py-1.5 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors hover:bg-accent hover:text-accent-foreground"
                activeProps={{
                  className: "bg-accent text-accent-foreground",
                }}
              >
                {item.label}
              </Link>
            ))}
          </nav>

          {/* Right Controls */}
          <div className="flex shrink-0 items-center gap-2">
            <SettingsMenu className="hidden sm:inline-flex" />

            <AccessibilityPanel className="hidden sm:inline-flex" />

            {/* NEW: Inclusive Learning */}
            <Link
              to="/accessibility"
              className="hidden items-center gap-1.5 rounded-full border border-primary/20 bg-primary/5 px-3 py-1.5 text-sm font-medium text-primary transition-all hover:bg-primary/10 xl:flex"
              activeProps={{
                className:
                  "hidden items-center gap-1.5 rounded-full border border-primary bg-primary px-3 py-1.5 text-sm font-medium text-primary-foreground xl:flex",
              }}
              title="Inclusive Learning"
            >
              <Accessibility className="size-4" />
              <span>Inclusive Learning</span>
            </Link>

            <div className="hidden md:block">
              <AuthControls />
            </div>

            {/* Mobile menu */}
            <button
              type="button"
              aria-label="Toggle navigation"
              onClick={() => setOpen((v) => !v)}
              className="inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border xl:hidden"
            >
              <Menu className="size-4" />
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Navigation */}
        {open && (
          <nav className="flex flex-col gap-1 border-t border-border bg-background px-4 py-3 xl:hidden">
            {/* Controls */}
            <div className="mb-2 flex flex-wrap items-center gap-2 sm:hidden">
              <LanguageSelect />
              <AccessibilityPanel />
            </div>

            <DialectSelect className="mb-2 self-start sm:hidden" />

            {/* NEW: Inclusive Learning mobile button */}
            <Link
              to="/accessibility"
              onClick={() => setOpen(false)}
              className="mb-2 flex items-center gap-2 rounded-xl border border-primary/20 bg-primary/5 px-3 py-3 text-sm font-semibold text-primary"
              activeProps={{
                className:
                  "mb-2 flex items-center gap-2 rounded-xl bg-primary px-3 py-3 text-sm font-semibold text-primary-foreground",
              }}
            >
              <Accessibility className="size-5" />

              <div className="flex flex-col">
                <span>Inclusive Learning</span>
                <span className="text-xs font-normal opacity-75">
                  ISL • Audio • Regional Languages
                </span>
              </div>
            </Link>

            {/* Existing Navigation */}
            {NAV.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setOpen(false)}
                activeOptions={{ exact: item.to === "/" }}
                className="rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground"
                activeProps={{
                  className: "bg-accent text-accent-foreground",
                }}
              >
                {item.label}
              </Link>
            ))}

            {/* Authentication */}
            <div className="mt-3 md:hidden">
              <AuthControls onNavigate={() => setOpen(false)} />
            </div>
          </nav>
        )}
      </header>

      <AccessibilityOnboarding />
    </>
  );
}

export function PageShell({
  title,
  description,
  children,
  requireAuth = true,
}: {
  title: string;
  description: string;
  children: ReactNode;
  requireAuth?: boolean;
}) {
  return (
    <div className="min-h-screen bg-soft-gradient">
      <Navbar />

      <main className="mx-auto w-full max-w-5xl px-4 py-8 md:py-12">
        <header className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight md:text-4xl">
            {title}
          </h1>

          <p className="mt-2 max-w-2xl text-sm text-muted-foreground md:text-base">
            {description}
          </p>
        </header>

        {requireAuth ? <RequireAuth>{children}</RequireAuth> : children}
      </main>
    </div>
  );
}