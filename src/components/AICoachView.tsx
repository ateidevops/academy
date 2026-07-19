import { useRef, useState, useEffect } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Sparkles, Loader2, Trash2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useLocalState } from "@/lib/store";
import { toast } from "@/hooks/use-toast";

interface Msg {
  role: "user" | "assistant";
  content: string;
}

const PRESETS = [
  "Critique my latest Meta Ads campaign — CTR 0.8%, CPC $1.20, CVR 2.1%, ROAS 1.4x. Budget $500. Objective: lead-gen for a SaaS.",
  "Explain full-funnel attribution like I'm interviewing for a Head of Marketing role.",
  "Give me a 7-day content plan for LinkedIn positioning me as a growth marketer.",
  "What KPIs would a CMO track in their first 90 days at a Series B SaaS?",
];

export default function AICoachView() {
  const [messages, setMessages] = useLocalState<Msg[]>("cmo-ai-chat", []);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  const send = async (text: string) => {
    const trimmed = text.trim();
    if (!trimmed || loading) return;
    const next: Msg[] = [...messages, { role: "user", content: trimmed }];
    setMessages(next);
    setInput("");
    setLoading(true);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      const url = `https://lugeegdpwmubqgbwhzxs.supabase.co/functions/v1/ai-coach`;
      const res = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token ? { Authorization: `Bearer ${session.access_token}` } : {}),
        },
        body: JSON.stringify({ messages: next }),
      });

      if (!res.ok || !res.body) {
        const err = await res.json().catch(() => ({ error: "Request failed" }));
        throw new Error(err.error || `HTTP ${res.status}`);
      }

      // Stream SSE
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let assistant = "";
      setMessages([...next, { role: "assistant", content: "" }]);
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;
        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";
        for (const line of lines) {
          if (!line.startsWith("data:")) continue;
          const payload = line.slice(5).trim();
          if (!payload || payload === "[DONE]") continue;
          try {
            const json = JSON.parse(payload);
            const delta = json.choices?.[0]?.delta?.content;
            if (delta) {
              assistant += delta;
              setMessages([...next, { role: "assistant", content: assistant }]);
            }
          } catch {
            /* ignore parse errors on keepalives */
          }
        }
      }
    } catch (e) {
      toast({
        title: "AI Coach error",
        description: e instanceof Error ? e.message : "Could not reach the coach",
        variant: "destructive",
      });
      setMessages(next);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-2xl font-display font-bold text-gradient-gold flex items-center gap-2">
            <Sparkles className="w-5 h-5" /> AI Coach
          </h2>
          <p className="text-muted-foreground text-sm mt-1">
            Your on-demand CMO mentor. Ask for a campaign critique, concept breakdown, or career advice.
          </p>
        </div>
        {messages.length > 0 && (
          <button
            onClick={() => setMessages([])}
            className="flex items-center gap-1.5 text-xs text-muted-foreground hover:text-destructive transition"
          >
            <Trash2 className="w-3.5 h-3.5" /> Clear
          </button>
        )}
      </div>

      {messages.length === 0 && (
        <div className="grid sm:grid-cols-2 gap-3">
          {PRESETS.map((p) => (
            <button
              key={p}
              onClick={() => send(p)}
              className="text-left p-4 rounded-xl border border-border bg-card hover:border-primary/40 hover:glow-gold transition text-sm text-secondary-foreground"
            >
              {p}
            </button>
          ))}
        </div>
      )}

      <div
        ref={scrollRef}
        className="bg-card border border-border rounded-xl p-4 sm:p-6 space-y-4 max-h-[60vh] overflow-y-auto min-h-[200px]"
      >
        {messages.map((m, i) => (
          <div
            key={i}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] rounded-2xl px-4 py-2.5 text-sm ${
                m.role === "user"
                  ? "gradient-gold text-primary-foreground rounded-br-sm"
                  : "bg-secondary text-secondary-foreground rounded-bl-sm"
              }`}
            >
              {m.role === "assistant" ? (
                <div className="prose prose-sm prose-invert max-w-none prose-headings:font-display prose-headings:text-primary prose-strong:text-primary">
                  <ReactMarkdown>{m.content || "…"}</ReactMarkdown>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{m.content}</p>
              )}
            </div>
          </div>
        ))}
        {loading && messages[messages.length - 1]?.role === "user" && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <Loader2 className="w-3.5 h-3.5 animate-spin" /> Coach is thinking…
          </div>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-end gap-2"
      >
        <textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(input);
            }
          }}
          placeholder="Paste a campaign, ask for feedback, or explore a concept…"
          rows={2}
          className="flex-1 resize-none rounded-lg bg-card border border-border p-3 text-sm focus:outline-none focus:border-primary/50"
          disabled={loading}
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="p-3 rounded-lg gradient-gold text-primary-foreground disabled:opacity-40 disabled:cursor-not-allowed hover:opacity-90 transition"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
        </button>
      </form>
    </div>
  );
}
