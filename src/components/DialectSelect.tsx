import { Landmark } from "lucide-react";
import { useLanguage } from "@/lib/language";
import { dialectsFor, useDialect } from "@/lib/dialect";

export function DialectSelect({ className = "" }: { className?: string }) {
  const { language } = useLanguage();
  const options = dialectsFor(language);
  const { dialect, setDialect } = useDialect(language);

  if (!options.length) return null;

  return (
    <label
      className={`inline-flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm ${className}`}
    >
      <Landmark className="size-4 text-muted-foreground" />
      <span className="sr-only">Dialect</span>
      <select
        value={dialect}
        onChange={(e) => setDialect(e.target.value)}
        className="bg-transparent text-sm font-medium outline-none"
      >
        {options.map((d) => (
          <option key={d.code} value={d.code}>
            {d.label}
          </option>
        ))}
      </select>
    </label>
  );
}
