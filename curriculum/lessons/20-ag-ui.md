---
n: 20
slug: ag-ui
title: "AG-UI: the agent–user interaction protocol"
part: 3
era: "2025–2026"
hook: "MCP connects agents to tools, A2A connects agents to agents. AG-UI connects agents to the app in front of you."
minutes: 25
concepts: [protocol, streaming, ui, saas]
needs: [19]
ladder: { to: 30, why: "A shared event stream between agent and app is how products embed agents. Leap to agents inside SaaS." }
visual:
  kind: sequence
  actors: ["Agent backend", "AG-UI events", "Your frontend"]
  steps:
    - { from: 0, to: 1, label: "RUN_STARTED", note: "Any framework (LangGraph, Mastra, Pydantic AI, your own loop) emits the same event types." }
    - { from: 1, to: 2, label: "TEXT_MESSAGE_CONTENT", note: "Streaming text arrives as deltas the UI appends." }
    - { from: 0, to: 1, label: "TOOL_CALL_START / ARGS", note: "The UI can show the tool being called, or run a frontend tool itself." }
    - { from: 0, to: 1, label: "STATE_DELTA (JSON Patch)", note: "Shared state stays in sync both ways without resending everything." }
    - { from: 2, to: 0, label: "user edits state", note: "The human changes a field; the agent sees it on its next step." }
    - { from: 1, to: 2, label: "RUN_FINISHED", note: "The run ends; the transcript and state are ready to resume." }
sources:
  - { title: "AG-UI protocol on GitHub", url: "https://github.com/ag-ui-protocol/ag-ui" }
  - { title: "InfoWorld, Getting started with AG-UI", url: "https://www.infoworld.com/article/4248550/getting-started-with-ag-ui-the-agent-user-interaction-protocol.html" }
quiz:
  - q: "AG-UI standardises communication between\u2026"
    a: ["Agents and tools", "An agent backend and the user-facing app", "Two databases", "GPUs"]
    c: 1
    why: "MCP is tools, A2A is agents, AG-UI is the app."
  - q: "STATE_DELTA events carry changes as\u2026"
    a: ["Screenshots", "JSON Patch", "CSV", "Audio"]
    c: 1
    why: "Small patches keep agent and UI in sync."
  - q: "Frontend tools let the agent\u2026"
    a: ["Run functions inside the user's app", "Train itself", "Skip approvals", "Read your email"]
    c: 0
    why: "The agent can act in the UI."
updated: "2026-12-01"
---
## Story
AG-UI came out of CopilotKit's work with LangGraph and CrewAI and was released as an open, event-based protocol. Instead of each agent framework inventing its own streaming format, the agent backend emits a small set of standard events (roughly sixteen types): run lifecycle, text message start, content and end, tool call start, arguments and end, and state snapshots or deltas expressed as JSON Patch.

Because the events are standard, one frontend can talk to many agent frameworks, and features like **shared state** (the agent and the user editing the same object), **frontend tools** (the agent calls a function that runs in the browser) and **human-in-the-loop** approvals work the same way everywhere. It sits alongside the other protocols of the agent stack: MCP for tools, A2A for agent-to-agent, and UI payload formats such as A2UI.

## Key ideas
- **Event types, not frameworks**: the contract is the stream.
- **JSON Patch state deltas** keep agent and UI in sync cheaply.
- **Frontend tools** let the agent act inside the user's app.
- **Transport-agnostic**: SSE, WebSockets or webhooks.

## See it
Step through the events of one run as they flow from the agent backend to the frontend, including the user editing shared state mid-run.

## Build it
Emitting AG-UI-shaped events from your own loop (event names from the spec):

```ts
emit({ type: "RUN_STARTED", threadId, runId });
emit({ type: "TEXT_MESSAGE_START", messageId, role: "assistant" });
emit({ type: "TEXT_MESSAGE_CONTENT", messageId, delta: "Checking the weather…" });
emit({ type: "STATE_DELTA", delta: [{ op: "replace", path: "/trip/day", value: "Saturday" }] });
emit({ type: "RUN_FINISHED", threadId, runId });
```

## Where it breaks
Text and state are still rendered by your own components. What if the agent could send a whole interface? The next square.
