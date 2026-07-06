# Nexora AI BusinessOS — Build Plan

This is an enterprise-scale SaaS (auth, CRM, projects, finance, marketing studio, analytics, documents, team, AI assistant, dashboard, landing). I'll build it in phases so each phase ships fully functional (not placeholder) before moving to the next. Please confirm the phase order — I'll start immediately on Phase 1 once you approve.

## Stack

- TanStack Start + React 19 + Tailwind v4 (already scaffolded)
- Lovable Cloud (Postgres, Auth, Storage) for backend — per-user RLS on every table
- Lovable AI Gateway (`google/gemini-3-flash-preview` default) for the AI Assistant + Marketing Studio + Document generation — real streaming LLM, no hardcoded replies
- shadcn/ui + custom design tokens (indigo `#4F46E5` / cyan `#06B6D4`, dark + light, glassmorphism)

## Phase 1 — Foundation (this turn)

1. Enable Lovable Cloud
2. Design system in `src/styles.css`: brand tokens, dark/light, glass utilities, typography (Inter + display font), motion tokens
3. Landing page: hero, features, product demo, pricing, testimonials, FAQ, contact, newsletter, footer, CTAs — all real content, responsive, animated
4. Auth: email signup/login, Google OAuth, forgot password, `/reset-password`, session persistence, root `onAuthStateChange`
5. `_authenticated` layout + app shell (sidebar nav, topbar with real user, theme toggle, command menu)
6. Dashboard route with real widgets (revenue, expenses, profit, cash flow, health score, tasks, meetings, notifications, recent activity, calendar, charts via recharts, quick actions, AI suggestions) — driven by user's real data (empty-state when new)

## Phase 2 — Data modules (CRUD, RLS, real UI)

- Database migration: `profiles`, `user_roles`, `customers`, `leads`, `deals`, `projects`, `tasks`, `task_comments`, `invoices`, `invoice_items`, `expenses`, `budgets`, `documents`, `chat_conversations`, `chat_messages`, `notifications`, `activity_log`, `team_members`, `settings`
- CRM: customers/leads/deals full CRUD, pipeline (drag Kanban), timeline, search, filters, tags
- Projects: Kanban board with drag-drop, task CRUD, priority, deadlines, comments, attachments (Storage)
- Finance: income/expense CRUD, invoice generator, budgets, profit analysis, cash flow charts, reports

## Phase 3 — AI + Content

- AI Assistant: streaming chat route (`/api/chat`) via Lovable AI Gateway, conversation threads persisted per user, markdown + code blocks, copy/regenerate/clear, prompt templates for the 8 assistant modes (Business Consultant, Marketing Advisor, etc.), file-upload UI wired to Storage
- Marketing Studio: 8 generators (LinkedIn, IG, FB, emails, blogs, SEO, product desc, ad copy) — each a real prompt against the gateway with saved history
- Documents: business plan / pitch deck / invoice / contract / meeting notes / proposal generators, saved to `documents` table, downloadable

## Phase 4 — Analytics, Team, Settings, QA

- Analytics dashboards (recharts) from real user data
- Team: invitations, roles (via `user_roles` + `has_role`), permissions gate, activity feed
- Settings: profile, company, notifications, theme, security (password change), sessions
- SEO: `sitemap.xml`, `robots.txt`, `llms.txt`, per-route `head()` metadata
- Final QA pass with Playwright: auth, CRUD sample per module, AI streaming, responsive checks

## Scope confirmations before I start

- **AI provider**: default to Lovable AI Gateway (`google/gemini-3-flash-preview`) — no key needed, works immediately. OK?
- **Auth methods**: Email + Google (per your spec). OK?
- **Phased delivery**: I'll ship Phase 1 (working landing + auth + dashboard shell) in the next few turns, then continue through Phase 4. Each phase is fully functional, not placeholders. OK?

Reply "go" (or with any changes) and I'll start Phase 1 immediately. organizations

organization_members

organization_settings   organization_id

user_id             plans

subscriptions

paymentsai_usage

prompt

tokens

cost

model

response_time User X edited invoice

Deleted project

Changed settings  Drive

Folders

Uploads

Search   Task assigned

Invoice paid

Lead created

Meeting reminder Calendar Sync

Google Calendar integration future ready.   8. Meetings

```

```

```
Meetings

Agenda

Notes

Attendees

AI Summary
```

---

### 9. Search

Global Search.

```

```

```
Ctrl + K

Customers

Projects

Invoices

Tasks

Documents
```

Ye premium feel deta hai.

---

### 10. Mobile Responsive

Prompt mein explicitly likho.

```

```

```
Pixel Perfect

Desktop

Tablet

Mobile
```

---

### 11. Security

Add

```

```

```
Rate limiting

Input validation

XSS protection

CSRF

SQL injection prevention
```

---

### 12. Error Handling

```

```

```
Loading states

Skeletons

Retry

404

500

Offline
```

---

## AI Assistant

Main sirf 8 modes nahi rakhta.

Main 15+ modes bana deta.

Example

-   
CEO Advisor  

-   
Startup Mentor  

-   
Marketing Expert  

-   
Finance Analyst  

-   
HR Assistant  

-   
Sales Coach  

-   
Legal Drafting  

-   
Business Planner  

-   
Email Writer  

-   
Proposal Writer  

-   
Meeting Assistant  

-   
Product Manager  

-   
Data Analyst  

-   
Social Media Expert  

-   
Pitch Deck Expert  


---

# Dashboard

Main aur widgets add karta.

```

```

```
Today's Tasks

Recent Customers

Upcoming Meetings

Revenue Trend

Cash Flow

Goals

AI Insights

Quick Notes

Weather

Recent Files
```