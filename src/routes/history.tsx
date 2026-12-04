import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { Loader2, MessageSquare, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/Navbar";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth";
import { deleteConversation, listConversations, setLastConversationId } from "@/lib/chat-history";

export const Route = createFileRoute("/history")({
  head: () => ({
    meta: [
      { title: "Chat History — ShikshaVaani AI" },
      { name: "description", content: "Revisit your previous ShikshaVaani AI conversations and answers." },
      { property: "og:title", content: "Chat History — ShikshaVaani AI" },
      { property: "og:description", content: "Revisit your previous ShikshaVaani AI conversations and answers." },
    ],
  }),
  component: HistoryPage,
});

function HistoryPage() {
  return (
    <PageShell
      title="Chat History"
      description="Your previous conversations with ShikshaVaani AI, newest first."
    >
      <HistoryList />
    </PageShell>
  );
}

function HistoryList() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: ["history", user?.id],
    queryFn: listConversations,
    enabled: Boolean(user),
  });

  async function open(id: string) {
    setLastConversationId(id);
    await navigate({ to: "/chat" });
  }

  async function remove(id: string) {
    try {
      await deleteConversation(id);
      await refetch();
      toast.success("Conversation deleted.");
    } catch {
      toast.error("Could not delete that conversation.");
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading conversations…
      </div>
    );
  }

  if (isError) {
    return (
      <div className="rounded-2xl border border-destructive/30 bg-card p-6 text-sm text-muted-foreground shadow-soft">
        Chat history could not be loaded. Make sure the database tables and policies are set up.
      </div>
    );
  }

  if (!data || data.length === 0) {
    return (
      <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-soft">
        <p className="text-sm text-muted-foreground">No conversations yet.</p>
        <Button asChild className="mt-4">
          <Link to="/chat">Start chatting</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {data.map((c) => (
        <article
          key={c.id}
          className="flex items-center justify-between gap-4 rounded-2xl border border-border bg-card p-5 shadow-soft transition-all hover:-translate-y-0.5 hover:shadow-lift"
        >
          <button type="button" onClick={() => open(c.id)} className="min-w-0 flex-1 text-left">
            <h2 className="flex items-center gap-2 truncate text-base font-semibold">
              <MessageSquare className="size-4 shrink-0 text-primary" />
              {c.title}
            </h2>
            <span className="mt-1 block text-xs text-muted-foreground">
              Updated {new Date(c.updated_at ?? c.created_at).toLocaleString()}
            </span>
          </button>
          <Button
            size="icon"
            variant="ghost"
            aria-label="Delete conversation"
            onClick={() => remove(c.id)}
          >
            <Trash2 className="size-4 text-muted-foreground hover:text-destructive" />
          </Button>
        </article>
      ))}
    </div>
  );
}
