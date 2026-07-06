import { createFileRoute } from "@tanstack/react-router";
import { useAuth } from "@/components/auth-provider";
import { PageHeader, PageShell, EmptyState } from "@/components/page";
import { Card } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { UsersRound, Mail } from "lucide-react";
import { toast } from "sonner";

export const Route = createFileRoute("/_authenticated/team")({
  head: () => ({ meta: [{ title: "Team — Nexora" }] }),
  component: Team,
});

function Team() {
  const { user, profile } = useAuth();
  const initials = (profile?.full_name || user?.email || "U").split(/\s+/).map((s) => s[0]).join("").slice(0, 2).toUpperCase();
  return (
    <PageShell>
      <PageHeader title="Team" description="Invite teammates and manage roles." actions={
        <Button className="gradient-brand text-white" onClick={() => toast.info("Team invites open on the Pro plan. Upgrade in Settings.")}>
          <Mail className="mr-2 h-4 w-4" />Invite member
        </Button>
      } />
      <Card className="p-5">
        <div className="mb-3 text-sm font-semibold uppercase tracking-wide text-muted-foreground">Members</div>
        <div className="flex items-center gap-3 rounded-lg border border-border p-3">
          <Avatar className="h-10 w-10"><AvatarFallback className="gradient-brand text-white text-xs font-semibold">{initials}</AvatarFallback></Avatar>
          <div className="min-w-0 flex-1">
            <div className="font-medium">{profile?.full_name || user?.email}</div>
            <div className="text-xs text-muted-foreground">{user?.email}</div>
          </div>
          <span className="rounded-full bg-primary/10 px-2 py-0.5 text-[10px] font-medium text-primary uppercase">Owner</span>
        </div>
      </Card>
      <EmptyState icon={<UsersRound className="h-5 w-5" />} title="Team collaboration coming with Pro" description="Upgrade to invite teammates, assign roles and share workspaces." />
    </PageShell>
  );
}
