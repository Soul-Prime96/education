import { createFileRoute } from "@tanstack/react-router";
import { ArrowLeft, Eye, Hand, Languages, Volume2 } from "lucide-react";

import { Link } from "@tanstack/react-router";
import { ISLLesson } from "@/components/ISLLesson";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/accessibility")({
  component: AccessibilityPage,
});

function AccessibilityPage() {
  const concepts = [
    "photosynthesis",
    "sunlight",
    "chlorophyll",
    "carbon dioxide",
    "oxygen",
  ];

  const explanations: Record<string, string> = {
    photosynthesis:
      "Photosynthesis is the process by which green plants use sunlight, water, and carbon dioxide to make their food and release oxygen.",

    sunlight:
      "Sunlight provides the energy that plants need to carry out photosynthesis.",

    chlorophyll:
      "Chlorophyll is the green pigment in plants that absorbs energy from sunlight.",

    "carbon dioxide":
      "Plants take in carbon dioxide from the air and use it during photosynthesis to help make food.",

    oxygen:
      "Oxygen is released by plants as a result of photosynthesis.",
  };

  return (
    <main className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-background/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Hand className="h-5 w-5 text-primary" />
            </div>

            <div>
              <h1 className="font-bold">ShikshaVaani AI</h1>
              <p className="text-xs text-muted-foreground">
                Inclusive Learning
              </p>
            </div>
          </div>

          <Link to="/">
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back
            </Button>
          </Link>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto max-w-7xl px-4 pb-8 pt-10 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-primary/10 px-4 py-2 text-sm font-medium text-primary">
            <Hand className="h-4 w-4" />
            Accessibility Mode
          </div>

          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Learn without barriers.
          </h2>

          <p className="mt-4 text-base leading-7 text-muted-foreground sm:text-lg">
            ShikshaVaani transforms the same educational content into
            accessible learning experiences using Indian Sign Language,
            audio assistance, captions, and regional languages.
          </p>
        </div>
      </section>

      {/* Accessibility options */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Hand className="h-5 w-5 text-primary" />
            </div>

            <h3 className="font-semibold">
              Indian Sign Language
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Learn concepts through accessible ISL learning resources
              with supporting captions and explanations.
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Eye className="h-5 w-5 text-primary" />
            </div>

            <h3 className="font-semibold">
              Audio Learning
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Convert visual educational information into detailed
              audio-friendly explanations.
            </p>
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-primary/10">
              <Languages className="h-5 w-5 text-primary" />
            </div>

            <h3 className="font-semibold">
              Regional Languages
            </h3>

            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              Study concepts using the learner's preferred Indian
              language.
            </p>
          </div>
        </div>
      </section>

      {/* ISL lesson */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-6">
          <h2 className="text-2xl font-bold">
            👋 ISL Learning Demo
          </h2>

          <p className="mt-2 text-sm text-muted-foreground">
            Biology · Photosynthesis
          </p>
        </div>

        <ISLLesson
          concepts={concepts}
          explanations={explanations}
          onComplete={() => {
            console.log("ISL lesson completed");
          }}
        />
      </section>

      {/* Accessibility vision */}
      <section className="mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8">
        <div className="rounded-3xl border bg-primary/5 p-6 sm:p-8">
          <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-xl font-bold">
                One concept. Multiple ways to learn.
              </h2>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted-foreground">
                ShikshaVaani aims to make educational content accessible
                rather than forcing every learner to use the same learning
                format.
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              <span className="rounded-full border bg-background px-3 py-2 text-sm">
                👋 ISL
              </span>

              <span className="rounded-full border bg-background px-3 py-2 text-sm">
                🔊 Audio
              </span>

              <span className="rounded-full border bg-background px-3 py-2 text-sm">
                🌐 Regional
              </span>

              <span className="rounded-full border bg-background px-3 py-2 text-sm">
                🧠 Adaptive
              </span>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}