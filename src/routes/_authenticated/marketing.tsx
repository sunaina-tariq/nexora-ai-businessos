import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader, PageShell } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Loader2, Copy, Sparkles, Trash2 } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const Route = createFileRoute("/_authenticated/marketing")({
  head: () => ({ meta: [{ title: "Marketing Studio — Nexora" }] }),
  component: Marketing,
});

const CHANNELS = [
  { id: "linkedin", name: "LinkedIn Post" },
  { id: "instagram", name: "Instagram Caption" },
  { id: "facebook", name: "Facebook Post" },
  { id: "email", name: "Marketing Email" },
  { id: "blog", name: "Blog Post" },
  { id: "seo", name: "SEO Plan" },
  { id: "productdesc", name: "Product Description" },
  { id: "ad", name: "Ad Copy" },
];

function Marketing() {
  const { user } = useAuth(); const uid = user?.id; const qc = useQueryClient();
  const [channel, setChannel] = useState("linkedin");
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState("");

  const { data: history = [] } = useQuery({
    queryKey: ["marketing", uid], enabled: !!uid,
    queryFn: async () => { const { data } = await supabase.from("marketing_content").select("*").eq("user_id", uid!).order("created_at", { ascending: false }).limit(20); return data ?? []; },
  });

  const generate = async () => {
    if (!prompt.trim() || !uid) return;
    setBusy(true); setOutput("");
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ template: channel, prompt }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Generation failed");
      setOutput(json.content);
      await supabase.from("marketing_content").insert({ user_id: uid, channel, prompt, content: json.content });
      qc.invalidateQueries({ queryKey: ["marketing", uid] });
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };

  return (
    <PageShell>
      <PageHeader title="Marketing Studio" description="Generate on-brand content for every channel — powered by AI." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5 lg:col-span-1">
          <Label>Channel</Label>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {CHANNELS.map((c) => (
              <button key={c.id} onClick={() => setChannel(c.id)}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition ${channel === c.id ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/50"}`}>{c.name}</button>
            ))}
          </div>
          <div className="mt-4"><Label>What should we write about?</Label>
            <Textarea rows={6} placeholder="e.g. Launch of our new AI CRM feature for freelancers" value={prompt} onChange={(e) => setPrompt(e.target.value)} className="mt-1" />
          </div>
          <Button onClick={generate} disabled={busy || !prompt.trim()} className="mt-4 w-full gradient-brand text-white">
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />} Generate
          </Button>
        </Card>
        <Card className="p-5 lg:col-span-2">
          <div className="mb-3 flex items-center justify-between"><h2 className="font-semibold">Output</h2>
            {output && <Button size="sm" variant="ghost" onClick={() => { navigator.clipboard.writeText(output); toast.success("Copied"); }}><Copy className="mr-2 h-3.5 w-3.5" />Copy</Button>}
          </div>
          {busy ? <div className="flex h-40 items-center justify-center text-muted-foreground text-sm"><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Generating…</div>
            : output ? (
              <div className="prose prose-sm max-w-none dark:prose-invert"><ReactMarkdown remarkPlugins={[remarkGfm]}>{output}</ReactMarkdown></div>
            ) : (
              <div className="flex h-40 items-center justify-center text-sm text-muted-foreground">Your generated content will appear here.</div>
            )}
        </Card>
      </div>
      {history.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Recent generations</h2>
          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {history.map((h) => (
              <Card key={h.id} className="p-4">
                <div className="mb-1 flex items-center justify-between text-xs text-muted-foreground">
                  <span className="uppercase tracking-wide">{h.channel}</span>
                  <div className="flex items-center gap-2">
                    <span>{new Date(h.created_at).toLocaleDateString()}</span>
                    <button onClick={async () => { await supabase.from("marketing_content").delete().eq("id", h.id); qc.invalidateQueries({ queryKey: ["marketing", uid] }); }}><Trash2 className="h-3 w-3 text-destructive" /></button>
                  </div>
                </div>
                <div className="text-xs font-medium">{h.prompt}</div>
                <div className="mt-2 line-clamp-4 text-sm text-muted-foreground">{h.content}</div>
                <Button size="sm" variant="ghost" className="mt-2" onClick={() => { navigator.clipboard.writeText(h.content); toast.success("Copied"); }}><Copy className="mr-2 h-3 w-3" />Copy</Button>
              </Card>
            ))}
          </div>
        </div>
      )}
    </PageShell>
  );
}
