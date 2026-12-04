import { supabase } from "@/lib/supabase";
import type { ChatMessage } from "@/lib/api";

export type ConversationRow = {
  id: string;
  title: string;
  created_at: string;
  updated_at: string;
};

const LAST_KEY = "sv.lastConversation";

export function getLastConversationId() {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(LAST_KEY);
}

export function setLastConversationId(id: string | null) {
  if (typeof window === "undefined") return;
  if (id) window.localStorage.setItem(LAST_KEY, id);
  else window.localStorage.removeItem(LAST_KEY);
}

export async function listConversations(): Promise<ConversationRow[]> {
  const { data, error } = await supabase
    .from("conversations")
    .select("id, title, created_at, updated_at")
    .order("updated_at", { ascending: false })
    .limit(100);
  if (error) throw new Error(error.message);
  return (data ?? []) as ConversationRow[];
}

export async function listMessages(conversationId: string): Promise<ChatMessage[]> {
  const { data, error } = await supabase
    .from("messages")
    .select("id, role, content, created_at")
    .eq("conversation_id", conversationId)
    .order("created_at", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).map((m) => ({
    id: m.id as string,
    role: m.role as ChatMessage["role"],
    content: (m.content as string) ?? "",
  }));
}

export async function createConversation(userId: string, title: string): Promise<ConversationRow> {
  const { data, error } = await supabase
    .from("conversations")
    .insert({ user_id: userId, title: title.slice(0, 80) || "New chat" })
    .select("id, title, created_at, updated_at")
    .single();
  if (error) throw new Error(error.message);
  return data as ConversationRow;
}

export async function addMessage(
  conversationId: string,
  userId: string,
  role: ChatMessage["role"],
  content: string,
) {
  const { error } = await supabase
    .from("messages")
    .insert({ conversation_id: conversationId, user_id: userId, role, content });
  if (error) throw new Error(error.message);
  await touchConversation(conversationId);
}

export async function touchConversation(conversationId: string) {
  const { error } = await supabase
    .from("conversations")
    .update({ updated_at: new Date().toISOString() })
    .eq("id", conversationId);
  if (error) console.warn("[history] touch failed:", error.message);
}

/** Deletes a conversation; messages cascade via the FK. */
export async function deleteConversation(conversationId: string) {
  const { error } = await supabase.from("conversations").delete().eq("id", conversationId);
  if (error) throw new Error(error.message);
  if (getLastConversationId() === conversationId) setLastConversationId(null);
}
