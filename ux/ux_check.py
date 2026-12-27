"""UX validation: phone + desktop. Console errors, overflow, tap targets, visual mount, axe-core, interaction checks."""
import json, sys
from playwright.sync_api import sync_playwright
BASE = sys.argv[1] if len(sys.argv) > 1 else "http://localhost:8799"
AXE = open("node_modules/axe-core/axe.min.js").read()
report = {"pages": [], "axe": {}, "interactions": []}
cur = json.load(open("curriculum/curriculum.json"))
SMALL_TARGETS = """() => [...document.querySelectorAll('a,button,input,select,textarea,[role=button]')].filter(e=>{const r=e.getBoundingClientRect(); if(!r.width) return false; const inText=e.tagName==='A'&&e.closest('p,li,.h,.sources'); return !inText && (r.height<40 || r.width<40) && !e.closest('.mini');}).map(e=>(e.tagName+' '+(e.textContent||e.getAttribute('aria-label')||'').trim().slice(0,30)+' '+Math.round(e.getBoundingClientRect().width)+'x'+Math.round(e.getBoundingClientRect().height)))"""
with sync_playwright() as p:
    b = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for name, vp in [("phone", {"width": 390, "height": 844}), ("desktop", {"width": 1366, "height": 900})]:
        ctx = b.new_context(viewport=vp, device_scale_factor=2 if name == "phone" else 1, has_touch=name == "phone")
        page = ctx.new_page()
        errors = []
        page.on("console", lambda m: errors.append(m.text) if m.type == "error" and "fonts.g" not in m.text else None)
        page.on("pageerror", lambda e: errors.append(str(e)))
        urls = ["/"] + [f"/lesson/{l['n']}-{l['slug']}" for l in cur["lessons"]]
        for u in urls:
            errors.clear()
            page.goto(BASE + u, wait_until="networkidle")
            page.wait_for_timeout(250)
            overflow = page.evaluate("() => document.documentElement.scrollWidth - document.documentElement.clientWidth")
            mounted = page.evaluate("() => { const v=document.querySelector('.visual'); return v ? v.children.length>0 && !v.querySelector('noscript') : null }")
            small = page.evaluate(SMALL_TARGETS) if name == "phone" else []
            report["pages"].append({"vp": name, "url": u, "overflow": overflow, "visual": mounted, "errors": list(errors), "small": small[:6]})
            if u in ("/", "/lesson/5-transformers-and-attention", "/lesson/14-agent-loop", "/lesson/21-mcp-apps-and-generative-ui", "/lesson/29-software-factories"):
                page.screenshot(path=f"ux/{name}{u.replace('/','_') or '_home'}.png", full_page=True)
                if name == "phone":
                    page.add_script_tag(content=AXE)
                    res = page.evaluate("async () => (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,help:v.help,first:v.nodes[0].target.join(' ')}))")
                    report["axe"][u] = res
        # interactions on home: peek in place, dice, threads, in-place navigation
        page.goto(BASE + "/", wait_until="networkidle")
        page.click('.cell[data-n="9"]'); page.wait_for_timeout(700)
        report["interactions"].append({"vp": name, "tap 9 peeks": page.text_content("#pk-title"), "zoom": page.evaluate("() => document.getElementById('camera').style.transform")})
        page.click("#pk-close"); page.wait_for_timeout(300)
        page.click("#roll"); page.wait_for_timeout(5500)
        report["interactions"].append({"vp": name, "dice": page.text_content("#dice-msg"), "pos": page.text_content("#hud-pos")})
        page.click('[data-thread="security"]'); dim = page.evaluate("() => document.querySelectorAll('.cell.dim').length")
        report["interactions"].append({"vp": name, "thread security dims": dim})
        page.click("#z-fit"); page.wait_for_timeout(700); page.click('.cell[data-n="12"]'); page.wait_for_timeout(700); page.click("#pk-open"); page.wait_for_timeout(1800)
        report["interactions"].append({"vp": name, "entered": page.evaluate("() => location.pathname"), "visual": page.evaluate("() => document.querySelector('.visual').children.length")})
        errors.clear()
        # quiz: answer all three correctly
        for i in range(3):
            page.evaluate(f"() => {{ const f=document.querySelectorAll('#quiz .q')[{i}]; f.querySelector(`.opt[data-j='${{f.dataset.c}}']`).click(); }}")
        report["interactions"].append({"vp": name, "quiz won": page.evaluate("() => document.getElementById('quiz-end').classList.contains('won')"), "msg": page.text_content("#quiz-msg")})
        # guru
        page.click("#guru-open"); page.fill("#guru-in", "What is a tool call?"); page.press("#guru-in", "Enter"); page.wait_for_timeout(2500)
        report["interactions"].append({"vp": name, "guru": page.evaluate("() => [...document.querySelectorAll('.g-guru')].pop().textContent.slice(0,80)")})
        page.screenshot(path=f"ux/{name}_guru.png")
        page.add_script_tag(content=AXE)
        report["axe"][name + " lesson+guru"] = page.evaluate("async () => (await axe.run(document,{resultTypes:['violations']})).violations.map(v=>({id:v.id,impact:v.impact,n:v.nodes.length,help:v.help,first:v.nodes[0].target.join(' ')}))")
        page.click("#guru-close"); page.click("#back-board"); page.wait_for_timeout(1800)
        report["interactions"].append({"vp": name, "back": page.evaluate("() => location.pathname + location.search"), "errors": list(errors)})
        page.screenshot(path=f"ux/{name}_back.png")
        ctx.close()
    b.close()
json.dump(report, open("ux/report.json", "w"), indent=1)
bad = [x for x in report["pages"] if x["overflow"] > 0 or x["errors"] or x["visual"] is False]
print("pages checked:", len(report["pages"]), "problems:", len(bad))
for x in bad: print(" ", x["vp"], x["url"], "overflow", x["overflow"], "visual", x["visual"], x["errors"][:2])
smalls = {}
for x in report["pages"]:
    for s in x["small"]: smalls[s] = smalls.get(s, 0) + 1
print("small targets (phone):", list(smalls.items())[:12])
for u, v in report["axe"].items(): print("axe", u, [(a["id"], a["impact"], a["n"], a["first"]) for a in v])
print(report["interactions"])
