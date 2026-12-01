# Roadmap

## Done (December 2026)
- [x] 36 squares written: story, key ideas, build, limits, sources
- [x] An interactive visual for every square (19 custom, 17 data-driven)
- [x] Gyan chaupar board with ladders, snakes, threads, paths, progress
- [x] Real, tested code for squares 12–16; live demos for 13, 14 and 15
- [x] MCP server that teaches the course (`list_lessons`, `get_lesson`)
- [x] Nightly evals with keyless auth; weekly research agent

## Next
- [ ] Runnable examples in `examples/` for more squares (priority: 9 RAG, 19 streaming, 20 AG-UI, 21 MCP Apps, 23 durable agents)
- [ ] MCP App: `chf_split` returns an interactive widget (square 21 built for real)
- [ ] Guided "quiz me" mode per square, through the MCP prompt
- [ ] Hindi, Telugu and French translations of the stories
- [ ] Replace illustrative visual data with recorded runs where possible (attention weights from a real model, a real trace)

## How a square gets better
Edit `curriculum/lessons/NN-slug.md` → `npm run curriculum` → `npm test` → PR. Facts need a source URL.
