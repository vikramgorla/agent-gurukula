import { anthropic, runAgent } from "@gurukula/karta";
import { extractEvent } from "@gurukula/02-structured-output/extract";
import { PLANNER_SYSTEM, plannerTools } from "@gurukula/03-agent-loop/tools";
import { mcpHandler } from "@gurukula/04-mcp-server/worker";
import { page } from "./page.js";

/**
 * The Gurukula app: one Worker that hosts every lesson's live demo.
 *   GET  /              → landing page with try-it forms
 *   POST /api/extract   → lesson 02 (structured output)
 *   POST /api/plan      → lesson 03 (agent loop, side-effect tools disabled)
 *   ALL  /mcp           → lesson 04 (remote MCP server — add it to Claude as a connector)
 * Add a route per new lesson.
 */
type Env = {
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_BASE_URL?: string;
  MODEL: string;
  REPO_URL: string;
  LIMITER?: RateLimit;
};

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);

    if (url.pathname === "/mcp") return mcpHandler(req, env, ctx);
    if (url.pathname === "/" && req.method === "GET")
      return new Response(page(env.REPO_URL), { headers: { "content-type": "text/html; charset=utf-8" } });

    if (url.pathname.startsWith("/api/") && req.method === "POST") {
      if (!env.ANTHROPIC_API_KEY) return json({ error: "ANTHROPIC_API_KEY secret not set" }, 500);
      const ip = req.headers.get("cf-connecting-ip") ?? "local";
      if (env.LIMITER && !(await env.LIMITER.limit({ key: ip })).success)
        return json({ error: "Slow down — 10 requests/minute" }, 429);

      const model = anthropic({ apiKey: env.ANTHROPIC_API_KEY, model: env.MODEL, baseUrl: env.ANTHROPIC_BASE_URL });
      const body = (await req.json().catch(() => ({}))) as { message?: string; prompt?: string };

      try {
        if (url.pathname === "/api/extract") {
          const input = (body.message ?? "").slice(0, 1000);
          return json(await extractEvent(model, input));
        }
        if (url.pathname === "/api/plan") {
          const trace: unknown[] = [];
          const r = await runAgent({
            model,
            system: PLANNER_SYSTEM,
            tools: plannerTools,
            prompt: (body.prompt ?? "").slice(0, 1000),
            maxSteps: 5,
            approve: () => false, // public demo: never perform side effects
            onEvent: (e) => e.type === "tool" && trace.push({ tool: e.call.name, input: e.call.input, result: e.result.content, error: e.result.is_error ?? false }),
          });
          return json({ text: r.text, steps: r.steps, usage: r.usage, trace });
        }
      } catch (e) {
        return json({ error: e instanceof Error ? e.message : String(e) }, 502);
      }
    }
    return new Response("Not found", { status: 404 });
  },
} satisfies ExportedHandler<Env>;

const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data, null, 2), { status, headers: { "content-type": "application/json" } });
