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
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, DollarSign, Trash2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/finance")({
  head: () => ({ meta: [{ title: "Finance — Nexora" }] }),
  component: Finance,
});

function Finance() {
  return (
    <PageShell>
      <PageHeader title="Finance" description="Income, expenses, invoices, budgets and cash flow." />
      <Tabs defaultValue="income">
        <TabsList>
          <TabsTrigger value="income">Income</TabsTrigger>
          <TabsTrigger value="expenses">Expenses</TabsTrigger>
          <TabsTrigger value="invoices">Invoices</TabsTrigger>
          <TabsTrigger value="budgets">Budgets</TabsTrigger>
        </TabsList>
        <TabsContent value="income" className="mt-4"><IncomeTab /></TabsContent>
        <TabsContent value="expenses" className="mt-4"><ExpensesTab /></TabsContent>
        <TabsContent value="invoices" className="mt-4"><InvoicesTab /></TabsContent>
        <TabsContent value="budgets" className="mt-4"><BudgetsTab /></TabsContent>
      </Tabs>
    </PageShell>
  );
}

function IncomeTab() {
  const { user } = useAuth(); const uid = user?.id; const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data = [] } = useQuery({ queryKey: ["income", uid], enabled: !!uid,
    queryFn: async () => { const { data } = await supabase.from("income_entries").select("*").eq("user_id", uid!).order("received_on", { ascending: false }); return data ?? []; } });
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gradient-brand text-white"><Plus className="mr-2 h-4 w-4" />Add income</Button></DialogTrigger>
          <IncomeDialog onSaved={() => { setOpen(false); qc.invalidateQueries({ queryKey: ["income", uid] }); }} />
        </Dialog>
      </div>
      {data.length === 0 ? <EmptyState icon={<DollarSign className="h-5 w-5" />} title="No income logged" description="Track every dollar coming in." /> : (
        <Card><table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground"><tr className="border-b border-border"><th className="p-3 text-left">Source</th><th className="p-3 text-left">Date</th><th className="p-3 text-right">Amount</th><th></th></tr></thead>
          <tbody>{data.map((r) => (<tr key={r.id} className="border-b border-border/60"><td className="p-3">{r.source}</td><td className="p-3">{new Date(r.received_on).toLocaleDateString()}</td><td className="p-3 text-right font-medium">${Number(r.amount).toLocaleString()}</td><td className="p-3 text-right"><Button size="icon" variant="ghost" onClick={async () => { await supabase.from("income_entries").delete().eq("id", r.id); qc.invalidateQueries({ queryKey: ["income", uid] }); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button></td></tr>))}</tbody>
        </table></Card>
      )}
    </div>
  );
}
function IncomeDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [f, setF] = useState({ source: "", amount: 0, received_on: new Date().toISOString().slice(0, 10), notes: "" });
  return (<DialogContent><DialogHeader><DialogTitle>New income</DialogTitle></DialogHeader>
    <form onSubmit={async (e) => { e.preventDefault(); if (!user) return; const { error } = await supabase.from("income_entries").insert({ ...f, amount: Number(f.amount), user_id: user.id }); if (error) return toast.error(error.message); toast.success("Income added"); onSaved(); }} className="space-y-3">
      <div><Label>Source</Label><Input required value={f.source} onChange={(e) => setF({ ...f, source: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Amount ($)</Label><Input type="number" step="0.01" required value={f.amount} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></div><div><Label>Received on</Label><Input type="date" value={f.received_on} onChange={(e) => setF({ ...f, received_on: e.target.value })} /></div></div>
      <div><Label>Notes</Label><Textarea rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
      <DialogFooter><Button type="submit" className="gradient-brand text-white">Add</Button></DialogFooter>
    </form></DialogContent>);
}

function ExpensesTab() {
  const { user } = useAuth(); const uid = user?.id; const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data = [] } = useQuery({ queryKey: ["expenses", uid], enabled: !!uid,
    queryFn: async () => { const { data } = await supabase.from("expenses").select("*").eq("user_id", uid!).order("spent_on", { ascending: false }); return data ?? []; } });
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gradient-brand text-white"><Plus className="mr-2 h-4 w-4" />Add expense</Button></DialogTrigger>
          <ExpenseDialog onSaved={() => { setOpen(false); qc.invalidateQueries({ queryKey: ["expenses", uid] }); }} />
        </Dialog>
      </div>
      {data.length === 0 ? <EmptyState icon={<DollarSign className="h-5 w-5" />} title="No expenses logged" description="Log expenses to see your true profit." /> : (
        <Card><table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground"><tr className="border-b border-border"><th className="p-3 text-left">Title</th><th className="p-3 text-left">Category</th><th className="p-3 text-left">Date</th><th className="p-3 text-right">Amount</th><th></th></tr></thead>
          <tbody>{data.map((r) => (<tr key={r.id} className="border-b border-border/60"><td className="p-3">{r.title}</td><td className="p-3"><Badge variant="secondary">{r.category}</Badge></td><td className="p-3">{new Date(r.spent_on).toLocaleDateString()}</td><td className="p-3 text-right font-medium">${Number(r.amount).toLocaleString()}</td><td className="p-3 text-right"><Button size="icon" variant="ghost" onClick={async () => { await supabase.from("expenses").delete().eq("id", r.id); qc.invalidateQueries({ queryKey: ["expenses", uid] }); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button></td></tr>))}</tbody>
        </table></Card>
      )}
    </div>
  );
}
function ExpenseDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [f, setF] = useState({ title: "", category: "general", amount: 0, spent_on: new Date().toISOString().slice(0, 10), notes: "" });
  return (<DialogContent><DialogHeader><DialogTitle>New expense</DialogTitle></DialogHeader>
    <form onSubmit={async (e) => { e.preventDefault(); if (!user) return; const { error } = await supabase.from("expenses").insert({ ...f, amount: Number(f.amount), user_id: user.id }); if (error) return toast.error(error.message); toast.success("Expense added"); onSaved(); }} className="space-y-3">
      <div><Label>Title</Label><Input required value={f.title} onChange={(e) => setF({ ...f, title: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Category</Label>
        <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>
          {["general","software","marketing","travel","salaries","office","taxes","other"].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
      </div><div><Label>Amount ($)</Label><Input type="number" step="0.01" required value={f.amount} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></div></div>
      <div><Label>Date</Label><Input type="date" value={f.spent_on} onChange={(e) => setF({ ...f, spent_on: e.target.value })} /></div>
      <div><Label>Notes</Label><Textarea rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
      <DialogFooter><Button type="submit" className="gradient-brand text-white">Add</Button></DialogFooter>
    </form></DialogContent>);
}

function InvoicesTab() {
  const { user } = useAuth(); const uid = user?.id; const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data = [] } = useQuery({ queryKey: ["invoices", uid], enabled: !!uid,
    queryFn: async () => { const { data } = await supabase.from("invoices").select("*").eq("user_id", uid!).order("issue_date", { ascending: false }); return data ?? []; } });
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gradient-brand text-white"><Plus className="mr-2 h-4 w-4" />New invoice</Button></DialogTrigger>
          <InvoiceDialog onSaved={() => { setOpen(false); qc.invalidateQueries({ queryKey: ["invoices", uid] }); }} />
        </Dialog>
      </div>
      {data.length === 0 ? <EmptyState icon={<DollarSign className="h-5 w-5" />} title="No invoices yet" description="Create your first invoice to bill a customer." /> : (
        <Card><table className="w-full text-sm">
          <thead className="text-xs text-muted-foreground"><tr className="border-b border-border"><th className="p-3 text-left">Number</th><th className="p-3 text-left">Status</th><th className="p-3 text-left">Issued</th><th className="p-3 text-left">Due</th><th className="p-3 text-right">Total</th><th></th></tr></thead>
          <tbody>{data.map((r) => (<tr key={r.id} className="border-b border-border/60"><td className="p-3 font-medium">{r.number}</td><td className="p-3"><Badge variant={r.status === "paid" ? "default" : "secondary"}>{r.status}</Badge></td><td className="p-3">{new Date(r.issue_date).toLocaleDateString()}</td><td className="p-3">{r.due_date ? new Date(r.due_date).toLocaleDateString() : "—"}</td><td className="p-3 text-right font-medium">${Number(r.total).toLocaleString()}</td><td className="p-3 text-right"><Button size="sm" variant="ghost" onClick={async () => { const next = r.status === "paid" ? "sent" : "paid"; await supabase.from("invoices").update({ status: next }).eq("id", r.id); qc.invalidateQueries({ queryKey: ["invoices", uid] }); }}>{r.status === "paid" ? "Unmark" : "Mark paid"}</Button><Button size="icon" variant="ghost" onClick={async () => { await supabase.from("invoices").delete().eq("id", r.id); qc.invalidateQueries({ queryKey: ["invoices", uid] }); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button></td></tr>))}</tbody>
        </table></Card>
      )}
    </div>
  );
}
function InvoiceDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [f, setF] = useState({ number: `INV-${Date.now().toString().slice(-6)}`, status: "draft", issue_date: new Date().toISOString().slice(0, 10), due_date: "", subtotal: 0, tax: 0, notes: "" });
  return (<DialogContent><DialogHeader><DialogTitle>New invoice</DialogTitle></DialogHeader>
    <form onSubmit={async (e) => { e.preventDefault(); if (!user) return; const total = Number(f.subtotal) + Number(f.tax); const { error } = await supabase.from("invoices").insert({ ...f, subtotal: Number(f.subtotal), tax: Number(f.tax), total, due_date: f.due_date || null, user_id: user.id }); if (error) return toast.error(error.message); toast.success("Invoice created"); onSaved(); }} className="space-y-3">
      <div className="grid grid-cols-2 gap-3"><div><Label>Number</Label><Input required value={f.number} onChange={(e) => setF({ ...f, number: e.target.value })} /></div><div><Label>Status</Label>
        <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={f.status} onChange={(e) => setF({ ...f, status: e.target.value })}>
          {["draft","sent","paid","overdue"].map((s) => <option key={s} value={s}>{s}</option>)}
        </select>
      </div></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Issue date</Label><Input type="date" value={f.issue_date} onChange={(e) => setF({ ...f, issue_date: e.target.value })} /></div><div><Label>Due date</Label><Input type="date" value={f.due_date} onChange={(e) => setF({ ...f, due_date: e.target.value })} /></div></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Subtotal ($)</Label><Input type="number" step="0.01" value={f.subtotal} onChange={(e) => setF({ ...f, subtotal: Number(e.target.value) })} /></div><div><Label>Tax ($)</Label><Input type="number" step="0.01" value={f.tax} onChange={(e) => setF({ ...f, tax: Number(e.target.value) })} /></div></div>
      <div><Label>Notes</Label><Textarea rows={2} value={f.notes} onChange={(e) => setF({ ...f, notes: e.target.value })} /></div>
      <DialogFooter><Button type="submit" className="gradient-brand text-white">Create</Button></DialogFooter>
    </form></DialogContent>);
}

function BudgetsTab() {
  const { user } = useAuth(); const uid = user?.id; const qc = useQueryClient();
  const [open, setOpen] = useState(false);
  const { data = [] } = useQuery({ queryKey: ["budgets", uid], enabled: !!uid,
    queryFn: async () => { const { data } = await supabase.from("budgets").select("*").eq("user_id", uid!); return data ?? []; } });
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild><Button className="gradient-brand text-white"><Plus className="mr-2 h-4 w-4" />Add budget</Button></DialogTrigger>
          <BudgetDialog onSaved={() => { setOpen(false); qc.invalidateQueries({ queryKey: ["budgets", uid] }); }} />
        </Dialog>
      </div>
      {data.length === 0 ? <EmptyState icon={<DollarSign className="h-5 w-5" />} title="No budgets set" description="Plan spending caps per category." /> : (
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3">{data.map((b) => (<Card key={b.id} className="p-4 flex items-center justify-between"><div><div className="text-sm font-medium">{b.category}</div><div className="text-xs text-muted-foreground">{b.period}</div></div><div className="text-right"><div className="text-lg font-bold">${Number(b.amount).toLocaleString()}</div><Button size="icon" variant="ghost" onClick={async () => { await supabase.from("budgets").delete().eq("id", b.id); qc.invalidateQueries({ queryKey: ["budgets", uid] }); }}><Trash2 className="h-3.5 w-3.5 text-destructive" /></Button></div></Card>))}</div>
      )}
    </div>
  );
}
function BudgetDialog({ onSaved }: { onSaved: () => void }) {
  const { user } = useAuth();
  const [f, setF] = useState({ category: "marketing", amount: 0, period: "monthly" });
  return (<DialogContent><DialogHeader><DialogTitle>New budget</DialogTitle></DialogHeader>
    <form onSubmit={async (e) => { e.preventDefault(); if (!user) return; const { error } = await supabase.from("budgets").insert({ ...f, amount: Number(f.amount), user_id: user.id }); if (error) return toast.error(error.message); toast.success("Budget added"); onSaved(); }} className="space-y-3">
      <div><Label>Category</Label><Input required value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })} /></div>
      <div className="grid grid-cols-2 gap-3"><div><Label>Amount ($)</Label><Input type="number" step="0.01" required value={f.amount} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} /></div><div><Label>Period</Label>
        <select className="w-full rounded-md border border-input bg-background px-2 py-2 text-sm" value={f.period} onChange={(e) => setF({ ...f, period: e.target.value })}>
          <option value="weekly">Weekly</option><option value="monthly">Monthly</option><option value="quarterly">Quarterly</option><option value="yearly">Yearly</option>
        </select>
      </div></div>
      <DialogFooter><Button type="submit" className="gradient-brand text-white">Add</Button></DialogFooter>
    </form></DialogContent>);
}
