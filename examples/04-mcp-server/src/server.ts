import { McpServer } from "@modelcontextprotocol/server";
import { z } from "zod";

/**
 * Lesson 04 — A remote MCP server.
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

  server.registerResource(
    "curriculum",
    "gurukula://curriculum",
    { title: "Agent Gurukula curriculum", mimeType: "text/markdown" },
    async (uri) => ({
      contents: [{ uri: uri.href, mimeType: "text/markdown", text: CURRICULUM }],
    }),
  );

  server.registerPrompt(
    "explain_lesson",
    {
      title: "Explain a lesson",
      description: "Ask the model to teach one lesson of the curriculum.",
      argsSchema: z.object({ lesson: z.string().describe("e.g. '03 agent loop'") }),
    },
    ({ lesson }) => ({
      messages: [
        {
          role: "user",
          content: { type: "text", text: `Teach me lesson "${lesson}" from gurukula://curriculum with one runnable example.` },
        },
      ],
    }),
  );

  return server;
}

const CURRICULUM = `# Agent Gurukula
01 Tool calling · 02 Structured output · 03 Agent loop · 04 MCP server · 05 Evals
06 Streaming chat UI · 07 AG-UI · 08 MCP Apps · 09 A2A · 10 Memory & RAG
11 Multi-agent · 12 Durable agents · 13 Observability · 14 Security · 15 Code mode`;
