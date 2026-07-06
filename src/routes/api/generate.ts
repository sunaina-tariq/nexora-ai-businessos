import { createFileRoute } from "@tanstack/react-router";
import { generateText } from "ai";
import { createLovableAiGatewayProvider } from "@/lib/ai-gateway.server";

const TEMPLATES: Record<string, string> = {
  linkedin: "Write a polished LinkedIn post. Hook first line, 3–5 short paragraphs, conclude with a soft CTA and 3 relevant hashtags. Topic: ",
  instagram: "Write an Instagram caption. Bold hook, engaging body, emoji sparingly, end with a question and 8–12 relevant hashtags. Topic: ",
  facebook: "Write a Facebook post: conversational, 2–3 short paragraphs, CTA at the end. Topic: ",
  email: "Write a marketing email with subject line and body. Keep it clear, benefit-led, and end with a single CTA. Topic: ",
  blog: "Write a 500–700 word blog post in markdown with an H1, 3 H2 sections, and a closing takeaways bullet list. Topic: ",
  seo: "Generate an SEO plan for the topic including: 8 target keywords (with intent), 5 blog title ideas, meta description, and 5 internal linking ideas. Topic: ",
  productdesc: "Write a compelling product description (100–150 words) with a headline, 3 bullet benefits, and a short brand tagline. Product: ",
  ad: "Write 5 ad copy variants (Google/Facebook) — headline (≤30 chars) + description (≤90 chars) — for: ",
  businessplan: "Write a concise business plan (markdown, 600–900 words) with sections: Executive summary, Company, Market, Product, Business model, GTM, Team, Financials, Milestones. Topic: ",
  pitchdeck: "Draft a pitch deck outline (10 slides, markdown) with per-slide title and 2–4 bullet talking points. Topic: ",
  contract: "Draft a professional services contract in markdown (parties placeholder, scope, deliverables, fees, timeline, IP, confidentiality, termination). Context: ",
  proposal: "Draft a client proposal in markdown: Executive summary, Problem, Solution, Deliverables, Timeline, Investment, Terms. Context: ",
  meeting: "From these meeting notes, produce: Summary, Decisions, Action items (owner + due), Open questions. Notes: ",
  invoice: "Draft invoice line items and totals suggestion in markdown for: ",
};

export const Route = createFileRoute("/api/generate")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        try {
          const body = (await request.json()) as { template?: string; prompt?: string };
          if (!body.template || !body.prompt) {
            return new Response(JSON.stringify({ error: "template and prompt required" }), { status: 400 });
          }
          const tpl = TEMPLATES[body.template];
          if (!tpl) return new Response(JSON.stringify({ error: "unknown template" }), { status: 400 });
          const key = process.env.LOVABLE_API_KEY;
          if (!key) return new Response(JSON.stringify({ error: "Missing LOVABLE_API_KEY" }), { status: 500 });

          const gateway = createLovableAiGatewayProvider(key);
          const { text } = await generateText({
            model: gateway("google/gemini-3-flash-preview"),
            system: "You are Nexora's content engine. Produce high-quality, ready-to-publish output. Use clean markdown.",
            prompt: tpl + body.prompt,
          });
          return Response.json({ content: text });
        } catch (err) {
          console.error("generate error", err);
          return new Response(JSON.stringify({ error: (err as Error).message }), { status: 500 });
        }
      },
    },
  },
});
