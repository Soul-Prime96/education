import { splitWords } from "@/lib/readAlong";

/**
 * Renders text with the currently-spoken word highlighted, synced to TTS
 * playback via speak()'s onWord callback. Helps readers with dyslexia, ADHD,
 * or auditory processing differences follow along visually while listening.
 */
export function ReadAlongText({ text, activeIndex }: { text: string; activeIndex: number }) {
  const words = splitWords(text);

  return (
    <p className="whitespace-pre-wrap leading-relaxed">
      {words.map((word, i) => (
        <span
          key={i}
          className={
            i === activeIndex
              ? "rounded bg-primary/25 px-0.5 font-semibold text-foreground"
              : undefined
          }
        >
          {word}{" "}
        </span>
      ))}
    </p>
  );
}
