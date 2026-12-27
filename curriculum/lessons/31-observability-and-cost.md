---
n: 31
slug: observability-and-cost
title: "Observability and cost"
part: 5
era: "2024–2026"
hook: "Every model call and tool call as a span on a timeline, with tokens and cost attached. You cannot fix what you cannot see."
minutes: 25
concepts: [observability, eval, agent-loop]
needs: [14, 16]
visual: observability
sources:
  - { title: "OpenTelemetry, Semantic conventions for generative AI", url: "https://opentelemetry.io/docs/specs/semconv/gen-ai/" }
  - { title: "Cloudflare AI Gateway documentation", url: "https://developers.cloudflare.com/ai-gateway/" }
quiz:
  - q: "A trace span records\u2026"
    a: ["One step's timing, inputs, outputs, tokens and cost", "Only errors", "The user's password", "Screen colours"]
    c: 0
    why: "Model calls and tool calls each get one."
  - q: "OpenTelemetry's GenAI conventions give\u2026"
    a: ["Standard attributes so traces look the same across tools", "Faster models", "Free GPUs", "A chat UI"]
    c: 0
    why: "Interoperable observability."
  - q: "In the example trace, most time went to\u2026"
    a: ["Waiting for human approval", "Tool calls", "DNS", "CSS"]
    c: 0
    why: "Not the model at all."
updated: "2026-12-01"
---
## Story
An agent run is a tree of work: model calls, tool calls, sub-agents, retries. When something goes wrong, a log line saying "the agent failed" is useless. The industry converged on **tracing**: each step is a span with a start time, duration, inputs, outputs, token counts and cost, nested inside the run. OpenTelemetry defined **semantic conventions for generative AI** so traces from different frameworks look the same in any tool.

Cost needs the same attention. Tokens multiply quickly in loops and multi-agent systems. **Gateways** sit between your app and model providers to log every request, cache repeated ones, rate-limit, and fall back to another model when one is down. **Model routing** sends easy steps to small, fast models and hard ones to frontier models.

## Key ideas
- **Spans per step** with tokens, latency and cost.
- **Standard attributes** (OpenTelemetry GenAI) so tools interoperate.
- **Gateways** for logging, caching, rate limits and fallbacks.
- **Online evals**: score a sample of real traces, not only test sets.

## See it
A waterfall trace of one agent run: model turns and tool calls as bars on a timeline, with tokens on each. Tap a bar to see its details.

## Build it
Wrapping each step of the harness in a span (OpenTelemetry API):

```ts
import { trace } from "@opentelemetry/api";
const tracer = trace.getTracer("karta");
export const traced = <T>(name: string, attrs: Record<string, string | number>, fn: () => Promise<T>) =>
  tracer.startActiveSpan(name, { attributes: attrs }, async (span) => {
    try { return await fn(); } finally { span.end(); }
  });
// traced("chat claude-haiku-5-5", { "gen_ai.operation.name": "chat" }, () => model.generate(req))
```

## Where it breaks
Seeing everything is not the same as being safe. An agent that reads untrusted content and holds real permissions can be turned against you. The next square.
