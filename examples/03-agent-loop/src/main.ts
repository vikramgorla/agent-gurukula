// npx tsx examples/03-agent-loop/src/main.ts "Ski Verbier or hike near Aigle this Saturday? Pack for it and tell the family group."
import { createInterface } from "node:readline/promises";
import { anthropic, runAgent } from "@gurukula/karta";
import { PLANNER_SYSTEM, plannerTools } from "./tools.js";

const rl = createInterface({ input: process.stdin, output: process.stdout });
const prompt =
  process.argv[2] ?? "Verbier skiing or Aigle hike this Saturday? Add what I need to my packing list.";

const result = await runAgent({
  model: anthropic({ apiKey: process.env.ANTHROPIC_API_KEY!, model: process.env.MODEL }),
  system: PLANNER_SYSTEM,
  tools: plannerTools,
  prompt,
  maxSteps: 6,
  // Human-in-the-loop: the harness pauses here for tools marked needsApproval.
  approve: async (call) =>
    (await rl.question(`\n⚠️  Allow ${call.name}(${JSON.stringify(call.input)})? [y/N] `)).trim() === "y",
  // Tracing: every model turn and tool call.
  onEvent: (e) =>
    e.type === "tool"
      ? console.log(`  [step ${e.step}] 🔧 ${e.call.name} → ${e.result.is_error ? "❌ " : ""}${e.result.content.slice(0, 80)} (${e.ms}ms)`)
      : console.log(`  [step ${e.step}] 🧠 model turn`),
});

rl.close();
console.log(`\n${result.text}\n`);
console.log(`steps=${result.steps} stop=${result.stopReason} tokens=${result.usage.inputTokens}/${result.usage.outputTokens}`);
