(() => {
  const { h, C, range, note } = GV;
  GV.diffusion = (el) => {
    const N = 96, cv = h("canvas", { width: N, height: N, role: "img", "aria-label": "An image emerging from noise", style: { width: "min(100%, 360px)", imageRendering: "pixelated", border: `2px solid ${C.ink}`, display: "block", margin: "auto" } });
    const ctx = cv.getContext("2d");
    // Target: a diya (lamp) on a dark ground, drawn procedurally.
    const off = document.createElement("canvas"); off.width = off.height = N; const o = off.getContext("2d");
    o.fillStyle = "#2B3A67"; o.fillRect(0, 0, N, N);
    o.fillStyle = "#3E7D4F"; o.fillRect(0, 70, N, 26);
    o.fillStyle = "#7A4E1E"; o.beginPath(); o.ellipse(48, 70, 26, 11, 0, 0, Math.PI); o.fill();
    o.fillStyle = "#E6B422"; o.beginPath(); o.moveTo(48, 30); o.quadraticCurveTo(62, 52, 48, 66); o.quadraticCurveTo(34, 52, 48, 30); o.fill();
    o.fillStyle = "#C8372D"; o.beginPath(); o.moveTo(48, 44); o.quadraticCurveTo(55, 56, 48, 64); o.quadraticCurveTo(41, 56, 48, 44); o.fill();
    const target = o.getImageData(0, 0, N, N).data;
    const noise = new Float32Array(N * N * 3).map(() => { let u = 0; for (let k = 0; k < 6; k++) u += Math.random(); return (u - 3) * 120; });
    const T = 50;
    const label = h("p", { "aria-live": "polite", style: { textAlign: "center" } });
    const draw = (t) => {
      // Signal fraction follows a cosine schedule; coarse structure appears before fine detail.
      const a = Math.cos(((T - t) / T) * Math.PI / 2) ** 2, sa = Math.sqrt(a), sn = Math.sqrt(1 - a);
      const blur = Math.max(1, Math.round((1 - t / T) * 8));
      const img = ctx.createImageData(N, N);
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const bx = Math.floor(x / blur) * blur, by = Math.floor(y / blur) * blur, ti = (by * N + bx) * 4, i = (y * N + x) * 4, ni = (y * N + x) * 3;
        for (let c = 0; c < 3; c++) img.data[i + c] = Math.max(0, Math.min(255, sa * target[ti + c] + sn * (128 + noise[ni + c])));
        img.data[i + 3] = 255;
      }
      ctx.putImageData(img, 0, 0);
      label.textContent = t === 0 ? "Step 0: pure noise." : t === T ? `Step ${T}: the finished image.` : `Step ${t} of ${T}: ${Math.round(a * 100)}% signal.`;
    };
    const r = range("Denoising step", 0, T, 1, 0, draw);
    el.append(cv, label, r.el, note("A simulation of the schedule, not a trained model: real diffusion predicts the noise with a network at every step, guided by your text prompt. Notice the big shapes arrive long before the details."));
    draw(0);
  };
})();
