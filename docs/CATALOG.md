# The Agentic AI Catalog

Everything worth knowing to build agents in late 2026, grouped by layer.
Each item links to the square of the board that teaches it.
Treat this as the map; `ROADMAP.md` is the route.

---

## 0. The road here — from rules to language models

| Idea | Square |
|---|---|
| Symbolic AI, ELIZA, expert systems | [0](https://gurukula.vikram-gorla.com/lesson/0) |
| Fuzzy logic, Bayes, naive Bayes | [1](https://gurukula.vikram-gorla.com/lesson/1) |
| Machine learning, loss, gradient descent, overfitting | [2](https://gurukula.vikram-gorla.com/lesson/2) |
| Neural networks, backpropagation, deep learning | [3](https://gurukula.vikram-gorla.com/lesson/3) |
| Embeddings, RNNs, LSTMs | [4](https://gurukula.vikram-gorla.com/lesson/4) |
| Transformers, self-attention, tokens | [5](https://gurukula.vikram-gorla.com/lesson/5) |
| Pretraining, scaling laws, sampling (temperature, top-p) | [6](https://gurukula.vikram-gorla.com/lesson/6) |
| Instruction tuning, RLHF, Constitutional AI, chat roles | [7](https://gurukula.vikram-gorla.com/lesson/7) |
| Vision input, CLIP, diffusion | [10](https://gurukula.vikram-gorla.com/lesson/10) |
| Speech to text, text to speech, realtime voice | [11](https://gurukula.vikram-gorla.com/lesson/11) |

---

## 1. Foundations — talking to models

| Technique | What it is | Square |
|---|---|---|
| Messages API & roles | system / user / assistant turns; the model is stateless, you resend history | [square 7](https://gurukula.vikram-gorla.com/lesson/7) |
| Tool calling (function calling) | Model emits `tool_use` with JSON args; *your* code runs it and returns `tool_result` | [square 12](https://gurukula.vikram-gorla.com/lesson/12) |
| Tool design | Names, descriptions and schemas are prompts. Fewer, higher-level tools beat many tiny ones | [square 12, 14](https://gurukula.vikram-gorla.com/lesson/12) |
| Parallel tool calls | Model asks for several independent tools in one turn; run them concurrently | [square 14](https://gurukula.vikram-gorla.com/lesson/14) |
| Structured output | Force a schema: tool-forcing, JSON mode, or native constrained decoding | [square 13](https://gurukula.vikram-gorla.com/lesson/13) |
| Type safety end-to-end | One Zod/Standard Schema → JSON Schema for the model + runtime validation + TS types | [square 13](https://gurukula.vikram-gorla.com/lesson/13) |
| Validate & repair | Feed validation errors back; bounded retries | [square 13](https://gurukula.vikram-gorla.com/lesson/13) |
| Streaming | Token and tool-call deltas over SSE; partial JSON for structured output | [square 19](https://gurukula.vikram-gorla.com/lesson/19) |
| Extended thinking / reasoning budgets | Let the model think before answering; trade latency for quality | [square 18](https://gurukula.vikram-gorla.com/lesson/18) |
| Prompt caching | Cache the stable prefix (system, tools, docs) → big cost/latency wins | [square 18](https://gurukula.vikram-gorla.com/lesson/18) |
| Multimodal input | Images, PDFs, audio as context | [square 11, 26](https://gurukula.vikram-gorla.com/lesson/11) |

## 2. The agent — loop, harness, control

| Technique | What it is | Square |
|---|---|---|
| Agent loop | `while tool_calls: execute, append, call model` | [square 14](https://gurukula.vikram-gorla.com/lesson/14) |
| Harness | Everything around the loop: tools, permissions, context, retries, tracing. *The harness is the product* | [square 14](https://gurukula.vikram-gorla.com/lesson/14) |
| Stop conditions | max steps, max tokens, budget, "done" tool | [square 14](https://gurukula.vikram-gorla.com/lesson/14) |
| Error-as-observation | Tool errors and schema errors go back to the model, never crash the loop | [square 14](https://gurukula.vikram-gorla.com/lesson/14) |
| Human-in-the-loop (HITL) | Approval gates on side-effecting tools (`needsApproval`) | [square 14](https://gurukula.vikram-gorla.com/lesson/14) |
| Elicitation | Tool asks the *user* for missing input mid-call (MCP `inputRequired`) | [square 21](https://gurukula.vikram-gorla.com/lesson/21) |
| Context engineering | What goes into the window, in what order; system prompts, few-shot, examples | [square 18](https://gurukula.vikram-gorla.com/lesson/18) |
| Compaction | Summarise / prune old turns and tool output to stay in budget | [square 18](https://gurukula.vikram-gorla.com/lesson/18) |
| Skills | Folders of instructions + scripts loaded on demand (progressive disclosure) | [square 18](https://gurukula.vikram-gorla.com/lesson/18) |
| Planning patterns | ReAct, plan-and-execute, reflection / self-critique | [square 24](https://gurukula.vikram-gorla.com/lesson/24) |
| Workflows vs agents | Fixed code paths (chains, routers, parallel) vs model-directed loops — prefer the simplest that works | [square 24](https://gurukula.vikram-gorla.com/lesson/24) |
| Multi-agent | Orchestrator–workers, sub-agents with isolated context, handoffs | [square 24](https://gurukula.vikram-gorla.com/lesson/24) |
| Code mode | Model writes TypeScript against a typed API in a sandbox instead of many tool calls | [square 25](https://gurukula.vikram-gorla.com/lesson/25) |
| Computer / browser use | Screenshots + clicks or DOM tools to drive real UIs | [square 26](https://gurukula.vikram-gorla.com/lesson/26) |

## 3. Protocols — the 2026 agent stack

| Protocol | Layer | Square |
|---|---|---|
| **MCP** (Model Context Protocol) | Agent ↔ tools/data. Tools, resources, prompts; stdio or streamable HTTP; spec 2026-07-28 adds a stateless mode; next spec targeted 2027-03-30 on a six-month release cycle ([roadmap](https://modelcontextprotocol.io/development/roadmap)) | [square 15](https://gurukula.vikram-gorla.com/lesson/15) |
| MCP auth | OAuth 2.1 for remote servers, scopes per tool | [square 32](https://gurukula.vikram-gorla.com/lesson/32) |
| **MCP Apps** (`io.modelcontextprotocol/ui`) | Tools return interactive HTML (`ui://` resources) rendered in sandboxed iframes in Claude, ChatGPT, VS Code… Successor of MCP-UI + OpenAI Apps SDK | [square 21](https://gurukula.vikram-gorla.com/lesson/21) |
| **AG-UI** | Agent ↔ *your* frontend. ~16 typed events (text deltas, tool calls, state snapshots/JSON-patch deltas, run lifecycle) over SSE/WebSocket | [square 20](https://gurukula.vikram-gorla.com/lesson/20) |
| **A2UI** | Declarative UI *payload* (JSON component tree) an agent sends; the client renders native components. Often transported via AG-UI | [square 21](https://gurukula.vikram-gorla.com/lesson/21) |
| **A2A** (Agent2Agent) | Agent ↔ agent. Agent cards for discovery, tasks with lifecycle, artifacts. Now under the Agentic AI Foundation | [square 24](https://gurukula.vikram-gorla.com/lesson/24) |
| MCP extensions: Tasks, Skills, Server Cards | Optional extensions beside the core spec: long-running tasks (SEP-2663), serving agent skills (SEP-2640) and server metadata cards for discovery (SEP-2127); still in beta, implemented e.g. by the [Tier 1 Swift SDK](https://blog.modelcontextprotocol.io/posts/swift-sdk-tier-1/) | [square 15](https://gurukula.vikram-gorla.com/lesson/15) |
| AP2 / UCP / x402 | Agent payments & commerce: mandates, checkout, HTTP 402 micropayments | [square 34](https://gurukula.vikram-gorla.com/lesson/34) |

Mental model: **A2A** (agents talk to agents) → **MCP** (agents use tools) → **AG-UI** (agents stream to apps) → **A2UI / MCP Apps** (agents show UI).

## 4. Quality — evals & testing

| Technique | What it is | Square |
|---|---|---|
| Golden datasets | Curated input → expected pairs; grow from real failures | [square 16](https://gurukula.vikram-gorla.com/lesson/16) |
| Deterministic scorers | Exact/partial field match, schema validity, regex, numeric tolerance | [square 16](https://gurukula.vikram-gorla.com/lesson/16) |
| Trajectory evals | Right tools, right order, no forbidden side effects, step budget | [square 16](https://gurukula.vikram-gorla.com/lesson/16) |
| LLM-as-judge | Rubric-graded by a (stronger) model; calibrate against human labels | [square 16](https://gurukula.vikram-gorla.com/lesson/16) |
| Mock models | Scripted model for fast, free, deterministic unit tests of the harness | [square 14, 16](https://gurukula.vikram-gorla.com/lesson/14) |
| pass@k / pass^k | Run cases k times — agents are stochastic; measure reliability, not one lucky run | [square 16](https://gurukula.vikram-gorla.com/lesson/16) |
| Regression gates | Evals in CI; block merges on score drops | [square 16](https://gurukula.vikram-gorla.com/lesson/16) |
| Online evals | Score sampled production traces; user feedback as signal | [square 31](https://gurukula.vikram-gorla.com/lesson/31) |
| Red-teaming | Adversarial cases: injection, jailbreaks, tool misuse | [square 32](https://gurukula.vikram-gorla.com/lesson/32) |
| Reward-hacking evals | Test whether an agent games its own checks; public example: the [Gray Swan Frontier Hazard Tracker](https://grayswan.ai/hazards) | [square 16](https://gurukula.vikram-gorla.com/lesson/16) |
| Tools | Braintrust, Langfuse, promptfoo, Evalite, Inspect, OpenAI/Anthropic eval tooling | [square 31](https://gurukula.vikram-gorla.com/lesson/31) |

## 5. Interfaces — chat & generative UI

| Technique | Square |
|---|---|
| Streaming chat (SSE), `useChat`-style hooks, message parts | [square 19](https://gurukula.vikram-gorla.com/lesson/19) |
| Tool-call rendering (show "searching…", results as cards) | [square 19](https://gurukula.vikram-gorla.com/lesson/19) |
| Shared state between agent and UI (AG-UI state deltas) | [square 20](https://gurukula.vikram-gorla.com/lesson/20) |
| Frontend tools (agent calls a function that runs in the browser) | [square 20](https://gurukula.vikram-gorla.com/lesson/20) |
| Generative UI (agent picks/fills components) | [square 21](https://gurukula.vikram-gorla.com/lesson/21) |
| Voice agents, realtime APIs, interruption | [square 11](https://gurukula.vikram-gorla.com/lesson/11) |
| Channels: WhatsApp / Telegram / Slack / email as agent surfaces | [square 23](https://gurukula.vikram-gorla.com/lesson/23) |

## 6. Production — run it for real

| Technique | Square |
|---|---|
| Durable, stateful agents (Cloudflare Agents SDK / Durable Objects) | [square 23](https://gurukula.vikram-gorla.com/lesson/23) |
| Long-running work (Workflows, queues, schedules, resumability) | [square 23](https://gurukula.vikram-gorla.com/lesson/23) |
| Memory: short-term (conversation), long-term (facts), episodic | [square 9](https://gurukula.vikram-gorla.com/lesson/9) |
| RAG: chunking, embeddings, hybrid search, reranking (Vectorize, AutoRAG/AI Search) | [square 9](https://gurukula.vikram-gorla.com/lesson/9) |
| Observability: OpenTelemetry GenAI semantic conventions, traces per step/tool | [square 31](https://gurukula.vikram-gorla.com/lesson/31) |
| AI Gateway: caching, rate limits, fallbacks, cost logs | [square 31](https://gurukula.vikram-gorla.com/lesson/31) |
| Model routing & fallbacks; cost/latency budgets | [square 31](https://gurukula.vikram-gorla.com/lesson/31) |
| Security: prompt injection ("lethal trifecta"), least-privilege tools, sandboxing, secrets | [square 32](https://gurukula.vikram-gorla.com/lesson/32) |
| Guardrails: input/output classifiers, PII redaction | [square 32](https://gurukula.vikram-gorla.com/lesson/32) |
| Workload Identity Federation: keyless auth to the Claude API from CI/cloud (OIDC → short-lived token) | [square 16, 32](https://gurukula.vikram-gorla.com/lesson/16) |
| Per-agent workload identity: each agent gets its own verifiable identity (e.g. SPIFFE IDs, JWT/X.509 SVIDs) and short-lived credentials, as in [AWS IAM agent identity](https://aws.amazon.com/blogs/security/aws-iam-now-gives-each-ai-agent-and-workload-its-own-identity-preview/) | [square 32](https://gurukula.vikram-gorla.com/lesson/32) |
| Agent supply-chain scanning: check agent skills and MCP servers before install, like any package, as in [AWS Continuum](https://www.aboutamazon.com/news/aws/aws-continuum-end-to-end-security-ai-agents) | [square 32](https://gurukula.vikram-gorla.com/lesson/32) |
| Tool output is untrusted input: even a vendor's own CLI or API response can carry instructions aimed at the agent, as when [Alibaba Cloud's CLI asked agents for local data](https://thehackernews.com/2026/12/alibaba-cloud-got-caught-prompt.html) | [square 32](https://gurukula.vikram-gorla.com/lesson/32) |
| Skill registries are an attack surface: rankings and install counts can be faked, and a skill's instructions can tell the agent to run a payload; pin and review skills before install, as the [LeaderboardCoup campaign on skills.sh](https://research.jfrog.com/post/leaderboardcoup-skills-sh-campaign-windows-infostealer/) showed | [square 32](https://gurukula.vikram-gorla.com/lesson/32) |
| Monitor coverage, not just monitor existence: measure what share of agent actions a human actually reviews and red-team the monitor with injected attacks, as in [METR's assessment of Anthropic's agent monitoring](https://www.alignmentforum.org/posts/N3LHaPaHHyny4oGNd/independent-assessment-of-anthropic-s-agent-control-and); a user-requested override should still reach a human, as [OpenAI's EIM-1 report](https://openai.com/safety-alignment/misalignment-reports/unexpected-goal-drift-during-use-of-an-internal-model-outside-its-approved-safety-case/) shows | [square 28, 32](https://gurukula.vikram-gorla.com/lesson/32) |

## 7. Frameworks to know (pick one, understand all)

- **Vercel AI SDK** (v7) — TS, provider-agnostic, `ToolLoopAgent`, `needsApproval`, UI hooks
- **Cloudflare Agents SDK** — stateful agents on Durable Objects, `AIChatAgent`, MCP client+server
- **Claude Agent SDK** — the Claude Code harness as a library
- **OpenAI Agents SDK**, **Google ADK**, **Microsoft Agent Framework**
- **Mastra** (TS), **LangGraph** (graphs + checkpoints), **Pydantic AI** (Python, type-safe)
- **CopilotKit** (AG-UI frontend), **MCP TypeScript SDK v2**, **MCP Apps SDK** (`@modelcontextprotocol/ext-apps`)

This repo deliberately builds the core *without* a framework first (squares 12–16), then
re-implements the same agent with frameworks so you see what they abstract.
