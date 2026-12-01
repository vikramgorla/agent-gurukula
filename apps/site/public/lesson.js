(() => {
  "use strict";
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const n = Number(location.pathname.match(/\/lesson\/(\d+)/)?.[1]);
  const visited = new Set(store.get("gk-visited", []));
  visited.add(n);
  store.set("gk-visited", [...visited]);

  // Leader view hides the build sections.
  const mode = document.getElementById("mode");
  const apply = (leader) => { document.body.classList.toggle("leader", leader); mode.setAttribute("aria-pressed", String(leader)); };
  apply(store.get("gk-mode", "full") === "leader");
  mode.addEventListener("click", () => { const l = !document.body.classList.contains("leader"); store.set("gk-mode", l ? "leader" : "full"); apply(l); });

  // Live demos.
  document.querySelectorAll("[data-live]").forEach((b) =>
    b.addEventListener("click", async () => {
      const out = document.getElementById("lv-out"), input = document.getElementById("lv-in").value;
      out.hidden = false; out.textContent = "Thinking…"; b.disabled = true;
      try {
        const key = b.dataset.live === "/api/extract" ? "message" : "prompt";
        const r = await fetch(b.dataset.live, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ [key]: input }) });
        out.textContent = JSON.stringify(await r.json(), null, 2);
      } catch (e) { out.textContent = "Could not reach the demo: " + e.message; }
      b.disabled = false;
    }),
  );
  document.querySelectorAll("[data-copy]").forEach((b) =>
    b.addEventListener("click", async () => { try { await navigator.clipboard.writeText(b.dataset.copy); b.textContent = "Copied"; } catch { b.textContent = "Select and copy"; } }),
  );

  // Mount the visual.
  const el = document.querySelector(".visual");
  if (el && window.GV) {
    const kind = el.dataset.visual, cfg = el.dataset.config ? JSON.parse(el.dataset.config) : null;
    try { el.innerHTML = ""; (GV[kind] || GV.missing)(el, cfg); }
    catch (e) { el.textContent = "This visual could not start: " + e.message; console.error(e); }
  }
})();
