(() => {
  const { h, C, note } = GV;
  GV.eliza = (el) => {
    const rules = [
      [/\b(?:hello|hi|namaste)\b/i, "Namaste. What brings you to the gurukula today?"],
      [/i feel (.*)/i, "Why do you feel $1?"],
      [/i am (.*)/i, "How long have you been $1?"],
      [/i want (.*)/i, "What would it mean to you if you got $1?"],
      [/because (.*)/i, "Is that the real reason?"],
      [/(?:mother|father|family)/i, "Tell me more about your family."],
      [/\?$/, "Why do you ask?"],
      [/(.*)/, "Please, tell me more."],
    ];
    const swap = { my: "your", your: "my", i: "you", me: "you", am: "are", "i'm": "you are" };
    const reflect = (t) => t.split(/\s+/).map((w) => swap[w.toLowerCase()] ?? w).join(" ").replace(/[.!]+$/, "");
    const log = h("div", { role: "log", "aria-live": "polite", style: { display: "flex", flexDirection: "column", gap: "6px", maxHeight: "260px", overflowY: "auto", padding: "6px 0" } });
    const ruleList = h("ol", { style: { fontFamily: "ui-monospace,monospace", fontSize: ".8rem", paddingLeft: "1.6em", margin: ".4em 0" } },
      rules.map(([re, r]) => h("li", { style: { padding: "2px 4px", borderRadius: "3px" } }, `${re.source}  →  ${r}`)));
    const bubble = (who, t) => h("div", { style: { alignSelf: who === "you" ? "flex-end" : "flex-start", maxWidth: "85%", background: who === "you" ? C.indigo : C.paper3, color: who === "you" ? C.paper : C.ink, padding: "8px 12px", borderRadius: "10px", border: `1px solid ${C.ink2}` } }, t);
    const input = h("input", { type: "text", "aria-label": "Say something to ELIZA", placeholder: "Try: I feel nervous about AI", style: { flex: "1 1 200px", font: "1rem EB Garamond,serif", padding: "10px", border: `1.5px solid ${C.ink2}`, borderRadius: "4px", background: C.paper } });
    const send = () => {
      const t = input.value.trim(); if (!t) return;
      log.append(bubble("you", t));
      const k = rules.findIndex(([re]) => re.test(t));
      const m = t.match(rules[k][0]);
      const reply = rules[k][1].replace("$1", m && m[1] ? reflect(m[1]) : "");
      [...ruleList.children].forEach((li, i) => (li.style.background = i === k ? C.gold : "transparent"));
      setTimeout(() => { log.append(bubble("eliza", reply)); log.scrollTop = log.scrollHeight; }, 350);
      input.value = "";
    };
    input.addEventListener("keydown", (e) => e.key === "Enter" && send());
    log.append(bubble("eliza", "Namaste. I am ELIZA. Tell me what is on your mind."));
    el.append(log, h("div", { class: "v-row" }, input, GV.btn("Send", send, true)),
      h("details", { open: true }, h("summary", {}, "The whole program: these rules, checked top to bottom"), ruleList),
      note("The rule that answered you lights up. Nothing here understands you; it only matches patterns."));
  };
})();
