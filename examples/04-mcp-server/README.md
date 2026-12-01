# 04 · A remote MCP server on Cloudflare

**Goal:** expose tools once, use them from any AI host (Claude, ChatGPT, VS Code, Cursor, your own agent).

## Concepts
- **MCP primitives:** *tools* (model decides to call), *resources* (app attaches as context, `gurukula://curriculum`), *prompts* (user-invoked templates, show up as slash commands).
- **Transports:** `stdio` for local servers, **streamable HTTP** for remote ones (this lesson).
- **Stateless servers (spec 2026-07-28):** a fresh `McpServer` per request — no sessions, no Durable Object. Built with MCP TS SDK v2 (`@modelcontextprotocol/server`) + `createMcpHandler` from `agents/mcp/server`. Use `McpAgent` (Durable Object) only when you need per-session state.
- **`outputSchema` + `structuredContent`:** typed results for clients that parse them; `content` text for those that don't.
- **Annotations:** `readOnlyHint`, `destructiveHint`, `idempotentHint` help hosts decide what needs user approval.
- **Security:** host/origin validation is on by default; add OAuth before exposing anything private (lesson 16).

## Run
```bash
npm run dev -w examples/04-mcp-server        # http://localhost:8787/mcp
npm run inspect -w examples/04-mcp-server    # MCP Inspector UI → connect to the URL above
npx vitest run examples/04-mcp-server        # raw JSON-RPC tests, no network
```
Deployed, it lives at `https://agent-gurukula.<you>.workers.dev/mcp` (the Gurukula app mounts it). In Claude: **Settings → Connectors → Add custom connector** → paste the URL.

## Exercises
1. Port your `mcp-swiss` transport tools here as a remote server.
2. Add a resource template `gurukula://lesson/{id}` that returns each lesson's README.
3. Add a destructive tool and use elicitation (`inputRequired`) to confirm before running.
4. Make your lesson-03 agent an **MCP client**: discover tools from this server at runtime instead of importing them.
5. Next stop: return UI from a tool → lesson 08 (MCP Apps).

## Further
- modelcontextprotocol.io spec · MCP TS SDK v2 migration guide · Cloudflare "Build a remote MCP server"
