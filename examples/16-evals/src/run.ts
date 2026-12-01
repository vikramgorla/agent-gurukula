/**
 * npm run eval            → runs both suites against the real model (needs ANTHROPIC_API_KEY)
 * EVAL_TRIALS=3 npm run eval → repeat each case to measure flakiness (pass^k)
 *
 * Writes evals/results/<timestamp>.json so you can diff runs across prompt/model changes.
 * Exits 1 if the overall score drops below EVAL_THRESHOLD (default 0.8) → usable as a CI gate.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { runAgent } from "@gurukula/karta";
import { anthropicFromEnv } from "@gurukula/karta/wif";
import { extractEvent } from "../../13-structured-output/src/extract.js";
import { PLANNER_SYSTEM, plannerTools } from "../../14-agent-loop/src/tools.js";
import { TODAY, extractionCases, plannerCases } from "./cases.js";
import { efficiency, fieldsMatch, trajectory, type Score } from "./scorers.js";

// API key locally; Workload Identity Federation (no stored key) in GitHub Actions.
const maybeModel = anthropicFromEnv();
if (!maybeModel) {
  console.error("No credentials: set ANTHROPIC_API_KEY, or the ANTHROPIC_* workload identity vars (offline tests: `npm test`).");
  process.exit(2);
}
const model = maybeModel;
const trials = Number(process.env.EVAL_TRIALS ?? 1);
const threshold = Number(process.env.EVAL_THRESHOLD ?? 0.8);

type Row = { suite: string; id: string; trial: number; scores: Score[]; ms: number; error?: string };
const rows: Row[] = [];

for (let trial = 1; trial <= trials; trial++) {
  for (const c of extractionCases) {
    const t0 = Date.now();
    try {
      const { object } = await extractEvent(model, c.input, TODAY);
      rows.push({ suite: "extract", id: c.id, trial, scores: [fieldsMatch(object, c.expected)], ms: Date.now() - t0 });
    } catch (e) {
      rows.push({ suite: "extract", id: c.id, trial, scores: [{ name: "fields", score: 0 }], ms: Date.now() - t0, error: String(e) });
    }
  }
  for (const c of plannerCases) {
    const t0 = Date.now();
    const run = await runAgent({ model, system: PLANNER_SYSTEM, tools: plannerTools, prompt: c.prompt, approve: () => false });
    rows.push({ suite: "planner", id: c.id, trial, scores: [trajectory(run, c.rule), efficiency(run, c.maxSteps)], ms: Date.now() - t0 });
  }
}

const avg = (r: Row) => r.scores.reduce((s, x) => s + x.score, 0) / r.scores.length;
console.table(
  rows.map((r) => ({
    suite: r.suite,
    case: r.id,
    trial: r.trial,
    score: avg(r).toFixed(2),
    ms: r.ms,
    notes: r.error ?? r.scores.map((s) => s.reason).filter(Boolean).join(" | "),
  })),
);

const overall = rows.reduce((s, r) => s + avg(r), 0) / rows.length;
console.log(`\nmodel=${model.id} overall=${overall.toFixed(3)} threshold=${threshold}`);

mkdirSync("evals/results", { recursive: true });
writeFileSync(`evals/results/${new Date().toISOString().replace(/[:.]/g, "-")}.json`, JSON.stringify({ model: model.id, overall, rows }, null, 2));
process.exit(overall >= threshold ? 0 : 1);
