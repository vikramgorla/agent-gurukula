(() => {
  const { h, C, note } = GV;
  GV.radar = async (el) => {
    const box = h("div", { "aria-live": "polite" }, "Loading this week's radar…");
    el.append(box);
    try {
      const r = await (await fetch("/radar.json", { cache: "no-cache" })).json();
      box.replaceChildren(h("p", { style: { color: C.ink2, fontStyle: "italic" } }, `Last updated ${r.updated} by the weekly research agent.`),
        h("ol", { style: { listStyle: "none", padding: 0, display: "grid", gap: "10px" } }, r.signals.map((x) =>
          h("li", { style: { border: `1.5px solid ${C.ink2}`, borderRadius: "4px", padding: "10px 12px", background: C.paper } },
            h("div", { style: { fontSize: ".85rem", color: C.ink2 } }, x.when),
            h("strong", {}, x.title), h("p", { style: { margin: ".3em 0" } }, x.summary),
            h("div", { style: { fontSize: ".9rem" } }, h("a", { href: x.source, rel: "noopener" }, "Source"), "  ·  changes ", h("a", { href: `/lesson/${x.square}` }, `square ${x.square}`))))),
        note("Each signal is checked against its source before it lands here."));
    } catch (e) { box.textContent = "Could not load the radar: " + e.message; }
  };
})();
