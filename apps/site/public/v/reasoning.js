(() => {
  const { h, C, range, note } = GV;
  GV.reasoning = (el) => {
    const puzzle = "Asha, Bala and Chitra sit in a row of three seats. Asha is not on the left. Bala is not in the middle. Chitra sits to the right of Asha. Who sits in the middle?";
    const levels = [
      { budget: "No thinking", steps: [], answer: "Chitra.", ok: false },
      { budget: "A little", steps: ["Asha is not on the left, so Asha is middle or right.", "Bala is not in the middle…"], answer: "Probably Chitra.", ok: false },
      { budget: "More", steps: ["Asha is not on the left, so Asha is middle or right.", "Chitra is to the right of Asha, so Asha cannot be on the right.", "So Asha is in the middle and Chitra on the right."], answer: "Asha.", ok: true },
      { budget: "Plenty", steps: ["Asha is not on the left, so Asha is middle or right.", "Chitra is to the right of Asha, so Asha cannot be on the right.", "So Asha is in the middle and Chitra on the right.", "That leaves Bala on the left.", "Check every clue: Asha not left ✓, Bala not middle ✓, Chitra right of Asha ✓."], answer: "Asha, and every clue checks out.", ok: true },
    ];
    const box = h("div", { "aria-live": "polite" });
    const draw = (k) => {
      const L = levels[k];
      box.replaceChildren(
        h("ol", { style: { margin: ".4em 0", color: C.ink2, fontStyle: "italic" } }, L.steps.map((s) => h("li", {}, s))),
        h("p", { style: { fontSize: "1.15rem" } }, "Answer: ", h("strong", { style: { color: L.ok ? C.green : C.vermilion } }, L.answer), L.ok ? "" : "  (wrong)"));
    };
    const r = range("Thinking budget", 0, 3, 1, 0, (v) => { r.out.textContent = levels[v].budget; draw(v); });
    r.out.textContent = levels[0].budget;
    el.append(h("p", { style: { fontSize: "1.1rem" } }, puzzle), r.el, box,
      note("An illustration of the behaviour, not a recorded model run. Quick answers pattern-match; with room to think, the model works through constraints and verifies."));
    draw(0);
  };
})();
