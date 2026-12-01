# Agent Gurukula

*Gurukula (ಗುರುಕುಲ / గురుకులం / गुरुकुल): the traditional school where you live with the guru and learn by doing.*

A living, hands-on curriculum for building AI agents — from the raw tool-calling protocol to MCP Apps, AG-UI and A2A.
Every lesson = **docs + runnable TypeScript + tests + a live demo** on Cloudflare.

- 🗺️ **[docs/CATALOG.md](docs/CATALOG.md)** — every technique, grouped by layer
- 🧭 **[ROADMAP.md](ROADMAP.md)** — lesson order, status, and how this repo stays current
- 🌐 **Live:** `https://agent-gurukula.<your-subdomain>.workers.dev` (try-it forms + `/mcp` endpoint)

## Lessons

| # | Lesson | You build | Status |
|---|---|---|---|
| 01 | [Tool calling](examples/01-tool-calling) | the raw protocol with two `fetch` calls | ✅ |
| 02 | [Type-safe structured output](examples/02-structured-output) | Zod → JSON Schema → validate → repair | ✅ |
| 03 | [Agent loop & harness](examples/03-agent-loop) | your own `runAgent()` with HITL approvals | ✅ |
| 04 | [MCP server](examples/04-mcp-server) | stateless remote MCP server on a Worker | ✅ |
| 05 | [Evals](examples/05-evals) | golden sets, trajectory scoring, CI gate | ✅ |
| 06 | Streaming chat UI | SSE chat with tool-call rendering | 🔜 |
| 07 | AG-UI | agent ↔ frontend event stream, shared state | 🔜 |
| 08 | MCP Apps | a tool that renders interactive UI inside Claude | 🔜 |
| 09–20 | Generative UI/A2UI, A2A, context engineering, memory/RAG, multi-agent, durable agents, observability, security, code mode, computer use, voice, agent payments | | 📋 |

## Layout
```
packages/karta/     Kartā (कर्ता, "the agent" in Pāṇini's grammar): the tiny provider-neutral agent harness (types, tools, loop, structured output, mock model)
examples/NN-*/      one folder per lesson: README (the lesson) + src + test
apps/site/           Cloudflare Worker hosting every lesson's live demo + /mcp
docs/               catalog, concept notes, learning log
examples/05-evals/evals/results/   eval run outputs (gitignored)
```

## Quick start
```bash
npm install
npm test                         # offline: harness, scorers, MCP server (no API key)
npm run typecheck
cp .env.example .env             # add ANTHROPIC_API_KEY
npm start -w examples/03-agent-loop
npm run eval                     # live eval suite
npm run dev                      # Gurukula app at http://localhost:8787
```

## Deploy (Cloudflare)
```bash
cd apps/site
npx wrangler login
npx wrangler secret put ANTHROPIC_API_KEY
npx wrangler deploy
```
Or push to `main` and let `.github/workflows/deploy.yml` do it (needs `CLOUDFLARE_API_TOKEN` + `CLOUDFLARE_ACCOUNT_ID` repo secrets).

## Principles
1. **Protocol first, framework second.** Build it by hand (01–05), then rebuild with AI SDK / Cloudflare Agents / Claude Agent SDK and compare.
2. **Everything is tested offline** with a scripted mock model; real-model evals gate prompt changes.
3. **Every lesson ships live.** If it's not deployed, it's not learned.
