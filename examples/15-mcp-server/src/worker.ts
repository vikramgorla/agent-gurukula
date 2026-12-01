import { createMcpHandler } from "agents/mcp/server";
import { buildServer } from "./server.js";

/** Cloudflare Worker entry: serves MCP (streamable HTTP) at /mcp. */
export const mcpHandler = createMcpHandler(() => buildServer(), { route: "/mcp" });

export default {
  fetch: (req: Request, env: unknown, ctx: ExecutionContext) => mcpHandler(req, env, ctx),
} satisfies ExportedHandler;
