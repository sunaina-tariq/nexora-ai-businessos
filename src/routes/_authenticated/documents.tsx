import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader, PageShell, EmptyState } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { FileText, Sparkles, Loader2, Trash2, Copy, Plus } from "lucide-react";
import { toast } from "sonner";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export const Route = createFileRoute("/_authenticated/documents")({
  head: () => ({ meta: [{ title: "Documents — Nexora" }] }),
  component: Documents,
});

const KINDS = [
  { id: "businessplan", label: "Business Plan" },
  { id: "pitchdeck", label: "Pitch Deck" },
  { id: "proposal", label: "Proposal" },
  { id: "contract", label: "Contract" },
  { id: "meeting", label: "Meeting Notes" },
  { id: "invoice", label: "Invoice draft" },
];

function Documents() {
  const { user } = useAuth(); const uid = user?.id; const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [viewing, setViewing] = useState<any | null>(null);

  const { data = [] } = useQuery({ queryKey: ["docs", uid], enabled: !!uid,
    queryFn: async () => (await supabase.from("documents").select("*").eq("user_id", uid!).order("created_at", { ascending: false })).data ?? [] });

  return (
    <PageShell>
      <PageHeader title="Documents" description="AI-drafted business plans, proposals, contracts and more." actions={
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gradient-brand text-white"><Plus className="mr-2 h-4 w-4" />New document</Button></DialogTrigger>
          <NewDocumentDialog onSaved={() => { setOpen(false); qc.invalidateQueries({ queryKey: ["docs", uid] }); }} />
        </Dialog>
      } />
      {data.length === 0 ? (
        <EmptyState icon={<FileText className="h-5 w-5" />} title="No documents yet" description="Generate your first document with AI." action={<Button className="gradient-brand text-white" onClick={() => setOpen(true)}><Sparkles className="mr-2 h-4 w-4" />Generate document</Button>} />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {data.map((d) => (
            <Card key={d.id} className="p-4 cursor-pointer hover:border-primary transition-colors" onClick={() => setViewing(d)}>
              <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
                <span className="uppercase tracking-wide">{d.kind}</span>
                <button onClick={async (e) => { e.stopPropagation(); await supabase.from("documents").delete().eq("id", d.id); qc.invalidateQueries({ queryKey: ["docs", uid] }); }}><Trash2 className="h-3 w-3 text-destructive" /></button>
              </div>
              <div className="font-semibold">{d.title}</div>
              <div className="mt-2 line-clamp-3 text-xs text-muted-foreground">{d.content?.slice(0, 240)}</div>
              <div className="mt-3 text-[10px] text-muted-foreground">{new Date(d.created_at).toLocaleDateString()}</div>
            </Card>
          ))}
        </div>
      )}
      <Dialog open={!!viewing} onOpenChange={(o) => !o && setViewing(null)}>
        {viewing && (
          <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
            <DialogHeader><DialogTitle className="flex items-center justify-between"><span>{viewing.title}</span><Button size="sm" variant="outline" onClick={() => { navigator.clipboard.writeText(viewing.content || ""); toast.success("Copied"); }}><Copy className="mr-2 h-3.5 w-3.5" />Copy</Button></DialogTitle></DialogHeader>
            <div className="prose prose-sm max-w-none dark:prose-invert"><ReactMarkdown remarkPlugins={[remarkGfm]}>{viewing.content || ""}</ReactMarkdown></div>
          </DialogContent>
        )}
      </Dialog>
    </PageShell>
  );
}

function NewDocumentDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [kind, setKind] = useState("businessplan");
  const [title, setTitle] = useState("");
  const [prompt, setPrompt] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return;
    setBusy(true);
    try {
      const res = await fetch("/api/generate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ template: kind, prompt }) });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Generation failed");
      const { error } = await supabase.from("documents").insert({ user_id: user.id, title: title || `${kind} — ${new Date().toLocaleDateString()}`, kind, prompt, content: json.content });
      if (error) throw error;
      toast.success("Document generated");
      onSaved();
    } catch (e) { toast.error((e as Error).message); }
    finally { setBusy(false); }
  };
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>Generate a document</DialogTitle></DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div><Label>Type</Label>
          <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={kind} onChange={(e) => setKind(e.target.value)}>
            {KINDS.map((k) => <option key={k.id} value={k.id}>{k.label}</option>)}
          </select>
        </div>
        <div><Label>Title (optional)</Label><Input value={title} onChange={(e) => setTitle(e.target.value)} /></div>
        <div><Label>Context / prompt</Label><Textarea rows={5} required value={prompt} onChange={(e) => setPrompt(e.target.value)} placeholder="Describe your business, project, or the details this document should include." /></div>
        <DialogFooter><Button type="submit" disabled={busy} className="gradient-brand text-white">{busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Sparkles className="mr-2 h-4 w-4" />}Generate</Button></DialogFooter>
      </form>
    </DialogContent>
  );
}
