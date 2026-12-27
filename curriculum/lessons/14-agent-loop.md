---
n: 14
slug: agent-loop
title: "The agent loop and the harness"
part: 2
era: "2023–2025"
hook: "An agent is a model using tools in a loop until it decides it is done. Everything else is the harness around that loop."
minutes: 35
concepts: [agent-loop, tool-call, autonomy]
needs: [12, 13]
ladder: { to: 27, why: "Give the same loop a sandbox, a ticket queue and no one watching, and you have a background agent." }
visual: agentloop
example: "examples/14-agent-loop"
live: "/api/plan"
sources:
  - { title: "Anthropic, Building effective agents (2024)", url: "https://www.anthropic.com/engineering/building-effective-agents" }
  - { title: "Vercel, AI SDK 6 (agents and tool approval)", url: "https://vercel.com/blog/ai-sdk-6" }
quiz:
  - q: "An agent loop stops when\u2026"
    a: ["The model makes no more tool calls (or a limit is hit)", "The first tool returns", "The user closes the tab only", "Never"]
    c: 0
    why: "Plus max steps and budgets as safety nets."
  - q: "What should happen when a tool throws an error?"
    a: ["Crash the whole run", "Return the error to the model as a result", "Hide it", "Restart the server"]
    c: 1
    why: "Errors are observations the model can act on."
  - q: "Which tool should require human approval?"
    a: ["get_weather", "send_group_message", "add two numbers", "read the time"]
    c: 1
    why: "Anything with side effects people care about."
updated: "2026-12-01"
---
## Story
In 2023 projects like AutoGPT tried to let models run themselves in loops and mostly wandered off. The ingredients were right but the models and the engineering around them were not yet reliable. By late 2024 Anthropic's guide "Building effective agents" drew the useful distinction: **workflows** follow paths you code, **agents** let the model decide the path. Start with the simplest thing that works.

The loop itself is tiny: call the model with tools; if it asks for tools, run them and append the results; repeat until it stops asking or you hit a limit. What makes it production-grade is the **harness**: validating arguments, turning errors into feedback, running independent calls in parallel, pausing for human approval before risky actions, tracing every step, counting tokens and stopping safely. Claude Code, the AI SDK's ToolLoopAgent and Cloudflare's agents are all this loop, grown up.

## Key ideas
- **Stop conditions**: no tool calls, max steps, token budget, or a "done" tool.
- **Errors are observations**: bad input or a failing tool goes back to the model, never crashes the loop.
- **Human in the loop**: risky tools require approval and default to deny.
- **Tracing**: you cannot improve what you cannot see.

## See it
Replay a real run of this course's weekend-planner agent: each model turn, each tool call, and the moment it pauses for your approval.

## Build it
The repo's own harness is `packages/karta` (Kartā means "the agent" in Pāṇini's grammar), about 150 lines with tests. Try the live planner on this site, or run `npm start -w examples/14-agent-loop`.

```ts
for (let step = 1; step <= maxSteps; step++) {
  const res = await model.generate({ system, messages, tools: specs });
  messages.push({ role: "assistant", content: res.content });
  const calls = res.content.filter((b) => b.type === "tool_use");
  if (calls.length === 0) return textOf(res.content);
  const results = await Promise.all(calls.map((c) => executeCall(c, tools, approve)));
  messages.push({ role: "user", content: results });
}
```

## Where it breaks
Your tools live inside your code. Every app would have to rewrite the same integrations for every model. The next square standardises tools.
