# The Agentic AI Catalog

Everything worth knowing to build agents in late 2026, grouped by layer.
Each item links to the lesson that teaches it (✅ live · 🔜 next · 📋 planned).
Treat this as the map; `ROADMAP.md` is the route.

---

## 1. Foundations — talking to models

| Technique | What it is | Lesson |
|---|---|---|
| Messages API & roles | system / user / assistant turns; the model is stateless, you resend history | ✅ 01 |
| Tool calling (function calling) | Model emits `tool_use` with JSON args; *your* code runs it and returns `tool_result` | ✅ 01 |
| Tool design | Names, descriptions and schemas are prompts. Fewer, higher-level tools beat many tiny ones | ✅ 01, 03 |
| Parallel tool calls | Model asks for several independent tools in one turn; run them concurrently | ✅ 03 |
| Structured output | Force a schema: tool-forcing, JSON mode, or native constrained decoding | ✅ 02 |
| Type safety end-to-end | One Zod/Standard Schema → JSON Schema for the model + runtime validation + TS types | ✅ 02 |
| Validate & repair | Feed validation errors back; bounded retries | ✅ 02 |
| Streaming | Token and tool-call deltas over SSE; partial JSON for structured output | 🔜 06 |
| Extended thinking / reasoning budgets | Let the model think before answering; trade latency for quality | 📋 11 |
| Prompt caching | Cache the stable prefix (system, tools, docs) → big cost/latency wins | 📋 11 |
| Multimodal input | Images, PDFs, audio as context | 📋 18/19 |

## 2. The agent — loop, harness, control

| Technique | What it is | Lesson |
|---|---|---|
| Agent loop | `while tool_calls: execute, append, call model` | ✅ 03 |
| Harness | Everything around the loop: tools, permissions, context, retries, tracing. *The harness is the product* | ✅ 03 |
| Stop conditions | max steps, max tokens, budget, "done" tool | ✅ 03 |
| Error-as-observation | Tool errors and schema errors go back to the model, never crash the loop | ✅ 03 |
| Human-in-the-loop (HITL) | Approval gates on side-effecting tools (`needsApproval`) | ✅ 03 |
| Elicitation | Tool asks the *user* for missing input mid-call (MCP `inputRequired`) | 📋 08 |
| Context engineering | What goes into the window, in what order; system prompts, few-shot, examples | 📋 11 |
| Compaction | Summarise / prune old turns and tool output to stay in budget | 📋 11 |
| Skills | Folders of instructions + scripts loaded on demand (progressive disclosure) | 📋 11 |
| Planning patterns | ReAct, plan-and-execute, reflection / self-critique | 📋 13 |
| Workflows vs agents | Fixed code paths (chains, routers, parallel) vs model-directed loops — prefer the simplest that works | 📋 13 |
| Multi-agent | Orchestrator–workers, sub-agents with isolated context, handoffs | 📋 13 |
| Code mode | Model writes TypeScript against a typed API in a sandbox instead of many tool calls | 📋 17 |
| Computer / browser use | Screenshots + clicks or DOM tools to drive real UIs | 📋 18 |

## 3. Protocols — the 2026 agent stack

| Protocol | Layer | Lesson |
|---|---|---|
| **MCP** (Model Context Protocol) | Agent ↔ tools/data. Tools, resources, prompts; stdio or streamable HTTP; spec 2026-07-28 adds a stateless mode | ✅ 04 |
| MCP auth | OAuth 2.1 for remote servers, scopes per tool | 📋 16 |
| **MCP Apps** (`io.modelcontextprotocol/ui`) | Tools return interactive HTML (`ui://` resources) rendered in sandboxed iframes in Claude, ChatGPT, VS Code… Successor of MCP-UI + OpenAI Apps SDK | 🔜 08 |
| **AG-UI** | Agent ↔ *your* frontend. ~16 typed events (text deltas, tool calls, state snapshots/JSON-patch deltas, run lifecycle) over SSE/WebSocket | 🔜 07 |
| **A2UI** | Declarative UI *payload* (JSON component tree) an agent sends; the client renders native components. Often transported via AG-UI | 📋 09 |
| **A2A** (Agent2Agent) | Agent ↔ agent. Agent cards for discovery, tasks with lifecycle, artifacts. Now under the Agentic AI Foundation | 📋 10 |
| AP2 / UCP / x402 | Agent payments & commerce: mandates, checkout, HTTP 402 micropayments | 📋 20 |

