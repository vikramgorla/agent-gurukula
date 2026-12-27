---
n: 26
slug: browser-and-computer-use
title: "Browser and computer use"
part: 4
era: "2024–2026"
hook: "When there is no API, the agent looks at the screen, decides where to click, types, and checks what happened."
minutes: 25
concepts: [browser, agent-loop, security, image]
needs: [14]
visual:
  kind: sequence
  actors: ["Agent", "Browser", "Website"]
  steps:
    - { from: 0, to: 1, label: "screenshot + page text", note: "The agent observes: pixels, and where possible the accessibility tree, which is cheaper and more precise." }
    - { from: 1, to: 0, label: "what it sees", note: "A search form with an empty date field." }
    - { from: 0, to: 1, label: "click date field, type 13 Dec", note: "It acts with coordinates or element references." }
    - { from: 1, to: 2, label: "submit search", note: "The site responds like it would to a person." }
    - { from: 1, to: 0, label: "new screenshot", note: "It checks the result before the next step. Purchases and sign-ins pause for the human." }
sources:
  - { title: "Anthropic, Introducing computer use (October 2024)", url: "https://www.anthropic.com/news/3-5-models-and-computer-use" }
  - { title: "Xie et al., OSWorld benchmark (2024)", url: "https://arxiv.org/abs/2404.07972" }
quiz:
  - q: "A browser agent observes the page through\u2026"
    a: ["Screenshots and, where possible, the accessibility tree", "Sound", "Only URLs", "Telepathy"]
    c: 0
    why: "The tree is cheaper and more exact on the web."
  - q: "Why are browser agents especially exposed to prompt injection?"
    a: ["They read whatever is on screen", "They are slow", "They use HTTPS", "They have no memory"]
    c: 0
    why: "Any page can contain instructions."
  - q: "Which actions should pause for the human?"
    a: ["Purchases, messages and sign-ins", "Scrolling", "Reading text", "Taking screenshots"]
    c: 0
    why: "Keep consent where it matters."
updated: "2026-12-01"
---
## Story
In October 2024 Anthropic released **computer use** in beta: Claude could look at screenshots, move a mouse and type, operating ordinary software the way people do. OpenAI's Operator followed in January 2025, and browser agents became a product category, from extensions that act in your own Chrome to cloud browsers.

It is a loop like any other agent: observe, decide, act, check. Two observations are possible: **pixels** from screenshots, which work everywhere, and the **accessibility tree** or DOM, which is cheaper and more exact on the web. Benchmarks such as OSWorld measure progress on real desktop tasks. Because these agents read whatever is on screen, they are also the most exposed to prompt injection, so serious products keep a human approval step for purchases, messages and sign-ins.

## Key ideas
- **Observe, act, verify** in a tight loop.
- **Accessibility tree first, screenshots as fallback.**
- **Permissions**: sensitive actions need explicit human approval.
- **Untrusted content**: a web page can contain instructions aimed at the agent.

## See it
Step through an agent filling in a search form: what it sees, what it decides, and where it stops for you.

## Build it
A browser step with Playwright, the kind of primitive a browser agent calls:

```ts
import { chromium } from "playwright";
const browser = await chromium.launch();
const page = await browser.newPage();
await page.goto("https://www.sbb.ch/en");
const tree = await page.locator("body").ariaSnapshot(); // what the agent "reads"
await page.getByRole("combobox", { name: /from/i }).fill("Aigle");
await page.screenshot({ path: "step-1.png" }); // what the agent "sees"
```

## Where it breaks
All of this still happens while you watch. The next square lets agents work while you sleep.
