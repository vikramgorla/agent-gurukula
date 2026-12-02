import { anthropic, runAgent } from "@gurukula/karta";
import { extractEvent } from "@gurukula/13-structured-output/extract";
import { PLANNER_SYSTEM, plannerTools } from "@gurukula/14-agent-loop/tools";
import { mcpHandler } from "@gurukula/15-mcp-server/worker";
import curriculum from "../../../curriculum/curriculum.json";
import type { Lesson } from "../../../curriculum/schema";
import { homePage, lessonPage, llmsTxt } from "./render/pages";
import { guruStream, type GuruMsg } from "./guru";

/**
 * Agent Gurukula site. Static files (styles, visuals) come from ./public via the
 * ASSETS binding; everything else is rendered here from curriculum.json.
 *   GET  /                    the board
 *   GET  /lesson/:n-:slug     a square
 *   GET  /curriculum.json     machine-readable course
 *   GET  /llms.txt            for AI readers
 *   POST /api/extract         square 13 live demo
 *   POST /api/plan            square 14 live demo (side effects disabled)
 *   ALL  /mcp                 square 15: MCP server with lesson tools
 */
type Env = {
  ANTHROPIC_API_KEY?: string;
  ANTHROPIC_BASE_URL?: string;
  MODEL: string;
  LIMITER?: RateLimit;
  ASSETS: Fetcher;
};

const lessons = curriculum.lessons as unknown as Lesson[];
const html = (body: string, status = 200) =>
  new Response(body, { status, headers: { "content-type": "text/html; charset=utf-8", "cache-control": "public, max-age=300" } });
const json = (data: unknown, status = 200) =>
  new Response(JSON.stringify(data, null, 2), { status, headers: { "content-type": "application/json; charset=utf-8" } });

export default {
  async fetch(req: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
    const url = new URL(req.url);
    const origin = url.hostname.endsWith("workers.dev") || url.hostname === "localhost" ? url.origin : "https://gurukula.vikram-gorla.com";
    const path = url.pathname;

    if (path === "/mcp") return mcpHandler(req, env, ctx);

    if (req.method === "GET" || req.method === "HEAD") {
      if (path === "/") return html(homePage(lessons, origin));
      if (path === "/curriculum.json") return json(curriculum);
      if (path === "/llms.txt") return new Response(llmsTxt(lessons, origin), { headers: { "content-type": "text/plain; charset=utf-8" } });
      const m = path.match(/^\/lesson\/(\d{1,2})(?:-([a-z0-9-]+))?\/?$/);
      if (m) {
        const l = lessons.find((x) => x.n === Number(m[1]));
        if (!l) return notFound(origin);
        if (m[2] !== l.slug) return Response.redirect(`${url.origin}/lesson/${l.n}-${l.slug}`, 301);
        return html(lessonPage(l, lessons, origin));
      }
      const asset = await env.ASSETS.fetch(req);
      if (asset.status !== 404) return asset;
      return notFound(origin);
    }

    if (path.startsWith("/api/") && req.method === "POST") {
      if (!env.ANTHROPIC_API_KEY) return json({ error: "The live demo is not configured yet (ANTHROPIC_API_KEY secret missing)." }, 503);
      const ip = req.headers.get("cf-connecting-ip") ?? "local";
      if (env.LIMITER && !(await env.LIMITER.limit({ key: ip })).success) return json({ error: "Slow down: 20 requests per minute." }, 429);
      const model = anthropic({ apiKey: env.ANTHROPIC_API_KEY, model: env.MODEL, baseUrl: env.ANTHROPIC_BASE_URL });
      const body = (await req.json().catch(() => ({}))) as { message?: string; prompt?: string; n?: number; messages?: GuruMsg[] };
      if (path === "/api/guru") {
        const l = lessons.find((x) => x.n === Number(body.n));
        if (!l || !Array.isArray(body.messages)) return json({ error: "Tell me which square and what you want to ask." }, 400);
        return guruStream(env.ANTHROPIC_API_KEY, env.MODEL, l, lessons, body.messages, env.ANTHROPIC_BASE_URL);
      }
      try {
        if (path === "/api/extract") return json(await extractEvent(model, (body.message ?? "").slice(0, 1000)));
        if (path === "/api/plan") {
          const trace: unknown[] = [];
          const r = await runAgent({
            model, system: PLANNER_SYSTEM, tools: plannerTools, prompt: (body.prompt ?? "").slice(0, 1000), maxSteps: 5,
            approve: () => false, // public demo: never perform side effects
            onEvent: (e) => e.type === "tool" && trace.push({ tool: e.call.name, input: e.call.input, result: e.result.content, error: e.result.is_error ?? false }),
          });
          return json({ text: r.text, steps: r.steps, usage: r.usage, trace });
        }
      } catch (e) {
        return json({ error: e instanceof Error ? e.message : String(e) }, 502);
      }
    }
    return notFound(origin);
  },
} satisfies ExportedHandler<Env>;

function notFound(origin: string) {
  return html(`<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Not on the board</title><link rel="stylesheet" href="/styles.css"></head><body><main class="narrow" style="padding:60px 20px"><h1>This square is not on the board</h1><p>The snake must have eaten it. <a href="${origin}/">Back to square zero</a>.</p></main></body></html>`, 404);
}
