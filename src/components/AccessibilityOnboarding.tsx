import { useEffect, useState } from "react";
import { Eye, Sparkles, Wind } from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useAccessibility } from "@/lib/accessibility";
import { useAuth } from "@/lib/auth";

const SEEN_KEY = "sv.a11y.onboarded";

type ProfileId = "low-vision" | "dyslexia" | "focus";

const PROFILES: {
  id: ProfileId;
  title: string;
  description: string;
  icon: typeof Eye;
}[] = [
  {
    id: "low-vision",
    title: "Low vision or light sensitivity",
    description: "Bigger text and a bold high-contrast look, easier on the eyes.",
    icon: Eye,
  },
  {
    id: "dyslexia",
    title: "Dyslexia or reading difficulty",
    description: "A dyslexia-friendly font, plus bold word-starts to guide your eyes.",
    icon: Sparkles,
  },
  {
    id: "focus",
    title: "Trouble focusing while reading",
    description: "Bold word-starts (Bionic Reading) to help you read faster and stay on track.",
    icon: Wind,
  },
];

/**
 * One-time onboarding: instead of making students discover and combine four
 * separate toggles themselves, ask what would help in plain language and
 * turn on the right combination automatically. Shown once per browser after
 * sign-in; reachable again later from AccessibilityPanel's "Personalize for
 * me" button.
 */
export function AccessibilityOnboarding() {
  const { user } = useAuth();
  const { setDyslexicFont, setBionicReading, setHighContrast, setLargeText } = useAccessibility();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<ProfileId[]>([]);

  useEffect(() => {
    if (!user) return;
    if (window.localStorage.getItem(SEEN_KEY) === "1") return;
    setOpen(true);
  }, [user]);

  function toggle(id: ProfileId) {
    setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));
  }

  function finish() {
    if (selected.includes("low-vision")) {
      setHighContrast(true);
      setLargeText(true);
    }
    if (selected.includes("dyslexia")) {
      setDyslexicFont(true);
      setBionicReading(true);
    }
    if (selected.includes("focus")) {
      setBionicReading(true);
    }
    window.localStorage.setItem(SEEN_KEY, "1");
    setOpen(false);
  }

  function skip() {
    window.localStorage.setItem(SEEN_KEY, "1");
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={(v) => !v && skip()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>What would help you learn better?</DialogTitle>
          <DialogDescription>
            Pick anything that applies — we'll set it up for you. You can always change this
            later from the accessibility menu.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2 py-2">
          {PROFILES.map((p) => {
            const Icon = p.icon;
            const active = selected.includes(p.id);
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => toggle(p.id)}
                className={`flex w-full items-start gap-3 rounded-xl border p-3 text-left transition-colors ${
                  active
                    ? "border-primary bg-accent"
                    : "border-border bg-card hover:bg-muted"
                }`}
              >
                <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-hero-gradient text-primary-foreground">
                  <Icon className="size-4" />
                </span>
                <span>
                  <span className="block text-sm font-medium">{p.title}</span>
                  <span className="block text-xs text-muted-foreground">{p.description}</span>
                </span>
              </button>
            );
          })}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button type="button" variant="ghost" onClick={skip}>
            None of these, thanks
          </Button>
          <Button type="button" onClick={finish} disabled={selected.length === 0}>
            Set it up for me
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}