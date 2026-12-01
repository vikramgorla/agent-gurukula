import type { ContentBlock, Model, ModelRequest, ModelResponse } from "./types.js";

/**
 * A scripted model for tests and offline evals.
 * Each script step receives the request and returns content blocks,
 * so a mock can react to tool results just like a real model would.
 */
export type ScriptStep = ContentBlock[] | ((req: ModelRequest) => ContentBlock[]);

export function mockModel(script: ScriptStep[]): Model & { calls: ModelRequest[] } {
  const calls: ModelRequest[] = [];
  let i = 0;
  return {
    id: "mock",
    calls,
    async generate(req: ModelRequest): Promise<ModelResponse> {
      calls.push(structuredClone(req));
      const step = script[Math.min(i++, script.length - 1)];
      if (!step) throw new Error("mockModel: empty script");
      const content = typeof step === "function" ? step(req) : step;
      const usesTool = content.some((b) => b.type === "tool_use");
      return {
        content,
        stopReason: usesTool ? "tool_use" : "end_turn",
        usage: { inputTokens: 10, outputTokens: 5 },
      };
    },
  };
}

let n = 0;
export const say = (text: string): ContentBlock[] => [{ type: "text", text }];
export const call = (name: string, input: unknown): ContentBlock[] => [
  { type: "tool_use", id: `toolu_mock_${++n}`, name, input },
];
