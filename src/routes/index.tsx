import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  BookOpenCheck,
  FileText,
  History,
  ImageIcon,
  Languages,
  MessageSquare,
  Mic,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";

import { Navbar } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "ShikshaVaani AI — AI Study Companion for Students" },
      {
        name: "description",
        content:
          "ShikshaVaani AI helps students learn faster with AI chat, adaptive quizzes, PDF summaries, diagram explanations and voice mock interviews in 14+ languages.",
      },
      { property: "og:title", content: "ShikshaVaani AI — AI Study Companion for Students" },
      {
        property: "og:description",
        content:
          "AI chat, adaptive quizzes, PDF summaries, diagram explanations and voice mock interviews in 14+ languages.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

const FEATURES = [
  {
    to: "/quiz" as const,
    icon: Target,
    title: "Adaptive Quiz",
    text: "Quizzes that track your weak topics and rebuild themselves around what you keep getting wrong.",
  },
  {
    to: "/interview" as const,
    icon: Mic,
    title: "Mock Interviewer",
    text: "A spoken examiner asks oral-quiz questions aloud, listens, and grades your session.",
  },
  {
    to: "/chat" as const,
    icon: MessageSquare,
    title: "AI Chat",
    text: "Ask any doubt and get a streaming, step-by-step explanation in plain language.",
  },
  {
    to: "/summarize" as const,
    icon: FileText,
    title: "PDF Summarizer",
    text: "Upload notes or a textbook chapter and get a concise summary plus key points.",
  },
  {
    to: "/diagram" as const,
    icon: ImageIcon,
    title: "Diagram Explainer",
    text: "Upload a diagram or figure and understand every label and arrow.",
  },
  {
    to: "/flashcards" as const,
    icon: BookOpenCheck,
    title: "Flashcards",
    text: "Turn any block of text into revision-ready question and answer cards.",
  },
  {
    to: "/history" as const,
    icon: History,
    title: "Chat History",
    text: "Every conversation saved to your account — revisit and continue any time.",
  },
];

const STATS = [
  { value: "14+", label: "Languages supported" },
  { value: "7", label: "Learning tools" },
  { value: "24/7", label: "Always-on tutor" },
];

function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen bg-soft-gradient">
      <Navbar />

      <section className="relative mx-auto max-w-6xl px-4 pt-10 pb-6 md:pt-16">
        <div className="relative overflow-hidden rounded-[2rem] bg-hero-gradient px-6 py-16 text-primary-foreground shadow-lift md:px-14 md:py-24">
          <div className="pointer-events-none absolute -top-24 -right-16 size-72 rounded-full bg-primary-foreground/10 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-10 size-80 rounded-full bg-primary-foreground/10 blur-3xl" />

          <div className="relative">
            <span className="inline-flex animate-in fade-in slide-in-from-bottom-2 items-center gap-2 rounded-full border border-primary-foreground/25 bg-primary-foreground/10 px-3.5 py-1.5 text-xs font-medium backdrop-blur duration-700">
              <Sparkles className="size-3.5" /> AI study companion · built for every learner
            </span>

            <h1 className="font-display mt-6 max-w-4xl text-4xl leading-[1.05] font-bold tracking-tight animate-in fade-in slide-in-from-bottom-3 duration-700 md:text-6xl lg:text-7xl">
              Learn anything,
              <span className="block bg-gradient-to-r from-primary-foreground to-primary-foreground/60 bg-clip-text text-transparent">
                in your own language.
              </span>
            </h1>

            <p className="mt-5 max-w-xl text-base/relaxed opacity-90 animate-in fade-in duration-1000 md:text-lg/relaxed">
              Chat tutoring, adaptive quizzes, PDF summaries, diagram explanations and spoken mock
              interviews — one calm workspace that adapts to how you study.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Button asChild size="lg" variant="secondary" className="group gap-2 rounded-full px-6">
                <Link to={user ? "/chat" : "/auth"}>
                  {user ? "Continue learning" : "Get started free"}
                  <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-primary-foreground/40 bg-transparent px-6 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
              >
                <Link to="/quiz">Try an adaptive quiz</Link>
              </Button>
            </div>

            <dl className="mt-12 grid max-w-lg grid-cols-3 gap-4">
              {STATS.map((s) => (
                <div key={s.label} className="rounded-2xl border border-primary-foreground/20 bg-primary-foreground/5 p-4 backdrop-blur">
                  <dt className="font-display text-2xl font-bold md:text-3xl">{s.value}</dt>
                  <dd className="mt-1 text-xs opacity-80">{s.label}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-6">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Languages className="size-5" />
            </span>
            <div>
              <h3 className="font-semibold">Multilingual by design</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Switch to Hindi, Marathi, Tamil, Bengali and 10+ more from the navbar — every tool follows.
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4 rounded-2xl border border-border bg-card p-6 shadow-soft">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-foreground">
              <Volume2 className="size-5" />
            </span>
            <div>
              <h3 className="font-semibold">Natural voice answers</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Questions are read aloud with lifelike speech, so you can revise hands-free.
              </p>
            </div>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 pb-20 pt-8">
        <h2 className="font-display text-2xl font-bold tracking-tight md:text-3xl">
          Everything you need to revise
        </h2>
        <p className="mt-2 max-w-xl text-sm text-muted-foreground">
          Seven focused tools that cover doubts, practice, revision and self-assessment.
        </p>

        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((f) => (
            <Link
              key={f.to}
              to={f.to}
              className="group relative overflow-hidden rounded-2xl border border-border bg-card p-6 shadow-soft transition-all duration-300 hover:-translate-y-1 hover:border-primary/40 hover:shadow-lift"
            >
              <span className="pointer-events-none absolute -top-16 -right-16 size-32 rounded-full bg-primary/10 opacity-0 blur-2xl transition-opacity duration-300 group-hover:opacity-100" />
              <span className="relative flex size-11 items-center justify-center rounded-xl bg-accent text-accent-foreground transition-transform duration-300 group-hover:scale-110">
                <f.icon className="size-5" />
              </span>
              <h3 className="relative mt-4 text-lg font-semibold">{f.title}</h3>
              <p className="relative mt-2 text-sm text-muted-foreground">{f.text}</p>
              <span className="relative mt-4 inline-flex items-center gap-1 text-sm font-medium text-primary">
                Open
                <ArrowRight className="size-3.5 transition-transform group-hover:translate-x-1" />
              </span>
            </Link>
          ))}
        </div>

        {!user && (
          <div className="mt-12 overflow-hidden rounded-3xl border border-border bg-card p-8 text-center shadow-soft md:p-12">
            <h2 className="font-display text-2xl font-bold md:text-3xl">Ready to start studying smarter?</h2>
            <p className="mx-auto mt-2 max-w-md text-sm text-muted-foreground">
              Create a free account to save your chats, track weak topics and continue on any device.
            </p>
            <Button asChild size="lg" className="mt-6 gap-2 rounded-full px-7">
              <Link to="/auth">
                Create free account <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        )}
      </section>

      <footer className="border-t border-border py-8 text-center text-sm text-muted-foreground">
        ShikshaVaani AI · Learning for everyone, in every language
      </footer>
    </div>
  );
}
