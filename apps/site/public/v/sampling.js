(() => {
  const { h, C, range, note, btn } = GV;
  GV.sampling = (el) => {
    // Illustrative logits for the next word after the prompt.
    const prompt = "The guru opened the old palm-leaf manuscript and";
    const logits = { began: 3.1, read: 2.9, smiled: 2.2, sighed: 1.6, whispered: 1.4, laughed: 0.9, sneezed: 0.1, danced: -0.6, teleported: -2.2 };
    let T = 1, P = 0.9;
    const bars = h("div", { style: { display: "grid", gap: "4px" } });
    const out = h("p", { "aria-live": "polite", style: { fontSize: "1.1rem", minHeight: "2.6em" } });
    const dist = () => {
      const e = Object.entries(logits).map(([w, l]) => [w, Math.exp(l / T)]);
      const z = e.reduce((a, [, p]) => a + p, 0);
      const sorted = e.map(([w, p]) => [w, p / z]).sort((a, b) => b[1] - a[1]);
      let cum = 0; return sorted.map(([w, p]) => { const keep = cum < P; cum += p; return [w, p, keep]; });
    };
    const draw = () => bars.replaceChildren(...dist().map(([w, p, keep]) =>
      h("div", { class: "v-row", style: { margin: 0 } }, h("span", { style: { width: "6.5em", textDecoration: keep ? "none" : "line-through", color: keep ? C.ink : C.ink2 } }, w),
        h("div", { style: { flex: 1, height: "16px", background: C.paper3, border: `1px solid ${C.ink2}` } }, h("div", { style: { width: (p * 100).toFixed(1) + "%", height: "100%", background: keep ? C.vermilion : C.khaki } })),
        h("span", { style: { width: "3.5em", textAlign: "right", fontFamily: "ui-monospace,monospace", fontSize: ".85rem" } }, (p * 100).toFixed(1) + "%"))));
    const sample = () => {
      const kept = dist().filter((d) => d[2]); const tot = kept.reduce((a, d) => a + d[1], 0);
      let r = Math.random() * tot; const w = kept.find((d) => (r -= d[1]) <= 0)?.[0] ?? kept[0][0];
      out.innerHTML = `${prompt} <strong style="color:${C.red}">${w}</strong>…`;
    };
    const t = range("Temperature", 0.1, 2.5, 0.1, T, (v) => { T = v; draw(); });
    const p = range("Top-p", 0.1, 1, 0.05, P, (v) => { P = v; draw(); });
    el.append(h("p", {}, h("em", {}, prompt + " …")), bars, t.el, p.el, h("div", { class: "v-row" }, btn("Sample the next word", sample, true)), out,
      note("Low temperature: almost always 'began'. High temperature with top-p 1: even 'teleported' gets a chance. Crossed-out words are cut by top-p. Probabilities are illustrative."));
    draw();
  };
})();
