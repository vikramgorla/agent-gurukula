---
n: 29
slug: software-factories
title: "Software factories"
part: 4
era: "2026"
hook: "2026's loudest idea: a repeatable system where agents take work from intake to verified release, and engineers design the factory instead of typing every line."
minutes: 25
concepts: [factory, autonomy, eval, team, observability]
needs: [27, 28]
visual:
  kind: pipeline
  item: "Feature request"
  stages:
    - { name: "Intake", who: "human", note: "People decide what is worth building and write the intent." }
    - { name: "Context", who: "auto", note: "Code, docs, tickets and past decisions gathered automatically." }
    - { name: "Planning", who: "agent", note: "A spec with acceptance criteria." }
    - { name: "Execution", who: "auto", note: "Builder agents in parallel sandboxes." }
    - { name: "Review", who: "human", note: "Automated checks first, then the human gate." }
    - { name: "Delivery", who: "auto", note: "CI/CD ships it behind flags." }
    - { name: "Observability", who: "auto", note: "Traces and evals feed back into the next loop." }
sources:
  - { title: "Vercel, What is an AI software factory?", url: "https://vercel.com/i/what-is-an-ai-software-factory" }
  - { title: "Factory.ai, What is a software factory? The architecture", url: "https://factory.ai/articles/what-is-a-software-factory-architecture" }
  - { title: "Qodo, What is a software factory?", url: "https://www.qodo.ai/?p=23009" }
  - { title: "Gartner, Innovation Insight: AI Software Factories (2026)", url: "https://www.gartner.com/en/documents/8397881" }
quiz:
  - q: "An AI software factory is\u2026"
    a: ["A repeatable system where agents do defined work through checks and review", "A building full of servers", "A single prompt", "A code editor theme"]
    c: 0
    why: "Vercel's definition."
  - q: "Early adopters found the new bottleneck was\u2026"
    a: ["Quality and verification", "Keyboard supply", "Domain names", "Fonts"]
    c: 0
    why: "Generation got fast; checking did not."
  - q: "In a factory, humans mainly own\u2026"
    a: ["Intent and approval", "Every line of code", "Nothing", "Only deployments"]
    c: 0
    why: "Engineers design the factory and its gates."
updated: "2026-12-01"
---
## Story
The term "software factory" is decades old, but in 2026 it came back with a new meaning. Vercel defines an AI software factory as a repeatable development system in which agents perform defined work and pass their results through checks and review. Factory.ai rebranded around it in June 2026, it was a core theme at AI Engineer World's Fair 2026, and Gartner published an Innovation Insight on AI software factories in September 2026.

The lesson the early adopters share is that generation got fast and **quality became the bottleneck**. A factory that builds fast without checking its own output only produces problems faster, so the working designs put as much engineering into specs, evals, review agents and human gates as into the builders. Engineers increasingly become process engineers: they design the pipeline and its gates.

This course is a small factory: lessons are specs, CI runs the checks, evals run nightly, a scheduled agent proposes updates, and a human approves.

## Key ideas
- **Specs in, verified releases out**: humans own intent and approval.
- **A quality layer the generator does not control.**
- **Follow the bottleneck**: it moves from coding to review to deciding what to build.
- **Feedback**: observability and evals close the loop.

## See it
The assembly line from intake to observability, with each station marked human, agent or automatic.

## Build it
Start your factory as a single config: which work an agent may take, which checks must pass, who approves.

```yaml
# factory.yml (illustrative)
intake: { source: github-issues, label: "agent-ok" }
build: { agent: claude-code, sandbox: container, max_turns: 40 }
checks: [typecheck, unit-tests, evals: { threshold: 0.8 }, review-agent]
gate: { human: required, reviewers: [vikramgorla] }
deliver: { on_merge: cloudflare-workers-builds }
```

## Where it breaks
Factories build software. But most people meet agents inside the products they already use. The next square.
