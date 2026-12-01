import { z } from "zod";
import type { ToolSpec } from "./types.js";

/**
 * A type-safe tool: one Zod schema drives
 *  1. the JSON Schema the model sees,
 *  2. runtime validation of what the model sends back,
 *  3. the TypeScript type of `execute`'s argument.
 */
export type Tool<S extends z.ZodType = z.ZodType, R = unknown> = {
  name: string;
  description: string;
  input: S;
  /** Ask a human before running (side effects, money, deletes...). */
  needsApproval?: boolean | ((input: z.infer<S>) => boolean);
  execute: (input: z.infer<S>, ctx: ToolContext) => Promise<R> | R;
};

export type ToolContext = { signal?: AbortSignal; step: number };

export function defineTool<S extends z.ZodType, R>(t: Tool<S, R>): Tool<S, R> {
  return t;
}

export function toToolSpec(t: Tool): ToolSpec {
  const schema = z.toJSONSchema(t.input, { target: "draft-7" }) as Record<string, unknown>;
  delete schema.$schema;
  return { name: t.name, description: t.description, input_schema: schema };
}
