import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "@tanstack/react-router";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Wallet,
  Activity,
  Sparkles,
  CheckCircle2,
  Calendar,
  ArrowRight,
  Users,
  KanbanSquare,
  FileText,
  Megaphone,
} from "lucide-react";
import { useMemo } from "react";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({ meta: [{ title: "Dashboard — Nexora" }] }),
  component: Dashboard,
});

function fmt(n: number) {
  return new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(n);
}

function Dashboard() {
  const { user, profile } = useAuth();
  const uid = user?.id;

  const { data: income = [] } = useQuery({
    queryKey: ["income", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("income_entries").select("*").eq("user_id", uid!);
      return data ?? [];
    },
  });
  const { data: invoices = [] } = useQuery({
    queryKey: ["invoices", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("invoices").select("*").eq("user_id", uid!);
      return data ?? [];
    },
  });
  const { data: expenses = [] } = useQuery({
    queryKey: ["expenses", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("expenses").select("*").eq("user_id", uid!);
      return data ?? [];
    },
  });
  const { data: tasks = [] } = useQuery({
    queryKey: ["tasks-recent", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase
        .from("tasks")
        .select("*")
        .eq("user_id", uid!)
        .order("due_date", { ascending: true, nullsFirst: false })
        .limit(6);
      return data ?? [];
    },
  });
  const { data: customers = [] } = useQuery({
    queryKey: ["customers-count", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase.from("customers").select("id").eq("user_id", uid!);
      return data ?? [];
    },
  });
  const { data: activity = [] } = useQuery({
    queryKey: ["activity", uid],
    enabled: !!uid,
    queryFn: async () => {
      const { data } = await supabase
        .from("activity_log")
        .select("*")
        .eq("user_id", uid!)
        .order("created_at", { ascending: false })
        .limit(8);
      return data ?? [];
    },
  });

  const totals = useMemo(() => {
    const revenue =
      income.reduce((s, r) => s + Number(r.amount || 0), 0) +
      invoices.filter((i) => i.status === "paid").reduce((s, r) => s + Number(r.total || 0), 0);
    const expense = expenses.reduce((s, r) => s + Number(r.amount || 0), 0);
    const profit = revenue - expense;
    const paid = invoices.filter((i) => i.status === "paid").length;
    const total = invoices.length;
    const collection = total > 0 ? paid / total : 1;
    // simple health score
    const score = Math.max(
      0,
      Math.min(100, Math.round(50 + (profit >= 0 ? 30 : -20) + collection * 20))
    );
    return { revenue, expense, profit, score };
  }, [income, invoices, expenses]);

  const monthly = useMemo(() => {
    const map: Record<string, { m: string; income: number; expense: number }> = {};
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const k = d.toLocaleString("en", { month: "short" });
      map[k] = { m: k, income: 0, expense: 0 };
    }
    const monthKey = (iso: string) =>
      new Date(iso).toLocaleString("en", { month: "short" });
    income.forEach((r) => {
      const k = monthKey(r.received_on);
      if (map[k]) map[k].income += Number(r.amount || 0);
    });
    invoices
      .filter((i) => i.status === "paid")
      .forEach((r) => {
        const k = monthKey(r.issue_date);
        if (map[k]) map[k].income += Number(r.total || 0);
      });
    expenses.forEach((r) => {
      const k = monthKey(r.spent_on);
      if (map[k]) map[k].expense += Number(r.amount || 0);
    });
    return Object.values(map);
  }, [income, invoices, expenses]);

  const kpis = [
    { l: "Revenue", v: fmt(totals.revenue), icon: DollarSign, delta: "+", tone: "text-success" },
    { l: "Expenses", v: fmt(totals.expense), icon: Wallet, delta: "-", tone: "text-warning" },
    { l: "Profit", v: fmt(totals.profit), icon: TrendingUp, delta: totals.profit >= 0 ? "+" : "-", tone: totals.profit >= 0 ? "text-success" : "text-destructive" },
    { l: "Business Health", v: `${totals.score} / 100`, icon: Activity, delta: totals.score >= 70 ? "Great" : totals.score >= 40 ? "OK" : "Focus", tone: "text-primary" },
  ];

  const firstName = profile?.full_name?.split(" ")[0] || "there";

  return (
    <div className="mx-auto max-w-7xl p-6 lg:p-8 space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            Welcome back, <span className="gradient-text">{firstName}</span>
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Here's what's happening across your business today.
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/assistant">
            <Button variant="outline"><Sparkles className="mr-2 h-4 w-4" /> Ask AI</Button>
          </Link>
          <Link to="/finance">
            <Button className="gradient-brand text-white">
              New invoice <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </Link>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <Card key={k.l} className="p-5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{k.l}</span>
              <k.icon className="h-4 w-4 text-muted-foreground" />
            </div>
            <div className="mt-2 text-2xl font-bold tracking-tight">{k.v}</div>
            <div className={`mt-1 text-xs font-medium ${k.tone}`}>{k.delta}</div>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2 p-5">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="font-semibold">Cash flow</h2>
              <p className="text-xs text-muted-foreground">Last 6 months</p>
            </div>
          </div>
          <div className="h-64">
            <ResponsiveContainer>
              <AreaChart data={monthly}>
                <defs>
                  <linearGradient id="gi" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.66 0.2 275)" stopOpacity={0.4} />
                    <stop offset="100%" stopColor="oklch(0.66 0.2 275)" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="ge" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="oklch(0.78 0.14 210)" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="oklch(0.78 0.14 210)" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.08} />
                <XAxis dataKey="m" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} width={40} />
                <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="income" stroke="oklch(0.66 0.2 275)" fill="url(#gi)" strokeWidth={2} />
                <Area type="monotone" dataKey="expense" stroke="oklch(0.78 0.14 210)" fill="url(#ge)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-primary" />
            <h2 className="font-semibold">AI suggestions</h2>
          </div>
          <ul className="space-y-3 text-sm">
            {totals.profit < 0 && (
              <li className="rounded-lg border border-warning/40 bg-warning/10 p-3">
                Your expenses exceed revenue this period. Ask the assistant to identify categories to cut.
              </li>
            )}
            {invoices.filter((i) => i.status === "draft").length > 0 && (
              <li className="rounded-lg border border-primary/30 bg-primary/5 p-3">
                You have {invoices.filter((i) => i.status === "draft").length} draft invoice(s) not yet sent.
              </li>
            )}
            {customers.length === 0 && (
              <li className="rounded-lg border border-border p-3">
                Add your first customer to unlock CRM insights.
              </li>
            )}
            {tasks.length > 0 && (
              <li className="rounded-lg border border-border p-3">
                {tasks.filter((t) => t.status !== "done").length} open task(s) — jump to the board to move them.
              </li>
            )}
            <li className="rounded-lg border border-border p-3">
              <Link to="/assistant" className="text-primary hover:underline">
                Chat with your AI Chief of Staff →
              </Link>
            </li>
          </ul>
        </Card>
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Upcoming tasks</h2>
            <Link to="/projects" className="text-xs text-primary hover:underline">See all</Link>
          </div>
          {tasks.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              No tasks yet.
              <div className="mt-2">
                <Link to="/projects"><Button size="sm" variant="outline">Create a task</Button></Link>
              </div>
            </div>
          ) : (
            <ul className="space-y-2">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-center gap-3 rounded-lg border border-border/60 p-2.5">
                  <CheckCircle2 className={`h-4 w-4 ${t.status === "done" ? "text-success" : "text-muted-foreground"}`} />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{t.title}</div>
                    <div className="text-xs text-muted-foreground">{t.due_date ? new Date(t.due_date).toLocaleDateString() : "No due date"}</div>
                  </div>
                  <span className={`rounded-full px-2 py-0.5 text-[10px] uppercase ${t.priority === "high" ? "bg-destructive/10 text-destructive" : t.priority === "low" ? "bg-muted text-muted-foreground" : "bg-primary/10 text-primary"}`}>{t.priority}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Recent activity</h2>
          </div>
          {activity.length === 0 ? (
            <div className="rounded-lg border border-dashed p-6 text-center text-sm text-muted-foreground">
              Activity will appear here as you use Nexora.
            </div>
          ) : (
            <ul className="space-y-2 text-sm">
              {activity.map((a) => (
                <li key={a.id} className="flex items-start gap-2">
                  <span className="mt-1.5 h-1.5 w-1.5 rounded-full bg-primary" />
                  <div>
                    <span className="font-medium">{a.action}</span> {a.entity_label && `— ${a.entity_label}`}
                    <div className="text-xs text-muted-foreground">
                      {new Date(a.created_at).toLocaleString()}
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="p-5">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="font-semibold">Quick actions</h2>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Link to="/crm"><Button variant="outline" className="w-full justify-start"><Users className="mr-2 h-4 w-4" /> Add customer</Button></Link>
            <Link to="/projects"><Button variant="outline" className="w-full justify-start"><KanbanSquare className="mr-2 h-4 w-4" /> New task</Button></Link>
            <Link to="/finance"><Button variant="outline" className="w-full justify-start"><DollarSign className="mr-2 h-4 w-4" /> Log expense</Button></Link>
            <Link to="/marketing"><Button variant="outline" className="w-full justify-start"><Megaphone className="mr-2 h-4 w-4" /> Generate copy</Button></Link>
            <Link to="/documents"><Button variant="outline" className="w-full justify-start"><FileText className="mr-2 h-4 w-4" /> New document</Button></Link>
            <Link to="/analytics"><Button variant="outline" className="w-full justify-start"><Activity className="mr-2 h-4 w-4" /> View reports</Button></Link>
          </div>
        </Card>
      </div>

      <Card className="p-5">
        <div className="mb-3 flex items-center justify-between">
          <div>
            <h2 className="font-semibold flex items-center gap-2"><Calendar className="h-4 w-4" /> Revenue vs expenses</h2>
            <p className="text-xs text-muted-foreground">Monthly comparison</p>
          </div>
        </div>
        <div className="h-56">
          <ResponsiveContainer>
            <BarChart data={monthly}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.08} />
              <XAxis dataKey="m" stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis stroke="currentColor" fontSize={12} tickLine={false} axisLine={false} width={40} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Bar dataKey="income" fill="oklch(0.53 0.24 275)" radius={[6, 6, 0, 0]} />
              <Bar dataKey="expense" fill="oklch(0.73 0.14 210)" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="pt-2 pb-8 text-center text-xs text-muted-foreground">
        <TrendingDown className="mr-1 inline h-3 w-3" />
        All data shown is scoped to your account only.
      </div>
    </div>
  );
}
