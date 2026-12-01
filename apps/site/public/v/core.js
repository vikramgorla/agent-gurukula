/* Shared helpers and the three data-driven visuals (sequence, pipeline, compare). */
(() => {
  "use strict";
  const NS = "http://www.w3.org/2000/svg";
  const C = { ink: "#2A201A", ink2: "#5A4632", paper: "#F1E8D2", paper3: "#EFE4C8", red: "#8E2A21", vermilion: "#C8372D", gold: "#E6B422", green: "#3E7D4F", indigo: "#2B3A67", saffron: "#D98B3A", bamboo: "#7A4E1E", khaki: "#CDBB90" };
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else if (k === "style" && typeof v === "object") Object.assign(e.style, v);
      else if (v !== false && v != null) e.setAttribute(k, v === true ? "" : v);
    }
    for (const k of kids.flat()) if (k != null) e.append(k instanceof Node ? k : String(k));
    return e;
  }
  function s(tag, attrs, ...kids) {
    const e = document.createElementNS(NS, tag);
    for (const [k, v] of Object.entries(attrs || {})) if (v != null) e.setAttribute(k, v);
    for (const k of kids.flat()) if (k != null) e.append(k instanceof Node ? k : document.createTextNode(String(k)));
    return e;
  }
  const btn = (label, onclick, primary) => h("button", { type: "button", class: "btn " + (primary ? "btn-primary" : "btn-quiet"), onclick }, label);
  let uid = 0;
  function range(label, min, max, step, value, oninput) {
    const id = "r" + ++uid;
    const out = h("output", { for: id }, String(value));
    const input = h("input", { type: "range", id, min, max, step, value, oninput: () => { out.textContent = input.value; oninput(Number(input.value)); } });
    return { el: h("div", { class: "v-row" }, h("label", { for: id }, label), input, out), input, out };
  }
  const note = (t) => h("p", { class: "vnote" }, t);
  function stepper(root, count, render, labels) {
    let i = 0, timer = null;
    const counter = h("span", { class: "count", "aria-live": "polite" });
    const prev = btn("Back", () => go(i - 1)), next = btn("Next step", () => go(i + 1), true);
    const play = btn("Play", () => {
      if (timer) { clearInterval(timer); timer = null; play.textContent = "Play"; return; }
      if (i >= count - 1) go(0);
      play.textContent = "Pause";
      timer = setInterval(() => { if (i >= count - 1) { clearInterval(timer); timer = null; play.textContent = "Replay"; } else go(i + 1); }, reduced ? 2600 : 1800);
    });
    function go(j) { i = Math.max(0, Math.min(count - 1, j)); prev.disabled = i === 0; next.disabled = i === count - 1; counter.textContent = `Step ${i + 1} of ${count}${labels ? ": " + labels[i] : ""}`; render(i); }
    root.append(h("div", { class: "v-steps" }, prev, next, play, counter));
    go(0);
    return { go };
  }

  const width = (el, min, max) => Math.round(Math.max(min, Math.min(max, (el.clientWidth || max) - 36)));
  const GV = (window.GV = { h, s, C, btn, range, note, stepper, reduced, width });
  GV.missing = (el) => el.append(note("Visual coming soon."));

  /* Sequence diagram: actors as lifelines, messages step by step. */
  GV.sequence = (el, cfg) => {
    if (el.clientWidth < 560) return GV.sequenceList(el, cfg);
    const W = 640, n = cfg.actors.length, gap = W / n, top = 56, row = 46;
    const H = top + cfg.steps.length * row + 20;
    const x = (i) => gap * i + gap / 2;
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "v-svg", role: "img", "aria-label": "Sequence of messages between " + cfg.actors.join(", ") });
    cfg.actors.forEach((a, i) => {
      svg.append(s("line", { x1: x(i), y1: 44, x2: x(i), y2: H - 8, stroke: C.ink2, "stroke-width": 1.5, "stroke-dasharray": "4 5" }));
      const w = Math.min(gap - 12, 150);
      svg.append(s("rect", { x: x(i) - w / 2, y: 6, width: w, height: 36, rx: 4, fill: [C.gold, C.indigo, C.green, C.saffron, C.vermilion][i % 5], stroke: C.ink, "stroke-width": 1.5 }));
      svg.append(s("text", { x: x(i), y: 29, "text-anchor": "middle", "font-size": 15, "font-weight": 600, fill: i === 0 || i === 3 ? C.ink : C.paper, "font-family": "EB Garamond, serif" }, a));
    });
    const arrows = cfg.steps.map((st, k) => {
      const y = top + k * row + 24, x1 = x(st.from), x2 = x(st.to), dir = x2 > x1 ? 1 : -1;
      const g = s("g", { opacity: 0 });
      g.append(s("line", { x1: x1 + dir * 4, y1: y, x2: x2 - dir * 10, y2: y, "stroke-width": 2.5 }));
      g.append(s("path", { d: `M${x2 - dir * 12} ${y - 6}L${x2 - dir * 2} ${y}L${x2 - dir * 12} ${y + 6}`, fill: "none", "stroke-width": 2.5 }));
      const label = st.label.length > 34 ? st.label.slice(0, 33) + "…" : st.label;
      g.append(s("text", { x: (x1 + x2) / 2, y: y - 8, "text-anchor": "middle", "font-size": 14, "font-family": "EB Garamond, serif" }, label));
      svg.append(g);
      return g;
    });
    const noteEl = h("p", { class: "vnote", "aria-live": "polite", style: { fontStyle: "normal", fontSize: "1.05rem", color: C.ink, minHeight: "3em" } });
    el.append(svg, noteEl);
    stepper(el, cfg.steps.length, (i) => {
      arrows.forEach((g, k) => {
        g.setAttribute("opacity", k > i ? 0 : k === i ? 1 : 0.45);
        const col = k === i ? C.vermilion : C.ink;
        g.querySelectorAll("line,path").forEach((p) => p.setAttribute("stroke", col));
        g.querySelector("text").setAttribute("fill", col);
      });
      noteEl.textContent = cfg.steps[i].note;
    });
  };

  /* Narrow screens: the same sequence as a vertical list of messages. */
  const ACTOR_COLORS = [C.gold, C.indigo, C.green, C.saffron, C.vermilion];
  GV.sequenceList = (el, cfg) => {
    const pill = (i) => h("span", { style: { background: ACTOR_COLORS[i % 5], color: i === 0 || i === 3 ? C.ink : C.paper, borderRadius: "3px", padding: "1px 7px", fontSize: ".85rem", fontWeight: 600, whiteSpace: "nowrap" } }, cfg.actors[i]);
    const rows = cfg.steps.map((st) => h("li", { style: { padding: "8px 10px", borderRadius: "4px", border: `1.5px solid ${C.ink2}`, background: C.paper, display: "none" } },
      h("div", { style: { display: "flex", flexWrap: "wrap", gap: "6px", alignItems: "center" } }, pill(st.from), h("span", { "aria-label": "sends to" }, "→"), pill(st.to)),
      h("div", { style: { fontWeight: 600, margin: ".25em 0 0" } }, st.label),
      h("div", { style: { fontSize: ".95rem", color: C.ink2 } }, st.note)));
    el.append(h("ol", { style: { listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" } }, rows));
    stepper(el, rows.length, (i) => rows.forEach((r, k) => { r.style.display = k <= i ? "block" : "none"; r.style.boxShadow = k === i ? `3px 3px 0 ${C.red}` : "none"; r.style.borderColor = k === i ? C.red : C.ink2; }));
  };

  /* Pipeline: stations down a line, an item travels through them. */
  GV.pipeline = (el, cfg) => {
    const who = { human: ["Human", C.indigo], agent: ["Agent", "#9E2A20"], auto: ["Automatic", "#2F6440"] };
    const list = h("ol", { style: { listStyle: "none", padding: 0, margin: 0, display: "grid", gap: "8px" } });
    const rows = cfg.stages.map((st) => {
      const [label, col] = who[st.who];
      const token = h("span", { "aria-hidden": "true", style: { visibility: "hidden", background: C.gold, border: `2px solid ${C.ink}`, borderRadius: "3px", padding: "2px 8px", fontWeight: 600, fontSize: ".9rem", whiteSpace: "nowrap" } }, cfg.item);
      const li = h("li", { style: { display: "grid", gridTemplateColumns: "auto 1fr auto", gap: "10px", alignItems: "center", padding: "10px 12px", border: `1.5px solid ${C.ink2}`, borderRadius: "4px", background: C.paper } },
        h("span", { style: { background: col, color: C.paper, borderRadius: "999px", padding: "2px 10px", fontSize: ".85rem", fontWeight: 600 } }, label),
        h("span", {}, h("strong", {}, st.name), h("span", { class: "nt", style: { display: "block", fontSize: ".95rem", color: C.ink2 } }, st.note)),
        token);
      list.append(li);
      return { li, token };
    });
    const legend = h("p", { class: "vnote" }, `Follow "${cfg.item}" down the line. Colours show who does each step.`);
    el.append(legend, list);
    stepper(el, rows.length, (i) => rows.forEach((r, k) => {
      r.token.style.visibility = k === i ? "visible" : "hidden";
      r.li.style.background = k <= i ? C.paper : C.paper3;
      r.li.style.boxShadow = k === i ? `3px 3px 0 ${C.red}` : "none";
    }), cfg.stages.map((x) => x.name));
  };

  /* Compare: two panels, lines revealed in turn. */
  GV.compare = (el, cfg) => {
    const panel = (side, col) => {
      const items = side.lines.map((l) => h("li", { style: { margin: ".35em 0", transition: "opacity .4s" } }, l));
      return { items, el: h("div", { style: { flex: "1 1 260px", border: `2px solid ${col}`, borderRadius: "4px", padding: "12px 14px", background: C.paper } },
        h("h3", { style: { color: col } }, side.title), h("ul", { style: { paddingLeft: "1.1em", margin: ".4em 0 0" } }, items)) };
    };
    const L = panel(cfg.left, C.ink2), R = panel(cfg.right, "#2F6440");
    el.append(h("div", { style: { display: "flex", gap: "14px", flexWrap: "wrap" } }, L.el, R.el), note(cfg.caption));
    const total = Math.max(L.items.length, R.items.length);
    stepper(el, total, (i) => [L, R].forEach((p) => p.items.forEach((li, k) => (li.style.visibility = k <= i ? "visible" : "hidden"))));
  };
})();
