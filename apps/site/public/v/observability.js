(() => {
  const { h, s, C, note } = GV;
  GV.observability = (el) => {
    const spans = [
      ["agent run", 0, 5200, "run", { "steps": 4, "stop": "done" }],
      ["chat claude-haiku (turn 1)", 0, 1100, "model", { "input tokens": 1850, "output tokens": 120, "decision": "2 tool calls" }],
      ["tool get_weather Verbier", 1110, 1260, "tool", { "input": '{"town":"Verbier"}', "result": "−6 °C, sunny" }],
      ["tool get_weather Aigle", 1110, 1240, "tool", { "input": '{"town":"Aigle"}', "result": "4 °C, snow" }],
      ["chat claude-haiku (turn 2)", 1270, 2300, "model", { "input tokens": 2140, "output tokens": 96 }],
      ["tool add_to_packing_list", 2310, 2330, "tool", { "items": 5 }],
      ["approval: send_group_message", 2340, 4100, "human", { "waited": "1.8 s", "decision": "approved" }],
      ["tool send_group_message", 4110, 4300, "tool", { "sent": true }],
      ["chat claude-haiku (turn 3)", 4310, 5200, "model", { "input tokens": 2390, "output tokens": 140 }],
    ];
    const col = { run: C.ink2, model: C.indigo, tool: C.green, human: C.gold };
    const W = GV.width(el, 320, 640), row = 30, H = spans.length * row + 30, X = (t) => 10 + (t / 5200) * (W - 20);
    const svg = s("svg", { viewBox: `0 0 ${W} ${H}`, class: "v-svg", role: "img", "aria-label": "Waterfall trace of an agent run" });
    const detail = h("div", { "aria-live": "polite", class: "v-out" }, "Tap a bar to see its attributes.");
    spans.forEach(([name, a, b, kind, attrs], i) => {
      const y = 6 + i * row;
      const g = s("g", { tabindex: 0, role: "button", "aria-label": name, style: "cursor:pointer" });
      g.append(s("rect", { x: X(a), y, width: Math.max(4, X(b) - X(a)), height: row - 10, rx: 3, fill: col[kind] }));
      const label = W < 480 ? name.replace("claude-haiku ", "").replace("tool ", "") : name;
      const lx = X(a) + 6 > W - (W < 480 ? 150 : 220) ? X(a) - 6 : X(a) + 6;
      g.append(s("text", { x: lx, y: y + row - 15, "font-size": 13, "text-anchor": lx < X(a) ? "end" : "start", fill: (kind === "model" || kind === "run") && X(b) - X(a) > (W < 480 ? 150 : 200) ? C.paper : C.ink, "font-family": "EB Garamond,serif" }, `${label}  ${b - a} ms`));
      const show = () => (detail.textContent = `${name}\nkind: ${kind}\nstart ${a} ms, duration ${b - a} ms\n` + Object.entries(attrs).map(([k, v]) => `${k}: ${v}`).join("\n"));
      g.addEventListener("click", show); g.addEventListener("keydown", (e) => (e.key === "Enter" || e.key === " ") && (e.preventDefault(), show()));
      svg.append(g);
    });
    svg.append(s("text", { x: W - 10, y: H - 6, "text-anchor": "end", "font-size": 12, fill: C.ink2 }, "5.2 s"));
    const legend = h("div", { class: "v-row", style: { fontSize: ".9rem" } }, ...Object.entries({ model: "model call", tool: "tool", human: "waiting for a human" }).map(([k, v]) => h("span", {}, h("span", { style: { display: "inline-block", width: 12, height: 12, background: col[k], marginRight: "4px", verticalAlign: "middle" } }), v)));
    el.append(svg, legend, detail, note("An example trace of the planner agent with illustrative timings and token counts. Notice where the time goes: the human approval, not the model."));
  };
})();
