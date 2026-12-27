---
n: 22
slug: agent-canvases
title: "Agent canvases"
part: 3
era: "2025–2026"
hook: "Out of the chat window and onto the canvas: a shared surface where you and the agent edit the same thing, and you can see what it is doing."
minutes: 20
concepts: [canvas, ui, team]
needs: [21]
visual: canvas
sources:
  - { title: "GitHub, How canvases make agentic workflows visible, steerable, and cost-efficient", url: "https://github.blog/ai-and-ml/github-copilot/how-canvases-make-agentic-workflows-visible-steerable-and-cost-efficient/" }
  - { title: "GitHub Docs, Working with canvas extensions", url: "https://docs.github.com/en/copilot/how-tos/github-copilot-app/working-with-canvas-extensions" }
  - { title: "Miro, Canvas 26 product highlights", url: "https://miro.com/blog/canvas-26-product-highlights/" }
quiz:
  - q: "The main benefit of an agent canvas over chat is\u2026"
    a: ["Cheaper tokens only", "Shared, visible, steerable state", "Faster typing", "No need for models"]
    c: 1
    why: "You can see and correct the agent's work in place."
  - q: "Presence on a canvas means\u2026"
    a: ["Seeing where the agent is working", "A login screen", "Dark mode", "Offline mode"]
    c: 0
    why: "Visibility builds trust."
  - q: "How do agents act on a canvas?"
    a: ["Through capabilities like read_board and move_note", "By controlling your mouse", "They cannot", "By email"]
    c: 0
    why: "Tools over shared state."
updated: "2026-12-01"
---
## Story
Chat is linear and forgets structure. In 2025 and 2026 products moved agent work onto **canvases**: documents, boards, slides and app screens that both people and agents can read and write. GitHub's Copilot app added canvas extensions, where people and agents act on the same shared state through UI actions and agent-callable capabilities. Miro made its whiteboard readable and writable by third-party agents over MCP. Design and diagram tools let several agents work on a board with visible presence, like human collaborators.

The value is not only output. A canvas makes the agent's progress **visible and steerable**: you see which section it is drafting, you correct it in place, and approvals happen where the work is.

## Key ideas
- **Shared state** that both humans and agents can edit.
- **Presence**: seeing where the agent is working builds trust.
- **Steering in place** beats re-prompting from scratch.
- **Checkpoints**: explicit review points on the canvas.

## See it
A small planning board. You add sticky notes; the agent works alongside you, grouping them and filling gaps, with its cursor visible. Move something and it adapts.

## Build it
The core is a shared document plus capabilities the agent can call, for example as MCP tools over a canvas store:

```ts
const board = new Map<string, { text: string; x: number; y: number; by: "you" | "agent" }>();
export const canvasTools = {
  add_note: ({ text, x, y }: { text: string; x: number; y: number }) => { const id = crypto.randomUUID(); board.set(id, { text, x, y, by: "agent" }); return id; },
  move_note: ({ id, x, y }: { id: string; x: number; y: number }) => { const n = board.get(id); if (n) Object.assign(n, { x, y }); },
  read_board: () => [...board.entries()],
};
```

## Where it breaks
Canvas sessions end when you close the tab. Agents that wait for days, wake on a schedule or answer on WhatsApp need to live somewhere durable. Part 4 begins.
