---
n: 24
slug: multi-agent-and-a2a
title: "Multi-agent systems and A2A"
part: 4
era: "2025–2026"
hook: "An orchestrator hands out work to specialist agents with fresh context, and agents from different companies discover and call each other."
minutes: 30
concepts: [multi-agent, protocol, context]
needs: [14, 15]
visual:
  kind: sequence
  actors: ["You", "Orchestrator", "Research agent", "Writer agent"]
  steps:
    - { from: 0, to: 1, label: "compare 3 ski resorts", note: "The lead agent plans and splits the task." }
    - { from: 1, to: 2, label: "task: snow + prices (×3)", note: "Sub-agents run in parallel, each with a clean context window." }
    - { from: 2, to: 1, label: "condensed findings", note: "Each returns a short summary, not its whole transcript." }
    - { from: 1, to: 3, label: "task: write comparison", note: "Over A2A this could be another company's agent, discovered from its Agent Card." }
    - { from: 3, to: 1, label: "artifact: table", note: "A2A tasks return artifacts and have a lifecycle: submitted, working, completed." }
    - { from: 1, to: 0, label: "Verbier wins this week", note: "The orchestrator checks and assembles the answer." }
sources:
  - { title: "Anthropic, How we built our multi-agent research system (2025)", url: "https://www.anthropic.com/engineering/multi-agent-research-system" }
  - { title: "A2A protocol", url: "https://a2a-protocol.org" }
  - { title: "InfoWorld, Getting started with AG-UI (on the protocol stack, incl. A2A)", url: "https://www.infoworld.com/article/4248550/getting-started-with-ag-ui-the-agent-user-interaction-protocol.html" }
quiz:
  - q: "In the orchestrator-worker pattern, sub-agents\u2026"
    a: ["Share one giant context", "Work with their own clean context and return condensed findings", "Never return results", "Replace the user"]
    c: 1
    why: "Context isolation is the point."
  - q: "An A2A Agent Card describes\u2026"
    a: ["An agent's skills and endpoint for discovery", "A credit card", "A GPU", "A prompt template"]
    c: 0
    why: "Served at /.well-known/agent-card.json."
  - q: "The main cost of multi-agent systems is\u2026"
    a: ["Many more tokens", "Fewer answers", "No parallelism", "They cannot use tools"]
    c: 0
    why: "Use them when the task is worth it."
updated: "2026-12-01"
---
## Story
In 2025 Anthropic described its multi-agent research system: a lead agent plans, spawns sub-agents that search in parallel with their own clean context windows, and combines their condensed findings. It beat a single agent on broad research questions, at the price of many more tokens. The pattern, **orchestrator and workers**, is now common for research, coding and analysis.

Across organisations the question became how agents discover and call each other. Google proposed the **Agent2Agent protocol (A2A)** in April 2025: each agent publishes an **Agent Card** describing its skills and endpoint, and clients send it **tasks** that move through a lifecycle and return **artifacts**. A2A complements MCP: MCP gives an agent tools, A2A lets it delegate to another agent whose internals stay private. It later joined the Agentic AI Foundation alongside MCP.

## Key ideas
- **Orchestrator–worker**: plan, fan out, condense, combine.
- **Context isolation**: sub-agents keep the lead agent's window clean.
- **Agent Cards** for discovery, **tasks** and **artifacts** for work.
- **Cost**: multi-agent runs use far more tokens. Use them when the task is worth it.

## See it
Follow a comparison task as the orchestrator fans out to researchers and hands the write-up to another agent.

## Build it
An A2A Agent Card, served at `/.well-known/agent-card.json`:

```json
{
  "name": "Gurukula tutor",
  "description": "Explains any square of the Agent Gurukula board with an example.",
  "url": "https://gurukula.vikram-gorla.com/a2a",
  "version": "1.0.0",
  "capabilities": { "streaming": true },
  "skills": [{ "id": "teach", "name": "Teach a lesson", "description": "Given a square number, teach it." }]
}
```

## Where it breaks
Agents that only talk are limited. The most valuable agents of 2025 and 2026 write and run code. The next square.
