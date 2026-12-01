# 03 · The agent loop & harness

**Goal:** build a real agent loop from scratch, then understand what every framework adds on top.

## Concepts
An agent is **a model using tools in a loop until it decides it's done.** The *harness* is everything around that loop:

| Harness concern | In `packages/karta/src/agent.ts` |
|---|---|
| Loop + stop conditions | `for step ≤ maxSteps`, stop when no tool calls |
| Typed tools | `defineTool({ input: zodSchema, execute })` |
| Input validation | `safeParse` → error goes **back to the model** |
| Failure isolation | exceptions become `is_error` tool results; loop survives |
| Parallel tool calls | `Promise.all` over the calls in one turn |
| Human-in-the-loop | `needsApproval` + `approve()` callback; default **deny** |
| Tracing | `onEvent` for every model turn and tool call (ms, errors) |
| Cost accounting | token usage summed across steps |
| Cancellation | `AbortSignal` |
| Provider independence | `Model` interface; `anthropic()` and `mockModel()` adapters |

What production harnesses add next: streaming, context compaction, persistence/resume, sub-agents, permission policies, sandboxes. Claude Code, AI SDK's `ToolLoopAgent` and Cloudflare's `AIChatAgent` are all this loop, grown up.

## Run
```bash
npm start -w examples/03-agent-loop -- "Ski Verbier or hike near Aigle on Saturday? Pack and tell the family group."
npm test   # harness tests run with a scripted mock model — no API key
```
You'll be prompted before `send_group_message` runs. Try answering `n` and see how the model adapts.

## Exercises
1. Add a `budget` stop condition: stop when tokens exceed N.
2. Make `needsApproval` a function: only ask when the message mentions money.
3. Add compaction: when `messages` > 20, summarise the oldest 10 tool results.
4. Rebuild the same agent with AI SDK `ToolLoopAgent` (v7) and Cloudflare `AIChatAgent`. Diff the line count and what you gained/lost.
5. Write a "done" tool pattern: the agent must call `finish({answer})` to stop.

## Further
- Anthropic: "Building effective agents" (workflows vs agents) · AI SDK agents docs · Cloudflare Agents docs
