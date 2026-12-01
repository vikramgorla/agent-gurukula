import type { ContentBlock, Model, ModelRequest, ModelResponse, StopReason } from "./types.js";

/**
 * Minimal Anthropic Messages API adapter using plain fetch.
 * No SDK on purpose: you can see exactly what goes over the wire.
 * Works in Node 18+, Bun, Deno and Cloudflare Workers.
 */
export function anthropic(opts: {
  /** Static API key (x-api-key). */
  apiKey?: string;
  /** Or: short-lived bearer token provider, e.g. Workload Identity Federation (see wif.ts). */
  getToken?: () => Promise<string>;
  model?: string;
  baseUrl?: string; // e.g. a Cloudflare AI Gateway URL
}): Model {
  const model = opts.model ?? "claude-haiku-5-5";
  const baseUrl = opts.baseUrl ?? "https://api.anthropic.com";

  return {
    id: `anthropic:${model}`,
    async generate(req: ModelRequest): Promise<ModelResponse> {
      const body: Record<string, unknown> = {
        model,
        max_tokens: req.maxTokens ?? 1024,
        messages: req.messages,
      };
      if (req.system) body.system = req.system;
      if (req.tools?.length) body.tools = req.tools;
      if (req.toolChoice) body.tool_choice = req.toolChoice;

      const auth: Record<string, string> = opts.getToken
        ? { authorization: `Bearer ${await opts.getToken()}` }
        : { "x-api-key": opts.apiKey ?? "" };
      const res = await fetch(`${baseUrl}/v1/messages`, {
        method: "POST",
        headers: {
          "content-type": "application/json",
          "anthropic-version": "2023-06-01",
          ...auth,
        },
        body: JSON.stringify(body),
      });
      if (!res.ok) {
        throw new Error(`Anthropic ${res.status}: ${await res.text()}`);
      }
      const json = (await res.json()) as {
        content: ContentBlock[];
        stop_reason: string;
        usage: { input_tokens: number; output_tokens: number };
      };
      // Keep only block types the harness understands (drops e.g. thinking blocks).
      const content = json.content.filter(
        (b) => b.type === "text" || b.type === "tool_use",
      );
      return {
        content,
        stopReason: normaliseStop(json.stop_reason),
        usage: {
          inputTokens: json.usage.input_tokens,
          outputTokens: json.usage.output_tokens,
        },
      };
    },
  };
}

function normaliseStop(s: string): StopReason {
  return s === "end_turn" || s === "tool_use" || s === "max_tokens" ? s : "other";
}
