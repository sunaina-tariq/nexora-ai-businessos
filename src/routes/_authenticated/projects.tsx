import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { PageHeader, PageShell, EmptyState } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, KanbanSquare, Trash2, Pencil } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/projects")({
  head: () => ({ meta: [{ title: "Projects — Nexora" }] }),
  component: Projects,
});

type Task = { id: string; title: string; description: string | null; status: string; priority: string; due_date: string | null };
const COLUMNS = [
  { id: "todo", label: "To do" },
  { id: "in_progress", label: "In progress" },
  { id: "review", label: "Review" },
  { id: "done", label: "Done" },
];

function Projects() {
  const { user } = useAuth();
  const uid = user?.id;
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);

  const { data = [] } = useQuery({
    queryKey: ["tasks", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("tasks").select("*").eq("user_id", uid!).order("created_at", { ascending: false });
      return (data as Task[]) ?? [];
    },
  });

  const move = async (id: string, status: string) => {
    await supabase.from("tasks").update({ status, completed_at: status === "done" ? new Date().toISOString() : null }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["tasks", uid] });
  };
  const remove = async (id: string) => {
    await supabase.from("tasks").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["tasks", uid] });
  };

  return (
    <PageShell>
      <PageHeader
        title="Projects & Tasks"
        description="Kanban board for everything you're shipping."
        actions={
          <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
            <DialogTrigger asChild><Button className="gradient-brand text-white"><Plus className="mr-2 h-4 w-4" />New task</Button></DialogTrigger>
            <TaskDialog initial={editing} onSaved={() => { setOpen(false); setEditing(null); qc.invalidateQueries({ queryKey: ["tasks", uid] }); }} />
          </Dialog>
        }
      />
      {data.length === 0 ? (
        <EmptyState icon={<KanbanSquare className="h-5 w-5" />} title="No tasks yet" description="Create your first task to get organized." action={<Button className="gradient-brand text-white" onClick={() => setOpen(true)}><Plus className="mr-2 h-4 w-4" />New task</Button>} />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-4">
          {COLUMNS.map((col) => {
            const items = data.filter((t) => t.status === col.id);
            return (
              <Card key={col.id} className="p-3">
                <div className="mb-3 flex items-center justify-between">
                  <div className="font-semibold text-sm">{col.label}</div>
                  <span className="rounded-full bg-muted px-2 py-0.5 text-[10px] text-muted-foreground">{items.length}</span>
                </div>
                <div className="space-y-2">
                  {items.map((t) => (
                    <div key={t.id} className="rounded-lg border border-border p-3 hover:border-primary transition-colors">
                      <div className="text-sm font-medium">{t.title}</div>
                      {t.description && <div className="mt-1 text-xs text-muted-foreground line-clamp-2">{t.description}</div>}
                      <div className="mt-2 flex items-center justify-between">
                        <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase ${t.priority === "high" ? "bg-destructive/10 text-destructive" : t.priority === "low" ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"}`}>{t.priority}</span>
                        {t.due_date && <span className="text-[10px] text-muted-foreground">{new Date(t.due_date).toLocaleDateString()}</span>}
                      </div>
                      <div className="mt-2 flex items-center gap-1">
                        <select className="flex-1 rounded border border-input bg-background px-1 py-0.5 text-[10px]" value={t.status} onChange={(e) => move(t.id, e.target.value)}>
                          {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
                        </select>
                        <button onClick={() => { setEditing(t); setOpen(true); }}><Pencil className="h-3 w-3" /></button>
                        <button onClick={() => remove(t.id)}><Trash2 className="h-3 w-3 text-destructive" /></button>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </PageShell>
  );
}

function TaskDialog({ initial, onSaved }: { initial: Task | null; onSaved: () => void }) {
  const { user } = useAuth();
  const [form, setForm] = useState({
    title: initial?.title ?? "",
    description: initial?.description ?? "",
    status: initial?.status ?? "todo",
    priority: initial?.priority ?? "medium",
    due_date: initial?.due_date ?? "",
  });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return;
    const payload = {
      title: form.title,
      description: form.description || null,
      status: form.status,
      priority: form.priority,
      due_date: form.due_date || null,
      user_id: user.id,
    };
    const q = initial ? supabase.from("tasks").update(payload).eq("id", initial.id) : supabase.from("tasks").insert(payload);
    const { error } = await q;
    if (error) return toast.error(error.message);
    toast.success(initial ? "Task updated" : "Task added");
    onSaved();
  };
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{initial ? "Edit task" : "New task"}</DialogTitle></DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div><Label>Title</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div><Label>Description</Label><Textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} /></div>
        <div className="grid grid-cols-3 gap-3">
          <div><Label>Status</Label>
            <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              {COLUMNS.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
          <div><Label>Priority</Label>
            <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
              <option value="low">Low</option><option value="medium">Medium</option><option value="high">High</option>
            </select>
          </div>
          <div><Label>Due date</Label><Input type="date" value={form.due_date ?? ""} onChange={(e) => setForm({ ...form, due_date: e.target.value })} /></div>
        </div>
        <DialogFooter><Button type="submit" className="gradient-brand text-white">{initial ? "Save" : "Create"}</Button></DialogFooter>
      </form>
    </DialogContent>
  );
}
