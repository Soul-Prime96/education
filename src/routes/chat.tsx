import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import {
  Loader2,
  Mic,
  MicOff,
  MessageSquarePlus,
  Send,
  Sparkles,
  Trash2,
  User,
  Volume2,
  VolumeX,
  Wand2,
} from "lucide-react";
import { toast } from "sonner";
import { BionicText } from "@/components/BionicText";
import { DialectSelect } from "@/components/DialectSelect";
import { LanguageSelect } from "@/components/LanguageSelect";
import { Markdown } from "@/components/Markdown";
import { Navbar } from "@/components/Navbar";
import { ReadAlongText } from "@/components/ReadAlongText";

import { RequireAuth } from "@/components/RequireAuth";
import { Button } from "@/components/ui/button";
import { useAccessibility } from "@/lib/accessibility";
import { streamChat, type ChatMessage } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import {
  addMessage,
  createConversation,
  deleteConversation,
  getLastConversationId,
  listConversations,
  listMessages,
  setLastConversationId,
  type ConversationRow,
} from "@/lib/chat-history";
import { primeAudio, speak, stopSpeaking } from "@/lib/features";
import { useLanguage } from "@/lib/language";
import { getRecognizer, type SpeechRecognitionLike } from "@/lib/speech";

export const Route = createFileRoute("/chat")({
  head: () => ({
    meta: [
      { title: "AI Chat — ShikshaVaani AI" },
      { name: "description", content: "Ask study doubts and get streaming AI explanations instantly." },
      { property: "og:title", content: "AI Chat — ShikshaVaani AI" },
      { property: "og:description", content: "Ask study doubts and get streaming AI explanations instantly." },
    ],
  }),
  component: ChatRoute,
});

function ChatRoute() {
  return (
    <div className="flex min-h-screen flex-col bg-soft-gradient">
      <Navbar />
      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 pt-6 pb-4">
        <RequireAuth>
          <ChatPage />
        </RequireAuth>
      </main>
    </div>
  );
}

const SIMPLIFY_PROMPT =
  "Please explain your previous answer again in much simpler words — short sentences, no jargon — and include one easy everyday example.";

