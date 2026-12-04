import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Loader2, Volume2, RotateCcw, Target } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Navbar";
import { LanguageSelect } from "@/components/LanguageSelect";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language";
import { generateQuiz, speak } from "@/lib/features";
import {
  getTopicScores,
  getWeakTopics,
  recordAttempt,
  resetStats,
  type QuizQuestion,
} from "@/lib/quiz-store";

export const Route = createFileRoute("/quiz")({
  head: () => ({
    meta: [
      { title: "Adaptive Quiz — ShikshaVaani AI" },
      {
        name: "description",
        content:
          "Take quizzes that adapt to the topics you score lowest in, in your own language.",
      },
      { property: "og:title", content: "Adaptive Quiz — ShikshaVaani AI" },
      {
        property: "og:description",
        content: "Personalised quizzes targeting your weakest topics, in any language.",
      },
    ],
  }),
  component: QuizPage,
});

function QuizPage() {
  const { language, name } = useLanguage();
  const [subject, setSubject] = useState("");
  const [loading, setLoading] = useState(false);
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [picked, setPicked] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);
  const [scores, setScores] = useState(() => (typeof window === "undefined" ? [] : getTopicScores()));

  const weakTopics = typeof window === "undefined" ? [] : getWeakTopics();

  async function start() {
    if (!subject.trim() || loading) return;
    setLoading(true);
    setSubmitted(false);
    setPicked({});
    const { data, demo } = await generateQuiz({
      subject: subject.trim(),
      language: name,
      weakTopics,
    });
    setQuestions(data);
    setLoading(false);
    if (demo) toast.warning("Backend unavailable — showing a demo quiz.");
  }

  function submit() {
    questions.forEach((q, i) => recordAttempt(q.topic || "General", picked[i] === q.answer));
    setSubmitted(true);
    setScores(getTopicScores());
  }

  const correctCount = questions.filter((q, i) => picked[i] === q.answer).length;

  return (
    <PageShell
      title="Adaptive Quiz"
      description="Answer a few questions and ShikshaVaani tracks the topics you struggle with, then builds the next quiz around them."
    >
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && start()}
          placeholder="Subject or chapter, e.g. Class 10 Physics — Light"
          className="min-w-60 flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none"
        />
        <LanguageSelect />
        <Button onClick={start} disabled={loading || !subject.trim()}>
          {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Target className="mr-2 size-4" />}
          Generate quiz
        </Button>
      </div>

      {weakTopics.length > 0 && (
        <p className="mb-6 rounded-xl border border-border bg-card px-4 py-3 text-sm text-muted-foreground shadow-soft">
          Targeting your weak topics: <span className="font-medium text-foreground">{weakTopics.join(", ")}</span>
        </p>
      )}

      <div className="space-y-4">
        {questions.map((q, i) => (
          <div key={i} className="rounded-2xl border border-border bg-card p-5 shadow-soft">
            <div className="flex items-start justify-between gap-3">
              <p className="font-medium">
                {i + 1}. {q.question}
              </p>
              <button
                type="button"
                aria-label="Read question aloud"
                onClick={() => speak(q.question, "female", language)}
                className="shrink-0 rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground"
              >
                <Volume2 className="size-4" />
              </button>
            </div>
            <p className="mt-1 text-xs text-muted-foreground">{q.topic}</p>
            <div className="mt-3 grid gap-2">
              {q.options.map((opt, oi) => {
                const chosen = picked[i] === oi;
                const state = submitted
                  ? oi === q.answer
                    ? "border-primary bg-primary/10"
                    : chosen
                      ? "border-destructive bg-destructive/10"
                      : "border-border"
                  : chosen
                    ? "border-primary bg-primary/10"
                    : "border-border";
                return (
                  <button
                    key={oi}
                    type="button"
                    disabled={submitted}
                    onClick={() => setPicked((p) => ({ ...p, [i]: oi }))}
                    className={`rounded-xl border px-4 py-2.5 text-left text-sm transition-colors ${state}`}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
            {submitted && q.explanation && (
              <p className="mt-3 text-sm text-muted-foreground">{q.explanation}</p>
            )}
          </div>
        ))}
      </div>

      {questions.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-3">
          {!submitted ? (
            <Button onClick={submit} disabled={Object.keys(picked).length !== questions.length}>
              Submit answers
            </Button>
          ) : (
            <>
              <p className="text-sm font-medium">
                Score: {correctCount}/{questions.length}
              </p>
              <Button variant="outline" onClick={start}>
                <RotateCcw className="mr-2 size-4" />
                Next adaptive quiz
              </Button>
            </>
          )}
        </div>
      )}

      {scores.length > 0 && (
        <section className="mt-10">
          <h2 className="text-lg font-semibold">Your topic performance</h2>
          <div className="mt-3 space-y-2">
            {scores.map((s) => (
              <div key={s.topic} className="rounded-xl border border-border bg-card px-4 py-3 shadow-soft">
                <div className="flex justify-between text-sm">
                  <span>{s.topic}</span>
                  <span className="text-muted-foreground">
                    {s.correct}/{s.total}
                  </span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded-full bg-muted">
                  <div
                    className="h-1.5 rounded-full bg-primary"
                    style={{ width: `${Math.round((s.correct / s.total) * 100)}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
          <Button
            variant="ghost"
            className="mt-3"
            onClick={() => {
              resetStats();
              setScores([]);
            }}
          >
            Reset progress
          </Button>
        </section>
      )}
      <p className="sr-only">Quiz language: {language}</p>
    </PageShell>
  );
}
