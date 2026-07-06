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
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Plus, Users, Search, Trash2, Pencil, Mail, Phone, Building2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/crm")({
  head: () => ({ meta: [{ title: "CRM — Nexora" }] }),
  component: CRM,
});

type Customer = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  status: string;
  tags: string[] | null;
  notes: string | null;
  total_value: number | null;
};
type Lead = {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  company: string | null;
  source: string | null;
  status: string;
  estimated_value: number | null;
  notes: string | null;
};

function CRM() {
  return (
    <PageShell>
      <PageHeader title="CRM" description="Customers, leads, and deals — all in one place." />
      <Tabs defaultValue="customers">
        <TabsList>
          <TabsTrigger value="customers">Customers</TabsTrigger>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="deals">Deals</TabsTrigger>
        </TabsList>
        <TabsContent value="customers" className="mt-4">
          <CustomersTab />
        </TabsContent>
        <TabsContent value="leads" className="mt-4">
          <LeadsTab />
        </TabsContent>
        <TabsContent value="deals" className="mt-4">
          <DealsTab />
        </TabsContent>
      </Tabs>
    </PageShell>
  );
}

function CustomersTab() {
  const { user } = useAuth();
  const uid = user?.id;
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Customer | null>(null);

  const { data = [] } = useQuery({
    queryKey: ["customers", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("customers").select("*").eq("user_id", uid!).order("created_at", { ascending: false });
      return (data as Customer[]) ?? [];
    },
  });

  const filtered = data.filter(
    (c) =>
      !q ||
      c.name.toLowerCase().includes(q.toLowerCase()) ||
      (c.email ?? "").toLowerCase().includes(q.toLowerCase()) ||
      (c.company ?? "").toLowerCase().includes(q.toLowerCase())
  );

  const remove = async (id: string) => {
    await supabase.from("customers").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["customers", uid] });
    toast.success("Customer removed");
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search customers…" className="pl-9" />
        </div>
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild>
            <Button className="gradient-brand text-white">
              <Plus className="mr-2 h-4 w-4" /> Add customer
            </Button>
          </DialogTrigger>
          <CustomerDialog
            initial={editing}
            onSaved={() => { setOpen(false); setEditing(null); qc.invalidateQueries({ queryKey: ["customers", uid] }); }}
          />
        </Dialog>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="h-5 w-5" />}
          title={data.length === 0 ? "No customers yet" : "No results"}
          description={data.length === 0 ? "Add your first customer to start tracking relationships." : "Try a different search."}
          action={data.length === 0 && (
            <Button className="gradient-brand text-white" onClick={() => setOpen(true)}>
              <Plus className="mr-2 h-4 w-4" /> Add customer
            </Button>
          )}
        />
      ) : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
          {filtered.map((c) => (
            <Card key={c.id} className="p-4">
              <div className="flex items-start justify-between">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <div className="flex h-9 w-9 items-center justify-center rounded-full gradient-brand text-sm font-semibold text-white">
                      {c.name.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase()}
                    </div>
                    <div className="min-w-0">
                      <div className="truncate font-medium">{c.name}</div>
                      {c.company && <div className="truncate text-xs text-muted-foreground"><Building2 className="mr-1 inline h-3 w-3" />{c.company}</div>}
                    </div>
                  </div>
                </div>
                <div className="flex gap-1">
                  <Button size="icon" variant="ghost" onClick={() => { setEditing(c); setOpen(true); }}>
                    <Pencil className="h-3.5 w-3.5" />
                  </Button>
                  <Button size="icon" variant="ghost" onClick={() => remove(c.id)}>
                    <Trash2 className="h-3.5 w-3.5 text-destructive" />
                  </Button>
                </div>
              </div>
              <div className="mt-3 space-y-1 text-xs text-muted-foreground">
                {c.email && <div className="flex items-center gap-2"><Mail className="h-3 w-3" />{c.email}</div>}
                {c.phone && <div className="flex items-center gap-2"><Phone className="h-3 w-3" />{c.phone}</div>}
              </div>
              <div className="mt-3 flex items-center justify-between">
                <Badge variant="secondary">{c.status}</Badge>
                <span className="text-sm font-semibold">${Number(c.total_value ?? 0).toLocaleString()}</span>
              </div>
              {c.tags && c.tags.length > 0 && (
                <div className="mt-2 flex flex-wrap gap-1">
                  {c.tags.map((t) => <Badge key={t} variant="outline" className="text-[10px]">{t}</Badge>)}
                </div>
              )}
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}

function CustomerDialog({ initial, onSaved }: { initial: Customer | null; onSaved: () => void }) {
  const { user } = useAuth();
  const [form, setForm] = useState<Partial<Customer>>({
    name: initial?.name ?? "",
    email: initial?.email ?? "",
    phone: initial?.phone ?? "",
    company: initial?.company ?? "",
    status: initial?.status ?? "active",
    notes: initial?.notes ?? "",
    total_value: initial?.total_value ?? 0,
    tags: initial?.tags ?? [],
  });
  const [tagInput, setTagInput] = useState((initial?.tags ?? []).join(", "));
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setBusy(true);
    const payload = {
      name: form.name ?? "",
      email: form.email ?? null,
      phone: form.phone ?? null,
      company: form.company ?? null,
      status: form.status ?? "active",
      notes: form.notes ?? null,
      user_id: user.id,
      tags: tagInput.split(",").map((s) => s.trim()).filter(Boolean),
      total_value: Number(form.total_value ?? 0),
    };
    const q = initial
      ? supabase.from("customers").update(payload).eq("id", initial.id)
      : supabase.from("customers").insert(payload);
    const { error } = await q;
    setBusy(false);
    if (error) return toast.error(error.message);
    toast.success(initial ? "Customer updated" : "Customer added");
    await supabase.from("activity_log").insert({
      user_id: user.id, entity_type: "customer",
      action: initial ? "Updated customer" : "Created customer",
      entity_label: form.name || "",
    });
    onSaved();
  };

  return (
    <DialogContent className="max-w-lg">
      <DialogHeader>
        <DialogTitle>{initial ? "Edit customer" : "New customer"}</DialogTitle>
      </DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Name</Label><Input required value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Company</Label><Input value={form.company ?? ""} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
          <div><Label>Email</Label><Input type="email" value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><Label>Phone</Label><Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><Label>Status</Label>
            <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={form.status ?? "active"} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="active">Active</option><option value="prospect">Prospect</option><option value="churned">Churned</option>
            </select>
          </div>
          <div><Label>Total value ($)</Label><Input type="number" step="0.01" value={form.total_value ?? 0} onChange={(e) => setForm({ ...form, total_value: Number(e.target.value) })} /></div>
        </div>
        <div><Label>Tags (comma-separated)</Label><Input value={tagInput} onChange={(e) => setTagInput(e.target.value)} placeholder="vip, monthly, enterprise" /></div>
        <div><Label>Notes</Label><Textarea rows={3} value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
        <DialogFooter>
          <Button type="submit" disabled={busy} className="gradient-brand text-white">{initial ? "Save" : "Create"}</Button>
        </DialogFooter>
      </form>
    </DialogContent>
  );
}

function LeadsTab() {
  const { user } = useAuth();
  const uid = user?.id;
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);

  const { data = [] } = useQuery({
    queryKey: ["leads", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("leads").select("*").eq("user_id", uid!).order("created_at", { ascending: false });
      return (data as Lead[]) ?? [];
    },
  });

  const remove = async (id: string) => { await supabase.from("leads").delete().eq("id", id); qc.invalidateQueries({ queryKey: ["leads", uid] }); };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={(o) => { setOpen(o); if (!o) setEditing(null); }}>
          <DialogTrigger asChild><Button className="gradient-brand text-white"><Plus className="mr-2 h-4 w-4" />Add lead</Button></DialogTrigger>
          <LeadDialog initial={editing} onSaved={() => { setOpen(false); setEditing(null); qc.invalidateQueries({ queryKey: ["leads", uid] }); }} />
        </Dialog>
      </div>
      {data.length === 0 ? (
        <EmptyState icon={<Users className="h-5 w-5" />} title="No leads yet" description="Track incoming prospects as they come in." />
      ) : (
        <Card>
          <table className="w-full text-sm">
            <thead className="text-xs text-muted-foreground">
              <tr className="border-b border-border"><th className="p-3 text-left">Name</th><th className="p-3 text-left">Company</th><th className="p-3 text-left">Source</th><th className="p-3 text-left">Status</th><th className="p-3 text-right">Value</th><th className="p-3"></th></tr>
            </thead>
            <tbody>
              {data.map((l) => (
                <tr key={l.id} className="border-b border-border/60">
                  <td className="p-3 font-medium">{l.name}</td>
                  <td className="p-3">{l.company}</td>
                  <td className="p-3">{l.source}</td>
                  <td className="p-3"><Badge variant="secondary">{l.status}</Badge></td>
                  <td className="p-3 text-right">${Number(l.estimated_value ?? 0).toLocaleString()}</td>
                  <td className="p-3 text-right">
                    <Button size="icon" variant="ghost" onClick={() => { setEditing(l); setOpen(true); }}><Pencil className="h-3.5 w-3.5" /></Button>
                    <Button size="icon" variant="ghost" onClick={() => remove(l.id)}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      )}
    </div>
  );
}

function LeadDialog({ initial, onSaved }: { initial: Lead | null; onSaved: () => void }) {
  const { user } = useAuth();
  const [form, setForm] = useState<Partial<Lead>>({
    name: initial?.name ?? "", email: initial?.email ?? "", phone: initial?.phone ?? "",
    company: initial?.company ?? "", source: initial?.source ?? "website",
    status: initial?.status ?? "new", estimated_value: initial?.estimated_value ?? 0,
    notes: initial?.notes ?? "",
  });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return;
    const payload = {
      name: form.name ?? "",
      email: form.email ?? null,
      phone: form.phone ?? null,
      company: form.company ?? null,
      source: form.source ?? null,
      status: form.status ?? "new",
      notes: form.notes ?? null,
      user_id: user.id,
      estimated_value: Number(form.estimated_value ?? 0),
    };
    const q = initial ? supabase.from("leads").update(payload).eq("id", initial.id) : supabase.from("leads").insert(payload);
    const { error } = await q;
    if (error) return toast.error(error.message);
    toast.success(initial ? "Lead updated" : "Lead added");
    onSaved();
  };
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>{initial ? "Edit lead" : "New lead"}</DialogTitle></DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div className="grid grid-cols-2 gap-3">
          <div><Label>Name</Label><Input required value={form.name ?? ""} onChange={(e) => setForm({ ...form, name: e.target.value })} /></div>
          <div><Label>Company</Label><Input value={form.company ?? ""} onChange={(e) => setForm({ ...form, company: e.target.value })} /></div>
          <div><Label>Email</Label><Input type="email" value={form.email ?? ""} onChange={(e) => setForm({ ...form, email: e.target.value })} /></div>
          <div><Label>Phone</Label><Input value={form.phone ?? ""} onChange={(e) => setForm({ ...form, phone: e.target.value })} /></div>
          <div><Label>Source</Label><Input value={form.source ?? ""} onChange={(e) => setForm({ ...form, source: e.target.value })} /></div>
          <div><Label>Status</Label>
            <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={form.status ?? "new"} onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="new">New</option><option value="contacted">Contacted</option><option value="qualified">Qualified</option><option value="lost">Lost</option>
            </select>
          </div>
          <div className="col-span-2"><Label>Estimated value ($)</Label><Input type="number" step="0.01" value={form.estimated_value ?? 0} onChange={(e) => setForm({ ...form, estimated_value: Number(e.target.value) })} /></div>
        </div>
        <div><Label>Notes</Label><Textarea rows={3} value={form.notes ?? ""} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></div>
        <DialogFooter><Button type="submit" className="gradient-brand text-white">{initial ? "Save" : "Create"}</Button></DialogFooter>
      </form>
    </DialogContent>
  );
}

