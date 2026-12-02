/* A square: scenes that unfold as you scroll, the visual, the quiz and the guru. */
(() => {
  "use strict";
  const GK = (window.GK = window.GK || { pages: {} });

  GK.pages.lesson = () => {
    const $ = (id) => document.getElementById(id);
    const info = JSON.parse($("lesson-data").textContent);
    const n = info.n;

    // ---------- Arriving on a square counts as a visit.
    let s = GK.state();
    GK.touch(s);
    if (!s.visited.includes(n)) { s.visited.push(n); GK.earn(s, 2, `for opening square ${n}`); }
    GK.save(s);

    // ---------- Leader view hides the build sections.
    const mode = $("mode");
    const setMode = (leader) => { document.body.classList.toggle("leader", leader); mode.setAttribute("aria-pressed", String(leader)); };
    setMode(GK.store.get("gk-mode", "full") === "leader");
    mode.onclick = () => { const l = !document.body.classList.contains("leader"); GK.store.set("gk-mode", l ? "leader" : "full"); setMode(l); };
    GK.onLeave(() => document.body.classList.remove("leader"));

    // ---------- Scroll-told story: each beat appears as it enters, the thread fills, the bar grows.
    const beats = [...document.querySelectorAll(".beat, .leaves li, .stage")];
    if ("IntersectionObserver" in window && !GK.reduced()) {
      const io = new IntersectionObserver((es) => es.forEach((e) => { if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); } }), { rootMargin: "0px 0px -12% 0px" });
      beats.forEach((b) => io.observe(b));
      GK.onLeave(() => io.disconnect());
    } else beats.forEach((b) => b.classList.add("in"));
    const bar = $("read-bar"), thread = document.querySelector(".beats");
    const onScroll = () => {
      const h = document.documentElement;
      bar.style.transform = `scaleX(${Math.min(1, h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight))})`;
      if (thread) {
        const r = thread.getBoundingClientRect();
        thread.style.setProperty("--fill", Math.min(1, Math.max(0, (innerHeight * 0.75 - r.top) / r.height)).toFixed(3));
      }
    };
    addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    GK.onLeave(() => removeEventListener("scroll", onScroll));

    // ---------- Back to the board: let the board zoom out of this square.
    $("back-board")?.addEventListener("click", () => GK.store.set("gk-from", n));

    // ---------- Timeline dots.
    const tl = document.querySelector(".timeline");
    tl?.addEventListener("click", (e) => {
      const pt = tl.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
      const p = pt.matrixTransform(tl.getScreenCTM().inverse());
      let best = null, bd = 40;
      tl.querySelectorAll(".tl-dot").forEach((d) => { const dd = Math.hypot(d.cx.baseVal.value - p.x, d.cy.baseVal.value - p.y); if (dd < bd) { bd = dd; best = d; } });
      if (best && Number(best.dataset.n) !== n) GK.go(best.dataset.href);
    });

    // ---------- Live demos and copy buttons.
    document.querySelectorAll("[data-live]").forEach((b) => b.addEventListener("click", async () => {
      const out = $("lv-out"), input = $("lv-in").value;
      out.hidden = false; out.textContent = "Thinking…"; b.disabled = true;
      try {
        const key = b.dataset.live === "/api/extract" ? "message" : "prompt";
        const r = await fetch(b.dataset.live, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ [key]: input }) });
        out.textContent = JSON.stringify(await r.json(), null, 2);
      } catch (e) { out.textContent = "Could not reach the demo: " + e.message; }
      b.disabled = false;
    }));
    document.querySelectorAll("[data-copy]").forEach((b) => b.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = "Select and copy"; }
    }));

    // ---------- The visual: a try-it moment that earns punya the first time you touch it.
    const el = document.querySelector(".visual");
    if (el && window.GV) {
      const kind = el.dataset.visual, cfg = el.dataset.config ? JSON.parse(el.dataset.config) : null;
      try { el.innerHTML = ""; (GV[kind] || GV.missing)(el, cfg); } catch (e) { el.textContent = "This visual could not start: " + e.message; console.error(e); }
      const tried = () => {
        const st = GK.state(), key = `t${n}`;
        st.tried = st.tried || [];
        if (!st.tried.includes(key)) { st.tried.push(key); GK.earn(st, 3, "for trying it yourself"); GK.save(st); }
        el.closest(".stage")?.classList.add("done");
      };
      el.addEventListener("pointerdown", tried, { once: true });
      el.addEventListener("input", tried, { once: true });
      el.addEventListener("keydown", tried, { once: true });
    }

    // ---------- Quiz: shuffled options, instant feedback, master the square with 3 of 3.
    const qs = [...document.querySelectorAll("#quiz .q")];
    function shuffle(f) {
      const box = f.querySelector(".opts"), opts = [...box.children];
      for (let i = opts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
      opts.forEach((o) => { o.disabled = false; o.className = "opt"; o.removeAttribute("aria-label"); box.append(o); });
      f.classList.remove("answered", "right", "wrong");
      f.querySelector(".why").hidden = true;
    }
    function finish() {
      const right = qs.filter((f) => f.classList.contains("right")).length;
      const end = $("quiz-end"), msg = $("quiz-msg"), retry = $("quiz-retry");
      end.hidden = false;
      end.classList.toggle("won", right === 3);
      if (right === 3) {
        const st = GK.state();
        retry.hidden = true;
        if (!st.mastered.includes(n)) {
          st.mastered.push(n); GK.touch(st); GK.earn(st, 30, `for mastering square ${n}`); GK.save(st);
          msg.textContent = `Square ${n} mastered. Its diya is lit on your board, and you have mastered ${st.mastered.length} of 36.`;
        } else msg.textContent = "Three of three again. This square is yours.";
      } else {
        retry.hidden = false;
        msg.textContent = `${right} of 3. Read the explanations, then try again: the answers will be shuffled.`;
      }
    }
    qs.forEach((f) => {
      shuffle(f);
      f.querySelectorAll(".opt").forEach((o) => o.addEventListener("click", () => {
        if (f.classList.contains("answered")) return;
        const ok = Number(o.dataset.j) === Number(f.dataset.c);
        f.classList.add("answered", ok ? "right" : "wrong");
        f.querySelectorAll(".opt").forEach((x) => {
          x.disabled = true;
          if (Number(x.dataset.j) === Number(f.dataset.c)) { x.classList.add("is-right"); x.setAttribute("aria-label", `${x.textContent}, correct answer`); }
        });
        if (!ok) { o.classList.add("is-wrong"); o.setAttribute("aria-label", `${o.textContent}, your answer, not correct`); }
        f.querySelector(".why").hidden = false;
        if (qs.every((x) => x.classList.contains("answered"))) finish();
      }));
    });
    $("quiz-retry")?.addEventListener("click", () => { qs.forEach(shuffle); $("quiz-end").hidden = true; qs[0].scrollIntoView({ behavior: GK.reduced() ? "auto" : "smooth", block: "center" }); });

    // ---------- Ask the guru: streaming answers grounded in this square.
    const guru = $("guru"), fab = $("guru-open"), log = $("guru-log"), form = $("guru-form"), input = $("guru-in");
    const key = `gk-guru-${n}`;
    let history = [];
    try { history = JSON.parse(sessionStorage.getItem(key)) || []; } catch {}
    const saveHist = () => { try { sessionStorage.setItem(key, JSON.stringify(history.slice(-20))); } catch {} };
    const esc = (t) => t.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
    const fmt = (t) => esc(t)
      .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
      .replace(/`([^`]+)`/g, "<code>$1</code>")
      .replace(/\b[Ss]quare (\d{1,2})\b/g, (m, k) => (Number(k) <= 35 && Number(k) !== n ? `<a href="/lesson/${k}">${m}</a>` : m))
      .replace(/\n{2,}/g, "</p><p>").replace(/\n/g, "<br>");
    const bubble = (role, text) => {
      const p = document.createElement("div");
      p.className = `g-msg ${role === "user" ? "g-you" : "g-guru"}`;
      p.innerHTML = `<p>${fmt(text)}</p>`;
      log.append(p);
      log.scrollTop = log.scrollHeight;
      return p;
    };
    history.forEach((m) => bubble(m.role, m.content));
    const open = () => { guru.hidden = false; fab.setAttribute("aria-expanded", "true"); fab.hidden = true; input.focus(); log.scrollTop = log.scrollHeight; };
    const close = () => { guru.hidden = true; fab.hidden = false; fab.setAttribute("aria-expanded", "false"); fab.focus(); };
    fab.onclick = open;
    $("guru-close").onclick = close;
    const onKey = (e) => { if (e.key === "Escape" && !guru.hidden) close(); };
    document.addEventListener("keydown", onKey);
    GK.onLeave(() => document.removeEventListener("keydown", onKey));
    let asking = false;
    async function ask(q) {
      q = q.trim();
      if (!q || asking) return;
      asking = true;
      form.querySelector("button").disabled = true;
      history.push({ role: "user", content: q });
      bubble("user", q);
      const b = bubble("assistant", "");
      b.classList.add("thinking");
      b.innerHTML = '<p><span class="dots" aria-label="The guru is thinking"><i></i><i></i><i></i></span></p>';
      log.setAttribute("aria-busy", "true");
      let text = "";
      try {
        const r = await fetch("/api/guru", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ n, messages: history }) });
        if (!r.ok || !r.body) {
          const err = await r.json().catch(() => ({}));
          throw new Error(err.error || (r.status === 429 ? "Too many questions at once. Breathe, and ask again in a minute." : "The guru could not answer just now."));
        }
        const reader = r.body.getReader(), dec = new TextDecoder();
        let buf = "";
        for (;;) {
          const { value, done } = await reader.read();
          if (done) break;
          buf += dec.decode(value, { stream: true });
          const evs = buf.split("\n\n");
          buf = evs.pop();
          for (const ev of evs) {
            const line = ev.split("\n").find((l) => l.startsWith("data: "));
            if (!line) continue;
            try { const d = JSON.parse(line.slice(6)); if (d.t) { text += d.t; b.classList.remove("thinking"); b.innerHTML = `<p>${fmt(text)}</p>`; log.scrollTop = log.scrollHeight; } } catch {}
          }
        }
        if (!text) throw new Error("The guru was silent. Ask again.");
        history.push({ role: "assistant", content: text });
        const st = GK.state(), k = `g${n}`;
        st.asked = st.asked || [];
        if (!st.asked.includes(k)) { st.asked.push(k); GK.earn(st, 2, "for asking the guru"); GK.save(st); }
      } catch (e) {
        history.pop();
        b.classList.remove("thinking");
        b.classList.add("g-err");
        b.innerHTML = `<p>${esc(e.message)}</p>`;
      }
      saveHist();
      log.setAttribute("aria-busy", "false");
      asking = false;
      form.querySelector("button").disabled = false;
    }
    form.addEventListener("submit", (e) => { e.preventDefault(); const q = input.value; input.value = ""; ask(q); });
    $("guru-sugg").querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { if (guru.hidden) open(); ask(b.textContent); }));
  };
})();
