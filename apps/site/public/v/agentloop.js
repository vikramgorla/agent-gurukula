(() => {
  const { h, C, note, btn } = GV;
  GV.agentloop = (el) => {
    const user = "Ski Verbier or hike near Aigle on Saturday? Pack for it and tell the family group.";
    const base = [
      { role: "assistant", kind: "call", text: "get_weather({town: \"Verbier\"}) and get_weather({town: \"Aigle\"})", note: "Step 1. The model asks for two tools at once. The harness validates both inputs and runs them in parallel." },
      { role: "tool", kind: "result", text: "Verbier: −6 °C, sunny, fresh powder · Aigle: 4 °C, snow showers", note: "Results go back as tool_result blocks with matching ids." },
      { role: "assistant", kind: "call", text: "add_to_packing_list({items: [\"skis\", \"helmet\", \"goggles\", \"thermals\", \"sunscreen\"]})", note: "Step 2. It decides: skiing. A harmless tool, so it runs straight away." },
      { role: "tool", kind: "result", text: "{ list: [skis, helmet, goggles, thermals, sunscreen] }", note: "The list is saved." },
      { role: "assistant", kind: "call", text: "send_group_message({text: \"Saturday: skiing in Verbier, fresh powder and sun. Leaving 7:30.\"})", note: "Step 3. This tool has side effects and needsApproval: true. The harness pauses and asks you.", ask: true },
    ];
    const yes = [
      { role: "tool", kind: "result", text: "{ sent: true }", note: "You approved, so the harness ran the tool." },
      { role: "assistant", kind: "final", text: "Ski Verbier: −6 °C and fresh powder beats snow showers in Aigle. Your packing list is ready and I told the family group.", note: "No more tool calls, so the loop ends. 4 model turns, 4 tools, stop reason: done." },
    ];
    const no = [
      { role: "tool", kind: "error", text: "The user declined this action. Do not retry it; explain or ask instead.", note: "You declined. The refusal goes back to the model as an error result, not a crash." },
      { role: "assistant", kind: "final", text: "Ski Verbier: −6 °C and fresh powder. Packing list ready. I didn't message the group; here is a draft you can send yourself.", note: "The model adapts to your decision. This is human-in-the-loop." },
    ];
    let steps = base, i = 0, decided = null;
    const msgs = h("div", { role: "log", "aria-live": "polite", style: { display: "grid", gap: "6px" } });
    const noteEl = h("p", { style: { minHeight: "3em", fontSize: "1.05rem" } });
    const ask = h("div", { class: "v-row", style: { background: C.gold, padding: "10px", borderRadius: "4px", border: `2px solid ${C.ink}`, display: "none" } },
      h("strong", {}, "Allow send_group_message?"),
      btn("Approve", () => decide(true), true), btn("Deny", () => decide(false)));
    const colour = { call: C.indigo, result: C.green, error: C.vermilion, final: C.red };
    const block = (m) => h("div", { style: { borderLeft: 0, border: `1.5px solid ${colour[m.kind] || C.ink2}`, borderRadius: "4px", padding: "8px 10px", background: C.paper } },
      h("div", { style: { fontSize: ".8rem", color: colour[m.kind] || C.ink2, fontWeight: 600 } }, m.role === "tool" ? "tool_result" : m.kind === "call" ? "assistant · tool_use" : m.role),
      h("div", { style: { fontFamily: m.kind === "final" || m.role === "user" ? "inherit" : "ui-monospace,monospace", fontSize: m.kind === "final" || m.role === "user" ? "1rem" : ".82rem" } }, m.text));
    const render = () => {
      msgs.replaceChildren(block({ role: "user", text: user }), ...steps.slice(0, i + 1).map(block));
      noteEl.textContent = steps[i].note;
      const waiting = steps[i].ask && decided === null;
      ask.style.display = waiting ? "flex" : "none";
      next.disabled = waiting || i >= steps.length - 1;
    };
    const decide = (ok) => { decided = ok; steps = base.concat(ok ? yes : no); i++; render(); };
    const next = btn("Next step", () => { i++; render(); }, true);
    el.append(msgs, ask, noteEl, h("div", { class: "v-row" }, next, btn("Restart", () => { steps = base; i = 0; decided = null; render(); })),
      note("A recorded run of the planner in examples/14-agent-loop, replayed step by step. The live demo below runs the real thing."));
    render();
  };
})();
