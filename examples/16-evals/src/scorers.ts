import type { Model, RunResult } from "@gurukula/karta";
import { generateObject } from "@gurukula/karta";
import { z } from "zod";

/**
 * Lesson 16 — Evals.
 * A scorer turns (output, expected) into a number in [0, 1] plus a reason.
 * Three families, cheapest first:
 *   1. Deterministic  — exact match, schema valid, regex, numeric tolerance
 *   2. Trajectory     — did the agent call the right tools, in the right order?
 *   3. Model-graded   — "LLM-as-judge" with a rubric (use sparingly, calibrate!)
 */
export type Score = { name: string; score: number; reason?: string };

export const fieldsMatch = <T extends Record<string, unknown>>(
  actual: T,
  expected: Partial<T>,
): Score => {
  const keys = Object.keys(expected) as (keyof T)[];
  const wrong = keys.filter((k) => JSON.stringify(actual[k]) !== JSON.stringify(expected[k]));
  return {
    name: "fields",
    score: keys.length ? (keys.length - wrong.length) / keys.length : 1,
    reason: wrong.length ? `mismatch: ${wrong.map((k) => `${String(k)}=${JSON.stringify(actual[k])}`).join(", ")}` : undefined,
  };
};

/** Required tools were called, forbidden ones were not, and `first` came first. */
export const trajectory = (
  run: Pick<RunResult, "toolCalls">,
  rule: { required?: string[]; forbidden?: string[]; first?: string },
): Score => {
  const names = run.toolCalls.map((c) => c.name);
  const problems: string[] = [];
  for (const r of rule.required ?? []) if (!names.includes(r)) problems.push(`missing ${r}`);
  for (const f of rule.forbidden ?? []) if (names.includes(f)) problems.push(`called forbidden ${f}`);
  if (rule.first && names[0] !== rule.first) problems.push(`first call was ${names[0] ?? "none"}, expected ${rule.first}`);
  return { name: "trajectory", score: problems.length ? 0 : 1, reason: problems.join("; ") || undefined };
};

export const efficiency = (run: Pick<RunResult, "steps">, maxSteps: number): Score => ({
  name: "efficiency",
  score: run.steps <= maxSteps ? 1 : Math.max(0, 1 - (run.steps - maxSteps) / maxSteps),
  reason: `${run.steps} steps (budget ${maxSteps})`,
});

/** LLM-as-judge with a structured verdict. Use a different (stronger) model than the one under test. */
export async function judge(judgeModel: Model, rubric: string, output: string): Promise<Score> {
  const { object } = await generateObject({
    model: judgeModel,
    schema: z.object({ pass: z.boolean(), reason: z.string().max(200) }),
    name: "verdict",
    system: "You are a strict evaluator. Judge ONLY against the rubric. Think about edge cases.",
    prompt: `Rubric:\n${rubric}\n\nOutput to judge:\n<output>\n${output}\n</output>`,
  });
  return { name: "judge", score: object.pass ? 1 : 0, reason: object.reason };
}
