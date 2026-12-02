---
n: 21
slug: mcp-apps-and-generative-ui
title: "MCP Apps and generative UI"
part: 3
era: "2025–2026"
hook: "Tools that answer with a live interface instead of a paragraph: a bill splitter, a seat map, a chart you can drag."
minutes: 30
concepts: [ui, mcp, protocol]
needs: [15, 20]
snake: { to: 15, why: "MCP Apps is an MCP extension. Slide back to master tools and resources first." }
visual:
  kind: compare
  caption: "Two answers to the same question: how can an agent show interface, not just text?"
  left:
    title: "MCP Apps: ship HTML"
    lines: ["Tool links to a ui:// resource", "Host renders it in a sandboxed iframe", "Widget talks back over MCP JSON-RPC", "Runs in Claude, ChatGPT, VS Code"]
  right:
    title: "A2UI: ship a description"
    lines: ["Agent sends a JSON component tree", "App renders with its own native components", "No agent code runs in the client", "Web, Android and iOS renderers"]
sources:
  - { title: "MCP blog, MCP Apps (26 January 2026)", url: "https://blog.modelcontextprotocol.io/posts/2026-01-26-mcp-apps/" }
  - { title: "Google, Introducing A2UI", url: "https://developers.googleblog.com/introducing-a2ui-an-open-project-for-agent-driven-interfaces/" }
  - { title: "Google, A2UI 1.0", url: "https://developers.googleblog.com/a2ui-10-build-delightful-fast-reliable-agentic-experiences/" }
quiz:
  - q: "MCP Apps renders a tool's UI\u2026"
    a: ["In a sandboxed iframe from a ui:// resource", "By sending screenshots", "As a PDF", "Only in VS Code"]
    c: 0
    why: "HTML served as text/html;profile=mcp-app."
  - q: "A2UI differs from MCP Apps because\u2026"
    a: ["The agent sends a JSON description and the app draws native components", "It uses video", "It needs no client", "It only works offline"]
    c: 0
    why: "No agent code runs in your app."
  - q: "MCP Apps became the first official MCP extension on\u2026"
    a: ["26 January 2026", "1 April 2024", "30 November 2022", "June 2017"]
    c: 0
    why: "Built from MCP-UI and the OpenAI Apps SDK."
updated: "2026-12-01"
---
## Story
Text is a poor interface for choosing a seat or comparing ten hotels. **Generative UI** lets the agent answer with interface. Two standards emerged. **MCP Apps** was proposed in November 2025 by Anthropic, OpenAI and the MCP-UI community and became the first official MCP extension on 26 January 2026: a tool declares a `ui://` resource, and the host renders that HTML in a sandboxed iframe that can talk back to the host.

Google took the other route with **A2UI**, open-sourced in December 2025 and stable at 1.0 in 2026: the agent sends a declarative JSON description of components, and each app draws it with its own native widgets on web, Android or iOS. No agent code runs in your app, and the result matches your design system.

## Key ideas
- **MCP Apps**: rich, portable widgets, isolated in a sandbox.
- **A2UI**: native look and stronger safety, limited to the components the app supports.
- **Graceful fallback**: hosts without UI support still get text.
- **Bidirectional**: the widget's actions become messages the agent can see.

## See it
The two approaches side by side, so you can tell which fits your product.

## Build it
An MCP tool that points to a UI resource (shape from the MCP Apps spec):

```ts
server.registerResource("bill-ui", "ui://bill/splitter.html", { mimeType: "text/html;profile=mcp-app" },
  async (uri) => ({ contents: [{ uri: uri.href, mimeType: "text/html;profile=mcp-app", text: splitterHtml }] }));
server.registerTool("chf_split", {
  description: "Split a bill. Shows an interactive splitter where supported.",
  inputSchema: z.object({ amount: z.number(), people: z.number().int() }),
  _meta: { ui: { resourceUri: "ui://bill/splitter.html" } },
}, handler);
```

## Where it breaks
Widgets live inside one chat turn. Real work, like a plan or a design, needs a surface that persists and that you and the agent both edit. The next square.
