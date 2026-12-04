import { Globe } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { dialectsFor, useDialect } from "@/lib/dialect";
import { LANGUAGES, useLanguage } from "@/lib/language";

/** Compact language + dialect control for the navbar. */
export function SettingsMenu({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useLanguage();
  const dialectOptions = dialectsFor(language);
  const { dialect, setDialect } = useDialect(language);

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label="Language settings"
          className={`inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:text-foreground ${className}`}
        >
          <Globe className="size-4" />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-72">
        <DropdownMenuLabel>Language</DropdownMenuLabel>
        <div className="px-2 pb-2">
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm outline-none"
          >
            {LANGUAGES.map((l) => (
              <option key={l.code} value={l.code}>
                {l.label}
              </option>
            ))}
          </select>
        </div>

        {dialectOptions.length > 0 && (
          <>
            <DropdownMenuLabel>Dialect</DropdownMenuLabel>
            <div className="px-2 pb-2">
              <select
                value={dialect}
                onChange={(e) => setDialect(e.target.value)}
                className="w-full rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm outline-none"
              >
                {dialectOptions.map((d) => (
                  <option key={d.code} value={d.code}>
                    {d.label}
                  </option>
                ))}
              </select>
            </div>
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
