(() => {
  const { h, C, note, btn } = GV;
  GV.schema = (el) => {
    const broken = { title: "Raclette at ours", date: "Saturday", time: "7pm", location: null, attendees: "Vedika, Arjun", needsRsvp: "yes", confidence: 1.4 };
    const fixed = { title: "Raclette at ours", date: "2026-12-05", time: "19:00", location: null, attendees: ["Vedika", "Arjun"], needsRsvp: true, confidence: 0.9 };
    const rules = [
      ["title", (v) => typeof v === "string" && v.length > 0, "expected a non-empty string"],
      ["date", (v) => typeof v === "string" && /^\d{4}-\d{2}-\d{2}$/.test(v) && !isNaN(Date.parse(v)), "invalid ISO date, expected YYYY-MM-DD"],
      ["time", (v) => v === null || (typeof v === "string" && /^\d{2}:\d{2}$/.test(v)), "expected HH:MM (24h) or null"],
      ["location", (v) => v === null || typeof v === "string", "expected string or null"],
      ["attendees", (v) => Array.isArray(v) && v.every((x) => typeof x === "string"), "expected array of strings"],
      ["needsRsvp", (v) => typeof v === "boolean", "expected boolean"],
      ["confidence", (v) => typeof v === "number" && v >= 0 && v <= 1, "expected number between 0 and 1"],
    ];
    const ta = h("textarea", { rows: 10, spellcheck: "false", "aria-label": "The model's JSON answer", style: { width: "100%", fontFamily: "ui-monospace,monospace", fontSize: ".85rem", padding: "10px", background: "#211A14", color: C.paper, borderRadius: "4px", border: 0 } });
    const result = h("div", { "aria-live": "polite" });
    const check = () => {
      let obj;
      try { obj = JSON.parse(ta.value); } catch (e) { result.replaceChildren(h("p", { style: { color: C.vermilion } }, "Not even valid JSON: " + e.message)); return; }
      const errs = rules.filter(([k, ok]) => !ok(obj[k])).map(([k, , m]) => `✖ ${m}\n  → at ${k}`);
      result.replaceChildren(errs.length
        ? h("div", {}, h("p", { style: { color: C.vermilion, fontWeight: 600, margin: ".4em 0" } }, `Rejected: ${errs.length} problem${errs.length > 1 ? "s" : ""}. This is the tool_result sent back to the model:`),
            h("pre", { class: "v-out" }, "Schema validation failed, fix and call save_event again:\n" + errs.join("\n")))
        : h("p", { style: { color: C.green, fontWeight: 600 } }, "Accepted. Your code now holds a typed Event object."));
    };
    const load = (o) => { ta.value = JSON.stringify(o, null, 2); check(); };
    ta.addEventListener("input", check);
    el.append(h("div", { class: "v-row" }, btn("Load the first attempt", () => load(broken)), btn("Load the repaired answer", () => load(fixed), true)), ta, result,
      note("Edit the JSON yourself. These checks mirror the Zod schema in examples/13-structured-output; the repair message is what the model sees on its second try."));
    load(broken);
  };
})();
