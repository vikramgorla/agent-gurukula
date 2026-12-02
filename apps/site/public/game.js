/* Agent Gurukula: shared game state, toasts and in-place navigation (no full page loads). */
(() => {
  "use strict";
  const GK = (window.GK = window.GK || { pages: {} });
  document.documentElement.classList.add("js");
  const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
  GK.reduced = reduced;
  GK.deva = (n) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[d]);
  GK.store = {
    get(k, d) { try { const v = JSON.parse(localStorage.getItem(k)); return v ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };

  // ---- Game state: position, punya (merit), mastered squares, visited squares, daily streak.
  const today = () => new Date().toISOString().slice(0, 10);
  const fresh = () => ({ pos: 0, karma: 0, mastered: [], visited: [], streak: 0, last: null, rolls: 0, moksha: 0 });
  GK.state = () => {
    const s = Object.assign(fresh(), GK.store.get("gk-game", {}));
    // Carry over visits from the first version of the site.
    const old = GK.store.get("gk-visited", null);
    if (old) { s.visited = [...new Set([...s.visited, ...old])]; try { localStorage.removeItem("gk-visited"); } catch {} GK.store.set("gk-game", s); }
    return s;
  };
  GK.save = (s) => { GK.store.set("gk-game", s); document.dispatchEvent(new CustomEvent("gk:state", { detail: s })); };
  GK.touch = (s) => {
    const t = today();
    if (s.last === t) return s;
    const y = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
    s.streak = s.last === y ? s.streak + 1 : 1;
    s.last = t;
    if (s.streak > 1) GK.toast(`Day ${s.streak} in a row. The lamp stays lit.`);
    return s;
  };
  GK.earn = (s, pts, why) => { s.karma += pts; GK.toast(`+${pts} punya, ${why}`); return s; };

  // ---- Toasts
  GK.toast = (msg) => {
    const box = document.getElementById("toasts");
    if (!box) return;
    const t = document.createElement("div");
    t.className = "toast";
    t.textContent = msg;
    box.append(t);
    setTimeout(() => t.classList.add("out"), 3200);
    setTimeout(() => t.remove(), 3800);
  };

  // ---- In-place navigation: fetch the next page, swap <main>, keep the game running.
  const loaded = new Set([...document.scripts].map((s) => s.src && new URL(s.src, location.href).pathname).filter(Boolean));
  const loadScript = (src) => loaded.has(src) ? Promise.resolve() : new Promise((ok, bad) => {
    const s = document.createElement("script");
    s.src = src; s.onload = () => { loaded.add(src); ok(); }; s.onerror = bad;
    document.head.append(s);
  });
  let cleanups = [];
  GK.onLeave = (fn) => cleanups.push(fn);
  const ours = (a) => {
    if (!a || a.target === "_blank" || a.hasAttribute("download")) return null;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin) return null;
    if (!(u.pathname === "/" || u.pathname.startsWith("/lesson/"))) return null;
    if (u.pathname === location.pathname && u.search === location.search && u.hash) return null; // in-page anchor
    return u;
  };

  GK.go = async (url, { push = true, beforeSwap } = {}) => {
    const u = new URL(url, location.href);
    let res;
    try { res = await fetch(u.pathname + u.search, { headers: { accept: "text/html" } }); } catch { location.href = u.href; return; }
    if (!res.ok || !res.headers.get("content-type")?.includes("text/html")) { location.href = u.href; return; }
    const doc = new DOMParser().parseFromString(await res.text(), "text/html");
    const srcs = [...doc.querySelectorAll("body script[src]")].map((s) => new URL(s.getAttribute("src"), location.href).pathname);
    await Promise.all(srcs.filter((s) => s !== "/game.js").map(loadScript)).catch(() => {});
    const swap = () => {
      cleanups.forEach((f) => { try { f(); } catch {} });
      cleanups = [];
      if (beforeSwap) beforeSwap();
      document.title = doc.title;
      document.body.className = doc.body.className;
      const nm = doc.getElementById("main");
      nm.setAttribute("tabindex", "-1");
      document.getElementById("main").replaceWith(nm);
      document.querySelector(".site-nav")?.replaceWith(doc.querySelector(".site-nav"));
      const canon = doc.querySelector("link[rel=canonical]");
      if (canon) document.querySelector("link[rel=canonical]")?.setAttribute("href", canon.getAttribute("href"));
      const fin = new URL(res.url || u.href);
      if (push) history.pushState({ gk: 1 }, "", fin.pathname + fin.search + u.hash);
      else if (fin.pathname !== location.pathname) history.replaceState({ gk: 1 }, "", fin.pathname + fin.search + u.hash);
      if (u.hash) document.getElementById(decodeURIComponent(u.hash.slice(1)))?.scrollIntoView();
      else window.scrollTo(0, 0);
      GK.boot();
      document.getElementById("main").focus?.({ preventScroll: true });
    };
    if (document.startViewTransition && !reduced()) await document.startViewTransition(swap).finished.catch(() => {});
    else swap();
  };

  document.addEventListener("click", (e) => {
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest("a[href]");
    const u = ours(a);
    if (!u) return;
    e.preventDefault();
    GK.go(u.href);
  });
  window.addEventListener("popstate", () => GK.go(location.href, { push: false }));

  GK.boot = () => {
    const page = document.body.classList.contains("lesson") ? "lesson" : document.body.classList.contains("home") ? "home" : null;
    if (page && GK.pages[page]) {
      try { GK.pages[page](); } catch (e) { console.error(e); }
    }
  };
  document.addEventListener("DOMContentLoaded", () => {
    document.getElementById("main")?.setAttribute("tabindex", "-1");
    GK.boot();
  });
})();
