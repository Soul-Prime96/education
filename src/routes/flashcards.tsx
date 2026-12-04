import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { Loader2, Sparkles } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { generateFlashcards, type Flashcard } from "@/lib/api";

export const Route = createFileRoute("/flashcards")({
  head: () => ({
    meta: [
      { title: "Flashcards — ShikshaVaani AI" },
      { name: "description", content: "Paste any study text and generate revision flashcards instantly." },
      { property: "og:title", content: "Flashcards — ShikshaVaani AI" },
      { property: "og:description", content: "Paste any study text and generate revision flashcards instantly." },
    ],
  }),
  component: FlashcardsPage,
});

function FlashcardsPage() {
  const [text, setText] = useState("");
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [flipped, setFlipped] = useState<Record<number, boolean>>({});

  const mutation = useMutation({
    mutationFn: (t: string) => generateFlashcards(t),
    onSuccess: ({ data, demo }) => {
      setCards(data);
      setFlipped({});
      if (demo) toast.warning("Backend unavailable — showing demo flashcards.");
      else toast.success(`${data.length} flashcards generated.`);
    },
    onError: () => toast.error("Could not generate flashcards."),
  });

  return (
    <PageShell
      title="Flashcards"
      description="Paste notes, a paragraph or a chapter summary and turn it into question-and-answer cards."
    >
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={8}
          placeholder="Paste your study material here…"
          className="w-full resize-y rounded-xl border border-border bg-background p-4 text-sm outline-none focus:border-primary"
        />
        <Button
          className="mt-4 w-full sm:w-auto"
          disabled={!text.trim() || mutation.isPending}
          onClick={() => mutation.mutate(text.trim())}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Generating…
            </>
          ) : (
            <>
              <Sparkles className="size-4" /> Generate flashcards
            </>
          )}
        </Button>
      </div>

      {cards.length > 0 && (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {cards.map((card, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setFlipped((f) => ({ ...f, [i]: !f[i] }))}
              className="rounded-2xl border border-border bg-card p-6 text-left shadow-soft transition-all hover:-translate-y-1 hover:shadow-lift"
            >
              <span className="text-xs font-medium tracking-wide text-primary uppercase">
                Card {i + 1} · {flipped[i] ? "Answer" : "Question"}
              </span>
              <p className="mt-2 text-sm leading-relaxed">
                {flipped[i] ? card.answer : card.question}
              </p>
              <span className="mt-3 block text-xs text-muted-foreground">Tap to flip</span>
            </button>
          ))}
        </div>
      )}
    </PageShell>
  );
}
