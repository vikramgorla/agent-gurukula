(() => {
  const { h, s, C, range, note, btn } = GV;
  GV.linefit = (el) => {
    const W = GV.width(el, 320, 600), H = W < 480 ? 300 : 320;
    let pts = [[1, 2.1], [2, 2.9], [3, 4.2], [4, 4.8], [5, 6.1], [6, 6.8], [7, 8.3]];
    let w = 0, b = 0, lr = 0.02, running = false, steps = 0;
    const X = (x) => 40 + (x / 8) * (W - 60), Y = (y) => H - 30 - (y / 10) * (H - 50);
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "v-svg", role: "img", "aria-label": "Points and a fitted line; drag points to move them", style: { touchAction: "none", background: C.paper3, borderRadius: "4px" } });
    const line = s("line", { stroke: C.vermilion, "stroke-width": 3 });
    const dots = s("g", {});
    svg.append(s("line", { x1: 40, y1: H - 30, x2: W - 10, y2: H - 30, stroke: C.ink2 }), s("line", { x1: 40, y1: 10, x2: 40, y2: H - 30, stroke: C.ink2 }), line, dots);
    const info = h("p", { "aria-live": "polite", style: { fontFamily: "ui-monospace,monospace", fontSize: ".9rem" } });
    const loss = () => pts.reduce((a, [x, y]) => a + (w * x + b - y) ** 2, 0) / pts.length;
    const draw = () => {
      line.setAttribute("x1", X(0)); line.setAttribute("y1", Y(b)); line.setAttribute("x2", X(8)); line.setAttribute("y2", Y(w * 8 + b));
      dots.replaceChildren(...pts.map((p, i) => { const c = s("circle", { cx: X(p[0]), cy: Y(p[1]), r: W < 480 ? 12 : 10, fill: C.indigo, stroke: C.paper, "stroke-width": 2, style: "cursor:grab" }); c.addEventListener("pointerdown", (e) => drag(e, i)); return c; }));
      const L = loss();
      info.textContent = `step ${steps}   y = ${w.toFixed(2)}·x + ${b.toFixed(2)}   loss = ${isFinite(L) ? L.toFixed(3) : "exploded!"}`;
    };
    const drag = (e, i) => {
      e.preventDefault(); svg.setPointerCapture(e.pointerId);
      const move = (ev) => { const r = svg.getBoundingClientRect(); const x = ((ev.clientX - r.left) / r.width) * W, y = ((ev.clientY - r.top) / r.height) * H; pts[i] = [Math.max(0, Math.min(8, ((x - 40) / (W - 60)) * 8)), Math.max(0, Math.min(10, ((H - 30 - y) / (H - 50)) * 10))]; draw(); };
      svg.addEventListener("pointermove", move);
      svg.addEventListener("pointerup", () => svg.removeEventListener("pointermove", move), { once: true });
    };
    const step = () => {
      let dw = 0, db = 0;
      for (const [x, y] of pts) { const e = w * x + b - y; dw += e * x; db += e; }
      w -= (lr * dw) / pts.length; b -= (lr * db) / pts.length; steps++;
      if (!isFinite(w) || Math.abs(w) > 1e6) { running = false; toggle.textContent = "Train"; }
    };
    const loop = () => { if (!running) return; for (let k = 0; k < 3; k++) step(); draw(); requestAnimationFrame(loop); };
    const toggle = btn("Train", () => { running = !running; toggle.textContent = running ? "Pause" : "Train"; if (running) loop(); }, true);
    const lrc = range("Learning rate", 0.001, 0.12, 0.001, lr, (v) => (lr = v));
    el.append(svg, info, h("div", { class: "v-row" }, toggle, btn("One step", () => { step(); draw(); }), btn("Reset line", () => { w = 0; b = 0; steps = 0; draw(); })), lrc.el,
      note("Drag points while it trains and watch it adapt. Above about 0.095 the learning rate overshoots and the loss explodes."));
    draw();
  };
})();
