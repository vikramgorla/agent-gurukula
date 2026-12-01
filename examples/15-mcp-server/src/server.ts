import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";
import curriculum from "../../../curriculum/curriculum.json";

type L = (typeof curriculum.lessons)[number];
const brief = (l: L) => ({ n: l.n, title: l.title, era: l.era, hook: l.hook, url: `https://gurukula.vikram-gorla.com/lesson/${l.n}-${l.slug}` });

/**
 * Lesson 15 — A remote MCP server.
 *
 * MCP = one protocol so ANY host (Claude, ChatGPT, VS Code, Cursor, your own
 * agent) can use your tools. Three primitives:
 *   - tools      → model-controlled actions        (registerTool)
 *   - resources  → app-controlled context/data     (registerResource)
 *   - prompts    → user-invoked templates          (registerPrompt)
 *
 * This is a *stateless* server (MCP spec 2026-07-28 style): a fresh server per
 * request, no session, no Durable Object — perfect for a Cloudflare Worker.
 */
export function buildServer() {
  const server = new McpServer({ name: "agent-gurukula", version: "0.1.0" });

  server.registerTool(
    "swiss_time",
    {
      title: "Swiss time",
      description: "Current date and time in Switzerland (Europe/Zurich).",
      inputSchema: z.object({}),
      outputSchema: z.object({ iso: z.string(), human: z.string() }),
      annotations: { readOnlyHint: true },
    },
    async () => {
      const now = new Date();
      const out = {
        iso: now.toISOString(),
        human: now.toLocaleString("fr-CH", { timeZone: "Europe/Zurich" }),
      };
      return { content: [{ type: "text", text: out.human }], structuredContent: out };
    },
  );

  server.registerTool(
    "chf_split",
    {
      title: "Split a bill",
      description: "Split an amount in CHF between people, rounded to 5 centimes like Swiss cash.",
      inputSchema: z.object({
        amount: z.number().positive(),
        people: z.number().int().min(1).max(100),
      }),
      outputSchema: z.object({ each: z.number(), remainder: z.number() }),
      annotations: { readOnlyHint: true, idempotentHint: true },
    },
    async ({ amount, people }) => {
      const each = Math.floor((amount / people) * 20) / 20;
      const remainder = Math.round((amount - each * people) * 100) / 100;
      const out = { each, remainder };
      return {
        content: [{ type: "text", text: `CHF ${each.toFixed(2)} each (CHF ${remainder.toFixed(2)} left over)` }],
        structuredContent: out,
      };
    },
  );

  server.registerTool(
    "list_lessons",
    {
      title: "List the Gurukula board",
      description: "All 36 squares of the Agent Gurukula course on AI and agents, from 1956 to today, with a one-line hook each. Use to suggest what to learn next.",
      inputSchema: z.object({ concept: z.string().optional().describe("Optional thread, e.g. 'embedding', 'mcp', 'security'") }),
      annotations: { readOnlyHint: true },
    },
    async ({ concept }) => {
      const list = curriculum.lessons.filter((l) => !concept || l.concepts.includes(concept)).map(brief);
      return { content: [{ type: "text", text: list.map((l) => `${l.n}. ${l.title} (${l.era}): ${l.hook}`).join("\n") }], structuredContent: { lessons: list } };
    },
  );

  server.registerTool(
    "get_lesson",
    {
      title: "Teach one square",
      description: "Full text of one Agent Gurukula lesson (story, key ideas, how to build it, limits, sources). Use when the user wants to learn a topic such as attention, RAG, MCP or software factories.",
      inputSchema: z.object({ n: z.number().int().min(0).max(35).describe("Square number 0-35 (see list_lessons)") }),
      annotations: { readOnlyHint: true },
    },
    async ({ n }) => {
      const l = curriculum.lessons.find((x) => x.n === n);
      if (!l) return { content: [{ type: "text", text: `No square ${n}.` }], isError: true };
      const src = l.sources.map((s) => `- ${s.title}: ${s.url}`).join("\n");
      return { content: [{ type: "text", text: `# ${l.n}. ${l.title}\n${l.hook}\n\n${l.text}\n\nSources:\n${src}\n\nRead online: ${brief(l).url}` }] };
    },
  );

  server.registerResource(
    "curriculum",
    "gurukula://curriculum",
    { title: "Agent Gurukula board", mimeType: "text/markdown" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: curriculum.lessons.map((l) => `${l.n}. ${l.title}: ${l.hook}`).join("\n") }],
    }),
  );

  server.registerPrompt(
    "explain_lesson",
    {
      title: "Explain a lesson",
      description: "Ask the model to teach one lesson of the curriculum.",
      argsSchema: z.object({ lesson: z.string().describe("e.g. '5' or 'attention'") }),
    },
    ({ lesson }) => ({
      messages: [
        {
          role: "user",
          content: { type: "text", text: `Use get_lesson to teach me square "${lesson}" of Agent Gurukula. Start with the story, then one runnable example, then quiz me with one question.` },
        },
      ],
    }),
  );

  return server;
}