function ChatPage() {
  const { user } = useAuth();
  const { language } = useLanguage();
  const { bionicReading } = useAccessibility();
  const [conversations, setConversations] = useState<ConversationRow[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [autoSpeak, setAutoSpeak] = useState(false);
  const [voice, setVoice] = useState<"male" | "female">("female");
  // Hands-free "Voice mode": speak your question -> it auto-sends -> the
  // answer is read aloud -> the mic re-opens automatically for the next
  // question. Turning this on also turns on autoSpeak, since a voice
  // conversation with a silent reply wouldn't make sense.
  const [voiceMode, setVoiceMode] = useState(false);
  const voiceModeRef = useRef(false);
  voiceModeRef.current = voiceMode;
  // Tracks which assistant message is currently being read aloud, and which
  // word within it, so we can highlight along with the audio (read-along mode).
  const [readAlong, setReadAlong] = useState<{ id: string; index: number } | null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  const refreshList = useCallback(async () => {
    try {
      setConversations(await listConversations());
    } catch (err) {
      console.warn("[history]", err);
      toast.error("Chat history is unavailable — run the database setup SQL.");
    }
  }, []);

  const openConversation = useCallback(async (id: string) => {
    setActiveId(id);
    setLastConversationId(id);
    try {
      setMessages(await listMessages(id));
    } catch {
      toast.error("Could not load that conversation.");
    }
  }, []);

  // Initial load: conversations + restore the last opened chat.
  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    (async () => {
      try {
        const rows = await listConversations();
        if (cancelled) return;
        setConversations(rows);
        const last = getLastConversationId();
        const restore = rows.find((r) => r.id === last) ?? null;
        if (restore) void openConversation(restore.id);
      } catch (err) {
        console.warn("[history]", err);
        toast.error("Chat history is unavailable — run the database setup SQL.");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, openConversation]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Stop any in-flight recognition/speech if the user navigates away.
  useEffect(() => {
    return () => {
      recRef.current?.stop();
      stopSpeaking();
    };
  }, []);

  function newChat() {
    setActiveId(null);
    setMessages([]);
    setLastConversationId(null);
    setInput("");
    setReadAlong(null);
  }

  async function removeConversation(id: string) {
    try {
      await deleteConversation(id);
      setConversations((c) => c.filter((x) => x.id !== id));
      if (activeId === id) newChat();
      toast.success("Conversation deleted.");
    } catch {
      toast.error("Could not delete that conversation.");
    }
  }

  /**
   * Starts listening. If `handsFree` is true (Voice mode is on), the
   * transcript is sent automatically as soon as speech recognition ends,
   * instead of waiting for the student to tap Send.
   */
  function startListening(handsFree: boolean) {
    primeAudio(); // unlock audio playback for the reply, inside this click gesture
    const rec = getRecognizer(language);
    if (!rec) {
      toast.error("Voice input isn't supported in this browser — type your question instead.");
      return;
    }
    let finalText = "";
    rec.onresult = (e) => {
      let text = "";
      for (let i = 0; i < e.results.length; i++) text += `${e.results[i]![0]!.transcript} `;
      finalText = text.trim();
      setInput(finalText);
    };
    rec.onend = () => {
      setListening(false);
      if (handsFree && finalText) void sendMessage(finalText);
    };
    rec.onerror = (e) => {
      console.error("[speech] recognition error:", e.error);
      toast.error(`Voice input error: ${e.error}`);
      setListening(false);
    };
    recRef.current = rec;
    rec.start();
    setListening(true);
  }

  function toggleMic() {
    if (listening) {
      recRef.current?.stop();
      return;
    }
    startListening(voiceMode);
  }

  function toggleVoiceMode() {
    setVoiceMode((v) => {
      const next = !v;
      if (next) {
        setAutoSpeak(true); // a hands-free conversation needs spoken replies
        toast.success("Voice mode on — tap the mic and just talk.");
      } else {
        recRef.current?.stop();
        stopSpeaking();
      }
      return next;
    });
  }

  /** Core send pipeline, reused by the form submit and the "Simplify" button. */
  async function sendMessage(text: string) {
    if (!text.trim() || loading || !user) return;
    recRef.current?.stop();
    stopSpeaking();
    setReadAlong(null);

    const userMsg: ChatMessage = { id: crypto.randomUUID(), role: "user", content: text };
    const replyId = crypto.randomUUID();
    const history = messages;
    setMessages((m) => [...m, userMsg, { id: replyId, role: "assistant", content: "" }]);
    setInput("");
    setLoading(true);

    // Auto-create a conversation on the first message.
    let convId = activeId;
    try {
      if (!convId) {
        const conv = await createConversation(user.id, text);
        convId = conv.id;
        setActiveId(conv.id);
        setLastConversationId(conv.id);
        setConversations((c) => [conv, ...c]);
      }
      await addMessage(convId, user.id, "user", text);
    } catch (err) {
      console.warn("[history] save failed:", err);
      convId = null;
    }

    let full = "";
    try {
      const { demo } = await streamChat([...history, userMsg], (chunk) => {
        full += chunk;
        setMessages((m) =>
          m.map((msg) => (msg.id === replyId ? { ...msg, content: msg.content + chunk } : msg)),
        );
      });
      if (demo) toast.warning("Backend unavailable — showing demo response.");
    } catch {
      toast.error("Something went wrong while generating the answer.");
    } finally {
      setLoading(false);
      if (autoSpeak && full.trim()) {
        setReadAlong({ id: replyId, index: 0 });
        void speak(full, voice, language, (idx) => {
          setReadAlong(idx === -1 ? null : { id: replyId, index: idx });
          // When the spoken reply finishes (idx === -1) and Voice mode is
          // still on, automatically reopen the mic for the next question —
          // this is what makes it feel like a real hands-free conversation.
          if (idx === -1 && voiceModeRef.current) {
            startListening(true);
          }
        });
      }
      if (convId && full.trim()) {
        try {
          await addMessage(convId, user.id, "assistant", full);
          await refreshList();
        } catch (err) {
          console.warn("[history] save failed:", err);
        }
      }
    }
  }

  async function send(e: React.FormEvent) {
    e.preventDefault();
    await sendMessage(input);
  }

  function readMessageAloud(id: string, content: string) {
    setReadAlong({ id, index: 0 });
    void speak(content, voice, language, (idx) => {
      setReadAlong(idx === -1 ? null : { id, index: idx });
    });
  }

  return (
    <div className="grid flex-1 gap-4 lg:grid-cols-[16rem_1fr]">
      <aside className="hidden max-h-[calc(100vh-8rem)] flex-col rounded-2xl border border-border bg-card p-3 shadow-soft lg:flex">
        <Button variant="outline" className="w-full justify-start gap-2" onClick={newChat}>
          <MessageSquarePlus className="size-4" /> New chat
        </Button>
        <div className="mt-3 flex-1 space-y-1 overflow-y-auto">
          {conversations.length === 0 && (
            <p className="px-2 py-4 text-xs text-muted-foreground">No saved chats yet.</p>
          )}
          {conversations.map((c) => (
            <div
              key={c.id}
              className={`group flex items-center gap-1 rounded-lg px-2 py-1.5 text-sm ${
                c.id === activeId ? "bg-accent text-accent-foreground" : "hover:bg-muted"
              }`}
            >
              <button
                type="button"
                onClick={() => openConversation(c.id)}
                className="flex-1 truncate text-left"
                title={c.title}
              >
                {c.title}
              </button>
              <button
                type="button"
                aria-label="Delete conversation"
                onClick={() => removeConversation(c.id)}
                className="opacity-0 transition-opacity group-hover:opacity-100"
              >
                <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
              </button>
            </div>
          ))}
        </div>
      </aside>

      <div className="flex min-h-[70vh] flex-col">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <LanguageSelect />
          <DialectSelect />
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
          <Button
            type="button"
            size="sm"
            variant={autoSpeak ? "default" : "outline"}
            className="gap-1.5"
            onClick={() => {
              if (autoSpeak) stopSpeaking();
              setAutoSpeak((v) => !v);
            }}
          >
            {autoSpeak ? <Volume2 className="size-3.5" /> : <VolumeX className="size-3.5" />}
            {autoSpeak ? "Voice replies on" : "Voice replies off"}
          </Button>
          <Button
            type="button"
            size="sm"
            variant={voiceMode ? "default" : "outline"}
            className="gap-1.5"
            onClick={toggleVoiceMode}
          >
            {voiceMode ? <Mic className="size-3.5" /> : <MicOff className="size-3.5" />}
            {voiceMode ? "Voice mode on" : "Voice mode off"}
          </Button>
        </div>

        <div className="flex items-center justify-between lg:hidden">
          <span className="text-sm text-muted-foreground">
            {conversations.length} saved chat{conversations.length === 1 ? "" : "s"}
          </span>
          <Button size="sm" variant="outline" className="gap-1.5" onClick={newChat}>
            <MessageSquarePlus className="size-3.5" /> New
          </Button>
        </div>

        <div className="flex-1 space-y-4 overflow-y-auto py-4">
          {messages.length === 0 && (
            <div className="rounded-2xl border border-border bg-card p-8 text-center shadow-soft">
              <h2 className="font-display text-xl font-semibold">Ask ShikshaVaani anything</h2>
              <p className="mt-2 text-sm text-muted-foreground">
                Try “Explain Ohm's law with an example” or “Summarise the water cycle for class 8”,
                or turn on Voice mode and just talk — ShikshaVaani will listen, answer, and listen
                again automatically.
              </p>
            </div>
          )}

          {messages.map((m) => {
            const isSpeakingThis = readAlong?.id === m.id;
            const isDoneAssistant = m.role === "assistant" && m.content && !loading;

            return (
              <div key={m.id} className={m.role === "user" ? "flex justify-end" : "flex gap-3"}>
                {m.role === "assistant" && (
                  <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-lg bg-hero-gradient text-primary-foreground">
                    <Sparkles className="size-4" />
                  </span>
                )}
                <div className={m.role === "user" ? "max-w-[85%]" : "max-w-[85%] flex-1"}>
                  <div
                    className={
                      m.role === "user"
                        ? "rounded-2xl rounded-br-sm bg-primary px-4 py-3 text-sm whitespace-pre-wrap text-primary-foreground"
                        : "rounded-2xl rounded-bl-sm border border-border bg-card px-4 py-3 text-sm shadow-soft"
                    }
                  >
                    {m.role === "assistant" ? (
                      m.content ? (
                        isSpeakingThis ? (
                          <ReadAlongText text={m.content} activeIndex={readAlong.index} />
                        ) : bionicReading ? (
                          <p className="whitespace-pre-wrap">
                            <BionicText text={m.content} active />
                          </p>
                        ) : (
                          <Markdown>{m.content}</Markdown>
                        )
                      ) : loading ? (
                        <Loader2 className="size-4 animate-spin" />
                      ) : null
                    ) : bionicReading ? (
                      <BionicText text={m.content} active />
                    ) : (
                      m.content
                    )}
                  </div>

                  {isDoneAssistant && (
                    <div className="mt-1.5 flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => readMessageAloud(m.id, m.content)}
                        className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <Volume2 className="size-3" /> Read aloud
                      </button>
                      <button
                        type="button"
                        onClick={() => void sendMessage(SIMPLIFY_PROMPT)}
                        className="inline-flex items-center gap-1 rounded-full border border-border px-2.5 py-1 text-xs text-muted-foreground hover:text-foreground"
                      >
                        <Wand2 className="size-3" /> Simplify this
                      </button>
                    </div>
                  )}
                </div>

                {m.role === "user" && (
                  <span className="mt-1 ml-3 flex size-8 shrink-0 items-center justify-center rounded-lg bg-accent text-accent-foreground">
                    <User className="size-4" />
                  </span>
                )}
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={send}
          className="sticky bottom-4 flex items-end gap-2 rounded-2xl border border-border bg-card p-2 shadow-lift"
        >
          <Button
            type="button"
            size="icon"
            variant={listening ? "destructive" : "outline"}
            onClick={toggleMic}
            aria-label={listening ? "Stop voice input" : "Ask by voice"}
          >
            {listening ? <MicOff className="size-4" /> : <Mic className="size-4" />}
          </Button>
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) send(e as unknown as React.FormEvent);
            }}
            rows={1}
            placeholder={listening ? "Listening…" : "Type your question…"}
            className="max-h-40 flex-1 resize-none bg-transparent px-3 py-2.5 text-sm outline-none"
          />
          <Button type="submit" size="icon" disabled={loading || !input.trim()} aria-label="Send message">
            {loading ? <Loader2 className="size-4 animate-spin" /> : <Send className="size-4" />}
          </Button>
        </form>
      </div>
    </div>
  );
}