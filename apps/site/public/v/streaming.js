(() => {
  const { h, C, range, note, btn } = GV;
  GV.streaming = (el) => {
    const events = [
      ["RUN_STARTED", null], ["TEXT_DELTA", "Let me "], ["TEXT_DELTA", "check the "], ["TEXT_DELTA", "snow in Verbier."],
      ["TOOL_CALL_START", "get_weather"], ["TOOL_CALL_ARGS", '{"town":'], ["TOOL_CALL_ARGS", '"Verbier"}'], ["TOOL_CALL_END", null],
      ["TOOL_RESULT", "−6 °C, sunny, fresh powder"],
      ["TEXT_DELTA", "Fresh powder "], ["TEXT_DELTA", "and sunshine "], ["TEXT_DELTA", "at −6 °C. "], ["TEXT_DELTA", "Saturday looks "], ["TEXT_DELTA", "perfect for skiing."], ["RUN_FINISHED", null],
    ];
    let delay = 450, timer = null, i = 0;
    const log = h("ol", { "aria-label": "Event stream", style: { fontFamily: "ui-monospace,monospace", fontSize: ".78rem", maxHeight: "250px", overflowY: "auto", margin: 0, paddingLeft: "2.2em", background: "#211A14", color: C.paper, borderRadius: "4px", paddingTop: "8px", paddingBottom: "8px" } });
    const ui = h("div", { "aria-live": "polite", style: { background: C.paper, border: `1.5px solid ${C.ink2}`, borderRadius: "8px", padding: "12px", minHeight: "250px", display: "flex", flexDirection: "column", gap: "8px" } });
    let text, card;
    const reset = () => { clearTimeout(timer); timer = null; i = 0; log.replaceChildren(); ui.replaceChildren(h("div", { style: { alignSelf: "flex-end", background: C.indigo, color: C.paper, padding: "6px 10px", borderRadius: "10px" } }, "Ski or not on Saturday?")); text = null; card = null; go.textContent = "Start stream"; };
    const apply = ([t, d]) => {
      log.append(h("li", {}, `${t}${d ? "  " + JSON.stringify(d) : ""}`)); log.scrollTop = log.scrollHeight;
      if (t === "TEXT_DELTA") { if (!text) { text = h("p", { style: { margin: 0 } }); ui.append(text); } text.textContent += d; }
      if (t === "TOOL_CALL_START") { text = null; card = h("div", { style: { border: `1.5px dashed ${C.indigo}`, borderRadius: "6px", padding: "8px", fontSize: ".95rem" } }, h("strong", {}, `Tool: ${d}`), h("code", { style: { display: "block" } }, "")); ui.append(card); }
      if (t === "TOOL_CALL_ARGS") card.querySelector("code").textContent += d;
      if (t === "TOOL_CALL_END") card.append(h("div", { style: { color: C.ink2, fontStyle: "italic" } }, "running…"));
      if (t === "TOOL_RESULT") { card.lastChild.textContent = "→ " + d; card.style.borderStyle = "solid"; card.style.borderColor = C.green; }
      if (t === "RUN_FINISHED") go.textContent = "Replay";
    };
    const tick = () => { if (i >= events.length) { timer = null; return; } apply(events[i++]); timer = setTimeout(tick, delay); };
    const go = btn("Start stream", () => { if (i >= events.length || i === 0) { reset(); } go.textContent = "Streaming…"; if (!timer) tick(); }, true);
    const stop = btn("Stop", () => { clearTimeout(timer); timer = null; log.append(h("li", { style: { color: C.gold } }, "client aborted: model call cancelled")); go.textContent = "Restart"; i = events.length; });
    el.append(h("div", { style: { display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(240px,1fr))", gap: "12px" } }, h("div", {}, h("h3", {}, "What the server sends"), log), h("div", {}, h("h3", {}, "What the user sees"), ui)),
      h("div", { class: "v-row" }, go, stop), range("Delay between events (ms)", 80, 1200, 20, delay, (v) => (delay = v)).el,
      note("A simulated stream. Event names follow the shape of AG-UI's events (square 20); real SDKs differ in naming but not in idea."));
    reset();
  };
})();
