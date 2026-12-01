(() => {
  const { h, C, range, note, btn } = GV;
  GV.voice = (el) => {
    const ta = h("textarea", { rows: 2, "aria-label": "Text to speak", style: { width: "100%", font: "1.05rem EB Garamond,serif", padding: "8px", background: C.paper, border: `1.5px solid ${C.ink2}`, borderRadius: "4px" } }, "Namaste. Welcome to the gurukula, where we learn by doing.");
    const words = h("p", { "aria-live": "off", style: { fontSize: "1.2rem", lineHeight: 1.6 } });
    let rate = 1;
    const voiceSel = h("select", { "aria-label": "Voice", style: { font: "1rem EB Garamond,serif", padding: "6px", minHeight: "40px", maxWidth: "100%" } });
    const fill = () => { const vs = speechSynthesis.getVoices(); voiceSel.replaceChildren(...vs.map((v, i) => h("option", { value: i, selected: /en-IN/.test(v.lang) ? true : null }, `${v.name} (${v.lang})`))); };
    const speak = () => {
      if (!("speechSynthesis" in window)) { words.textContent = "This browser cannot speak."; return; }
      speechSynthesis.cancel();
      const text = ta.value, u = new SpeechSynthesisUtterance(text), vs = speechSynthesis.getVoices();
      if (vs[voiceSel.value]) u.voice = vs[voiceSel.value];
      u.rate = rate;
      const spans = text.split(/(\s+)/).map((w) => h("span", {}, w));
      words.replaceChildren(...spans);
      let pos = 0; const idx = spans.map((sp) => { const st = pos; pos += sp.textContent.length; return st; });
      u.onboundary = (e) => spans.forEach((sp, i) => (sp.style.background = idx[i] <= e.charIndex && e.charIndex < idx[i] + sp.textContent.length && sp.textContent.trim() ? C.gold : "transparent"));
      u.onend = () => spans.forEach((sp) => (sp.style.background = "transparent"));
      speechSynthesis.speak(u);
    };
    const heard = h("p", { "aria-live": "polite", style: { minHeight: "1.6em" } });
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const mic = btn(SR ? "Speak to transcribe" : "Transcription not supported here", () => {
      const r = new SR(); r.lang = "en-IN"; r.interimResults = true;
      r.onresult = (e) => (heard.textContent = [...e.results].map((x) => x[0].transcript).join(" "));
      r.onerror = (e) => (heard.textContent = "Microphone error: " + e.error);
      heard.textContent = "Listening…"; r.start();
    });
    if (!SR) mic.disabled = true;
    if ("speechSynthesis" in window) { fill(); speechSynthesis.onvoiceschanged = fill; }
    el.append(h("h3", {}, "Text to speech"), ta, h("div", { class: "v-row" }, btn("Speak", speak, true), btn("Stop (barge-in)", () => speechSynthesis.cancel()), voiceSel), range("Rate", 0.5, 1.6, 0.05, 1, (v) => (rate = v)).el, words,
      h("h3", { style: { marginTop: "16px" } }, "Speech to text"), h("div", { class: "v-row" }, mic), heard,
      note("Everything runs in your browser with the Web Speech API. Words light up as they are spoken, where the browser reports word boundaries."));
  };
})();
