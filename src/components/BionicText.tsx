/**
 * Renders text in "Bionic Reading" style: the first ~40% of each word is
 * bolded to create an artificial fixation point that can help some readers
 * (including many dyslexic and low-vision readers) scan text faster.
 *
 * Note: this renders plain text, not Markdown — bionic mode intentionally
 * trades rich formatting (headers, lists, code blocks) for the reading aid.
 */
export function BionicText({ text, active }: { text: string; active: boolean }) {
  if (!active || !text) return <>{text}</>;

  const parts = text.split(/(\s+)/);

  return (
    <>
      {parts.map((part, i) => {
        if (!part || /^\s+$/.test(part)) return <span key={i}>{part}</span>;
        const boldLen = Math.max(1, Math.ceil(part.length * 0.4));
        return (
          <span key={i}>
            <b>{part.slice(0, boldLen)}</b>
            {part.slice(boldLen)}
          </span>
        );
      })}
    </>
  );
}
