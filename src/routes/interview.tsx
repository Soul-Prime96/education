import { createFileRoute } from "@tanstack/react-router";
import { useRef, useState } from "react";
import { Loader2, Mic, MicOff, Play, Volume2, Square } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Navbar";
import { LanguageSelect } from "@/components/LanguageSelect";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/lib/language";
import {
  evaluateInterview,
  generateInterview,
  primeAudio,
  speak,
  stopSpeaking,
  type InterviewQuestion,
  type InterviewResult,
} from "@/lib/features";
import { recordAttempt } from "@/lib/quiz-store";

export const Route = createFileRoute("/interview")({
  head: () => ({
    meta: [
      { title: "Mock Interviewer — ShikshaVaani AI" },
      {
        name: "description",
        content: "Practise oral quizzes and mock interviews with a spoken AI examiner in your language.",
      },
      { property: "og:title", content: "Mock Interviewer — ShikshaVaani AI" },
      {
        property: "og:description",
        content: "Spoken mock interviews and oral quizzes with instant examiner feedback.",
      },
    ],
  }),
  component: InterviewPage,
});

type SpeechRecognitionLike = {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onend: (() => void) | null;
};

function getRecognizer(lang: string): SpeechRecognitionLike | null {
  const w = window as unknown as { SpeechRecognition?: new () => SpeechRecognitionLike; webkitSpeechRecognition?: new () => SpeechRecognitionLike };
  const Ctor = w.SpeechRecognition ?? w.webkitSpeechRecognition;
  if (!Ctor) return null;
  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = false;
  return rec;
}

function InterviewPage() {
  const { language, name } = useLanguage();
  const [voice, setVoice] = useState<"male" | "female">("female");
  const [topic, setTopic] = useState("");
  const [questions, setQuestions] = useState<InterviewQuestion[]>([]);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [listening, setListening] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<InterviewResult | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  async function start() {
    if (!topic.trim() || loading) return;
    primeAudio();
    setLoading(true);
    setResult(null);
    const { data, demo } = await generateInterview({ topic: topic.trim(), language: name });
    setQuestions(data);
    setAnswers([]);
    setIndex(0);
    setDraft("");
    setLoading(false);
    if (demo) toast.warning("Backend unavailable — showing a demo interview.");
    void speak(data[0]!.question, voice, language);
  }

  function toggleMic() {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    const rec = getRecognizer(language);
    if (!rec) {
      toast.error("Voice input isn't supported in this browser — type your answer instead.");
      return;
    }
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += `${e.results[i]![0]!.transcript} `;
      setDraft(text.trim());
    };
    rec.onend = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  async function next() {
    recRef.current?.stop();
    stopSpeaking();
    const updated = [...answers, draft];
    setAnswers(updated);
    setDraft("");

    if (index + 1 < questions.length) {
      const nextIndex = index + 1;
      setIndex(nextIndex);
      void speak(questions[nextIndex]!.question, voice, language);
      return;
    }

    setLoading(true);
    const { data, demo } = await evaluateInterview({
      language: name,
      answers: questions.map((q, i) => ({ question: q.question, answer: updated[i] ?? "" })),
    });
    setLoading(false);
    setResult(data);
    if (demo) toast.warning("Examiner unavailable — showing demo feedback.");

    // Feed the interview outcome into the adaptive quiz engine.
    questions.forEach((q, i) => {
      const verdict = data.perQuestion?.[i]?.verdict;
      recordAttempt(q.topic || "Oral practice", verdict ? verdict === "good" : (updated[i] ?? "").length > 40);
    });
    (data.weakTopics ?? []).forEach((t) => recordAttempt(t, false));
    void speak(data.feedback, voice, language);
  }

  const currentQuestion = questions[index];

  return (
    <PageShell
      title="Mock Interviewer"
      description="A spoken examiner asks questions aloud, listens to your answers and grades the whole session at the end."
    >
      <div className="mb-6 flex flex-wrap items-center gap-3">
        <input
          value={topic}
          onChange={(e) => setTopic(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && start()}
          placeholder="Interview topic, e.g. Data structures or Class 12 Biology viva"
          className="min-w-60 flex-1 rounded-xl border border-border bg-card px-4 py-2.5 text-sm outline-none"
        />
        <LanguageSelect />
        <label className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-sm">
          <Volume2 className="size-4 text-muted-foreground" />
          <select
            value={voice}
            onChange={(e) => setVoice(e.target.value as "male" | "female")}
            className="bg-transparent text-sm font-medium outline-none"
          >
            <option value="female">Female voice</option>
            <option value="male">Male voice</option>
          </select>
        </label>
        <Button onClick={start} disabled={loading || !topic.trim()}>
          {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : <Play className="mr-2 size-4" />}
          Start interview
        </Button>
      </div>

      {currentQuestion && !result && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <p className="text-xs text-muted-foreground">
            Question {index + 1} of {questions.length} · {currentQuestion.topic}
          </p>
          <div className="mt-2 flex items-start justify-between gap-3">
            <p className="text-lg font-medium">{currentQuestion.question}</p>
            <button
              type="button"
              aria-label="Repeat question"
              onClick={() => speak(currentQuestion.question, voice, language)}
              className="shrink-0 rounded-lg border border-border p-2 text-muted-foreground hover:text-foreground"
            >
              <Volume2 className="size-4" />
            </button>
          </div>

          <textarea
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            rows={4}
            placeholder="Speak your answer or type it here…"
            className="mt-4 w-full resize-none rounded-xl border border-border bg-background px-4 py-3 text-sm outline-none"
          />

          <div className="mt-3 flex flex-wrap gap-2">
            <Button type="button" variant={listening ? "destructive" : "outline"} onClick={toggleMic}>
              {listening ? <MicOff className="mr-2 size-4" /> : <Mic className="mr-2 size-4" />}
              {listening ? "Stop recording" : "Answer by voice"}
            </Button>
            <Button type="button" variant="ghost" onClick={stopSpeaking}>
              <Square className="mr-2 size-4" />
              Mute examiner
            </Button>
            <Button type="button" onClick={next} disabled={loading}>
              {loading ? <Loader2 className="mr-2 size-4 animate-spin" /> : null}
              {index + 1 < questions.length ? "Next question" : "Finish & get feedback"}
            </Button>
          </div>
        </div>
      )}

      {result && (
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="text-xl font-semibold">Examiner feedback</h2>
          <p className="mt-1 text-sm text-muted-foreground">Score: {result.score}/10</p>
          <p className="mt-3 text-sm whitespace-pre-wrap">{result.feedback}</p>
          {result.weakTopics?.length ? (
            <p className="mt-4 text-sm">
              Topics to revise:{" "}
              <span className="font-medium">{result.weakTopics.join(", ")}</span> — these now feed your adaptive
              quizzes.
            </p>
          ) : null}
          <Button className="mt-4" variant="outline" onClick={() => speak(result.feedback, voice, language)}>
            <Volume2 className="mr-2 size-4" />
            Hear feedback
          </Button>
        </div>
      )}
    </PageShell>
  );
}
