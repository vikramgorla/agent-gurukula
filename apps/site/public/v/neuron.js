(() => {
  const { h, s, C, note, btn } = GV;
  GV.neuron = (el) => {
    const data = [[0, 0, 0], [0, 1, 1], [1, 0, 1], [1, 1, 0]]; // XOR
    const sig = (z) => 1 / (1 + Math.exp(-z));
    let hidden = 4, net, epoch = 0, timer = null;
    const rnd = () => (Math.random() * 2 - 1) * 1.5;
    const init = () => { net = { W1: Array.from({ length: hidden }, () => [rnd(), rnd()]), b1: Array.from({ length: hidden }, rnd), W2: Array.from({ length: hidden }, rnd), b2: rnd() }; epoch = 0; };
    const fwd = (x, y) => {
      if (hidden === 0) return { o: sig(net.W2[0] * x + net.W2[1] * y + net.b2), hs: [] };
      const hs = net.W1.map((w, j) => sig(w[0] * x + w[1] * y + net.b1[j]));
      return { o: sig(hs.reduce((a, v, j) => a + v * net.W2[j], net.b2)), hs };
    };
    const train = (n) => {
      const lr = 1.2;
      for (let k = 0; k < n; k++) for (const [x, y, t] of data) {
        const { o, hs } = fwd(x, y), dO = (o - t) * o * (1 - o);
        if (hidden === 0) { net.W2[0] -= lr * dO * x; net.W2[1] -= lr * dO * y; net.b2 -= lr * dO; continue; }
        hs.forEach((hv, j) => { const dH = dO * net.W2[j] * hv * (1 - hv); net.W2[j] -= lr * dO * hv; net.W1[j][0] -= lr * dH * x; net.W1[j][1] -= lr * dH * y; net.b1[j] -= lr * dH; });
        net.b2 -= lr * dO;
      }
      epoch += n;
    };
    const N = 24, S = 300;
    const svg = s("svg", { viewBox: `0 0 ${S} ${S}`, class: "v-svg", style: "max-width:320px;margin:auto;border:2px solid #2A201A", role: "img", "aria-label": "Decision boundary of the network over the input square" });
    const grid = s("g", {}), pts = s("g", {});
    svg.append(grid, pts);
    const info = h("p", { "aria-live": "polite", style: { fontFamily: "ui-monospace,monospace", fontSize: ".9rem", textAlign: "center" } });
    const draw = () => {
      grid.replaceChildren(); const c = S / N;
      for (let i = 0; i < N; i++) for (let j = 0; j < N; j++) {
        const o = fwd((i + 0.5) / N, 1 - (j + 0.5) / N).o;
        grid.append(s("rect", { x: i * c, y: j * c, width: c + 1, height: c + 1, "shape-rendering": "crispEdges", fill: o > 0.5 ? C.vermilion : C.indigo, opacity: 0.25 + Math.abs(o - 0.5) * 1.4 }));
      }
      pts.replaceChildren(...data.map(([x, y, t]) => s("circle", { cx: 20 + x * (S - 40), cy: S - 20 - y * (S - 40), r: 13, fill: t ? C.vermilion : C.indigo, stroke: C.paper, "stroke-width": 3 })));
      const acc = data.filter(([x, y, t]) => (fwd(x, y).o > 0.5) === !!t).length;
      info.textContent = `${hidden ? hidden + " hidden neurons" : "single neuron, no hidden layer"}   epoch ${epoch}   correct ${acc}/4`;
    };
    const run = btn("Train", () => {
      if (timer) { clearInterval(timer); timer = null; run.textContent = "Train"; return; }
      run.textContent = "Pause";
      timer = setInterval(() => { train(25); draw(); if (epoch > 6000) { clearInterval(timer); timer = null; run.textContent = "Train"; } }, 40);
    }, true);
    const mode = btn("Switch to single neuron", () => { hidden = hidden ? 0 : 4; mode.textContent = hidden ? "Switch to single neuron" : "Switch to hidden layer"; init(); draw(); });
    init();
    el.append(svg, info, h("div", { class: "v-row", style: { justifyContent: "center" } }, run, btn("New random weights", () => { init(); draw(); }), mode),
      note("Red corners should be 1, blue corners 0: that is XOR. With a hidden layer the boundary bends to separate them. A single neuron can only draw a straight line, so it never gets more than 3 of 4 right."));
    draw();
  };
})();
