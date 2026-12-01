# Agent Gurukula

*Gurukula (ಗುರುಕುಲ / గురుకులం / गुरुकुल): the traditional school where you live with the guru and learn by doing.*

**A game of knowledge in 36 squares**, from the first rules of 1956 to the agent teams of 2026, played on a hand-painted
*gyan chaupar* board, the Indian game that became Snakes and Ladders. Ladders leap to a related idea; snakes send you back to basics.

🌐 **https://gurukula.vikram-gorla.com** · MCP: `https://gurukula.vikram-gorla.com/mcp` · [llms.txt](https://gurukula.vikram-gorla.com/llms.txt)

Every square has:
- **Story**: where the idea came from and what problem it solved, with sources
- **See it**: an interactive visual that runs on any phone
- **Build it**: runnable TypeScript, the real code for squares 12–16
- **Where it breaks**: the limitation that leads to the next square

## The board

| Part | Squares |
|---|---|
| Before generative AI (1950s–2017) | 0 Rules and symbols · 1 Fuzzy logic and probability · 2 Machine learning · 3 Neural networks · 4 Embeddings · 5 Transformers and attention |
| Generative AI (2018–2023) | 6 Language models · 7 From GPT to ChatGPT · 8 Prompting · 9 RAG · 10 Images · 11 Voice |
| Models that act (2023–2025) | 12 Tool calling · 13 Structured output · 14 Agent loop and harness · 15 MCP · 16 Evals · 17 Reasoning models · 18 Context engineering |
| Agent interfaces (2024–2026) | 19 Streaming chat · 20 AG-UI · 21 MCP Apps and generative UI · 22 Agent canvases |
| Agents at work (2025–2026) | 23 Durable agents · 24 Multi-agent and A2A · 25 Coding agents and code mode · 26 Browser and computer use · 27 Background agents · 28 Agentic teams · 29 Software factories · 30 Agents inside SaaS |
| Production and the frontier | 31 Observability and cost · 32 Security and trust · 33 Open and small models · 34 Agent commerce · 35 What's next (updated weekly) |

## Layout
```
curriculum/lessons/   the 36 squares as markdown + validated frontmatter (single source of truth)
curriculum/schema.ts  Zod schema for a square; scripts/build-curriculum.ts compiles to curriculum.json
apps/site/            Cloudflare Worker: board, lesson pages, live demos, /mcp, llms.txt
apps/site/public/v/   one interactive visual per square
packages/karta/       Kartā (कर्ता, "the agent" in Pāṇini's grammar): the tiny agent harness
examples/12–16/       runnable code: tool calling, structured output, agent loop, MCP server, evals
ux/ux_check.py        phone + desktop usability and accessibility check
```

## Develop
```bash
npm install
npm run curriculum     # after editing a lesson
npm test               # offline: curriculum integrity, harness, MCP server, scorers
npm run typecheck
npm run dev            # http://localhost:8787
python3 ux/ux_check.py http://localhost:8787
```

## How it stays alive
- **Every push to `main`** deploys through Cloudflare Workers Builds (tests run first).
- **Every night** the live eval suite runs in GitHub Actions with keyless auth (workload identity federation).
- **Every week** a scheduled research agent follows [`.github/radar-prompt.md`](.github/radar-prompt.md), updates the radar
  and any outdated square, and opens a pull request for a human to approve.
- **Dependabot** keeps the agent stack current; CI tells us what broke.