Mental model: **A2A** (agents talk to agents) → **MCP** (agents use tools) → **AG-UI** (agents stream to apps) → **A2UI / MCP Apps** (agents show UI).

## 4. Quality — evals & testing

| Technique | What it is | Lesson |
|---|---|---|
| Golden datasets | Curated input → expected pairs; grow from real failures | ✅ 05 |
| Deterministic scorers | Exact/partial field match, schema validity, regex, numeric tolerance | ✅ 05 |
| Trajectory evals | Right tools, right order, no forbidden side effects, step budget | ✅ 05 |
| LLM-as-judge | Rubric-graded by a (stronger) model; calibrate against human labels | ✅ 05 |
| Mock models | Scripted model for fast, free, deterministic unit tests of the harness | ✅ 03, 05 |
| pass@k / pass^k | Run cases k times — agents are stochastic; measure reliability, not one lucky run | ✅ 05 |
| Regression gates | Evals in CI; block merges on score drops | ✅ 05 |
| Online evals | Score sampled production traces; user feedback as signal | 📋 15 |
| Red-teaming | Adversarial cases: injection, jailbreaks, tool misuse | 📋 16 |
| Tools | Braintrust, Langfuse, promptfoo, Evalite, Inspect, OpenAI/Anthropic eval tooling | 📋 15 |

## 5. Interfaces — chat & generative UI

| Technique | Lesson |
|---|---|
| Streaming chat (SSE), `useChat`-style hooks, message parts | 🔜 06 |
| Tool-call rendering (show "searching…", results as cards) | 🔜 06 |
| Shared state between agent and UI (AG-UI state deltas) | 🔜 07 |
| Frontend tools (agent calls a function that runs in the browser) | 🔜 07 |
| Generative UI (agent picks/fills components) | 📋 09 |
| Voice agents, realtime APIs, interruption | 📋 19 |
| Channels: WhatsApp / Telegram / Slack / email as agent surfaces | 📋 14 |

## 6. Production — run it for real

| Technique | Lesson |
|---|---|
| Durable, stateful agents (Cloudflare Agents SDK / Durable Objects) | 📋 14 |
| Long-running work (Workflows, queues, schedules, resumability) | 📋 14 |
| Memory: short-term (conversation), long-term (facts), episodic | 📋 12 |
| RAG: chunking, embeddings, hybrid search, reranking (Vectorize, AutoRAG/AI Search) | 📋 12 |
| Observability: OpenTelemetry GenAI semantic conventions, traces per step/tool | 📋 15 |
| AI Gateway: caching, rate limits, fallbacks, cost logs | 📋 15 |
| Model routing & fallbacks; cost/latency budgets | 📋 15 |
| Security: prompt injection ("lethal trifecta"), least-privilege tools, sandboxing, secrets | 📋 16 |
| Guardrails: input/output classifiers, PII redaction | 📋 16 |
| Workload Identity Federation: keyless auth to the Claude API from CI/cloud (OIDC → short-lived token) | ✅ 05, 📋 16 |

## 7. Frameworks to know (pick one, understand all)

- **Vercel AI SDK** (v7) — TS, provider-agnostic, `ToolLoopAgent`, `needsApproval`, UI hooks
- **Cloudflare Agents SDK** — stateful agents on Durable Objects, `AIChatAgent`, MCP client+server
- **Claude Agent SDK** — the Claude Code harness as a library
- **OpenAI Agents SDK**, **Google ADK**, **Microsoft Agent Framework**
- **Mastra** (TS), **LangGraph** (graphs + checkpoints), **Pydantic AI** (Python, type-safe)
- **CopilotKit** (AG-UI frontend), **MCP TypeScript SDK v2**, **MCP Apps SDK** (`@modelcontextprotocol/ext-apps`)

This repo deliberately builds the core *without* a framework first (lessons 01–05), then
re-implements the same agent with frameworks so you see what they abstract.
