import type { Lesson } from "../../../../curriculum/schema";
import { PARTS, SECTION_TITLES } from "../../../../curriculum/schema";
import { boardHtml, deva, esc, href, miniBoard, SCENE } from "./board";

const REPO = "https://github.com/vikramgorla/agent-gurukula";
const PART_COLORS = ["#E6B422", "#C8372D", "#3E7D4F", "#2B3A67", "#D98B3A", "#CDBB90"];

export function layout(o: { title: string; description: string; body: string; path: string; scripts?: string; canonical: string }) {
  const nav = [["/", "Board"], ["/#threads", "Threads"], ["/#how", "How it works"], [REPO, "Source"]]
    .map(([u, t]) => `<a href="${u}"${o.path === u ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${o.canonical}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}">
<meta name="theme-color" content="#8E2A21"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Amita:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css"><link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
</head><body><a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="wrap"><a class="brand" href="/"><span class="deva">ज्ञान चौपड़</span><span class="name">Agent Gurukula</span></a><nav class="site-nav" aria-label="Main">${nav}</nav></div></header>
<main id="main">${o.body}</main>
<footer class="site-foot"><div class="wrap"><span>A game of knowledge, maintained weekly by a research agent and approved by a human.</span>
<span><a href="${REPO}">GitHub</a> · <a href="/llms.txt">llms.txt</a> · MCP: <code>/mcp</code></span></div></footer>
${o.scripts ?? ""}</body></html>`;
}

const jumpText = (l: Lesson, byN: Map<number, Lesson>) => ({
  ladder: l.ladder ? `Ladder up to ${l.ladder.to}: ${byN.get(l.ladder.to)!.title}` : "",
  snake: l.snake ? `Snake down to ${l.snake.to}: ${byN.get(l.snake.to)!.title}` : "",
});

export function homePage(lessons: Lesson[], origin: string) {
  const byN = new Map(lessons.map((l) => [l.n, l]));
  const first = lessons[0]!;
  const concepts = [...new Set(lessons.flatMap((l) => l.concepts))].sort();
  const counts = Object.fromEntries(concepts.map((c) => [c, lessons.filter((l) => l.concepts.includes(c)).length]));
  const j = jumpText(first, byN);
  const data = lessons.map((l) => ({ n: l.n, slug: l.slug, title: l.title, part: l.part, era: l.era, hook: l.hook, minutes: l.minutes, concepts: l.concepts, ...jumpText(l, byN) }));
  const body = `<div class="wrap">
<section class="hero"><div><h1 class="sr-only" style="position:absolute;left:-999px">Agent Gurukula</h1>
<p>A game of knowledge in 36 squares, from the first rules of 1956 to the agent teams of 2026. Every square tells the story, shows it moving and lets you build it. Ladders leap to a related idea; snakes send you back to basics.</p></div>${SCENE}</section>
<section class="play" aria-label="The board">
${boardHtml(lessons, 0)}
<aside class="card" id="card" aria-live="polite">
<div class="head"><span class="deva" id="c-num">${deva(0)}</span><h2 id="c-title">${esc(first.title)}</h2></div>
<div class="meta" id="c-meta">${esc(PARTS[first.part]!.name)}, ${esc(first.era)}, ${first.minutes} min</div>
<p class="hook" id="c-hook">${esc(first.hook)}</p>
<div class="jumps"><span class="ladder" id="c-ladder">${esc(j.ladder)}</span><span class="snake" id="c-snake">${esc(j.snake)}</span></div>
<div class="actions"><a class="btn btn-primary" id="c-open" href="${href(first)}">Open lesson</a><button class="btn btn-quiet" id="dice" type="button">Throw the dice</button></div>
<p class="meta" id="c-progress" style="margin:0"></p>
</aside></section>

<section class="panel" id="paths"><h2>Choose your path</h2><div class="chips" role="group" aria-label="Paths">
<button class="chip" type="button" data-path="all" aria-pressed="false">Full journey, 36 squares</button>
<button class="chip" type="button" data-path="builder" aria-pressed="false">Builder: start at tool calling</button>
<button class="chip" type="button" data-path="leader" aria-pressed="false">Leader: stories and visuals only</button>
<button class="chip" type="button" data-path="new" aria-pressed="false">What changed in 2025–26</button></div></section>

<section class="panel" id="threads"><h2>Follow a thread</h2><p style="margin:0 0 8px;color:var(--ink-2)">Tap an idea to light up every square where it appears.</p>
<div class="chips" role="group" aria-label="Threads">${concepts.map((c) => `<button class="chip" type="button" data-thread="${c}" aria-pressed="false">${c.replace(/-/g, " ")} <span aria-hidden="true">&nbsp;${counts[c]}</span></button>`).join("")}</div></section>

<section class="panel"><h2>The six bends of the snake</h2><ul class="parts">${PARTS.map((p, i) => `<li><span class="swatch" style="background:${PART_COLORS[i]}"></span><span><strong>${esc(p.name)}</strong>, ${esc(p.years)}</span></li>`).join("")}</ul></section>

<section class="section" id="how"><h2 style="margin-bottom:14px">How it works</h2><div class="how">
<div><h3>Story</h3><p>Where the idea came from, who made it and what problem it solved, with sources.</p></div>
<div><h3>See it</h3><p>An interactive visual you can play with on any phone: no install, no account.</p></div>
<div><h3>Build it</h3><p>Runnable TypeScript from the open-source repo, tested every night against a real model.</p></div>
<div><h3>Ask it</h3><p>Add <code>${origin}/mcp</code> to Claude as a connector and ask it to teach you any square.</p></div>
</div></section></div>
<script id="lessons-data" type="application/json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
  return layout({ title: "Agent Gurukula: the game of knowledge for AI agents", description: "36 squares from 1956 to 2026: learn AI and agentic techniques with stories, interactive visuals and runnable code.", body, path: "/", canonical: `${origin}/`, scripts: `<script src="/app.js" defer></script>` });
}

export function lessonPage(l: Lesson, lessons: Lesson[], origin: string) {
  l = { ...l, html: Object.fromEntries(Object.entries(l.html).map(([k, v]) => [k, v.replace(/<pre>/g, '<pre tabindex="0">')])) as Lesson["html"] };
  const byN = new Map(lessons.map((x) => [x.n, x]));
  const prev = byN.get(l.n - 1), next = byN.get(l.n + 1);
  const visual = typeof l.visual === "string"
    ? `<div class="visual" data-visual="${l.visual}"><noscript>This visual needs JavaScript.</noscript></div>`
    : `<div class="visual" data-visual="${l.visual.kind}" data-config="${esc(JSON.stringify(l.visual))}"><noscript>This visual needs JavaScript.</noscript></div>`;
  const live = l.live === "/api/extract"
    ? `<div class="live build-only"><h3>Try it live</h3><label for="lv-in">A chat message to turn into an event</label><textarea id="lv-in" rows="3">Raclette at ours this Saturday 7pm, Vedika and Arjun coming, RSVP pls</textarea><p><button class="btn btn-primary" data-live="/api/extract">Extract the event</button></p><pre class="v-out" id="lv-out" hidden></pre></div>`
    : l.live === "/api/plan"
    ? `<div class="live build-only"><h3>Try it live</h3><label for="lv-in">Ask the weekend planner</label><textarea id="lv-in" rows="2">Ski Verbier or hike near Aigle this Saturday? Pack for it.</textarea><p><button class="btn btn-primary" data-live="/api/plan">Run the agent</button></p><pre class="v-out" id="lv-out" hidden></pre></div>`
    : l.live === "/mcp"
    ? `<div class="live build-only"><h3>Connect it now</h3><p>In Claude: Settings, Connectors, Add custom connector, then paste:</p><p><code>${origin}/mcp</code> <button class="chip" type="button" data-copy="${origin}/mcp">Copy</button></p></div>`
    : "";
  const ex = l.example ? `<p class="build-only">Source: <a href="${REPO}/tree/main/${l.example}">${l.example}</a></p>` : "";
  const needs = l.needs.map((n) => byN.get(n)!).map((x) => `<a href="${href(x)}">${x.n}. ${esc(x.title)}</a>`).join("<br>") || "Nothing. Start here.";
  const jumps = [
    l.ladder ? `<div class="h ladder"><div class="k">Ladder: leap ahead</div><a href="${href(byN.get(l.ladder.to)!)}">${l.ladder.to}. ${esc(byN.get(l.ladder.to)!.title)}</a><div>${esc(l.ladder.why)}</div></div>` : "",
    l.snake ? `<div class="h snake"><div class="k">Snake: back to basics</div><a href="${href(byN.get(l.snake.to)!)}">${l.snake.to}. ${esc(byN.get(l.snake.to)!.title)}</a><div>${esc(l.snake.why)}</div></div>` : "",
  ].join("");
  const reachedBy = lessons.filter((x) => x.ladder?.to === l.n || x.snake?.to === l.n).map((x) => `<a href="${href(x)}">${x.n}. ${esc(x.title)}</a>`).join(", ");
  const body = `<div class="narrow">
<div class="crumbs"><a href="/?n=${l.n}" class="btn btn-quiet">Back to the board</a>${miniBoard(lessons, l.n)}</div>
<header class="lesson-head"><span class="big" aria-hidden="true">${deva(l.n)}</span><p class="meta" style="margin:0">Square ${l.n} of 35, ${esc(PARTS[l.part]!.name)}</p>
<h1>${esc(l.title)}</h1><p class="meta" style="margin:0">${esc(l.era)}, about ${l.minutes} minutes</p><p class="hook">${esc(l.hook)}</p></header>
<nav class="tabs" aria-label="Sections"><a href="#story">Story</a><a href="#see">See it</a><a href="#build" class="build-only">Build it</a><a href="#limits">Where it breaks</a><a href="#next">Next</a>
<button class="chip" type="button" id="mode" aria-pressed="false" style="margin-left:auto">Leader view</button></nav>
<article class="prose">
<h2 id="story">${SECTION_TITLES.story}</h2>${l.html.story}
<h2 id="ideas">${SECTION_TITLES.ideas}</h2>${l.html.ideas}
<h2 id="see">${SECTION_TITLES.see}</h2>${l.html.see}${visual}
<div class="build-only"><h2 id="build">${SECTION_TITLES.build}</h2>${l.html.build}${ex}${live}</div>
<h2 id="limits">${SECTION_TITLES.limits}</h2>${l.html.limits}
</article>
<section id="next" aria-label="Where to go next"><div class="handoffs">
<div class="h"><div class="k">Needs first</div>${needs}</div>
${next ? `<div class="h"><div class="k">Next on the path</div><a href="${href(next)}">${next.n}. ${esc(next.title)}</a><div>${esc(next.hook)}</div></div>` : ""}
${jumps}
${reachedBy ? `<div class="h"><div class="k">Squares that jump here</div>${reachedBy}</div>` : ""}
</div>
<h2 style="font-size:1.25rem">Threads in this square</h2><div class="chips" style="margin:8px 0 20px">${l.concepts.map((c) => `<a class="chip" href="/?thread=${c}#threads">${c.replace(/-/g, " ")}</a>`).join("")}</div>
<h2 style="font-size:1.25rem">Sources</h2><ol class="sources">${l.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></li>`).join("")}</ol>
<p class="meta" style="font-size:.9rem;color:var(--ink-3)">Last checked ${esc(l.updated)}. Found a mistake? <a href="${REPO}/edit/main/curriculum/lessons/${String(l.n).padStart(2, "0")}-${l.slug}.md">Edit this square</a>.</p>
</section>
<nav class="pager" aria-label="Previous and next square">${prev ? `<a class="btn btn-quiet" href="${href(prev)}">${prev.n}. ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a class="btn btn-primary" href="${href(next)}">${next.n}. ${esc(next.title)}</a>` : ""}</nav>
</div>`;
  const vscript = typeof l.visual === "string" ? `<script src="/v/${l.visual}.js" defer></script>` : "";
  return layout({
    title: `${l.n}. ${l.title} | Agent Gurukula`, description: l.hook, body, path: href(l), canonical: `${origin}${href(l)}`,
    scripts: `<script src="/v/core.js" defer></script>${vscript}<script src="/lesson.js" defer></script>`,
  });
}

export function llmsTxt(lessons: Lesson[], origin: string) {
  return `# Agent Gurukula\n\n> A game of knowledge in 36 squares about AI and agentic techniques, from 1956 to today. Each square: story, key ideas, an interactive visual, runnable code, and sources.\n\nMCP server: ${origin}/mcp (tools: list_lessons, get_lesson)\nJSON: ${origin}/curriculum.json\n\n## Squares\n\n${lessons.map((l) => `- [${l.n}. ${l.title}](${origin}${href(l)}): ${l.hook}`).join("\n")}\n`;
}
