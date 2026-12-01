import type { ContentBlock, Message, Model, ToolResultBlock, ToolUseBlock, Usage } from "./types.js";
import { toToolSpec, type Tool } from "./tool.js";

/**
 * The agent loop ("harness") in ~100 lines.
 *
 *   while (step < maxSteps):
 *     response = model(messages, tools)
 *     if no tool calls -> done
 *     for each tool call: validate -> (approve?) -> execute -> tool_result
 *     append results, loop
 *
 * Everything production harnesses add (Claude Code, AI SDK ToolLoopAgent,
 * Cloudflare Agents) is a refinement of this: streaming, parallelism,
 * compaction, persistence, sub-agents, permissions.
 */

export type ApprovalFn = (call: ToolUseBlock, tool: Tool) => Promise<boolean> | boolean;

export type StepEvent =
  | { type: "model"; step: number; content: ContentBlock[] }
  | { type: "tool"; step: number; call: ToolUseBlock; result: ToolResultBlock; ms: number };

export type RunOptions = {
  model: Model;
  system?: string;
  tools?: Tool<any, any>[];
  prompt: string | Message[];
  maxSteps?: number;
  /** Human-in-the-loop gate for tools with needsApproval. Default: deny. */
  approve?: ApprovalFn;
  onEvent?: (e: StepEvent) => void;
  signal?: AbortSignal;
};

export type RunResult = {
  text: string;
  messages: Message[];
  steps: number;
  stopReason: "done" | "max_steps" | "max_tokens";
  toolCalls: { name: string; input: unknown; isError: boolean }[];
  usage: Usage;
};

export async function runAgent(opts: RunOptions): Promise<RunResult> {
  const maxSteps = opts.maxSteps ?? 8;
  const tools = new Map((opts.tools ?? []).map((t) => [t.name, t]));
  const specs = [...tools.values()].map(toToolSpec);
  const messages: Message[] =
    typeof opts.prompt === "string" ? [{ role: "user", content: opts.prompt }] : [...opts.prompt];
  const usage: Usage = { inputTokens: 0, outputTokens: 0 };
  const toolCalls: RunResult["toolCalls"] = [];

  for (let step = 1; step <= maxSteps; step++) {
    opts.signal?.throwIfAborted();
    const res = await opts.model.generate({ system: opts.system, messages, tools: specs });
    usage.inputTokens += res.usage.inputTokens;
    usage.outputTokens += res.usage.outputTokens;
    messages.push({ role: "assistant", content: res.content });
    opts.onEvent?.({ type: "model", step, content: res.content });

    const calls = res.content.filter((b): b is ToolUseBlock => b.type === "tool_use");
    if (calls.length === 0) {
      return {
        text: textOf(res.content),
        messages,
        steps: step,
        stopReason: res.stopReason === "max_tokens" ? "max_tokens" : "done",
        toolCalls,
        usage,
      };
    }

    // Independent tool calls run in parallel.
    const results = await Promise.all(
      calls.map(async (call) => {
        const t0 = Date.now();
        const result = await executeCall(call, tools, opts, step);
        toolCalls.push({ name: call.name, input: call.input, isError: !!result.is_error });
        opts.onEvent?.({ type: "tool", step, call, result, ms: Date.now() - t0 });
        return result;
      }),
    );
    messages.push({ role: "user", content: results });
  }

  const last = messages.at(-1);
  return {
    text: last?.role === "assistant" ? textOf(last.content) : "",
    messages,
    steps: maxSteps,
    stopReason: "max_steps",
    toolCalls,
    usage,
  };
}

async function executeCall(
  call: ToolUseBlock,
  tools: Map<string, Tool>,
  opts: RunOptions,
  step: number,
): Promise<ToolResultBlock> {
  const err = (content: string): ToolResultBlock => ({
    type: "tool_result",
    tool_use_id: call.id,
    content,
    is_error: true,
  });

  const tool = tools.get(call.name);
  if (!tool) return err(`Unknown tool "${call.name}". Available: ${[...tools.keys()].join(", ")}`);

  // 1. Validate. Errors go back to the model so it can self-correct.
  const parsed = tool.input.safeParse(call.input);
  if (!parsed.success) return err(`Invalid input: ${parsed.error.message}`);

  // 2. Approval gate (human-in-the-loop).
  const needs =
    typeof tool.needsApproval === "function" ? tool.needsApproval(parsed.data) : tool.needsApproval;
  if (needs) {
    const ok = (await opts.approve?.(call, tool)) ?? false;
    if (!ok) return err("The user declined this action. Do not retry it; explain or ask instead.");
  }

  // 3. Execute. Exceptions become tool errors, never crash the loop.
  try {
    const out = await tool.execute(parsed.data, { signal: opts.signal, step });
    return {
      type: "tool_result",
      tool_use_id: call.id,
      content: typeof out === "string" ? out : JSON.stringify(out),
    };
  } catch (e) {
    return err(`Tool failed: ${e instanceof Error ? e.message : String(e)}`);
  }
}

export const textOf = (blocks: ContentBlock[]) =>
  blocks
    .filter((b) => b.type === "text")
    .map((b) => (b as { text: string }).text)
    .join("");
