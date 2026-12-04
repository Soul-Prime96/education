import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { FileText, Loader2, Upload } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { summarizePdf, type SummaryResult } from "@/lib/api";

export const Route = createFileRoute("/summarize")({
  head: () => ({
    meta: [
      { title: "PDF Summarizer — ShikshaVaani AI" },
      { name: "description", content: "Upload a PDF and get an instant AI summary with key points." },
      { property: "og:title", content: "PDF Summarizer — ShikshaVaani AI" },
      { property: "og:description", content: "Upload a PDF and get an instant AI summary with key points." },
    ],
  }),
  component: SummarizePage,
});

function SummarizePage() {
  const [file, setFile] = useState<File | null>(null);
  const [result, setResult] = useState<SummaryResult | null>(null);

  const mutation = useMutation({
    mutationFn: (f: File) => summarizePdf(f),
    onSuccess: ({ data, demo }) => {
      setResult(data);
      if (demo) toast.warning("Backend unavailable — showing demo summary.");
      else toast.success("Summary ready.");
    },
    onError: () => toast.error("Could not summarize this PDF."),
  });

  return (
    <PageShell
      title="PDF Summarizer"
      description="Upload lecture notes or a chapter PDF and get a concise summary plus the key points to revise."
    >
      <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
        <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border px-6 py-12 text-center transition-colors hover:border-primary">
          <Upload className="size-6 text-muted-foreground" />
          <span className="text-sm font-medium">{file ? file.name : "Choose a PDF file"}</span>
          <span className="text-xs text-muted-foreground">PDF only · max ~20 MB</span>
          <input
            type="file"
            accept="application/pdf"
            className="hidden"
            onChange={(e) => {
              const f = e.target.files?.[0] ?? null;
              setFile(f);
              setResult(null);
            }}
          />
        </label>

        <Button
          className="mt-4 w-full sm:w-auto"
          disabled={!file || mutation.isPending}
          onClick={() => file && mutation.mutate(file)}
        >
          {mutation.isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" /> Summarizing…
            </>
          ) : (
            <>
              <FileText className="size-4" /> Upload &amp; Summarize
            </>
          )}
        </Button>
      </div>

      {result && (
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          <article className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-semibold">Summary</h2>
            <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
              {result.summary}
            </p>
          </article>
          <article className="rounded-2xl border border-border bg-card p-6 shadow-soft">
            <h2 className="text-lg font-semibold">Key points</h2>
            <ul className="mt-3 space-y-2 text-sm">
              {result.key_points.map((p, i) => (
                <li key={i} className="flex gap-3 rounded-lg bg-muted px-3 py-2">
                  <span className="font-semibold text-primary">{i + 1}.</span>
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </article>
        </div>
      )}
    </PageShell>
  );
}
