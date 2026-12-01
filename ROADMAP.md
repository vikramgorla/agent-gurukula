# Roadmap

## Route (≈ 2 lessons / week → ~10 weeks)

### Phase 1 — Core (by hand) ✅
- [x] 01 Tool calling
- [x] 02 Type-safe structured output
- [x] 03 Agent loop & harness
- [x] 04 MCP server (stateless, Workers)
- [x] 05 Evals

### Phase 2 — Interfaces
- [ ] 06 Streaming chat UI — SSE from the Worker, render tool calls; then the same with AI SDK `useChat` and Cloudflare `AIChatAgent`
- [ ] 07 AG-UI — emit AG-UI events from `runAgent` (`RUN_STARTED`, `TEXT_MESSAGE_*`, `TOOL_CALL_*`, `STATE_DELTA`); connect a CopilotKit frontend
- [ ] 08 MCP Apps — `chf_split` returns a `ui://` bill-splitter widget; test in Claude + MCP Inspector
- [ ] 09 Generative UI & A2UI — agent sends a component tree; client renders it

### Phase 3 — Systems
- [ ] 10 A2A — publish an agent card for the planner; a second agent delegates to it
- [ ] 11 Context engineering — prompt caching, compaction, skills, thinking budgets
- [ ] 12 Memory & RAG — Vectorize + D1, hybrid search, long-term memory with forgetting
- [ ] 13 Multi-agent — router, orchestrator-workers, sub-agents with isolated context
- [ ] 14 Durable agents — Cloudflare Agents SDK, schedules, Workflows, WhatsApp/Telegram channel

### Phase 4 — Production
- [ ] 15 Observability — OTel GenAI spans, AI Gateway, cost dashboards, online evals
- [ ] 16 Security — prompt-injection red-team suite, least-privilege tools, MCP OAuth
- [ ] 17 Code mode — agent writes TS against a typed API in a sandbox
- [ ] 18 Browser & computer use
- [ ] 19 Voice & realtime
- [ ] 20 Agent commerce — AP2 / UCP / x402

## Keeping it alive

| Rhythm | What happens | How |
|---|---|---|
| Every push | typecheck + offline tests | `ci.yml` |
| Push to `main` | deploy the site | Cloudflare Workers Builds |
| Nightly | live eval suite on the pinned model; fails loudly on regressions | `evals.yml` |
| Weekly | Renovate/Dependabot PRs for `agents`, `@modelcontextprotocol/*`, `ai`, `zod`; CI tells you what broke | `dependabot.yml` |
| Weekly | "What changed in agents" issue: spec releases (MCP, AG-UI, A2A), SDK changelogs → triage into lessons | `radar.yml` opens an issue; a scheduled Claude task can fill it |
| Per lesson | `docs/LEARNING-LOG.md` entry: what surprised you, what you'd do differently | template below |
| Per lesson | one short public write-up (blog/LinkedIn) linking the live demo | forces clarity |

**Rule of thumb:** a lesson is *done* when it has README + code + offline test + live route + one eval case.

## Lesson template
```
examples/NN-name/
  README.md     Goal · Concepts · Run · Read the code · Exercises · Further
  src/          runnable code, exported functions reused by apps/site
  test/         offline tests (mock model)
```
Then: add a route in `apps/site/src/index.ts`, flip status in `apps/site/src/lessons.ts`, tick it here.
