---
n: 28
slug: agentic-teams
title: "Agentic teams"
part: 4
era: "2025–2026"
hook: "A planner, a coder and a reviewer, each an agent, with you as the manager who approves at the right moments."
minutes: 25
concepts: [team, multi-agent, autonomy, canvas]
needs: [24, 27]
visual:
  kind: sequence
  actors: ["You (manager)", "Planner", "Builder", "Reviewer"]
  steps:
    - { from: 0, to: 1, label: "goal: add Telegram reminders", note: "You set intent, constraints and what done means." }
    - { from: 1, to: 0, label: "plan in 4 steps, OK?", note: "First approval point: the plan, before any work." }
    - { from: 1, to: 2, label: "step 1 spec", note: "Hand-offs carry a written spec, not a chat transcript." }
    - { from: 2, to: 3, label: "diff + test results", note: "A different agent reviews, with different instructions and no stake in the code." }
    - { from: 3, to: 2, label: "fix the edge case", note: "Agents loop with each other until the reviewer passes it." }
    - { from: 3, to: 0, label: "ready to merge", note: "Second approval point: the outcome. You review the summary and the diff." }
sources:
  - { title: "Anthropic, How we built our multi-agent research system", url: "https://www.anthropic.com/engineering/multi-agent-research-system" }
  - { title: "Miro, human-to-human, human-to-agent and agent-to-agent work (2026)", url: "https://miro.com/newsroom/miro-takes-aim-at-the-gap-between-ai-potential-and-organizational-reality" }
  - { title: "GitHub, How canvases make agentic workflows visible and steerable", url: "https://github.blog/ai-and-ml/github-copilot/how-canvases-make-agentic-workflows-visible-steerable-and-cost-efficient/" }
quiz:
  - q: "Why should the reviewer agent be different from the builder?"
    a: ["Separate instructions and no stake in the code catch more problems", "It is cheaper", "It types faster", "No reason"]
    c: 0
    why: "The author should not grade their own work."
  - q: "Good hand-offs between agents are\u2026"
    a: ["Written specs, checklists and diffs", "Long chat transcripts", "Screenshots", "Voice notes"]
    c: 0
    why: "Documents beat transcripts."
  - q: "Where should the human manager approve?"
    a: ["The plan and the outcome", "Every single token", "Never", "Only the font"]
    c: 0
    why: "Two deliberate approval points."
updated: "2026-12-01"
---
## Story
Once agents can work in the background, teams start to have more agent workers than human ones. Organisations describe three modes of work running side by side: human to human, human to agent, and agent to agent. The practical pattern is a **team of agents with roles**: a planner that turns a goal into a written spec, builders that execute, and a reviewer that checks with different instructions and no stake in the work, under a human who sets intent and approves at a few deliberate points.

The hard parts are the same as in human teams: clear hand-offs, shared context that does not overflow, knowing who is doing what, and escalation when stuck. Shared surfaces such as canvases (square 22) make that visible; written specs and checklists make it reliable.

## Key ideas
- **Roles with separate instructions**: a reviewer must not be the author.
- **Hand-offs as documents**: specs, checklists, diffs, not long chats.
- **Two approval points**: the plan and the outcome.
- **Escalation**: agents say when they are stuck instead of guessing.

## See it
Watch a small team of agents take a feature from goal to ready-to-merge, with you approving the plan and the result.

## Build it
A role is mostly a system prompt plus a narrow toolset. With this repo's harness:

```ts
const reviewer = {
  system: "You review diffs. You did not write this code. Check tests, edge cases and security. Reply PASS or a numbered list of fixes.",
  tools: [readFile, runTests], // no write access
};
const verdict = await runAgent({ model, ...reviewer, prompt: `Spec:\n${spec}\n\nDiff:\n${diff}` });
```

## Where it breaks
A team still needs someone to design the process itself. The next square turns the whole delivery process into a system: the software factory.
