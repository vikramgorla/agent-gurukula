import { z } from "zod";
import type { Message, Model } from "./types.js";

/**
 * Type-safe structured output.
 *
 * Technique: expose the schema as a single tool and force the model to call
 * it (tool_choice = that tool). Then validate with Zod. If validation fails,
 * send the error back and let the model repair it (bounded retries).
 *
 * Many providers now also offer native "structured outputs" / JSON mode with
 * constrained decoding; this pattern works everywhere and the validate+repair
 * step is still worth keeping as a safety net.
 */
export async function generateObject<S extends z.ZodType>(opts: {
  model: Model;
  schema: S;
  prompt: string;
  system?: string;
  name?: string;
  maxRepairs?: number;
}): Promise<{ object: z.infer<S>; attempts: number }> {
  const name = opts.name ?? "respond";
  const input_schema = z.toJSONSchema(opts.schema, { target: "draft-7" }) as Record<string, unknown>;
  delete input_schema.$schema;

  const messages: Message[] = [{ role: "user", content: opts.prompt }];
  const maxRepairs = opts.maxRepairs ?? 2;

  for (let attempt = 1; attempt <= maxRepairs + 1; attempt++) {
    const res = await opts.model.generate({
      system: opts.system,
      messages,
      tools: [{ name, description: "Return the final answer in this exact shape.", input_schema }],
      toolChoice: { type: "tool", name },
    });
    const call = res.content.find((b) => b.type === "tool_use");
    if (!call || call.type !== "tool_use") throw new Error("Model did not return structured output");

    const parsed = opts.schema.safeParse(call.input);
    if (parsed.success) return { object: parsed.data, attempts: attempt };

    messages.push({ role: "assistant", content: res.content });
    messages.push({
      role: "user",
      content: [
        {
          type: "tool_result",
          tool_use_id: call.id,
          is_error: true,
          content: `Schema validation failed, fix and call ${name} again:\n${z.prettifyError(parsed.error)}`,
        },
      ],
    });
  }
  throw new Error(`Structured output failed after ${maxRepairs + 1} attempts`);
}
