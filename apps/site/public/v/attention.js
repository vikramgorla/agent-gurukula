(() => {
  const { h, s, C, note } = GV;
  GV.attention = (el) => {
    // Illustrative weights, hand-set to show the idea; a real model learns many heads of these.
    const sentences = [
      { words: ["The", "guru", "sat", "by", "the", "river", "bank"], focus: { 6: [0.02, 0.05, 0.12, 0.1, 0.03, 0.6, 0.08], 1: [0.08, 0.3, 0.32, 0.05, 0.03, 0.12, 0.1], 2: [0.03, 0.55, 0.12, 0.12, 0.02, 0.08, 0.08] } },
      { words: ["She", "deposited", "the", "fees", "at", "the", "bank"], focus: { 6: [0.05, 0.42, 0.02, 0.33, 0.04, 0.04, 0.1], 0: [0.4, 0.35, 0.02, 0.1, 0.02, 0.02, 0.09], 3: [0.05, 0.5, 0.05, 0.2, 0.05, 0.05, 0.1] } },
    ];
    let si = 0, q = 6;
    const W = GV.width(el, 320, 640), H = 230, fs = W < 480 ? 15 : 18;
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "v-svg", role: "img", "aria-label": "Attention lines from the chosen word to every other word" });
    const words = h("div", { class: "v-row", role: "group", "aria-label": "Choose the query word", style: { justifyContent: "space-between" } });
    const out = h("p", { "aria-live": "polite" });
    const draw = () => {
      const S = sentences[si], n = S.words.length, x = (i) => 26 + (i * (W - 52)) / (n - 1);
      const wts = S.focus[q] || S.words.map((_, i) => (i === q ? 0.4 : 0.6 / (n - 1)));
      svg.replaceChildren();
      S.words.forEach((w, i) => {
        const wt = wts[i];
        if (i !== q) svg.append(s("path", { d: `M${x(q)} 40 Q ${(x(q) + x(i)) / 2} ${40 + 24 + Math.abs(i - q) * 20} ${x(i)} 40`, fill: "none", stroke: wt > 0.25 ? C.vermilion : C.indigo, "stroke-width": 1 + wt * 22, opacity: 0.25 + wt * 1.2, "stroke-linecap": "round" }));
        svg.append(s("text", { x: x(i), y: 30, "text-anchor": "middle", "font-size": fs, "font-family": "EB Garamond,serif", fill: i === q ? C.red : C.ink, "font-weight": i === q ? 700 : 400 }, w));
        svg.append(s("text", { x: x(i), y: H - 12, "text-anchor": "middle", "font-size": 13, fill: C.ink2 }, i === q ? "query" : wt.toFixed(2)));
      });
      words.replaceChildren(...S.words.map((w, i) => h("button", { type: "button", class: "chip" + (i === q ? " on" : ""), "aria-pressed": String(i === q), onclick: () => { q = i; draw(); } }, w)));
      const top = wts.map((v, i) => [v, i]).filter(([, i]) => i !== q).sort((a, b) => b[0] - a[0])[0];
      out.innerHTML = `“${S.words[q]}” pays most attention to “<strong>${S.words[top[1]]}</strong>” (${(top[0] * 100).toFixed(0)}%).`;
    };
    el.append(words, svg, out,
      h("div", { class: "v-row" }, GV.btn("Switch sentence", () => { si = 1 - si; q = 6; draw(); }, true)),
      note("Weights are hand-set to illustrate one attention head. Compare what “bank” attends to in each sentence: river or money."));
    draw();
  };
})();
