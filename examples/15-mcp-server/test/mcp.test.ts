// Talks raw JSON-RPC to the Worker handler — no network, no wrangler.
import { describe, expect, it } from "vitest";
import { mcpHandler } from "../src/worker.js";

async function rpc(method: string, params: unknown = {}) {
  const res = await mcpHandler.fetch(
    new Request("http://localhost/mcp", {
      method: "POST",
      headers: { host: "localhost", "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: 1, method, params }),
    }),
  );
  const text = await res.text();
  // Streamable HTTP may answer as SSE: take the `data:` line.
  const json = text.startsWith("event:") ? text.split("\n").find((l) => l.startsWith("data:"))!.slice(5) : text;
  return JSON.parse(json);
}

describe("MCP server", () => {
  it("lists tools with JSON Schemas", async () => {
    const { result } = await rpc("tools/list");
    expect(result.tools.map((t: { name: string }) => t.name)).toEqual(["swiss_time", "chf_split", "list_lessons", "get_lesson"]);
  });

  it("returns structured content", async () => {
    const { result } = await rpc("tools/call", { name: "chf_split", arguments: { amount: 100, people: 3 } });
    expect(result.structuredContent).toEqual({ each: 33.3, remainder: 0.1 });
  });

  it("rejects bad input", async () => {
    const { result } = await rpc("tools/call", { name: "chf_split", arguments: { amount: -5, people: 0 } });
    expect(result.isError).toBe(true);
  });
});

describe("curriculum over MCP", () => {
  it("teaches a square", async () => {
    const { result } = await rpc("tools/call", { name: "get_lesson", arguments: { n: 5 } });
    expect(result.content[0].text).toMatch(/Transformers and attention/);
    expect(result.content[0].text).toMatch(/arxiv.org\/abs\/1706.03762/);
  });
  it("filters by thread", async () => {
    const { result } = await rpc("tools/call", { name: "list_lessons", arguments: { concept: "mcp" } });
    expect(result.structuredContent.lessons.map((l: { n: number }) => l.n)).toContain(15);
  });
});
