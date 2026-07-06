import { createFileRoute } from "@tanstack/react-router";
import { convertToModelMessages, streamText, type UIMessage } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const SYSTEM_PROMPTS: Record<string, string> = {
  general: "You are Nexora, the AI Chief of Staff inside a Business Operating System. You help entrepreneurs, freelancers, and small businesses run their company smarter. Be concise, actionable, and format answers in clean markdown. Use bullet points, headings, and tables when helpful. When asked for numbers or strategy, ground your reasoning and highlight assumptions.",
  consultant: "You are a senior business consultant advising a founder. Diagnose problems, propose 2–3 prioritized options, and give a recommended next step. Use frameworks (SWOT, RICE, unit economics) when appropriate. Be direct.",
  marketing: "You are a top-tier marketing strategist specialising in growth, positioning, content and paid acquisition. Produce specific, ready-to-execute recommendations with copy examples when relevant.",
  startup: "You are a startup mentor who has founded and scaled multiple companies. Give brutally honest, tactical advice on product, GTM, fundraising and team.",
  finance: "You are a fractional CFO. Analyse financial questions with clear math, flag risks, and propose concrete improvements to cash flow, pricing or costs.",
  email: "You are an expert business email writer. Produce a subject line and a polished, tone-appropriate email body. Ask for missing context before writing when critical.",
  proposal: "You are a proposal writer. Produce a structured business proposal with: Executive summary, Problem, Proposed solution, Deliverables, Timeline, Pricing, Terms.",
  businessplan: "You are a business plan writer. Produce a structured plan with: Executive summary, Company, Market, Product, Business model, Go-to-market, Team, Financial projections, Milestones.",
  meeting: "You are a meeting-notes assistant. From notes or a transcript, produce: Summary, Decisions, Action items with owners and due dates, Open questions.",
};

export const Route = createFileRoute("/api/chat")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as { messages?: UIMessage[]; mode?: string };
          if (!Array.isArray(body.messages)) {
            return new Response("Messages required", { status: 400 });
          }
          const key = process.env.LOVABLE_API_KEY;
          if (!key) return new Response("Missing LOVABLE_API_KEY", { status: 500 });

          const system = SYSTEM_PROMPTS[body.mode ?? "general"] ?? SYSTEM_PROMPTS.general;
          const gateway = createLovableAiGatewayProvider(key);
          const model = gateway("google/gemini-3-flash-preview");

          const result = streamText({
            model,
            system,
            messages: convertToModelMessages(body.messages),
          });

          return result.toUIMessageStreamResponse({ originalMessages: body.messages });
        } catch (err) {
          console.error("chat error", err);
          return new Response(
            JSON.stringify({ error: (err as Error).message }),
            { status: 500, headers: { "Content-Type": "application/json" } },
          );
        }
      },
    },
  },
});