type Deal = { id: string; title: string; stage: string; value: number | null; probability: number | null; customer_id: string | null };

const STAGES = ["lead", "qualified", "proposal", "negotiation", "won", "lost"];

function DealsTab() {
  const { user } = useAuth();
  const uid = user?.id;
  const qc = useQueryClient();
  const [open, setOpen] = useState(false);

  const { data = [] } = useQuery({
    queryKey: ["deals", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("deals").select("*").eq("user_id", uid!).order("created_at", { ascending: false });
      return (data as Deal[]) ?? [];
    },
  });

  const moveStage = async (id: string, stage: string) => {
    await supabase.from("deals").update({ stage }).eq("id", id);
    qc.invalidateQueries({ queryKey: ["deals", uid] });
  };
  const remove = async (id: string) => {
    await supabase.from("deals").delete().eq("id", id);
    qc.invalidateQueries({ queryKey: ["deals", uid] });
  };

  return (
    <div className="space-y-4">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gradient-brand text-white"><Plus className="mr-2 h-4 w-4" />Add deal</Button></DialogTrigger>
          <DealDialog onSaved={() => { setOpen(false); qc.invalidateQueries({ queryKey: ["deals", uid] }); }} />
        </Dialog>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-6">
        {STAGES.map((s) => {
          const dealsInStage = data.filter((d) => d.stage === s);
          return (
            <Card key={s} className="p-3">
              <div className="mb-2 flex items-center justify-between">
                <div className="text-xs font-semibold uppercase tracking-wide">{s}</div>
                <div className="text-xs text-muted-foreground">{dealsInStage.length}</div>
              </div>
              <div className="space-y-2">
                {dealsInStage.map((d) => (
                  <div key={d.id} className="rounded-lg border border-border p-2">
                    <div className="text-sm font-medium">{d.title}</div>
                    <div className="mt-1 text-xs text-muted-foreground">${Number(d.value ?? 0).toLocaleString()} · {d.probability}%</div>
                    <div className="mt-2 flex gap-1">
                      <select className="rounded border border-input bg-background px-1 py-0.5 text-[10px]" value={d.stage} onChange={(e) => moveStage(d.id, e.target.value)}>
                        {STAGES.map((st) => <option key={st} value={st}>{st}</option>)}
                      </select>
                      <button onClick={() => remove(d.id)}><Trash2 className="h-3 w-3 text-destructive" /></button>
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function DealDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [form, setForm] = useState({ title: "", stage: "lead", value: 0, probability: 20 });
  const submit = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return;
    const { error } = await supabase.from("deals").insert({ ...form, user_id: user.id });
    if (error) return toast.error(error.message);
    toast.success("Deal added"); onSaved();
  };
  return (
    <DialogContent>
      <DialogHeader><DialogTitle>New deal</DialogTitle></DialogHeader>
      <form onSubmit={submit} className="space-y-3">
        <div><Label>Title</Label><Input required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
        <div className="grid grid-cols-3 gap-3">
          <div><Label>Stage</Label>
            <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value })}>
              {STAGES.map((s) => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>
          <div><Label>Value ($)</Label><Input type="number" step="0.01" value={form.value} onChange={(e) => setForm({ ...form, value: Number(e.target.value) })} /></div>
          <div><Label>Probability</Label><Input type="number" min={0} max={100} value={form.probability} onChange={(e) => setForm({ ...form, probability: Number(e.target.value) })} /></div>
        </div>
        <DialogFooter><Button type="submit" className="gradient-brand text-white">Create</Button></DialogFooter>
      </form>
    </DialogContent>
  );
}
