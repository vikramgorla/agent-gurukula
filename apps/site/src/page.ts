import { LESSONS } from "./lessons.js";

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

export const page = (repo: string) => `<!doctype html>
<html lang="en"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agent Gurukula</title>
<style>
:root{--bg:#0f1115;--card:#171a21;--fg:#e8e6e1;--mute:#8b8f98;--acc:#e0a96d;--ok:#7bc59a;--line:#262a33}
@media (prefers-color-scheme:light){:root{--bg:#f6f4ef;--card:#fff;--fg:#1d1d1f;--mute:#6b6b70;--line:#e4e0d8}}
*{box-sizing:border-box}body{margin:0;font:15px/1.55 ui-sans-serif,system-ui,sans-serif;background:var(--bg);color:var(--fg)}
main{max-width:880px;margin:auto;padding:40px 20px 80px}
h1{font:600 34px/1.1 ui-serif,Georgia,serif;margin:0 0 6px}h2{font:600 13px ui-monospace,monospace;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);margin:40px 0 12px}
p.lede{color:var(--mute);margin:0 0 8px}a{color:var(--acc)}
.grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(250px,1fr));gap:10px}
.l{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:12px 14px}
.l b{font:600 12px ui-monospace,monospace;color:var(--acc);margin-right:6px}.l small{display:block;color:var(--mute);margin-top:4px}
.tag{float:right;font:11px ui-monospace,monospace;color:var(--mute)}.tag.live{color:var(--ok)}
.try{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:16px;margin-bottom:12px}
textarea{width:100%;min-height:64px;background:var(--bg);color:var(--fg);border:1px solid var(--line);border-radius:8px;padding:10px;font:inherit}
button{margin-top:8px;background:var(--acc);color:#111;border:0;border-radius:8px;padding:8px 14px;font-weight:600;cursor:pointer}
pre{white-space:pre-wrap;background:var(--bg);border:1px solid var(--line);border-radius:8px;padding:10px;font:12.5px/1.5 ui-monospace,monospace;max-height:340px;overflow:auto}
code{font:13px ui-monospace,monospace}
</style></head><body><main>
<h1>Agent Gurukula</h1>
<p class="lede">A gurukula for AI agents: a living curriculum of agentic techniques — every lesson has docs, runnable code, tests and a live demo here.</p>
<p><a href="${esc(repo)}">Source on GitHub →</a></p>

<h2>Try it live</h2>
<div class="try"><b>02 · Structured output</b> — chat message → validated event JSON
<textarea id="m">Raclette at ours this Saturday 7pm, Vedika and Arjun coming, RSVP pls 🧀</textarea>
<button onclick="go('/api/extract',{message:m.value},o1)">Extract</button><pre id="o1" hidden></pre></div>
<div class="try"><b>03 · Agent loop</b> — tools, retries, approval gate (side effects disabled)
<textarea id="p">Ski Verbier or hike near Aigle this Saturday? Pack for it.</textarea>
<button onclick="go('/api/plan',{prompt:p.value},o2)">Run agent</button><pre id="o2" hidden></pre></div>
<div class="try"><b>04 · MCP server</b> — add as a custom connector in Claude:<pre id="mcpurl"></pre></div>

<h2>Curriculum</h2>
<div class="grid">${LESSONS.map((l) => `<div class="l"><span class="tag ${l.status === "live" ? "live" : ""}">${l.status}</span><b>${l.id}</b>${esc(l.title)}<small>${esc(l.what)}</small></div>`).join("")}</div>
</main>
<script>
mcpurl.textContent = location.origin + "/mcp";
async function go(url, body, out){
  out.hidden=false; out.textContent="…thinking";
  const r = await fetch(url,{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify(body)});
  out.textContent = await r.text();
}
</script></body></html>`;
