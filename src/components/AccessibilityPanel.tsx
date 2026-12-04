import { Accessibility, Sparkles } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAccessibility } from "@/lib/accessibility";

const SEEN_KEY = "sv.a11y.onboarded";

function Row({
  title,
  description,
  checked,
  onCheckedChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onCheckedChange: (v: boolean) => void;
}) {
  return (
    <div className="flex items-start justify-between gap-4 rounded-xl border border-border p-3">
      <div>
        <p className="text-sm font-medium">{title}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{description}</p>
      </div>
      <Switch checked={checked} onCheckedChange={onCheckedChange} aria-label={title} />
    </div>
  );
}

/**
 * A full accessibility settings panel (as opposed to a cramped dropdown) —
 * every toggle is visible at once with a plain-language description, so
 * people (including older users, or anyone unfamiliar with these terms)
 * can find and understand each option without guessing what an icon means.
 */
export function AccessibilityPanel({ className = "" }: { className?: string }) {
  const {
    dyslexicFont,
    setDyslexicFont,
    bionicReading,
    setBionicReading,
    highContrast,
    setHighContrast,
    largeText,
    setLargeText,
  } = useAccessibility();

  return (
    <Dialog>
      <DialogTrigger asChild>
        <button
          type="button"
          aria-label="Accessibility settings"
          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground ${className}`}
        >
          <Accessibility className="size-4" />
        </button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Accessibility</DialogTitle>
          <DialogDescription>
            Turn any of these on or off — your choice is saved on this device and applies across
            the whole app.
          </DialogDescription>
        </DialogHeader>

        <Button
          type="button"
          variant="outline"
          size="sm"
          className="gap-1.5 self-start"
          onClick={() => {
            window.localStorage.removeItem(SEEN_KEY);
            window.location.reload();
          }}
        >
          <Sparkles className="size-3.5" />
          Not sure? Let us personalize it for you
        </Button>

        <div className="space-y-3 py-1">
          <Row
            title="High contrast mode"
            description="A bold black-and-white theme with stronger contrast — helpful for low vision, light sensitivity, or eye strain."
            checked={highContrast}
            onCheckedChange={setHighContrast}
          />
          <Row
            title="Larger text"
            description="Increases the base text size across the whole app."
            checked={largeText}
            onCheckedChange={setLargeText}
          />
          <Row
            title="OpenDyslexic font"
            description="Switches body text to a font shaped to reduce letter confusion for dyslexic readers."
            checked={dyslexicFont}
            onCheckedChange={setDyslexicFont}
          />
          <Row
            title="Bionic Reading"
            description="Bolds the start of each word as a fixation guide, to help some readers scan faster. Applied to AI Chat messages."
            checked={bionicReading}
            onCheckedChange={setBionicReading}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}