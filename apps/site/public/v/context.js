(() => {
  const { h, C, range, note } = GV;
  GV.context = (el) => {
    const WIN = 200; // thousand tokens
    let docs = 3, turns = 30, lean = false, cache = false, compact = false;
    const bar = h("div", { role: "img", "aria-label": "Context window usage", style: { display: "flex", height: "34px", border: `2px solid ${C.ink}`, background: C.paper3, overflow: "hidden", borderRadius: "3px" } });
    const legend = h("div", { class: "v-row", style: { fontSize: ".9rem" } });
    const out = h("p", { "aria-live": "polite", style: { fontSize: "1.05rem" } });
    const toggle = (label, get, set) => { const b = h("button", { type: "button", class: "chip", "aria-pressed": "false" }, label); b.addEventListener("click", () => { set(!get()); b.setAttribute("aria-pressed", String(get())); draw(); }); return b; };
    function draw() {
      const parts = [
        ["System prompt", 3, C.indigo, true], ["Tools", lean ? 3 : 12, C.green, true],
        ["Documents", docs * 25, C.saffron, false],
        ["History", compact && turns > 10 ? 4 + 10 * 2 : turns * 2, C.vermilion, false],
      ];
      const used = parts.reduce((a, p) => a + p[1], 0);
      bar.replaceChildren(...parts.map(([n, v, col, stable]) => h("div", { title: `${n}: ${v}k`, style: { width: Math.min(100, (v / WIN) * 100) + "%", background: col, outline: cache && stable ? `3px dashed ${C.gold}` : "none", outlineOffset: "-4px" } })));
      legend.replaceChildren(...parts.map(([n, v, col]) => h("span", {}, h("span", { style: { display: "inline-block", width: "12px", height: "12px", background: col, marginRight: "4px" } }), `${n} ${v}k`)));
      const stableK = parts.filter((p) => p[3]).reduce((a, p) => a + p[1], 0);
      const cost = cache ? used - stableK + stableK * 0.1 : used;
      out.innerHTML = used > WIN
        ? `<strong style="color:${C.vermilion}">${used}k tokens: over the ${WIN}k window.</strong> Drop documents, retrieve just in time, or compact the history.`
        : `${used}k of ${WIN}k tokens used. Input cost per call: <strong>${cost.toFixed(0)} units</strong>${cache ? " (cached prefix billed at about a tenth)" : ""}.`;
    }
    el.append(bar, legend, out,
      range("Documents pasted in", 0, 8, 1, docs, (v) => { docs = v; draw(); }).el,
      range("Conversation turns", 0, 80, 1, turns, (v) => { turns = v; draw(); }).el,
      h("div", { class: "chips" }, toggle("Fewer, better tools", () => lean, (v) => (lean = v)), toggle("Prompt caching", () => cache, (v) => (cache = v)), toggle("Compact old turns", () => compact, (v) => (compact = v))),
      note("Sizes are rounded examples in thousands of tokens. Cache reads on Anthropic's API cost a fraction of normal input; compaction keeps the last 10 turns and summarises the rest."));
    draw();
  };
})();
