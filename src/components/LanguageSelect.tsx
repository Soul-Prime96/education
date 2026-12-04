import { Globe } from "lucide-react";
import { LANGUAGES, useLanguage } from "@/lib/language";

export function LanguageSelect({ className = "" }: { className?: string }) {
  const { language, setLanguage } = useLanguage();

  return (
    <label
      className={`inline-flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm ${className}`}
    >
      <Globe className="size-4 text-muted-foreground" />
      <span className="sr-only">Language</span>
      <select
        value={language}
        onChange={(e) => setLanguage(e.target.value)}
        className="bg-transparent text-sm font-medium outline-none"
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.label}
          </option>
        ))}
      </select>
    </label>
  );
}
