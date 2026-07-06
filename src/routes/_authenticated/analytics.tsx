import { createFileRoute } from "@tanstack/react-router";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { useQuery } from "@tanstack/react-query";
import { PageHeader, PageShell } from "@/components/page";
import { Card } from "@/components/ui/card";
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, BarChart, Bar, PieChart, Pie, Cell, Legend } from "recharts";
import { useMemo } from "react";

export const Route = createFileRoute("/_authenticated/analytics")({
  head: () => ({ meta: [{ title: "Analytics — Nexora" }] }),
  component: Analytics,
});

const PIE_COLORS = ["oklch(0.53 0.24 275)", "oklch(0.73 0.14 210)", "oklch(0.68 0.17 155)", "oklch(0.78 0.16 75)", "oklch(0.62 0.24 27)"];

function Analytics() {
  const { user } = useAuth(); const uid = user?.id;
  const { data: income = [] } = useQuery({ queryKey: ["a-income", uid], enabled: !!uid, queryFn: async () => (await supabase.from("income_entries").select("*").eq("user_id", uid!)).data ?? [] });
  const { data: expenses = [] } = useQuery({ queryKey: ["a-exp", uid], enabled: !!uid, queryFn: async () => (await supabase.from("expenses").select("*").eq("user_id", uid!)).data ?? [] });
  const { data: customers = [] } = useQuery({ queryKey: ["a-cust", uid], enabled: !!uid, queryFn: async () => (await supabase.from("customers").select("*").eq("user_id", uid!)).data ?? [] });
  const { data: deals = [] } = useQuery({ queryKey: ["a-deals", uid], enabled: !!uid, queryFn: async () => (await supabase.from("deals").select("*").eq("user_id", uid!)).data ?? [] });

  const trend = useMemo(() => {
    const map: Record<string, { m: string; revenue: number; expense: number }> = {};
    const now = new Date();
    for (let i = 11; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const k = d.toLocaleString("en", { month: "short" });
      map[k] = { m: k, revenue: 0, expense: 0 };
    }
    income.forEach((r) => { const k = new Date(r.received_on).toLocaleString("en", { month: "short" }); if (map[k]) map[k].revenue += Number(r.amount || 0); });
    expenses.forEach((r) => { const k = new Date(r.spent_on).toLocaleString("en", { month: "short" }); if (map[k]) map[k].expense += Number(r.amount || 0); });
    return Object.values(map);
  }, [income, expenses]);

  const byCategory = useMemo(() => {
    const map: Record<string, number> = {};
    expenses.forEach((e) => { map[e.category || "other"] = (map[e.category || "other"] || 0) + Number(e.amount || 0); });
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [expenses]);

  const dealPipeline = useMemo(() => {
    const map: Record<string, number> = {};
    deals.forEach((d) => { map[d.stage] = (map[d.stage] || 0) + Number(d.value || 0); });
    return Object.entries(map).map(([stage, value]) => ({ stage, value }));
  }, [deals]);

  return (
    <PageShell>
      <PageHeader title="Analytics" description="Insights across revenue, customers and growth." />
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-4">
        {[
          { l: "Total revenue", v: `$${income.reduce((s, r) => s + Number(r.amount || 0), 0).toLocaleString()}` },
          { l: "Total expenses", v: `$${expenses.reduce((s, r) => s + Number(r.amount || 0), 0).toLocaleString()}` },
          { l: "Customers", v: customers.length.toString() },
          { l: "Open deals", v: deals.filter((d) => !["won","lost"].includes(d.stage)).length.toString() },
        ].map((k) => (
          <Card key={k.l} className="p-5"><div className="text-xs uppercase tracking-wide text-muted-foreground">{k.l}</div><div className="mt-2 text-2xl font-bold">{k.v}</div></Card>
        ))}
      </div>

      <Card className="p-5">
        <h2 className="mb-3 font-semibold">Revenue vs Expense · 12 months</h2>
        <div className="h-72">
          <ResponsiveContainer>
            <LineChart data={trend}>
              <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.08} />
              <XAxis dataKey="m" fontSize={12} tickLine={false} axisLine={false} />
              <YAxis fontSize={12} tickLine={false} axisLine={false} width={40} />
              <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
              <Legend />
              <Line type="monotone" dataKey="revenue" stroke="oklch(0.53 0.24 275)" strokeWidth={2} dot={false} />
              <Line type="monotone" dataKey="expense" stroke="oklch(0.73 0.14 210)" strokeWidth={2} dot={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Expenses by category</h2>
          <div className="h-64">
            {byCategory.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No expenses yet.</div>
            ) : (
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={byCategory} dataKey="value" nameKey="name" innerRadius={50} outerRadius={90}>
                    {byCategory.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                  </Pie>
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
        <Card className="p-5">
          <h2 className="mb-3 font-semibold">Deal pipeline value</h2>
          <div className="h-64">
            {dealPipeline.length === 0 ? (
              <div className="flex h-full items-center justify-center text-sm text-muted-foreground">No deals yet.</div>
            ) : (
              <ResponsiveContainer>
                <BarChart data={dealPipeline}>
                  <CartesianGrid strokeDasharray="3 3" stroke="currentColor" strokeOpacity={0.08} />
                  <XAxis dataKey="stage" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis fontSize={12} tickLine={false} axisLine={false} width={40} />
                  <Tooltip contentStyle={{ background: "var(--card)", border: "1px solid var(--border)", borderRadius: 8, fontSize: 12 }} />
                  <Bar dataKey="value" fill="oklch(0.53 0.24 275)" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>
    </PageShell>
  );
}
