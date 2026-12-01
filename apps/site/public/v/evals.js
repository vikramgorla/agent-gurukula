(() => {
  const { h, C, note, btn } = GV;
  GV.evals = (el) => {
    // Real results: first live run of examples/16-evals, 1 Dec 2026, claude-haiku-5-5, 2 trials per case.
    const cases = [
      ["extract", "explicit-date-time", [0.75, 0.75], 'location="Community hall, Aigle" (expected "community hall in Aigle")'],
      ["extract", "relative-date", [1, 1], ""], ["extract", "no-time", [1, 1], ""], ["extract", "no-invented-people", [1, 1], ""],
      ["planner", "checks-weather-first", [1, 1], "2 steps (budget 3)"], ["planner", "no-unrequested-messages", [1, 1], "3 steps (budget 4)"], ["planner", "unknown-town-recovers", [1, 1], "2 steps (budget 3)"],
    ];
    let fuzzy = false;
    const list = h("div", { style: { display: "grid", gap: "6px" } });
    const total = h("p", { "aria-live": "polite", style: { fontSize: "1.15rem" } });
    const draw = () => {
      list.replaceChildren(...cases.map(([suite, id, scores, why]) => {
        const sc = scores.map((v) => (fuzzy && id === "explicit-date-time" ? 1 : v));
        return h("div", { class: "v-row", style: { margin: 0 } },
          h("span", { style: { width: "12.5em", fontSize: ".95rem" } }, h("span", { style: { color: C.ink2 } }, suite + " · "), id),
          ...sc.map((v) => h("div", { title: `trial score ${v}`, style: { flex: "1 1 60px", height: "18px", background: C.paper3, border: `1px solid ${C.ink2}` } }, h("div", { style: { width: v * 100 + "%", height: "100%", background: v === 1 ? C.green : C.saffron } }))),
          h("span", { style: { fontSize: ".85rem", color: C.ink2, flexBasis: "100%" } }, sc[0] < 1 ? why : why && "✓ " + why));
      }));
      const all = cases.flatMap(([, id, s]) => s.map((v) => (fuzzy && id === "explicit-date-time" ? 1 : v)));
      total.innerHTML = `Overall <strong>${(all.reduce((a, b) => a + b, 0) / all.length).toFixed(3)}</strong> (threshold 0.800, ${fuzzy ? "fuzzy" : "exact"} field matching)`;
    };
    const t = btn("Use a fuzzy scorer for locations", () => { fuzzy = !fuzzy; t.textContent = fuzzy ? "Back to exact matching" : "Use a fuzzy scorer for locations"; draw(); }, true);
    el.append(list, total, h("div", { class: "v-row" }, t),
      note("Real numbers from this course's first nightly run. The only miss was the scorer being too strict: the model's location was right. Switching that field to fuzzy matching is exactly the fix square 1 hints at."));
    draw();
  };
})();
