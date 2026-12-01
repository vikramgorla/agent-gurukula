(() => {
  const { h, C, note, btn, reduced } = GV;
  GV.canvas = (el) => {
    const notes = [["Raclette night", "Food"], ["Train to Verbier", "Travel"], ["Budget CHF 300", "Budget"], ["Ski rental", "Travel"], ["Fondue place?", "Food"], ["Split costs fairly", "Budget"]];
    const cols = { Travel: 0, Food: 1, Budget: 2 }, colColor = [C.gold, C.saffron, C.khaki];
    const board = h("div", { role: "application", "aria-label": "Planning board. Drag notes with mouse or touch.", style: { position: "relative", height: "340px", background: C.paper3, border: `2px solid ${C.ink}`, borderRadius: "4px", overflow: "hidden", touchAction: "none" } });
    const cursor = h("div", { "aria-hidden": "true", style: { position: "absolute", left: "10px", top: "10px", zIndex: 5, transition: reduced ? "none" : "left .7s ease, top .7s ease", pointerEvents: "none" } },
      h("svg", { width: 18, height: 18, viewBox: "0 0 18 18", innerHTML: "" }), h("span", { style: { background: C.red, color: C.paper, fontSize: ".75rem", padding: "1px 6px", borderRadius: "3px" } }, "Agent"));
    cursor.firstChild.innerHTML = `<path d="M2 2 L16 8 L9 10 L7 16 Z" fill="${C.red}" stroke="${C.ink}"/>`;
    const status = h("p", { "aria-live": "polite", style: { minHeight: "1.5em" } });
    const mk = (text, x, y, by) => {
      const n = h("div", { tabindex: 0, style: { position: "absolute", left: x + "px", top: y + "px", width: "120px", padding: "8px", background: by === "agent" ? "#F6E7A8" : "#FFF7D6", border: `1.5px solid ${by === "agent" ? C.red : C.ink2}`, boxShadow: "2px 2px 0 rgba(0,0,0,.15)", fontSize: ".95rem", cursor: "grab", transition: reduced ? "none" : "left .6s ease, top .6s ease" } }, text,
        h("div", { style: { fontSize: ".7rem", color: C.ink2 } }, by === "agent" ? "added by agent" : "you"));
      n.addEventListener("pointerdown", (e) => {
        n.setPointerCapture(e.pointerId); n.style.transition = "none";
        const r = board.getBoundingClientRect(), ox = e.clientX - n.offsetLeft - r.left, oy = e.clientY - n.offsetTop - r.top;
        const mv = (ev) => { n.style.left = Math.max(0, Math.min(r.width - 120, ev.clientX - r.left - ox)) + "px"; n.style.top = Math.max(0, Math.min(r.height - 50, ev.clientY - r.top - oy)) + "px"; };
        n.addEventListener("pointermove", mv); n.addEventListener("pointerup", () => { n.removeEventListener("pointermove", mv); n.style.transition = ""; status.textContent = "You moved a note. The agent will respect where you put things it has not touched."; }, { once: true });
      });
      board.append(n); return n;
    };
    const els = notes.map(([t], i) => mk(t, 20 + (i % 3) * 140 + (i % 2) * 18, 30 + Math.floor(i / 3) * 120 + (i % 3) * 14, "you"));
    board.append(cursor);
    const sleep = (ms) => new Promise((r) => setTimeout(r, reduced ? 0 : ms));
    const organise = async () => {
      go.disabled = true;
      const w = board.clientWidth, colW = Math.max(120, (w - 20) / 3);
      board.querySelectorAll(".lane").forEach((x) => x.remove());
      Object.entries(cols).forEach(([name, c]) => board.prepend(h("div", { class: "lane", style: { position: "absolute", left: 8 + c * colW + "px", top: "4px", width: colW - 12 + "px", bottom: "4px", background: colColor[c], opacity: 0.25, borderRadius: "4px" } }), h("div", { class: "lane", style: { position: "absolute", left: 14 + c * colW + "px", top: "6px", fontWeight: 700, fontSize: ".9rem" } }, name)));
      status.textContent = "Agent is reading the board…"; await sleep(700);
      const count = { Travel: 0, Food: 0, Budget: 0 };
      for (let i = 0; i < els.length; i++) {
        const theme = notes[i][1], c = cols[theme], x = 10 + c * colW + (colW - 140) / 2, y = 30 + count[theme]++ * 74;
        cursor.style.left = els[i].offsetLeft + 40 + "px"; cursor.style.top = els[i].offsetTop + "px";
        status.textContent = `Agent: moving “${notes[i][0]}” to ${theme}.`; await sleep(650);
        els[i].style.left = Math.max(4, x) + "px"; els[i].style.top = y + "px"; await sleep(450);
      }
      const x = 10 + (colW - 140) / 2, y = 30 + count.Travel * 74;
      cursor.style.left = x + 40 + "px"; cursor.style.top = y + "px"; await sleep(650);
      els.push(mk("Book train tickets by Thu", Math.max(4, x), y, "agent"));
      status.textContent = "Agent: grouped your notes and added one that was missing. Drag anything to overrule it.";
      go.disabled = false;
    };
    const go = btn("Ask the agent to organise", organise, true);
    el.append(board, h("div", { class: "v-row" }, go), status, note("A simulation: on a real canvas the agent acts through tools such as read_board and move_note, the same way you act through the mouse."));
  };
})();
