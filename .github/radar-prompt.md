# Weekly radar: instructions for the research agent

You maintain Agent Gurukula (https://gurukula.vikram-gorla.com), a 36-square course on AI and agents.
Once a week, find what changed and propose updates as ONE pull request for a human to approve.

## Research (use web search; 8–20 searches)
1. Look for developments from the last 7–10 days in: MCP and its extensions (MCP Apps), A2A, AG-UI, A2UI,
   agent commerce (UCP, ACP, AP2, x402), coding/background agents, software factories, agent canvases,
   agents inside SaaS, evals, context engineering, reasoning models, open models, agent security and identity,
   Cloudflare Agents SDK, Vercel AI SDK, Anthropic and OpenAI agent platform releases.
2. Prefer primary sources (official blogs, specs, changelogs, papers). Every fact needs a URL you actually opened.
   Never invent numbers, dates, versions or quotes. If unsure, leave it out.

## Edit
- `apps/site/public/radar.json`: add up to 5 new signals at the top (when, title, summary ≤ 2 sentences, source, square 0–35).
  Keep at most 12 signals; drop the oldest. Set `updated` to today's date.
- `curriculum/lessons/35-whats-next.md`: refresh the second paragraph of the Story with the strongest current signals.
- Any other lesson whose facts are now outdated (a renamed product, a new spec version): fix the sentence, add the source,
  set `updated:` to today. Do not rewrite lessons that are still correct.
- `docs/CATALOG.md`: add genuinely new techniques or protocols.

## Verify, then open the PR
- `npm ci && npm run curriculum && npm run typecheck && npm test` must pass.
- Branch `radar/YYYY-MM-DD`, one commit, authored as the repository owner; no AI attribution lines.
- PR title `Weekly radar YYYY-MM-DD`; body: a bullet per change with its source link. If nothing material changed, do not open a PR.
