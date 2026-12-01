(() => {
  "use strict";
  const data = JSON.parse(document.getElementById("lessons-data").textContent);
  const byN = new Map(data.map((l) => [l.n, l]));
  const parts = ["Before generative AI", "Generative AI", "Models that act", "Agent interfaces", "Agents at work", "Production and the frontier"];
  const deva = (n) => String(n).replace(/[0-9]/g, (d) => "०१२३४५६७८९"[d]);
  const store = {
    get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
  };
  const cells = [...document.querySelectorAll(".cell")];
  const bgs = new Map([...document.querySelectorAll(".bg")].map((b) => [Number(b.dataset.n), b]));
  const $ = (id) => document.getElementById(id);
  let current = 0;

  function select(n, focus) {
    const l = byN.get(n);
    if (!l) return;
    current = n;
    cells.forEach((c) => { const on = Number(c.dataset.n) === n; c.classList.toggle("sel", on); bgs.get(Number(c.dataset.n)).classList.toggle("sel", on); });
    $("c-num").textContent = deva(n);
    $("c-title").textContent = l.title;
    $("c-meta").textContent = `${parts[l.part]}, ${l.era}, ${l.minutes} min`;
    $("c-hook").textContent = l.hook;
    $("c-ladder").textContent = l.ladder;
    $("c-snake").textContent = l.snake;
    $("c-open").href = `/lesson/${l.n}-${l.slug}`;
    const u = new URL(location.href);
    u.searchParams.set("n", n);
    history.replaceState(null, "", u);
    if (focus) $("card").scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth", block: "nearest" });
  }

  // Tap selects; a second tap on the selected square (or Open lesson) navigates.
  cells.forEach((c) =>
    c.addEventListener("click", (e) => {
      const n = Number(c.dataset.n);
      if (n !== current) { e.preventDefault(); select(n, matchMedia("(max-width: 980px)").matches); }
    }),
  );

  // Dice: 1–3, then follow any ladder or snake, like the real game.
  $("dice").addEventListener("click", () => {
    const roll = 1 + Math.floor(Math.random() * 3);
    let n = Math.min(current + roll, 35);
    const l = byN.get(n);
    let note = `You threw ${roll}.`;
    const target = l.ladder.match(/up to (\d+)/) || l.snake.match(/down to (\d+)/);
    if (target) { note += l.ladder ? ` A ladder carries you from ${n} to ${target[1]}!` : ` A snake slides you from ${n} back to ${target[1]}.`; n = Number(target[1]); }
    select(n, false);
    $("c-progress").textContent = note;
  });

  // Progress: squares you opened are marked.
  const visited = new Set(store.get("gk-visited", []));
  cells.forEach((c) => c.classList.toggle("visited", visited.has(Number(c.dataset.n))));
  if (visited.size) $("c-progress").textContent = `You have visited ${visited.size} of 36 squares.`;

  // Threads and paths dim everything else on the board.
  const chips = [...document.querySelectorAll("[data-thread],[data-path]")];
  function highlight(ns, chip) {
    chips.forEach((b) => b.setAttribute("aria-pressed", String(b === chip)));
    cells.forEach((c) => { const d = ns !== null && !ns.has(Number(c.dataset.n)); c.classList.toggle("dim", d); bgs.get(Number(c.dataset.n)).classList.toggle("dim", d); });
  }
  const PATHS = {
    all: () => null,
    builder: () => new Set(data.filter((l) => l.n >= 12).map((l) => l.n)),
    leader: () => null,
    new: () => new Set(data.filter((l) => /2025|2026/.test(l.era) || l.n === 35).map((l) => l.n)),
  };
  chips.forEach((b) =>
    b.addEventListener("click", () => {
      if (b.getAttribute("aria-pressed") === "true") return highlight(null, null);
      if (b.dataset.thread) {
        const ns = new Set(data.filter((l) => l.concepts.includes(b.dataset.thread)).map((l) => l.n));
        highlight(ns, b);
        select(Math.min(...ns), false);
      } else {
        const p = b.dataset.path;
        store.set("gk-mode", p === "leader" ? "leader" : "full");
        highlight(PATHS[p](), b);
        select(p === "builder" ? 12 : p === "new" ? 14 : 0, false);
      }
      document.getElementById("board").scrollIntoView({ behavior: "smooth", block: "center" });
    }),
  );

  const q = new URLSearchParams(location.search);
  if (q.has("n")) select(Number(q.get("n")), false);
  if (q.has("thread")) document.querySelector(`[data-thread="${CSS.escape(q.get("thread"))}"]`)?.click();
})();
