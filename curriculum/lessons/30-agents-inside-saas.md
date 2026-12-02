---
n: 30
slug: agents-inside-saas
title: "Agents inside SaaS"
part: 4
era: "2025–2026"
hook: "From a chat box in the corner to an agent that actually does the work inside the product, with permissions, approvals and an audit log."
minutes: 25
concepts: [saas, ui, security, autonomy, commerce]
needs: [20, 23]
visual:
  kind: compare
  caption: "The same event-planning app before and after an embedded agent."
  left:
    title: "Software as a service"
    lines: ["You open 4 screens", "Fill the registration form", "Copy names into the budget sheet", "Send reminders by hand"]
  right:
    title: "Service as software"
    lines: ["\"Register the Shah family, 2 adults 1 child\"", "Agent fills the form, you confirm", "Budget updated, change logged", "Reminders scheduled, undo available"]
sources:
  - { title: "The New Stack, Service as Software (2025)", url: "https://thenewstack.io/service-as-software-how-ai-agents-are-transforming-saas/?p=22774234" }
  - { title: "Accenture, AI is rewriting the SaaS value equation (2026)", url: "https://www.accenture.com/us-en/blogs/software-platforms/ai-rewriting-saas-value-equation" }
  - { title: "IDC, Agent supplier or featureware (June 2026)", url: "https://www.idc.com/?p=116090" }
quiz:
  - q: "'Service as software' means\u2026"
    a: ["Products deliver outcomes, not just tools", "Software is free", "SaaS is dead", "No more APIs"]
    c: 0
    why: "The agent does the work."
  - q: "An embedded agent should act with\u2026"
    a: ["The same permissions as the user, never more", "Admin rights", "No permissions", "The developer's keys"]
    c: 0
    why: "Least privilege."
  - q: "The safe pattern for changing data is\u2026"
    a: ["Preview, confirm, undo, with an audit log", "Act immediately", "Ask by email", "Never change data"]
    c: 0
    why: "Trust comes from reversibility and visibility."
updated: "2026-12-01"
---
## Story
The first wave of AI in products was a **copilot**: a chat panel that answers questions about the app. The next wave puts an **agent** inside that can do the work: fill the forms, update the records, schedule the follow-ups. Commentators call the shift **service as software**: instead of selling a tool you operate, the product delivers the outcome.

Analysts tracked it closely in 2026. Accenture cites Gartner's projection that 40% of enterprise applications will include task-specific agents by the end of 2026, up from less than 5% the year before. IDC's April 2026 survey found 74% of large organisations had already deployed at least one agent. The design work is about trust: agents act through the same permissions as the user, risky actions need confirmation, every change is logged and undoable, and pricing starts to follow outcomes rather than seats.

## Key ideas
- **Actions as tools**: expose the app's real operations, not screen scraping.
- **Same permissions as the user**, never more.
- **Preview, confirm, undo**: the two-step pattern for anything that changes data.
- **Audit log**: who (person or agent) did what, when, and why.

## See it
The same app before and after: four screens of clicking versus one sentence, a preview and a confirm.

## Build it
The preview-then-confirm pattern for an embedded agent's write tools:

```ts
const pending = new Map<string, () => Promise<void>>();
export const tools = {
  register_family_preview: async (a: { family: string; adults: number; children: number }) => {
    const code = crypto.randomUUID().slice(0, 6);
    pending.set(code, () => db.registrations.insert(a));
    return { preview: `Register ${a.family}: ${a.adults} adults, ${a.children} children`, confirm_code: code };
  },
  confirm: async ({ code }: { code: string }) => { await pending.get(code)?.(); audit.log({ by: "agent", code }); },
};
```

## Where it breaks
Agents now run inside products and factories. To keep them running well you need to see what they do, keep them safe, and pay for them. Part 5 begins with observability.
