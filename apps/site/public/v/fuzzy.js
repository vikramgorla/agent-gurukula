(() => {
  const { h, C, range, note } = GV;
  GV.fuzzy = (el) => {
    const tri = (x, a, b, c) => Math.max(0, Math.min((x - a) / (b - a), (c - x) / (c - b)));
    const sets = [["cold", (t) => (t <= 10 ? 1 : Math.max(0, (20 - t) / 10)), C.indigo], ["warm", (t) => tri(t, 14, 22, 30), C.saffron], ["hot", (t) => (t >= 32 ? 1 : Math.max(0, (t - 24) / 8)), C.vermilion]];
    const bars = sets.map(([name, , col]) => { const fill = h("div", { style: { height: "100%", width: "0%", background: col, transition: "width .2s" } }); const val = h("span", {}); return { name, fill, val, row: h("div", { class: "v-row" }, h("span", { style: { width: "4em" } }, name), h("div", { style: { flex: 1, height: "18px", border: `1.5px solid ${C.ink}`, background: C.paper3 } }, fill), val) }; });
    const fan = h("p", { style: { fontSize: "1.1rem", margin: ".4em 0" } });
    const update = (t) => {
      const m = sets.map(([, f]) => f(t));
      bars.forEach((b, i) => { b.fill.style.width = (m[i] * 100).toFixed(0) + "%"; b.val.textContent = m[i].toFixed(2); });
      const speed = (m[0] * 0 + m[1] * 50 + m[2] * 100) / (m[0] + m[1] + m[2] || 1); // centroid of rule outputs
      fan.innerHTML = `Rules: cold → fan off, warm → medium, hot → high. <strong>Fan speed ${speed.toFixed(0)}%</strong>`;
    };
    const t = range("Room temperature (°C)", 0, 40, 1, 24, update);
    // Naive Bayes spam meter
    const counts = { free: [40, 5], winner: [25, 1], prize: [30, 2], click: [35, 8], meeting: [2, 30], invoice: [4, 20], tomorrow: [3, 25], guru: [1, 12], lesson: [2, 18] };
    const ta = h("textarea", { rows: 2, "aria-label": "Email text", style: { width: "100%", font: "1rem EB Garamond,serif", padding: "8px", background: C.paper, border: `1.5px solid ${C.ink2}`, borderRadius: "4px" } }, "Click now, you are a winner of a free prize");
    const meter = h("div", { style: { height: "22px", border: `1.5px solid ${C.ink}`, background: C.paper3 } }, h("div", { style: { height: "100%", width: "0", background: C.vermilion, transition: "width .2s" } }));
    const why = h("p", { class: "vnote" });
    const score = () => {
      let s = 0.5, g = 0.5; const used = [];
      for (const w of ta.value.toLowerCase().match(/[a-z]+/g) || []) if (counts[w]) { s *= counts[w][0] / 100; g *= counts[w][1] / 100; used.push(w); }
      const p = s / (s + g);
      meter.firstChild.style.width = (p * 100).toFixed(0) + "%";
      why.textContent = `P(spam) = ${(p * 100).toFixed(1)}%. Words the filter knows: ${used.join(", ") || "none, so it stays at the 50% prior"}.`;
    };
    ta.addEventListener("input", score);
    el.append(h("h3", {}, "Fuzzy: how warm is it?"), t.el, ...bars.map((b) => b.row), fan,
      h("h3", { style: { marginTop: "18px" } }, "Bayes: is it spam?"), ta, meter, why,
      note("Try a meeting invoice for tomorrow, then add the word free."));
    update(24); score();
  };
})();
