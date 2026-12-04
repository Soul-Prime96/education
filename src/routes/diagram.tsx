import { createFileRoute } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { ImageIcon, Loader2, Wand2 } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { explainDiagram, type DiagramResult } from "@/lib/api";

export const Route = createFileRoute("/diagram")({
  head: () => ({
    meta: [
      { title: "Diagram Explainer — ShikshaVaani AI" },
      { name: "description", content: "Upload a diagram image and get a clear AI explanation of every part." },
      { property: "og:title", content: "Diagram Explainer — ShikshaVaani AI" },
      { property: "og:description", content: "Upload a diagram image and get a clear AI explanation of every part." },
    ],
  }),
  component: DiagramPage,
});

function DiagramPage() {
  const [file, setFile] = useState<File | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [result, setResult] = useState<DiagramResult | null>(null);

  const mutation = useMutation({
    mutationFn: (f: File) => explainDiagram(f),
    onSuccess: ({ data, demo }) => {
      setResult(data);
      if (demo) toast.warning("Backend unavailable — showing demo explanation.");
      else toast.success("Explanation ready.");
    },
    onError: () => toast.error("Could not explain this image."),
  });

  return (
    <PageShell
      title="Diagram Explainer"
      description="Upload a diagram, chart or figure and ShikshaVaani will describe what each part means."
    >
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <label className="flex cursor-pointer flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed border-border px-6 py-10 text-center transition-colors hover:border-primary">
            <ImageIcon className="size-6 text-muted-foreground" />
            <span className="text-sm font-medium">{file ? file.name : "Choose an image"}</span>
            <span className="text-xs text-muted-foreground">PNG, JPG or WebP</span>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0] ?? null;
                setFile(f);
                setResult(null);
                setPreview(f ? URL.createObjectURL(f) : null);
              }}
            />
          </label>

          {preview && (
            <img
              src={preview}
              alt="Uploaded diagram preview"
              className="mt-4 max-h-72 w-full rounded-xl border border-border object-contain"
            />
          )}

          <Button
            className="mt-4 w-full"
            disabled={!file || mutation.isPending}
            onClick={() => file && mutation.mutate(file)}
          >
            {mutation.isPending ? (
              <>
                <Loader2 className="size-4 animate-spin" /> Explaining…
              </>
            ) : (
              <>
                <Wand2 className="size-4" /> Explain
              </>
            )}
          </Button>
        </div>

        <div className="rounded-2xl border border-border bg-card p-6 shadow-soft">
          <h2 className="text-lg font-semibold">Explanation</h2>
          {!result && !mutation.isPending && (
            <p className="mt-3 text-sm text-muted-foreground">
              Upload a diagram and hit Explain to see the breakdown here.
            </p>
          )}
          {mutation.isPending && (
            <div className="mt-6 flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="size-4 animate-spin" /> Analysing the image…
            </div>
          )}
          {result && (
            <>
              <p className="mt-3 text-sm leading-relaxed whitespace-pre-wrap text-muted-foreground">
                {result.explanation}
              </p>
              {result.labels?.length ? (
                <div className="mt-4 flex flex-wrap gap-2">
                  {result.labels.map((l) => (
                    <span key={l} className="rounded-full bg-accent px-3 py-1 text-xs font-medium text-accent-foreground">
                      {l}
                    </span>
                  ))}
                </div>
              ) : null}
            </>
          )}
        </div>
      </div>
    </PageShell>
  );
}
