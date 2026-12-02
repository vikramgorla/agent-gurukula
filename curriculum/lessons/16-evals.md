---
n: 16
slug: evals
title: "Evals"
part: 2
era: "2023–2026"
hook: "Tests for systems that never answer the same way twice. Without evals, every prompt change is a guess."
minutes: 30
concepts: [eval, probability, agent-loop, observability]
needs: [14]
snake: { to: 1, why: "Evals are statistics. Slide back to probability, and to the fuzzy matching that free-text answers need." }
visual: evals
example: "examples/16-evals"
sources:
  - { title: "Zheng et al., Judging LLM-as-a-Judge with MT-Bench (2023)", url: "https://arxiv.org/abs/2306.05685" }
  - { title: "Yao et al., τ-bench (pass^k reliability, 2024)", url: "https://arxiv.org/abs/2406.12045" }
  - { title: "Jimenez et al., SWE-bench (2023)", url: "https://arxiv.org/abs/2310.06770" }
quiz:
  - q: "pass^k measures\u2026"
    a: ["Success at least once in k tries", "Success every time in k tries", "Speed", "Cost"]
    c: 1
    why: "Reliability, which production agents need."
  - q: "Which scorer should you try first?"
    a: ["LLM-as-judge", "Deterministic checks like fields and schemas", "Asking users", "None"]
    c: 1
    why: "Cheapest and most trustworthy first."
  - q: "In this course's first eval run, why did one case score 0.75?"
    a: ["The model invented a date", "The exact-match scorer rejected a correct but differently worded location", "The API failed", "The tool crashed"]
    c: 1
    why: "A fuzzy scorer fixes it; see square 1."
updated: "2026-12-01"
---
## Story
Classic software tests check exact outputs. Language models vary from run to run, and "correct" is often a judgement. **Evals** borrow the idea of tests but score answers between 0 and 1, run each case several times, and track the average over time.

Three families of scorers grew up. **Deterministic** checks: exact fields, valid schema, a regex. **Trajectory** checks for agents: did it call the right tools, in the right order, without forbidden side effects, within budget? **Model-graded** checks, where a stronger model judges against a rubric; Zheng and colleagues showed in 2023 that such judges agree with people surprisingly often, but they need calibration. τ-bench added **pass^k**: does the agent succeed every time in k tries, not just once?

This course runs its own evals nightly in GitHub Actions against the real model, with no API key stored anywhere (square 32 explains how).

## Key ideas
- **Golden datasets** grow from real failures.
- **Cheapest scorer first**: deterministic, then trajectory, then LLM judge.
- **pass@k vs pass^k**: lucky once versus reliable always.
- **Freeze the world**: fixed dates and fake tools make runs reproducible.

## See it
Real results from this course's first live eval run, case by case. The one miss is a lesson in itself: the model was right, the exact-match scorer was too strict.

## Build it
The full runner is in `examples/16-evals`. A trajectory scorer:

```ts
export const trajectory = (run: { toolCalls: { name: string }[] }, rule: { first?: string; forbidden?: string[] }) => {
  const names = run.toolCalls.map((c) => c.name);
  const bad = (rule.forbidden ?? []).filter((f) => names.includes(f));
  const ok = (!rule.first || names[0] === rule.first) && bad.length === 0;
  return { score: ok ? 1 : 0, reason: bad.length ? `called ${bad.join(", ")}` : undefined };
};
```

## Where it breaks
Some tasks fail no matter how you prompt, because the model answers too fast. The next square gives it time to think.
