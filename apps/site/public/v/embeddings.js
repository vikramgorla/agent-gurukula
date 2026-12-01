(() => {
  const { h, s, C, note } = GV;
  GV.embeddings = (el) => {
    // A hand-made 2-D space: x ≈ "royalty/status", y ≈ "female − male". Real embeddings learn hundreds of such directions.
    const V = { king: [8, -4], queen: [8, 4], man: [2, -4], woman: [2, 4], prince: [6.5, -3.6], princess: [6.5, 3.8], boy: [0.5, -3.2], girl: [0.5, 3.4], guru: [5.5, -1], teacher: [3.6, 0.3], student: [0.8, 0.2], shishya: [0.6, -0.6], uncle: [2.8, -3.9], aunt: [2.8, 3.9] };
    const W = GV.width(el, 320, 600), H = W < 480 ? 300 : 340, X = (x) => 40 + (x / 9.5) * (W - 70), Y = (y) => H / 2 - (y / 5) * (H / 2 - 30);
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "v-svg", role: "img", "aria-label": "Words placed in a two dimensional meaning space", style: { background: C.paper3, borderRadius: "4px" } });
    svg.append(s("text", { x: W - 12, y: H / 2 - 8, "text-anchor": "end", "font-size": 13, fill: C.ink2 }, "more royal →"), s("text", { x: 46, y: 20, "font-size": 13, fill: C.ink2 }, "↑ female"), s("text", { x: 46, y: H - 10, "font-size": 13, fill: C.ink2 }, "↓ male"));
    const arrows = s("g", {}); svg.append(arrows);
    const labels = {};
    for (const [w, [x, y]] of Object.entries(V)) {
      const g = s("g", {});
      g.append(s("circle", { cx: X(x), cy: Y(y), r: 5, fill: C.ink }), s("text", { x: X(x) + 8, y: Y(y) + 4, "font-size": 15, "font-family": "EB Garamond,serif", fill: C.ink }, w));
      labels[w] = g; svg.append(g);
    }
    const sel = (lab, v) => { const e = h("select", { "aria-label": lab, style: { font: "1rem EB Garamond,serif", padding: "6px", minHeight: "40px" } }, Object.keys(V).map((w) => h("option", { value: w, selected: w === v ? true : null }, w))); e.addEventListener("change", run); return e; };
    const a = sel("Start word", "king"), b = sel("Subtract", "man"), c = sel("Add", "woman");
    const out = h("p", { "aria-live": "polite", style: { fontSize: "1.1rem" } });
    function run() {
      const r = [V[a.value][0] - V[b.value][0] + V[c.value][0], V[a.value][1] - V[b.value][1] + V[c.value][1]];
      const cos = (p, q) => (p[0] * q[0] + p[1] * q[1]) / (Math.hypot(...p) * Math.hypot(...q));
      const ranked = Object.keys(V).filter((w) => ![a.value, b.value, c.value].includes(w)).map((w) => [w, Math.hypot(V[w][0] - r[0], V[w][1] - r[1]), cos(V[w], r)]).sort((p, q) => p[1] - q[1]);
      for (const [w, g] of Object.entries(labels)) g.querySelector("circle").setAttribute("fill", w === ranked[0][0] ? C.vermilion : [a.value, b.value, c.value].includes(w) ? C.indigo : C.ink);
      arrows.replaceChildren(
        s("line", { x1: X(V[a.value][0]), y1: Y(V[a.value][1]), x2: X(r[0]), y2: Y(r[1]), stroke: C.green, "stroke-width": 2.5, "stroke-dasharray": "6 5" }),
        s("circle", { cx: X(r[0]), cy: Y(r[1]), r: 12, fill: "none", stroke: C.vermilion, "stroke-width": 2.5 }));
      out.innerHTML = `${a.value} − ${b.value} + ${c.value} ≈ <strong>${ranked[0][0]}</strong> <span style="color:${C.ink2}">(cosine similarity ${ranked[0][2].toFixed(3)}; runner-up ${ranked[1][0]})</span>`;
    }
    el.append(svg, h("div", { class: "v-row" }, a, "−", b, "+", c), out, note("These coordinates are hand-placed to show the idea in two dimensions. Real models learn hundreds of dimensions from text, and the arithmetic is noisier."));
    run();
  };
})();
