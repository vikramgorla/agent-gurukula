/* The board: zoom and pan, peek into a square in place, the diya and the dice. */
(() => {
  "use strict";
  const GK = (window.GK = window.GK || { pages: {} });

  GK.pages.home = () => {
    const $ = (id) => document.getElementById(id);
    const data = JSON.parse($("lessons-data").textContent);
    const byN = new Map(data.map((l) => [l.n, l]));
    const parts = ["Before generative AI", "Generative AI", "Models that act", "Agent interfaces", "Agents at work", "Production and the frontier"];
    const deva = GK.deva;
    const world = $("world"), camera = $("camera"), peek = $("peek"), diya = $("diya");
    const cells = [...document.querySelectorAll(".cell")];
    const cellOf = new Map(cells.map((c) => [Number(c.dataset.n), c]));
    const bgOf = new Map([...document.querySelectorAll(".bg")].map((b) => [Number(b.dataset.n), b]));
    const narrow = () => matchMedia("(max-width: 700px)").matches;
    let s = GK.state();
    let selected = null;

    // ---------- Camera: one transform, three numbers.
    const cam = { s: 1, x: 0, y: 0 };
    const size = () => ({ W: world.clientWidth, H: world.clientHeight });
    function clamp() {
      const { W, H } = size();
      cam.s = Math.min(6, Math.max(1, cam.s));
      cam.x = Math.min(0, Math.max(W - W * cam.s, cam.x));
      cam.y = Math.min(0, Math.max(H - H * cam.s, cam.y));
    }
    function apply(animate) {
      clamp();
      camera.classList.toggle("anim", !!animate && !GK.reduced());
      camera.style.transform = `translate(${cam.x}px, ${cam.y}px) scale(${cam.s})`;
      world.classList.toggle("zoomed", cam.s > 1.4);
    }
    function centre(n) {
      // Layout offsets ignore transforms, so this is right even mid-animation.
      const cell = cellOf.get(n);
      let el = cell, x = cell.offsetWidth / 2, y = cell.offsetHeight / 2;
      while (el && el !== camera) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; }
      return { x, y };
    }
    function zoomTo(n, scale, animate = true) {
      const { W, H } = size(), p = centre(n);
      cam.s = scale;
      cam.x = W / 2 - p.x * scale;
      cam.y = H * (peek.hidden || narrow() ? 0.5 : 0.3) - p.y * scale;
      apply(animate);
    }
    function zoomAt(px, py, factor, animate) {
      const ns = Math.min(6, Math.max(1, cam.s * factor));
      cam.x = px - ((px - cam.x) * ns) / cam.s;
      cam.y = py - ((py - cam.y) * ns) / cam.s;
      cam.s = ns;
      apply(animate);
    }
    const fit = () => { cam.s = 1; cam.x = 0; cam.y = 0; apply(true); };

    $("z-in").onclick = () => { const { W, H } = size(); zoomAt(W / 2, H / 2, 1.6, true); };
    $("z-out").onclick = () => { const { W, H } = size(); zoomAt(W / 2, H / 2, 1 / 1.6, true); if (cam.s <= 1.01) closePeek(); };
    $("z-fit").onclick = () => closePeek();

    // Pinch, drag and trackpad zoom.
    const pts = new Map();
    let drag = null, moved = false;
    world.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".zoom-ctl")) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      moved = false;
      drag = { x: e.clientX, y: e.clientY, cx: cam.x, cy: cam.y, d: null, s: cam.s };
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        drag.d = Math.hypot(a.x - b.x, a.y - b.y);
        drag.mid = { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
        try { world.setPointerCapture(e.pointerId); } catch {}
      }
    });
    world.addEventListener("pointermove", (e) => {
      if (!pts.has(e.pointerId) || !drag) return;
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      const r = world.getBoundingClientRect();
      if (pts.size === 2 && drag.d) {
        const [a, b] = [...pts.values()];
        const d = Math.hypot(a.x - b.x, a.y - b.y);
        moved = true;
        const target = drag.s * (d / drag.d);
        zoomAt(drag.mid.x - r.left, drag.mid.y - r.top, target / cam.s, false);
        e.preventDefault();
      } else if (pts.size === 1 && cam.s > 1.01) {
        const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
        if (!moved && Math.hypot(dx, dy) < 7) return;
        if (!moved) { try { world.setPointerCapture(e.pointerId); } catch {} }
        moved = true;
        cam.x = drag.cx + dx; cam.y = drag.cy + dy;
        apply(false);
      }
    });
    const up = (e) => { pts.delete(e.pointerId); if (pts.size === 0) drag = null; };
    world.addEventListener("pointerup", up);
    world.addEventListener("pointercancel", up);
    world.addEventListener("click", (e) => { if (moved) { e.preventDefault(); e.stopPropagation(); moved = false; } }, true);
    world.addEventListener("wheel", (e) => {
      if (!(e.ctrlKey || e.metaKey) && cam.s <= 1.01) return; // let the page scroll
      e.preventDefault();
      const r = world.getBoundingClientRect();
      if (e.ctrlKey || e.metaKey) zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.01), false);
      else { cam.x -= e.deltaX; cam.y -= e.deltaY; apply(false); }
    }, { passive: false });
    const onResize = () => (selected != null && !peek.hidden ? zoomTo(selected, cam.s, false) : apply(false));
    window.addEventListener("resize", onResize);
    GK.onLeave(() => window.removeEventListener("resize", onResize));

    // ---------- Peek: a square opens in place on the board.
    function mark(n) {
      cells.forEach((c) => { const on = Number(c.dataset.n) === n; c.classList.toggle("sel", on); bgOf.get(Number(c.dataset.n)).classList.toggle("sel", on); });
    }
    function select(n, { scale, animate = true, url = true } = {}) {
      const l = byN.get(n);
      if (!l) return;
      selected = n;
      mark(n);
      $("pk-num").textContent = deva(n);
      $("pk-meta").textContent = `${parts[l.part]}, ${l.era}`;
      $("pk-title").textContent = l.title;
      $("pk-hook").textContent = l.hook;
      $("pk-jump").textContent = l.ladder || l.snake || "";
      $("pk-jump").className = "peek-jump " + (l.ladder ? "ladder" : l.snake ? "snake" : "");
      $("pk-open").href = `/lesson/${l.n}-${l.slug}`;
      const st = GK.state();
      $("pk-open").textContent = st.mastered.includes(n) ? "Enter again" : "Enter the square";
      peek.hidden = false;
      if (narrow()) peek.scrollIntoView({ block: "nearest", behavior: GK.reduced() ? "auto" : "smooth" });
      zoomTo(n, scale ?? (narrow() ? 2.6 : 2.3), animate);
      if (url) { const u = new URL(location.href); u.searchParams.set("n", n); history.replaceState(history.state, "", u); }
    }
    function closePeek() {
      peek.hidden = true; selected = null; mark(-1); fit();
      const u = new URL(location.href); u.searchParams.delete("n"); history.replaceState(history.state, "", u);
    }
    $("pk-close").onclick = closePeek;
    function enter(n) {
      const l = byN.get(n);
      GK.store.set("gk-from", n);
      peek.hidden = true;
      zoomTo(n, 6, true);
      cellOf.get(n).style.viewTransitionName = "sq-hero";
      setTimeout(() => GK.go(`/lesson/${l.n}-${l.slug}`), GK.reduced() ? 0 : 420);
    }
    $("pk-open").addEventListener("click", (e) => { e.preventDefault(); enter(selected); });
    cells.forEach((c) => c.addEventListener("click", (e) => {
      e.preventDefault();
      const n = Number(c.dataset.n);
      if (n === selected) enter(n); else select(n);
    }));
    const onKey = (e) => { if (e.key === "Escape" && !peek.hidden) closePeek(); };
    document.addEventListener("keydown", onKey);
    GK.onLeave(() => document.removeEventListener("keydown", onKey));

    // ---------- The diya and the board's memory.
    const pos = (n) => { const r = Math.floor(n / 6), c = r % 2 === 0 ? n % 6 : 5 - (n % 6); return { x: ((c + 0.5) / 6) * 100, y: ((5 - r + 0.5) / 6) * 100 }; };
    const place = (n) => { const p = pos(n); diya.style.left = p.x + "%"; diya.style.top = p.y + "%"; };
    function paint() {
      s = GK.state();
      cells.forEach((c) => {
        const n = Number(c.dataset.n);
        c.classList.toggle("visited", s.visited.includes(n));
        c.classList.toggle("mastered", s.mastered.includes(n));
        c.classList.toggle("here", n === s.pos);
      });
      $("hud-pos").textContent = deva(s.pos);
      $("hud-mastered").textContent = s.mastered.length;
      $("hud-karma").textContent = s.karma;
      $("hud-streak").textContent = s.streak;
      $("hud-days").textContent = s.streak === 1 ? "day" : "days";
      const l = byN.get(s.pos);
      $("go-here").href = `/lesson/${l.n}-${l.slug}`;
      $("go-here").textContent = `Learn square ${s.pos}`;
    }
    diya.hidden = false;
    place(s.pos);
    paint();
    const onState = () => paint();
    document.addEventListener("gk:state", onState);
    GK.onLeave(() => document.removeEventListener("gk:state", onState));
    if (s.pos > 0) $("dice-msg").textContent = `Your diya rests on square ${deva(s.pos)}, ${byN.get(s.pos).title}. Throw again, or learn this square first.`;

    const anim = (frames, ms) => GK.reduced() ? Promise.resolve() : diya.animate(frames, { duration: ms, easing: "ease-in-out" }).finished;
    const base = "translate(-50%, -72%)";
    async function hop(a, b) {
      const p = pos(a), q = pos(b);
      await anim([{ left: p.x + "%", top: p.y + "%", transform: base }, { left: (p.x + q.x) / 2 + "%", top: (p.y + q.y) / 2 + "%", transform: "translate(-50%, -120%) scale(1.18)", offset: 0.5 }, { left: q.x + "%", top: q.y + "%", transform: base }], 230);
      place(b);
    }
    async function climb(a, b) {
      const p = pos(a), q = pos(b), fr = [];
      for (let i = 0; i <= 10; i++) { const t = i / 10; fr.push({ left: p.x + (q.x - p.x) * t + "%", top: p.y + (q.y - p.y) * t + "%", transform: i % 2 ? "translate(-50%, -84%) scale(1.08)" : base }); }
      document.querySelector(`[data-ladder="${a}"]`)?.classList.add("lit");
      await anim(fr, 1300);
      place(b);
      setTimeout(() => document.querySelector(`[data-ladder="${a}"]`)?.classList.remove("lit"), 900);
    }
    async function slide(a, b) {
      const path = document.querySelector(`[data-snake="${a}"]`);
      if (!path) { place(b); return; }
      const len = path.getTotalLength(), fr = [];
      for (let i = 0; i <= 28; i++) { const pt = path.getPointAtLength((len * i) / 28); fr.push({ left: pt.x / 6 + "%", top: pt.y / 6 + "%", transform: `${base} rotate(${Math.sin(i / 2) * 14}deg)` }); }
      path.parentElement.classList.add("lit");
      await anim(fr, 1500);
      place(b);
      setTimeout(() => path.parentElement.classList.remove("lit"), 900);
    }

    // ---------- Dice
    const dice = $("dice"), FACE = { 1: [0, 0], 2: [-90, 0], 3: [0, -90], 4: [0, 90], 5: [90, 0], 6: [0, 180] };
    let spins = 0, busy = false;
    async function roll() {
      if (busy) return;
      busy = true; $("roll").disabled = true;
      if (!peek.hidden) { peek.hidden = true; selected = null; mark(-1); fit(); }
      const r = 1 + Math.floor(Math.random() * 6);
      spins += 2;
      const [rx, ry] = FACE[r];
      dice.style.transform = `rotateX(${rx + 360 * spins}deg) rotateY(${ry + 360 * spins}deg)`;
      await new Promise((ok) => setTimeout(ok, GK.reduced() ? 50 : 950));
      s = GK.state();
      const from = s.pos, to = Math.min(35, from + r);
      for (let n = from; n < to; n++) await hop(n, n + 1);
      let at = to, msg = `You threw ${r}. The diya walks to ${deva(at)}, ${byN.get(at).title}.`;
      const l = byN.get(at);
      s.rolls++;
      if (l.ladderTo != null) {
        msg += ` A ladder! It lifts you to ${deva(l.ladderTo)}, ${byN.get(l.ladderTo).title}.`;
        await climb(at, l.ladderTo); at = l.ladderTo; GK.earn(s, 5, "for climbing a ladder");
      } else if (l.snakeTo != null) {
        msg += ` A snake slides you back to ${deva(l.snakeTo)}, ${byN.get(l.snakeTo).title}. Basics first.`;
        await slide(at, l.snakeTo); at = l.snakeTo;
      }
      s.pos = at;
      if (!s.visited.includes(at)) s.visited.push(at);
      GK.touch(s);
      if (at === 35) { s.moksha++; GK.earn(s, 50, "for reaching moksha"); msg = `Moksha! You reached square ३५ in ${s.rolls} throws. Every square is still open to learn. Start a new game when you are ready.`; world.classList.add("moksha"); setTimeout(() => world.classList.remove("moksha"), 3000); }
      GK.save(s);
      $("dice-msg").textContent = msg;
      busy = false; $("roll").disabled = false;
      select(at, { animate: true });
    }
    $("roll").onclick = roll;
    $("reset-game").onclick = () => {
      const st = GK.state();
      st.pos = 0; st.rolls = 0;
      GK.save(st);
      place(0);
      $("dice-msg").textContent = "A new game. Your diya waits on square ०. Your mastered squares and punya stay with you.";
    };

    // ---------- Threads and paths light up squares.
    const chips = [...document.querySelectorAll("[data-thread],[data-path]")];
    function highlight(ns, chip) {
      chips.forEach((b) => b.setAttribute("aria-pressed", String(b === chip)));
      cells.forEach((c) => { const d = ns !== null && !ns.has(Number(c.dataset.n)); c.classList.toggle("dim", d); bgOf.get(Number(c.dataset.n)).classList.toggle("dim", d); });
    }
    const PATHS = {
      all: () => null,
      builder: () => new Set(data.filter((l) => l.n >= 12).map((l) => l.n)),
      leader: () => null,
      new: () => new Set(data.filter((l) => /2025|2026/.test(l.era) || l.n === 35).map((l) => l.n)),
    };
    chips.forEach((b) => b.addEventListener("click", () => {
      if (b.getAttribute("aria-pressed") === "true") return highlight(null, null);
      if (b.dataset.thread) highlight(new Set(data.filter((l) => l.concepts.includes(b.dataset.thread)).map((l) => l.n)), b);
      else {
        GK.store.set("gk-mode", b.dataset.path === "leader" ? "leader" : "full");
        highlight(PATHS[b.dataset.path](), b);
        if (b.dataset.path === "builder") select(12);
      }
      world.scrollIntoView({ behavior: GK.reduced() ? "auto" : "smooth", block: "center" });
    }));

    // ---------- Timeline: tap near a dot.
    const tl = document.querySelector(".timeline");
    tl?.addEventListener("click", (e) => {
      const pt = tl.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(tl.getScreenCTM().inverse());
      let best = null, bd = 40;
      tl.querySelectorAll(".tl-dot").forEach((d) => { const dd = Math.hypot(d.cx.baseVal.value - p.x, d.cy.baseVal.value - p.y); if (dd < bd) { bd = dd; best = d; } });
      if (best) GK.go(best.dataset.href);
    });

    // ---------- Arriving: deep links and coming back from a square.
    const q = new URLSearchParams(location.search);
    const from = GK.store.get("gk-from", null);
    GK.store.set("gk-from", null);
    if (q.has("thread")) document.querySelector(`[data-thread="${CSS.escape(q.get("thread"))}"]`)?.click();
    if (q.has("n") && byN.has(Number(q.get("n")))) {
      const n = Number(q.get("n"));
      if (from === n && !GK.reduced()) {
        // Coming back out of the square: start inside it, then pull the camera back.
        peek.hidden = true;
        zoomTo(n, 6, false);
        mark(n);
        requestAnimationFrame(() => requestAnimationFrame(() => select(n, { animate: true })));
      } else select(n, { animate: false });
    }
  };
})();
