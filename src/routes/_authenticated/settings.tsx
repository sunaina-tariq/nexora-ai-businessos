import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/components/auth-provider";
import { PageHeader, PageShell } from "@/components/page";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useTheme } from "@/components/theme-provider";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/settings")({
  head: () => ({ meta: [{ title: "Settings — Nexora" }] }),
  component: Settings,
});

function Settings() {
  return (
    <PageShell>
      <PageHeader title="Settings" description="Manage your profile, company, security and preferences." />
      <Tabs defaultValue="profile">
        <TabsList>
          <TabsTrigger value="profile">Profile</TabsTrigger>
          <TabsTrigger value="company">Company</TabsTrigger>
          <TabsTrigger value="theme">Appearance</TabsTrigger>
          <TabsTrigger value="security">Security</TabsTrigger>
        </TabsList>
        <TabsContent value="profile" className="mt-4"><ProfileTab /></TabsContent>
        <TabsContent value="company" className="mt-4"><CompanyTab /></TabsContent>
        <TabsContent value="theme" className="mt-4"><ThemeTab /></TabsContent>
        <TabsContent value="security" className="mt-4"><SecurityTab /></TabsContent>
      </Tabs>
    </PageShell>
  );
}

function ProfileTab() {
  const { user, profile, refreshProfile } = useAuth();
  const [full_name, setName] = useState(profile?.full_name ?? "");
  const [role_title, setRole] = useState(profile?.role_title ?? "");
  const [bio, setBio] = useState(profile?.bio ?? "");
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return; setBusy(true);
    const { error } = await supabase.from("profiles").update({ full_name, role_title, bio }).eq("id", user.id);
    setBusy(false); if (error) return toast.error(error.message);
    toast.success("Profile saved"); await refreshProfile();
  };
  return (
    <Card className="p-6">
      <form onSubmit={save} className="max-w-xl space-y-3">
        <div><Label>Email</Label><Input value={user?.email ?? ""} disabled /></div>
        <div><Label>Full name</Label><Input value={full_name} onChange={(e) => setName(e.target.value)} /></div>
        <div><Label>Role / title</Label><Input value={role_title} onChange={(e) => setRole(e.target.value)} placeholder="Founder, Product Manager…" /></div>
        <div><Label>Bio</Label><Textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} /></div>
        <Button type="submit" disabled={busy} className="gradient-brand text-white">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save changes"}</Button>
      </form>
    </Card>
  );
}
function CompanyTab() {
  const { user, profile, refreshProfile } = useAuth();
  const [company_name, setCo] = useState(profile?.company_name ?? "");
  const [company_website, setSite] = useState(profile?.company_website ?? "");
  const [busy, setBusy] = useState(false);
  const save = async (e: React.FormEvent) => {
    e.preventDefault(); if (!user) return; setBusy(true);
    const { error } = await supabase.from("profiles").update({ company_name, company_website }).eq("id", user.id);
    setBusy(false); if (error) return toast.error(error.message);
    toast.success("Company saved"); await refreshProfile();
  };
  return (
    <Card className="p-6">
      <form onSubmit={save} className="max-w-xl space-y-3">
        <div><Label>Company name</Label><Input value={company_name} onChange={(e) => setCo(e.target.value)} /></div>
        <div><Label>Website</Label><Input value={company_website} onChange={(e) => setSite(e.target.value)} placeholder="https://" /></div>
        <Button type="submit" disabled={busy} className="gradient-brand text-white">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save changes"}</Button>
      </form>
    </Card>
  );
}
function ThemeTab() {
  const { theme, setTheme } = useTheme();
  return (
    <Card className="p-6"><div className="max-w-md space-y-3">
      <Label>Theme</Label>
      <div className="grid grid-cols-3 gap-2">
        {(["light","dark","system"] as const).map((t) => (
          <button key={t} onClick={() => setTheme(t)} className={`rounded-lg border p-4 text-sm capitalize transition ${theme === t ? "border-primary bg-primary/10 text-primary" : "border-border hover:border-primary/40"}`}>{t}</button>
        ))}
      </div>
    </div></Card>
  );
}
function SecurityTab() {
  const [pw, setPw] = useState("");
  const [busy, setBusy] = useState(false);
  const change = async (e: React.FormEvent) => {
    e.preventDefault(); if (pw.length < 6) return toast.error("At least 6 characters");
    setBusy(true); const { error } = await supabase.auth.updateUser({ password: pw });
    setBusy(false); if (error) return toast.error(error.message);
    toast.success("Password updated"); setPw("");
  };
  return (
    <Card className="p-6"><form onSubmit={change} className="max-w-md space-y-3">
      <div><Label>New password</Label><Input type="password" required minLength={6} value={pw} onChange={(e) => setPw(e.target.value)} /></div>
      <Button type="submit" disabled={busy} className="gradient-brand text-white">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Update password"}</Button>
    </form></Card>
  );
}
