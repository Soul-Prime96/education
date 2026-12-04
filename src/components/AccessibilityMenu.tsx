import { Accessibility, Sparkles } from "lucide-react";

import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

import { useAccessibility } from "@/lib/accessibility";

const SEEN_KEY = "sv.a11y.onboarded";

export function AccessibilityMenu({
  className = "",
}: {
  className?: string;
}) {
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
    <DropdownMenu>

      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Accessibility settings"
          className={`
            flex
            h-9
            w-9
            shrink-0
            items-center
            justify-center
            rounded-lg
            border
            border-border
            bg-background
            text-muted-foreground
            transition-colors
            hover:bg-accent
            hover:text-foreground
            ${className}
          `}
        >
          <Accessibility className="h-4 w-4" />
        </button>
      </DropdownMenuTrigger>

      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-72"
      >
        <DropdownMenuLabel>
          Reading & accessibility
        </DropdownMenuLabel>

        <DropdownMenuSeparator />

        <DropdownMenuItem
          onSelect={(e) => {
            e.preventDefault();
            window.localStorage.removeItem(SEEN_KEY);
            window.location.reload();
          }}
          className="gap-2"
        >
          <Sparkles className="size-3.5" />
          Personalize for me
        </DropdownMenuItem>

        <DropdownMenuSeparator />

        <DropdownMenuCheckboxItem
          checked={highContrast}
          onCheckedChange={setHighContrast}
          onSelect={(e) => e.preventDefault()}
        >
          High contrast mode
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checked={largeText}
          onCheckedChange={setLargeText}
          onSelect={(e) => e.preventDefault()}
        >
          Larger text
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checked={dyslexicFont}
          onCheckedChange={setDyslexicFont}
          onSelect={(e) => e.preventDefault()}
        >
          OpenDyslexic font
        </DropdownMenuCheckboxItem>

        <DropdownMenuCheckboxItem
          checked={bionicReading}
          onCheckedChange={setBionicReading}
          onSelect={(e) => e.preventDefault()}
        >
          Bionic Reading mode
        </DropdownMenuCheckboxItem>

        <DropdownMenuSeparator />

        <p className="px-2 pb-1.5 pt-1 text-xs text-muted-foreground">
          Bionic Reading bolds the start of each word as a fixation guide.
          Currently applied to AI Chat messages.
        </p>
      </DropdownMenuContent>

    </DropdownMenu>
  );
}