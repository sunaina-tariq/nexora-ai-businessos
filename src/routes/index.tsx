import { createFileRoute, Link } from "@tanstack/react-router";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { NexoraLogo } from "@/components/nexora-logo";
import { ThemeToggle } from "@/components/theme-toggle";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Sparkles,
  Bot,
  Users,
  KanbanSquare,
  DollarSign,
  BarChart3,
  FileText,
  Megaphone,
  ShieldCheck,
  Zap,
  Check,
  ArrowRight,
  Star,
  Twitter,
  Github,
  Linkedin,
} from "lucide-react";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Nexora AI BusinessOS — Run Smarter. Grow Faster." },
      {
        name: "description",
        content:
          "The AI-powered Business Operating System. CRM, projects, finance, marketing, analytics & an AI assistant that actually understands your business.",
      },
    ],
  }),
  component: Landing,
});

function Nav() {
  return (
    <header className="sticky top-0 z-40 border-b border-border/60 glass">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <NexoraLogo />
        <nav className="hidden items-center gap-8 text-sm text-muted-foreground md:flex">
          <a href="#features" className="hover:text-foreground">Features</a>
          <a href="#demo" className="hover:text-foreground">Product</a>
          <a href="#pricing" className="hover:text-foreground">Pricing</a>
          <a href="#faq" className="hover:text-foreground">FAQ</a>
        </nav>
        <div className="flex items-center gap-2">
          <ThemeToggle />
          <Link to="/auth">
            <Button variant="ghost" size="sm">Sign in</Button>
          </Link>
          <Link to="/auth" search={{ mode: "signup" }}>
            <Button size="sm" className="gradient-brand text-white shadow-lg shadow-primary/20">
              Get started
            </Button>
          </Link>
        </div>
      </div>
    </header>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden">
      <div className="absolute inset-0 hero-glow -z-10" />
      <div className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8 lg:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <div className="mx-auto mb-6 inline-flex items-center gap-2 rounded-full border border-border/60 bg-background/40 px-4 py-1.5 text-xs font-medium backdrop-blur animate-fade-up">
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            Introducing Nexora — your AI Chief of Staff
          </div>
          <h1 className="animate-fade-up text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Run <span className="gradient-text">smarter</span>.
            <br className="hidden sm:block" /> Grow <span className="gradient-text">faster</span>.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl animate-fade-up text-lg text-muted-foreground sm:text-xl">
            Nexora is the AI-powered Business Operating System that unifies CRM, projects,
            finance, marketing and analytics — with a real AI assistant that acts on your data.
          </p>
          <div className="mt-10 flex animate-fade-up flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/auth" search={{ mode: "signup" }}>
              <Button size="lg" className="gradient-brand w-full text-white shadow-xl shadow-primary/30 sm:w-auto">
                Start free — no credit card <ArrowRight className="ml-2 h-4 w-4" />
              </Button>
            </Link>
            <a href="#demo">
              <Button size="lg" variant="outline" className="w-full sm:w-auto">
                See it in action
              </Button>
            </a>
          </div>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-8 gap-y-2 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-primary" /> SOC-ready architecture</span>
            <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-primary" /> Per-user data isolation</span>
            <span className="inline-flex items-center gap-1"><Check className="h-3.5 w-3.5 text-primary" /> Real streaming AI</span>
          </div>
        </div>

        <div className="relative mx-auto mt-20 max-w-6xl animate-fade-up">
          <div className="pointer-events-none absolute inset-x-0 -top-8 -z-10 mx-auto h-72 w-3/4 rounded-full bg-primary/20 blur-3xl" />
          <div className="rounded-2xl border border-border/60 glass p-2 shadow-2xl shadow-primary/10">
            <div className="rounded-xl overflow-hidden bg-gradient-to-br from-card to-muted">
              <DashboardPreview />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function DashboardPreview() {
  return (
    <div className="grid grid-cols-12 gap-3 p-4 sm:p-6" id="demo">
      <aside className="col-span-3 hidden rounded-lg border border-border/40 bg-background/40 p-3 md:block">
        <div className="mb-3 text-xs font-semibold text-muted-foreground">WORKSPACE</div>
        {["Dashboard", "AI Assistant", "CRM", "Projects", "Finance", "Marketing", "Documents"].map(
          (n, i) => (
            <div
              key={n}
              className={`mb-1 flex items-center gap-2 rounded-md px-2 py-1.5 text-sm ${
                i === 0 ? "bg-primary/10 text-primary font-medium" : "text-muted-foreground"
              }`}
            >
              <span className="h-1.5 w-1.5 rounded-full bg-current" /> {n}
            </div>
          )
        )}
      </aside>
      <div className="col-span-12 md:col-span-9 space-y-3">
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { l: "Revenue", v: "$48,231", d: "+12.4%" },
            { l: "Expenses", v: "$12,880", d: "-3.1%" },
            { l: "Profit", v: "$35,351", d: "+18.7%" },
            { l: "Health", v: "92 / 100", d: "Excellent" },
          ].map((k) => (
            <div key={k.l} className="rounded-lg border border-border/40 bg-background/60 p-3">
              <div className="text-xs text-muted-foreground">{k.l}</div>
              <div className="mt-1 text-lg font-semibold">{k.v}</div>
              <div className="text-xs text-primary">{k.d}</div>
            </div>
          ))}
        </div>
        <div className="grid grid-cols-1 gap-3 lg:grid-cols-3">
          <div className="lg:col-span-2 rounded-lg border border-border/40 bg-background/60 p-4">
            <div className="mb-3 flex items-center justify-between text-xs">
              <span className="font-medium">Cash flow</span>
              <span className="text-muted-foreground">Last 30 days</span>
            </div>
            <svg viewBox="0 0 400 120" className="h-32 w-full">
              <defs>
                <linearGradient id="g" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="oklch(0.53 0.24 275)" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="oklch(0.53 0.24 275)" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M0,90 C40,70 60,50 90,55 C130,60 160,30 200,35 C240,40 270,70 310,50 C350,32 380,20 400,25 L400,120 L0,120 Z"
                fill="url(#g)"
              />
              <path
                d="M0,90 C40,70 60,50 90,55 C130,60 160,30 200,35 C240,40 270,70 310,50 C350,32 380,20 400,25"
                fill="none"
                stroke="oklch(0.53 0.24 275)"
                strokeWidth="2.5"
              />
            </svg>
          </div>
          <div className="rounded-lg border border-border/40 bg-background/60 p-4">
            <div className="mb-2 flex items-center gap-2 text-xs font-medium">
              <Bot className="h-3.5 w-3.5 text-primary" /> AI insight
            </div>
            <p className="text-sm">
              Q3 revenue is trending <span className="font-semibold text-primary">+18%</span>{" "}
              vs Q2. Consider expanding your top-performing channel.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}

const FEATURES = [
  { icon: Bot, title: "AI Assistant", body: "A real streaming AI Chief of Staff. Business, marketing, finance and startup mentorship — one chat." },
  { icon: Users, title: "CRM & Sales", body: "Customers, leads, deals and pipelines with tags, timelines and search that actually works." },
  { icon: KanbanSquare, title: "Projects & Tasks", body: "Kanban boards, priorities, deadlines and comments. Ship work with your team." },
  { icon: DollarSign, title: "Finance", body: "Income, expenses, invoices, budgets and cash flow — with instant profit analysis." },
  { icon: Megaphone, title: "Marketing Studio", body: "Generate LinkedIn, Instagram, blogs, emails, ad copy and SEO ideas from one prompt." },
  { icon: FileText, title: "Documents", body: "AI-drafted business plans, proposals, contracts, meeting notes and pitch decks." },
  { icon: BarChart3, title: "Analytics", body: "Revenue, customer and growth analytics with premium charts and exportable reports." },
  { icon: ShieldCheck, title: "Secure by design", body: "Per-user isolation. Every row scoped to you via row-level security. Your data is yours." },
];

function Features() {
  return (
    <section id="features" className="border-t border-border/40 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Every tool your business needs, <span className="gradient-text">unified</span>.
          </h2>
          <p className="mt-4 text-muted-foreground">
            Stop paying for 10 tools. Nexora replaces the stack with one intelligent workspace.
          </p>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {FEATURES.map((f) => (
            <Card key={f.title} className="group p-6 transition-all hover:-translate-y-1 hover:shadow-xl hover:shadow-primary/10">
              <div className="mb-4 inline-flex h-10 w-10 items-center justify-center rounded-lg gradient-brand text-white shadow-lg shadow-primary/20">
                <f.icon className="h-5 w-5" />
              </div>
              <h3 className="mb-1 font-semibold">{f.title}</h3>
              <p className="text-sm text-muted-foreground">{f.body}</p>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

const PLANS = [
  { name: "Starter", price: "$0", period: "forever", cta: "Get started", features: ["1 workspace", "AI assistant (100 msgs/mo)", "CRM up to 100 contacts", "Projects & tasks", "Basic analytics"] },
  { name: "Pro", price: "$29", period: "per month", featured: true, cta: "Start free trial", features: ["Everything in Starter", "Unlimited AI messages", "Marketing Studio", "Documents generator", "Advanced analytics", "Priority support"] },
  { name: "Business", price: "$99", period: "per month", cta: "Talk to sales", features: ["Everything in Pro", "Team collaboration", "Role-based access", "Custom branding", "API access", "Dedicated onboarding"] },
];

function Pricing() {
  return (
    <section id="pricing" className="border-t border-border/40 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Simple, transparent pricing</h2>
          <p className="mt-4 text-muted-foreground">Start free. Upgrade when you're ready.</p>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {PLANS.map((p) => (
            <Card
              key={p.name}
              className={`relative p-8 ${p.featured ? "border-primary shadow-2xl shadow-primary/20 lg:-translate-y-4" : ""}`}
            >
              {p.featured && (
                <div className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full gradient-brand px-3 py-1 text-xs font-medium text-white">
                  Most popular
                </div>
              )}
              <h3 className="text-lg font-semibold">{p.name}</h3>
              <div className="mt-4 flex items-baseline gap-1">
                <span className="text-4xl font-bold tracking-tight">{p.price}</span>
                <span className="text-sm text-muted-foreground">/ {p.period}</span>
              </div>
              <ul className="mt-6 space-y-3 text-sm">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <Link to="/auth" search={{ mode: "signup" }} className="mt-8 block">
                <Button className={`w-full ${p.featured ? "gradient-brand text-white shadow-lg shadow-primary/30" : ""}`} variant={p.featured ? "default" : "outline"}>
                  {p.cta}
                </Button>
              </Link>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

const TESTIMONIALS = [
  { name: "Sarah Chen", role: "Founder, Loomly", quote: "Nexora replaced 6 SaaS tools. My weekly ops review dropped from 4 hours to 30 minutes." },
  { name: "Marcus Alvarez", role: "CEO, NorthPeak", quote: "The AI assistant actually understands my P&L. It flagged a cash-flow issue I hadn't seen." },
  { name: "Priya Nair", role: "Solo founder", quote: "Beautiful, fast, and thoughtful. Feels like the tool I'd have built for myself." },
];

function Testimonials() {
  return (
    <section className="border-t border-border/40 py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Loved by modern operators</h2>
        </div>
        <div className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3">
          {TESTIMONIALS.map((t) => (
            <Card key={t.name} className="p-6">
              <div className="mb-3 flex text-primary">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Star key={i} className="h-4 w-4 fill-current" />
                ))}
              </div>
              <p className="text-sm leading-relaxed">"{t.quote}"</p>
              <div className="mt-4 flex items-center gap-3">
                <div className="h-9 w-9 rounded-full gradient-brand" />
                <div>
                  <div className="text-sm font-medium">{t.name}</div>
                  <div className="text-xs text-muted-foreground">{t.role}</div>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </section>
  );
}

const FAQS = [
  { q: "Is Nexora really free to start?", a: "Yes. The Starter plan is free forever and includes everything you need to run a small business. Upgrade to Pro whenever you need more AI power or advanced modules." },
  { q: "How is my data protected?", a: "Every user's data is isolated at the database level with row-level security. Only you can read or write your customers, projects, invoices, tasks, chats and documents." },
  { q: "Is the AI assistant really live, or scripted?", a: "It's a real large language model with streaming responses — no canned replies. Every question generates a unique answer grounded in your prompt and context." },
  { q: "Can I use Nexora on mobile?", a: "Yes — the entire interface is fully responsive and works beautifully on phones, tablets and desktops." },
  { q: "Can I export my data?", a: "Always. Your data is yours. Invoices, documents and reports can be downloaded any time." },
];

function FAQ() {
  return (
    <section id="faq" className="border-t border-border/40 py-24">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Frequently asked questions</h2>
        </div>
        <Accordion type="single" collapsible className="mt-12 w-full">
          {FAQS.map((f, i) => (
            <AccordionItem key={i} value={`item-${i}`}>
              <AccordionTrigger className="text-left">{f.q}</AccordionTrigger>
              <AccordionContent>{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>
    </section>
  );
}

function Contact() {
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <section id="contact" className="border-t border-border/40 py-24">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <Card className="overflow-hidden p-10 md:p-16 text-center gradient-brand text-white shadow-2xl shadow-primary/30">
          <Zap className="mx-auto mb-4 h-8 w-8" />
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">Ready to run smarter?</h2>
          <p className="mx-auto mt-3 max-w-xl text-white/80">
            Join thousands of founders using Nexora to unify their business.
          </p>
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!email) return;
              setBusy(true);
              // save as notification — non-critical; ignore auth errors, this is a public form
              const { error } = await supabase.auth.signInWithOtp({
                email,
                options: { emailRedirectTo: window.location.origin + "/dashboard" },
              });
              setBusy(false);
              if (error) toast.error(error.message);
              else toast.success("Check your inbox for a magic link!");
              setEmail("");
            }}
            className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row"
          >
            <Input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="bg-white/10 text-white placeholder:text-white/60 border-white/20"
            />
            <Button type="submit" disabled={busy} className="bg-white text-primary hover:bg-white/90">
              {busy ? "Sending…" : "Get magic link"}
            </Button>
          </form>
          <p className="mt-3 text-xs text-white/60">Or <Link to="/auth" search={{ mode: "signup" }} className="underline">create an account</Link></p>
        </Card>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border/40 py-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-5">
          <div className="col-span-2">
            <NexoraLogo />
            <p className="mt-3 max-w-xs text-sm text-muted-foreground">
              The AI Business Operating System. Run smarter. Grow faster.
            </p>
            <div className="mt-4 flex gap-3 text-muted-foreground">
              <a href="#" aria-label="Twitter" className="hover:text-foreground"><Twitter className="h-4 w-4" /></a>
              <a href="#" aria-label="GitHub" className="hover:text-foreground"><Github className="h-4 w-4" /></a>
              <a href="#" aria-label="LinkedIn" className="hover:text-foreground"><Linkedin className="h-4 w-4" /></a>
            </div>
          </div>
          {[
            { title: "Product", links: [["Features", "#features"], ["Pricing", "#pricing"], ["FAQ", "#faq"]] },
            { title: "Company", links: [["About", "#"], ["Blog", "#"], ["Contact", "#contact"]] },
            { title: "Legal", links: [["Privacy", "#"], ["Terms", "#"], ["Security", "#"]] },
          ].map((c) => (
            <div key={c.title}>
              <h4 className="mb-3 text-sm font-semibold">{c.title}</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                {c.links.map(([l, h]) => (
                  <li key={l}><a href={h} className="hover:text-foreground">{l}</a></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 border-t border-border/40 pt-6 text-xs text-muted-foreground">
          © {new Date().getFullYear()} Nexora Systems. All rights reserved.
        </div>
      </div>
    </footer>
  );
}

function Landing() {
  return (
    <div className="min-h-screen">
      <Nav />
      <Hero />
      <Features />
      <Pricing />
      <Testimonials />
      <FAQ />
      <Contact />
      <Footer />
    </div>
  );
}
