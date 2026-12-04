import { useState } from "react";
import { ArrowLeft, ArrowRight, CheckCircle2, Play, Video } from "lucide-react";

import { findISLResource } from "@/lib/isl";
import { Button } from "@/components/ui/button";

type ISLLessonProps = {
  concepts: string[];
  explanations?: Record<string, string>;
  onComplete?: () => void;
};

export function ISLLesson({
  concepts,
  explanations = {},
  onComplete,
}: ISLLessonProps) {
  const availableConcepts = concepts.filter((concept) =>
    findISLResource(concept),
  );

  const lessonConcepts =
    availableConcepts.length > 0 ? availableConcepts : concepts;

  const [currentIndex, setCurrentIndex] = useState(0);

  if (!lessonConcepts.length) {
    return (
      <div className="rounded-2xl border border-dashed p-6 text-center">
        <p className="text-muted-foreground">
          No learning concepts are available yet.
        </p>
      </div>
    );
  }

  const currentConcept = lessonConcepts[currentIndex];
  const resource = findISLResource(currentConcept);

  const explanation =
    explanations[currentConcept] ||
    `Let's learn about ${currentConcept} in a simple and accessible way.`;

  const isFirst = currentIndex === 0;
  const isLast = currentIndex === lessonConcepts.length - 1;

  function previousConcept() {
    if (!isFirst) {
      setCurrentIndex((index) => index - 1);
    }
  }

  function nextConcept() {
    if (!isLast) {
      setCurrentIndex((index) => index + 1);
    } else {
      onComplete?.();
    }
  }

  return (
    <section className="w-full rounded-3xl border bg-card p-5 shadow-sm sm:p-6">
      {/* Header */}
      <div className="mb-6 flex items-start justify-between gap-4">
        <div>
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-full bg-primary/10 px-3 py-1 text-sm font-medium text-primary">
              👋 ISL Learning Mode
            </span>
          </div>

          <h2 className="text-2xl font-bold">
            {resource?.title ?? currentConcept}
          </h2>

          <p className="mt-1 text-sm text-muted-foreground">
            Learn this concept using Indian Sign Language.
          </p>
        </div>

        <div className="hidden rounded-xl bg-muted px-3 py-2 text-sm sm:block">
          {currentIndex + 1} / {lessonConcepts.length}
        </div>
      </div>

      {/* Progress */}
      <div className="mb-6">
        <div className="mb-2 flex justify-between text-xs text-muted-foreground">
          <span>Lesson progress</span>
          <span>
            {Math.round(
              ((currentIndex + 1) / lessonConcepts.length) * 100,
            )}
            %
          </span>
        </div>

        <div className="h-2 overflow-hidden rounded-full bg-muted">
          <div
            className="h-full rounded-full bg-primary transition-all duration-300"
            style={{
              width: `${
                ((currentIndex + 1) / lessonConcepts.length) * 100
              }%`,
            }}
          />
        </div>
      </div>

      {/* ISL video area */}
      <div className="overflow-hidden rounded-2xl border bg-muted/40">
        {resource?.videoUrl ? (
          <video
            src={resource.videoUrl}
            controls
            playsInline
            className="aspect-video w-full object-contain"
          >
            Your browser does not support video playback.
          </video>
        ) : (
          <div className="flex aspect-video flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10">
              <Video className="h-8 w-8 text-primary" />
            </div>

            <h3 className="text-lg font-semibold">
              ISL Resource
            </h3>

            <p className="mt-2 max-w-md text-sm text-muted-foreground">
              The verified Indian Sign Language video for{" "}
              <strong>{resource?.title ?? currentConcept}</strong>{" "}
              will appear here.
            </p>

            <div className="mt-4 flex items-center gap-2 rounded-lg bg-background px-4 py-2 text-xs text-muted-foreground">
              <Play className="h-3.5 w-3.5" />
              Official ISL resource will be connected here
            </div>
          </div>
        )}
      </div>

      {/* Explanation */}
      <div className="mt-5 rounded-2xl border bg-background p-5">
        <div className="mb-3 flex items-center gap-2">
          <span className="text-xl">📖</span>
          <h3 className="font-semibold">Simple Explanation</h3>
        </div>

        <p className="leading-7 text-muted-foreground">
          {explanation}
        </p>
      </div>

      {/* Accessibility message */}
      <div className="mt-4 rounded-2xl bg-primary/5 p-4">
        <p className="text-sm leading-6">
          <strong>Inclusive learning:</strong>{" "}
          This lesson combines Indian Sign Language, captions,
          and simple explanations so the same educational concept
          can be learned in an accessible format.
        </p>
      </div>

      {/* Navigation */}
      <div className="mt-6 flex items-center justify-between gap-3">
        <Button
          type="button"
          variant="outline"
          onClick={previousConcept}
          disabled={isFirst}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Previous
        </Button>

        <Button
          type="button"
          onClick={nextConcept}
        >
          {isLast ? (
            <>
              <CheckCircle2 className="mr-2 h-4 w-4" />
              Complete Lesson
            </>
          ) : (
            <>
              Next
              <ArrowRight className="ml-2 h-4 w-4" />
            </>
          )}
        </Button>
      </div>

      {/* Mobile progress */}
      <div className="mt-4 text-center text-xs text-muted-foreground sm:hidden">
        Concept {currentIndex + 1} of {lessonConcepts.length}
      </div>
    </section>
  );
}