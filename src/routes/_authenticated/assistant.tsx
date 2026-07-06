import { createFileRoute } from "@tanstack/react-router";
import { useChat } from "@ai-sdk/react";
import { DefaultChatTransport, type UIMessage } from "ai";
import { useEffect, useMemo, useRef, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import {
  Bot,
  Send,
  Copy,
  RotateCw,
  Trash2,
  Plus,
  Sparkles,
  Loader2,
  User as UserIcon,
  MessageSquare,
  Paperclip,
} from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const Route = createFileRoute("/_authenticated/assistant")({
  head: () => ({ meta: [{ title: "AI Assistant — Nexora" }] }),
  component: Assistant,
});

const MODES: { id: string; name: string; hint: string }[] = [
  { id: "general", name: "General", hint: "Ask anything about running your business." },
  { id: "consultant", name: "Business Consultant", hint: "Get strategic advice with frameworks." },
  { id: "marketing", name: "Marketing Advisor", hint: "Growth, positioning, campaigns." },
  { id: "startup", name: "Startup Mentor", hint: "Product, GTM, fundraising, team." },
  { id: "finance", name: "Financial Advisor", hint: "Cash flow, pricing, unit economics." },
  { id: "email", name: "Email Generator", hint: "Business emails with subject lines." },
  { id: "proposal", name: "Proposal Generator", hint: "Client-ready proposals." },
  { id: "businessplan", name: "Business Plan", hint: "Structured business plans." },
  { id: "meeting", name: "Meeting Summary", hint: "Turn notes into action items." },
];

const SUGGESTIONS = [
  "Give me a 90-day growth plan for my new SaaS.",
  "How should I price a B2B consulting retainer?",
  "Write a cold outreach email to enterprise CTOs.",
  "Analyse my last quarter and suggest 3 focus areas.",
];

type Convo = { id: string; title: string; mode: string; updated_at: string };

function Assistant() {
  const { user } = useAuth();
  const uid = user?.id;
  const [convos, setConvos] = useState<Convo[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [mode, setMode] = useState<string>("general");
  const [initialMessages, setInitialMessages] = useState<UIMessage[]>([]);
  const [input, setInput] = useState("");
  const inputRef = useRef<HTMLTextAreaElement | null>(null);
  const scrollRef = useRef<HTMLDivElement | null>(null);

  const transport = useMemo(() => new DefaultChatTransport({ api: "/api/chat" }), []);

  const { messages, sendMessage, status, setMessages, regenerate, error } = useChat({
    id: activeId ?? undefined,
    messages: initialMessages,
    transport,
    onError: (e) => toast.error(e.message || "Something went wrong"),
    onFinish: async ({ message }) => {
      if (!activeId || !uid) return;
      const text = message.parts
        .map((p) => (p.type === "text" ? p.text : ""))
        .join("")
        .slice(0, 100000);
      await supabase.from("chat_messages").insert({
        conversation_id: activeId,
        user_id: uid,
        role: "assistant",
        content: text,
      });
      await supabase
        .from("chat_conversations")
        .update({ updated_at: new Date().toISOString() })
        .eq("id", activeId);
      loadConvos();
    },
  });

  // load conversations
  const loadConvos = async () => {
    if (!uid) return;
    const { data } = await supabase
      .from("chat_conversations")
      .select("*")
      .eq("user_id", uid)
      .order("updated_at", { ascending: false })
      .limit(50);
    setConvos((data as Convo[]) ?? []);
  };
  useEffect(() => { loadConvos(); /* eslint-disable-next-line */ }, [uid]);

  // create initial conversation if none
  useEffect(() => {
    if (!uid || activeId) return;
    if (convos.length > 0) {
      selectConvo(convos[0].id);
    } else {
      newConvo();
    }
    // eslint-disable-next-line
  }, [uid, convos.length]);

  const newConvo = async () => {
    if (!uid) return;
    const { data, error } = await supabase
      .from("chat_conversations")
      .insert({ user_id: uid, title: "New chat", mode })
      .select()
      .single();
    if (error) return toast.error(error.message);
    setInitialMessages([]);
    setMessages([]);
    setActiveId(data.id);
    setMode(data.mode);
    loadConvos();
    inputRef.current?.focus();
  };

  const selectConvo = async (id: string) => {
    const conv = convos.find((c) => c.id === id);
    if (conv) setMode(conv.mode || "general");
    const { data } = await supabase
      .from("chat_messages")
      .select("*")
      .eq("conversation_id", id)
      .order("created_at", { ascending: true });
    const msgs: UIMessage[] = (data ?? []).map((m) => ({
      id: m.id,
      role: m.role as "user" | "assistant",
      parts: [{ type: "text", text: m.content }],
    }));
    setInitialMessages(msgs);
    setMessages(msgs);
    setActiveId(id);
    inputRef.current?.focus();
  };

  const deleteConvo = async (id: string) => {
    await supabase.from("chat_conversations").delete().eq("id", id);
    if (activeId === id) {
      setActiveId(null);
      setMessages([]);
    }
    loadConvos();
  };

  const onSend = async (text?: string) => {
    const value = (text ?? input).trim();
    if (!value || !uid) return;
    if (!activeId) {
      await newConvo();
    }
    setInput("");
    // persist user message
    if (activeId) {
      await supabase
        .from("chat_messages")
        .insert({ conversation_id: activeId, user_id: uid, role: "user", content: value });
      if (messages.length === 0) {
        const title = value.slice(0, 60);
        await supabase.from("chat_conversations").update({ title, mode }).eq("id", activeId);
        loadConvos();
      }
    }
    sendMessage({ text: value }, { body: { mode } });
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  // auto-scroll
  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, status]);

  // focus on mount + convo change
  useEffect(() => { inputRef.current?.focus(); }, [activeId]);

  const isLoading = status === "submitted" || status === "streaming";

  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Sidebar */}
      <aside className="hidden w-72 shrink-0 border-r border-border bg-sidebar/40 md:flex md:flex-col">
        <div className="p-3">
          <Button className="w-full gradient-brand text-white" onClick={newConvo}>
            <Plus className="mr-2 h-4 w-4" /> New chat
          </Button>
        </div>
        <div className="flex-1 overflow-y-auto px-2 pb-3">
          {convos.length === 0 ? (
            <div className="p-4 text-center text-sm text-muted-foreground">No chats yet.</div>
          ) : (
            convos.map((c) => (
              <div
                key={c.id}
                className={`group mb-1 flex items-center gap-2 rounded-md px-2 py-2 text-sm ${
                  activeId === c.id ? "bg-primary/10 text-primary" : "hover:bg-accent"
                }`}
              >
                <button
                  className="flex min-w-0 flex-1 items-center gap-2 text-left"
                  onClick={() => selectConvo(c.id)}
                >
                  <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                  <span className="truncate">{c.title}</span>
                </button>
                <button
                  aria-label="Delete chat"
                  onClick={(e) => { e.stopPropagation(); deleteConvo(c.id); }}
                  className="opacity-0 transition-opacity group-hover:opacity-100"
                >
                  <Trash2 className="h-3.5 w-3.5 text-muted-foreground hover:text-destructive" />
                </button>
              </div>
            ))
          )}
        </div>
      </aside>

      {/* Chat area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex items-center gap-2 border-b border-border p-3">
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="rounded-md border border-input bg-background px-2 py-1.5 text-sm outline-none focus:ring-2 focus:ring-ring"
          >
            {MODES.map((m) => (
              <option key={m.id} value={m.id}>{m.name}</option>
            ))}
          </select>
          <span className="hidden text-xs text-muted-foreground sm:inline">
            {MODES.find((m) => m.id === mode)?.hint}
          </span>
          <div className="ml-auto flex gap-1">
            {messages.length > 0 && (
              <Button size="sm" variant="ghost" onClick={newConvo}>
                <Trash2 className="mr-2 h-3.5 w-3.5" /> Clear
              </Button>
            )}
          </div>
        </div>

        <div ref={scrollRef} className="flex-1 overflow-y-auto">
          {messages.length === 0 ? (
            <div className="mx-auto flex h-full max-w-2xl flex-col items-center justify-center p-6 text-center">
              <div className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl gradient-brand text-white shadow-xl shadow-primary/30">
                <Bot className="h-7 w-7" />
              </div>
              <h1 className="text-2xl font-semibold">How can I help you today?</h1>
              <p className="mt-2 text-sm text-muted-foreground">
                Nexora Assistant is powered by a real large language model. Every answer is unique.
              </p>
              <div className="mt-8 grid w-full grid-cols-1 gap-2 sm:grid-cols-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    onClick={() => onSend(s)}
                    className="rounded-xl border border-border p-3 text-left text-sm transition hover:border-primary hover:bg-primary/5"
                  >
                    <Sparkles className="mb-1 h-3.5 w-3.5 text-primary" />
                    <div>{s}</div>
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mx-auto max-w-3xl px-4 py-6 space-y-6">
              {messages.map((m) => (
                <MessageBubble key={m.id} message={m} onRegen={regenerate} isLast={m === messages[messages.length - 1]} />
              ))}
              {isLoading && (
                <div className="flex items-start gap-3">
                  <div className="mt-0.5 flex h-7 w-7 items-center justify-center rounded-full gradient-brand text-white">
                    <Bot className="h-4 w-4" />
                  </div>
                  <div className="rounded-2xl bg-muted px-4 py-3 text-sm">
                    <span className="inline-flex gap-1">
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.3s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary [animation-delay:-0.15s]" />
                      <span className="h-2 w-2 animate-bounce rounded-full bg-primary" />
                    </span>
                  </div>
                </div>
              )}
              {error && (
                <div className="rounded-lg border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
                  {error.message}
                </div>
              )}
            </div>
          )}
        </div>

        <div className="border-t border-border bg-background p-3">
          <form
            onSubmit={(e) => { e.preventDefault(); onSend(); }}
            className="mx-auto flex max-w-3xl items-end gap-2"
          >
            <Button type="button" variant="outline" size="icon" aria-label="Attach">
              <Paperclip className="h-4 w-4" />
            </Button>
            <Textarea
              ref={inputRef}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  onSend();
                }
              }}
              placeholder="Ask Nexora anything…"
              rows={1}
              className="min-h-11 resize-none"
              disabled={isLoading}
            />
            <Button type="submit" disabled={isLoading || !input.trim()} className="gradient-brand text-white">
              {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
            </Button>
          </form>
          <p className="mx-auto mt-2 max-w-3xl text-center text-[10px] text-muted-foreground">
            Nexora AI can make mistakes. Verify critical information.
          </p>
        </div>
      </div>
    </div>
  );
}

function MessageBubble({
  message,
  onRegen,
  isLast,
}: {
  message: UIMessage;
  onRegen: () => void;
  isLast: boolean;
}) {
  const text = message.parts.map((p) => (p.type === "text" ? p.text : "")).join("");
  const isUser = message.role === "user";
  return (
    <div className={`flex items-start gap-3 ${isUser ? "flex-row-reverse" : ""}`}>
      <div
        className={`mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
          isUser ? "bg-secondary" : "gradient-brand text-white"
        }`}
      >
        {isUser ? <UserIcon className="h-4 w-4" /> : <Bot className="h-4 w-4" />}
      </div>
      <div className={`min-w-0 max-w-[85%] ${isUser ? "text-right" : ""}`}>
        <Card className={`inline-block px-4 py-3 text-sm ${isUser ? "bg-primary/10" : ""}`}>
          <div className="prose prose-sm max-w-none dark:prose-invert prose-pre:bg-muted prose-pre:text-foreground prose-code:before:content-none prose-code:after:content-none">
            <ReactMarkdown remarkPlugins={[remarkGfm]}>{text}</ReactMarkdown>
          </div>
        </Card>
        {!isUser && (
          <div className="mt-1 flex items-center gap-1 text-muted-foreground">
            <button
              className="rounded p-1 hover:bg-accent"
              onClick={() => {
                navigator.clipboard.writeText(text);
                toast.success("Copied");
              }}
              aria-label="Copy"
            >
              <Copy className="h-3.5 w-3.5" />
            </button>
            {isLast && (
              <button className="rounded p-1 hover:bg-accent" onClick={onRegen} aria-label="Regenerate">
                <RotateCw className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
