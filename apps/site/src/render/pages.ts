import type { Lesson } from "../../../../curriculum/schema";
import { PARTS, SECTION_TITLES } from "../../../../curriculum/schema";
import { boardHtml, deva, esc, href, miniBoard, SCENE } from "./board";

const REPO = "https://github.com/vikramgorla/agent-gurukula";
const PART_COLORS = ["#E6B422", "#C8372D", "#3E7D4F", "#2B3A67", "#D98B3A", "#CDBB90"];

export function layout(o: { title: string; description: string; body: string; path: string; scripts?: string; canonical: string; bodyClass: string }) {
  const nav = [["/", "Board"], ["/#threads", "Threads"], ["/#how", "How it works"], [REPO, "Source"]]
    .map(([u, t]) => `<a href="${u}"${o.path === u ? ' aria-current="page"' : ""}>${t}</a>`).join("");
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>${esc(o.title)}</title><meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${o.canonical}"><meta property="og:title" content="${esc(o.title)}"><meta property="og:description" content="${esc(o.description)}">
<meta name="theme-color" content="#8E2A21"><link rel="icon" href="/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Amita:wght@400;700&family=EB+Garamond:ital,wght@0,400;0,500;0,600;1,400&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/styles.css"><link rel="stylesheet" href="/play.css"><link rel="alternate" type="text/plain" href="/llms.txt" title="llms.txt">
</head><body class="${o.bodyClass}"><a class="skip" href="#main">Skip to content</a>
<header class="site-head"><div class="wrap"><a class="brand" href="/"><span class="deva">ज्ञान चौपड़</span><span class="name">Agent Gurukula</span></a><nav class="site-nav" aria-label="Main">${nav}</nav></div></header>
<main id="main">${o.body}</main>
<footer class="site-foot"><div class="wrap"><span>A game of knowledge, maintained weekly by a research agent and approved by a human.</span>
<span><a href="${REPO}">GitHub</a>, <a href="/llms.txt">llms.txt</a>, MCP at <code>/mcp</code></span></div></footer>
<div class="toasts" id="toasts" aria-live="polite"></div>
<script src="/game.js"></script>${o.scripts ?? ""}</body></html>`;
}

const jumpText = (l: Lesson, byN: Map<number, Lesson>) => ({
  ladder: l.ladder ? `Ladder up to ${l.ladder.to}: ${byN.get(l.ladder.to)!.title}` : "",
  snake: l.snake ? `Snake down to ${l.snake.to}: ${byN.get(l.snake.to)!.title}` : "",
  ladderTo: l.ladder?.to ?? null,
  snakeTo: l.snake?.to ?? null,
});

/** Time is not linear on this board: the last decade gets half the ribbon. */
export function yearX(y: number) {
  if (y < 1940) return ((Math.max(y, 1750) - 1750) / 190) * 0.08;
  if (y < 2015) return 0.08 + ((y - 1940) / 75) * 0.37;
  return 0.45 + ((Math.min(y, 2026.9) - 2015) / 11.9) * 0.55;
}

export function timelineSvg(lessons: Lesson[], current: number | null) {
  const W = 1000, H = 124, x = (y: number) => 20 + yearX(y) * (W - 40);
  const ticks = [1763, 1950, 1980, 2000, 2012, 2017, 2020, 2022, 2024, 2026];
  const seen = new Map<number, number>();
  const dots = lessons.map((l) => {
    const k = seen.get(l.year) ?? 0; seen.set(l.year, k + 1);
    const cy = 56 - k * 12, cur = l.n === current;
    return `<circle class="tl-dot${cur ? " cur" : ""}" data-n="${l.n}" data-href="${href(l)}" cx="${x(l.year).toFixed(1)}" cy="${cy}" r="${cur ? 9 : 5.5}" fill="${PART_COLORS[l.part]}" stroke="#2A201A" stroke-width="${cur ? 2.5 : 1}"><title>${l.year}: ${l.n}. ${esc(l.title)}</title></circle>`;
  }).join("");
  const cur = current == null ? null : lessons.find((l) => l.n === current)!;
  const label = cur ? `Timeline from 1763 to 2026. This square, ${cur.title}, sits at ${cur.year}.` : "Timeline of all 36 squares from 1763 to 2026, squeezed on the left and stretched on the right.";
  return `<svg class="timeline" viewBox="0 0 ${W} ${H}" role="img" aria-label="${esc(label)}">
<path d="M20 70 H${W - 20}" stroke="#7A4E1E" stroke-width="3" stroke-linecap="round"/>
${ticks.map((t) => `<path d="M${x(t).toFixed(1)} 66v8" stroke="#7A4E1E" stroke-width="2"/><text x="${x(t).toFixed(1)}" y="96" text-anchor="middle" font-size="17" fill="#5A4632" font-family="EB Garamond,serif">${t}</text>`).join("")}
${dots}
${cur ? `<path d="M${x(cur.year).toFixed(1)} 104 l-8 14 h16 z" fill="#8E2A21"/>` : ""}
</svg>`;
}

export function homePage(lessons: Lesson[], origin: string) {
  const byN = new Map(lessons.map((l) => [l.n, l]));
  const concepts = [...new Set(lessons.flatMap((l) => l.concepts))].sort();
  const counts = Object.fromEntries(concepts.map((c) => [c, lessons.filter((l) => l.concepts.includes(c)).length]));
  const data = lessons.map((l) => ({ n: l.n, slug: l.slug, title: l.title, part: l.part, era: l.era, hook: l.hook, minutes: l.minutes, concepts: l.concepts, ...jumpText(l, byN) }));
  const body = `<div class="wrap">
<section class="hero"><div><h1 class="sr-only">Agent Gurukula</h1>
<p>A game of knowledge in 36 squares, from the first rules of 1956 to the agent teams of 2026. Throw the dice, climb the ladders, slide down the snakes, and learn each square by reading it, playing with it and building it.</p></div>${SCENE}</section>

<section class="game" aria-label="The board">
<div class="hud"><span>Square <b id="hud-pos">०</b></span><span>Mastered <b id="hud-mastered">0</b> of 36</span><span>Punya <b id="hud-karma">0</b></span><span>Streak <b id="hud-streak">0</b> <span id="hud-days">days</span></span></div>
<div class="play">
<div class="world-col">
<div class="world" id="world">
  <div class="camera" id="camera">${boardHtml(lessons, -1)}</div>
</div>
<div class="zoom-row"><p class="world-hint">Tap a square to look closer. Pinch or use these to zoom.</p><div class="zoom-ctl" role="group" aria-label="Zoom the board"><button type="button" id="z-in" aria-label="Zoom in">+</button><button type="button" id="z-out" aria-label="Zoom out">−</button><button type="button" id="z-fit" aria-label="Show the whole board"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 8V3h5M12 3h5v5M17 12v5h-5M8 17H3v-5" fill="none" stroke="currentColor" stroke-width="2"/></svg></button></div></div>
  <div class="peek" id="peek" hidden><div class="peek-head"><span class="deva" id="pk-num"></span><div><p class="peek-meta" id="pk-meta"></p><h2 id="pk-title"></h2></div></div>
    <p class="peek-hook" id="pk-hook"></p><p class="peek-jump" id="pk-jump"></p>
    <div class="actions"><a class="btn btn-primary" id="pk-open" href="/">Enter the square</a><button class="btn btn-quiet" type="button" id="pk-close">Zoom out</button></div></div>
</div>
<aside class="dice-panel" aria-label="Dice">
  <div class="dice-wrap" aria-hidden="true"><div class="dice" id="dice">${[1, 2, 3, 4, 5, 6].map((f) => `<div class="face f${f}">${"<i></i>".repeat(f)}</div>`).join("")}</div></div>
  <button class="btn btn-primary btn-big" type="button" id="roll">Throw the dice</button>
  <p class="dice-msg" id="dice-msg" aria-live="polite">Your diya waits on square ०, Rules and symbols. Throw the dice to begin.</p>
  <div class="dice-more"><a class="btn btn-quiet" id="go-here" href="${href(lessons[0]!)}">Learn this square</a><button class="btn btn-quiet" type="button" id="reset-game">New game</button></div>
</aside>
</div>
</section>

<section class="panel" id="paths"><h2>Choose your path</h2><div class="chips" role="group" aria-label="Paths">
<button class="chip" type="button" data-path="all" aria-pressed="false">Full journey, 36 squares</button>
<button class="chip" type="button" data-path="builder" aria-pressed="false">Builder: start at tool calling</button>
<button class="chip" type="button" data-path="leader" aria-pressed="false">Leader: stories and visuals only</button>
<button class="chip" type="button" data-path="new" aria-pressed="false">What changed in 2025–26</button></div></section>

<section class="panel"><h2>Seventy years on one ribbon</h2><p class="lede-s">The left is squeezed and the right is stretched: the last ten years take half the ribbon. Tap a dot to open its square.</p>${timelineSvg(lessons, null)}</section>

<section class="panel" id="threads"><h2>Follow a thread</h2><p class="lede-s">Tap an idea to light every square where it appears.</p>
<div class="chips" role="group" aria-label="Threads">${concepts.map((c) => `<button class="chip" type="button" data-thread="${c}" aria-pressed="false">${c.replace(/-/g, " ")}&nbsp;<span aria-hidden="true">${counts[c]}</span></button>`).join("")}</div></section>

<section class="panel"><h2>The six bends of the snake</h2><ul class="parts">${PARTS.map((p, i) => `<li><span class="swatch" style="background:${PART_COLORS[i]}"></span><span><strong>${esc(p.name)}</strong>, ${esc(p.years)}</span></li>`).join("")}</ul></section>

<section class="section" id="how"><h2 style="margin-bottom:14px">How it works</h2><div class="how">
<div><h3>Play</h3><p>Throw the dice. Ladders leap to a related idea and snakes send you back to basics. Your progress stays on this device.</p></div>
<div><h3>Learn</h3><p>Each square is told in scenes, with a visual to play with, runnable code and three questions to master it.</p></div>
<div><h3>Ask the guru</h3><p>Every square has a guru who answers from that lesson and points you to the next square.</p></div>
<div><h3>Ask Claude</h3><p>Add <code>${origin}/mcp</code> to Claude as a connector and ask it to teach you any square.</p></div>
</div></section></div>
<script id="lessons-data" type="application/json">${JSON.stringify(data).replace(/</g, "\\u003c")}</script>`;
  return layout({ title: "Agent Gurukula: the game of knowledge for AI agents", description: "36 squares from 1956 to 2026: learn AI and agentic techniques by playing a hand-painted snakes and ladders board.", body, path: "/", canonical: `${origin}/`, scripts: `<script src="/app.js" defer></script>`, bodyClass: "home" });
}

function quizHtml(l: Lesson) {
  return `<section class="quiz" id="quiz" aria-labelledby="quiz-h"><h2 id="quiz-h">Test yourself</h2><p class="lede-s">Three questions. Answer all three correctly to master this square and light its diya.</p>
${l.quiz.map((q, i) => `<fieldset class="q" data-c="${q.c}"><legend><span class="qn" aria-hidden="true">${deva(i + 1)}</span>${esc(q.q)}</legend>
<div class="opts">${q.a.map((a, j) => `<button type="button" class="opt" data-j="${j}">${esc(a)}</button>`).join("")}</div><p class="why" hidden>${esc(q.why)}</p></fieldset>`).join("")}
<div class="quiz-end" id="quiz-end" hidden><div class="seal" aria-hidden="true"><span>${deva(l.n)}</span></div><div><p id="quiz-msg"></p><button class="btn btn-quiet" type="button" id="quiz-retry" hidden>Try again</button></div></div></section>`;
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
  const jump = l.ladder ?? l.snake;
  const jumpKind = l.ladder ? "ladder" : "snake";
  const jumpCard = jump ? `<div class="h ${jumpKind}"><div class="k">${l.ladder ? "Ladder: leap ahead" : "Snake: back to basics"}</div><a href="${href(byN.get(jump.to)!)}">${jump.to}. ${esc(byN.get(jump.to)!.title)}</a><div>${esc(jump.why)}</div></div>` : "";
  const reachedBy = lessons.filter((x) => x.ladder?.to === l.n || x.snake?.to === l.n).map((x) => `<a href="${href(x)}">${x.n}. ${esc(x.title)}</a>`).join(", ");
  const beats = l.html.story.split(/(?=<p>)/).filter((p) => p.trim()).map((p, i) => `<div class="beat" data-i="${i}">${p}</div>`).join("");
  const body = `<div class="read-progress" aria-hidden="true"><span id="read-bar"></span></div>
<div class="narrow">
<div class="crumbs"><a href="/?n=${l.n}" class="btn btn-quiet" id="back-board">Back to the board</a>${miniBoard(lessons, l.n)}</div>
<header class="lesson-head" id="lesson-head"><span class="big" aria-hidden="true">${deva(l.n)}</span><p class="meta" style="margin:0">Square ${l.n} of 35, ${esc(PARTS[l.part]!.name)}</p>
<h1>${esc(l.title)}</h1><p class="meta" style="margin:0">${esc(l.era)}, about ${l.minutes} minutes</p><p class="hook">${esc(l.hook)}</p></header>
<div class="tl-wrap">${timelineSvg(lessons, l.n)}</div>
<nav class="tabs" aria-label="Sections"><a href="#story">Story</a><a href="#see">See it</a><a href="#build" class="build-only">Build it</a><a href="#quiz">Quiz</a><a href="#limits">Limits</a>
<button class="chip" type="button" id="mode" aria-pressed="false">Leader view</button></nav>
<article class="prose">
<h2 id="story">${SECTION_TITLES.story}</h2><div class="beats">${beats}</div>
<h2 id="ideas">${SECTION_TITLES.ideas}</h2><div class="leaves">${l.html.ideas}</div>
<h2 id="see">${SECTION_TITLES.see}</h2>${l.html.see}<div class="stage"><p class="stage-tag">Your turn</p>${visual}</div>
<div class="build-only"><h2 id="build">${SECTION_TITLES.build}</h2>${l.html.build}${ex}${live}</div>
</article>
${quizHtml(l)}
<section class="prose" aria-labelledby="limits"><h2 id="limits">${SECTION_TITLES.limits}</h2>${l.html.limits}</section>
<section aria-label="Where to go next"><div class="handoffs">
<div class="h"><div class="k">Needs first</div>${needs}</div>
${next ? `<div class="h"><div class="k">Next on the path</div><a href="${href(next)}">${next.n}. ${esc(next.title)}</a><div>${esc(next.hook)}</div></div>` : ""}
${jumpCard}
${reachedBy ? `<div class="h"><div class="k">Squares that jump here</div>${reachedBy}</div>` : ""}
</div>
<h2 style="font-size:1.25rem">Threads in this square</h2><div class="chips" style="margin:8px 0 20px">${l.concepts.map((c) => `<a class="chip" href="/?thread=${c}">${c.replace(/-/g, " ")}</a>`).join("")}</div>
<h2 style="font-size:1.25rem">Sources</h2><ol class="sources">${l.sources.map((s) => `<li><a href="${esc(s.url)}" rel="noopener">${esc(s.title)}</a></li>`).join("")}</ol>
<p class="meta" style="font-size:.9rem;color:var(--ink-3)">Last checked ${esc(l.updated)}. Found a mistake? <a href="${REPO}/edit/main/curriculum/lessons/${String(l.n).padStart(2, "0")}-${l.slug}.md">Edit this square</a>.</p>
</section>
<nav class="pager" aria-label="Previous and next square">${prev ? `<a class="btn btn-quiet" href="${href(prev)}">${prev.n}. ${esc(prev.title)}</a>` : "<span></span>"}${next ? `<a class="btn btn-primary" href="${href(next)}">${next.n}. ${esc(next.title)}</a>` : ""}</nav>
</div>
<button class="guru-fab" type="button" id="guru-open" aria-controls="guru" aria-expanded="false"><span class="guru-face" aria-hidden="true">${GURU_FACE}</span><span>Ask the guru</span></button>
<section class="guru" id="guru" aria-labelledby="guru-h" hidden>
<div class="guru-head"><span class="guru-face" aria-hidden="true">${GURU_FACE}</span><div><h2 id="guru-h">Ask the guru</h2><p>Square ${l.n}, ${esc(l.title)}</p></div><button type="button" class="guru-x" id="guru-close" aria-label="Close the guru">×</button></div>
<div class="guru-log" id="guru-log" role="log" aria-live="polite"><p class="g-msg g-guru">Namaste. We sit together on square ${l.n}, ${esc(l.title)}. Ask me anything about it, or choose a question below.</p></div>
<div class="guru-sugg" id="guru-sugg">${["Explain it like I am twelve", "Give me a real example", "How does this connect to agents today?", "Quiz me with one question"].map((q) => `<button type="button" class="chip">${q}</button>`).join("")}</div>
<form class="guru-form" id="guru-form"><label for="guru-in" class="sr-only">Your question for the guru</label><input id="guru-in" autocomplete="off" maxlength="600" placeholder="Ask about ${esc(l.title.toLowerCase())}"><button class="btn btn-primary" type="submit">Ask</button></form>
</section>
<script id="lesson-data" type="application/json">${JSON.stringify({ n: l.n, title: l.title }).replace(/</g, "\\u003c")}</script>`;
  const vscript = typeof l.visual === "string" ? `<script src="/v/${l.visual}.js" defer></script>` : "";
  return layout({
    title: `${l.n}. ${l.title} | Agent Gurukula`, description: l.hook, body, path: href(l), canonical: `${origin}${href(l)}`,
    scripts: `<script src="/v/core.js" defer></script>${vscript}<script src="/lesson.js" defer></script>`, bodyClass: "lesson",
  });
}

const GURU_FACE = `<svg viewBox="0 0 40 40"><circle cx="20" cy="20" r="19" fill="#D98B3A" stroke="#2A201A"/><ellipse cx="17" cy="9" rx="7" ry="5" fill="#EDE6D6" stroke="#2A201A" stroke-width=".8"/><circle cx="20" cy="18" r="9" fill="#A86A42" stroke="#2A201A" stroke-width=".8"/><path d="M13 21 Q12 33 20 35 Q28 33 27 21 Q20 26 13 21Z" fill="#EDE6D6" stroke="#2A201A" stroke-width=".8"/><path d="M20 11v4" stroke="#C8372D" stroke-width="1.6"/><path d="M15 17.5q2-1 3 0M22 17.5q2-1 3 0" stroke="#2A201A" stroke-width="1.1" fill="none"/></svg>`;

export function llmsTxt(lessons: Lesson[], origin: string) {
  return `# Agent Gurukula\n\n> A game of knowledge in 36 squares about AI and agentic techniques, from 1956 to today. Each square: story, key ideas, an interactive visual, runnable code, a quiz, and sources.\n\nMCP server: ${origin}/mcp (tools: list_lessons, get_lesson)\nJSON: ${origin}/curriculum.json\n\n## Squares\n\n${lessons.map((l) => `- [${l.n}. ${l.title}](${origin}${href(l)}): ${l.hook}`).join("\n")}\n`;
}
