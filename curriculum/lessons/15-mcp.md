---
n: 15
slug: mcp
title: "Model Context Protocol (MCP)"
part: 2
era: "2024–2026"
hook: "Write a tool once, use it from Claude, ChatGPT, VS Code or your own agent. The USB port for AI."
minutes: 35
concepts: [mcp, tool-call, protocol]
needs: [12]
visual:
  kind: sequence
  actors: ["Host (Claude)", "MCP client", "MCP server", "Your API"]
  steps:
    - { from: 1, to: 2, label: "tools/list", note: "The host's client asks your server what it offers: tools, resources, prompts." }
    - { from: 2, to: 1, label: "chf_split, swiss_time…", note: "Each tool comes with a JSON Schema and annotations like readOnlyHint." }
    - { from: 0, to: 1, label: "model wants chf_split", note: "During a chat the model decides to call a tool, exactly as in square 12." }
    - { from: 1, to: 2, label: "tools/call {120, 7}", note: "JSON-RPC over streamable HTTP. The 2026-07-28 spec also allows fully stateless servers." }
    - { from: 2, to: 3, label: "compute / fetch", note: "Your server does the work, with whatever auth it needs." }
    - { from: 2, to: 1, label: "CHF 17.10 each", note: "Text for the model plus structuredContent for programs." }
sources:
  - { title: "Anthropic, Introducing the Model Context Protocol (November 2024)", url: "https://www.anthropic.com/news/model-context-protocol" }
  - { title: "Model Context Protocol specification", url: "https://modelcontextprotocol.io" }
  - { title: "Cloudflare, The next generation of MCP", url: "https://blog.cloudflare.com/mcp-v2/" }
example: "examples/15-mcp-server"
live: "/mcp"
quiz:
  - q: "MCP's three primitives are\u2026"
    a: ["Tools, resources, prompts", "Models, GPUs, tokens", "Users, roles, passwords", "Agents, cards, tasks"]
    c: 0
    why: "Model-controlled, app-controlled and user-controlled."
  - q: "Why does MCP matter?"
    a: ["It makes models bigger", "One server works with every MCP host instead of M×N integrations", "It replaces HTTP", "It trains models"]
    c: 1
    why: "Write a tool once, use it everywhere."
  - q: "Remote MCP servers usually talk over\u2026"
    a: ["Streamable HTTP", "FTP", "Bluetooth", "Email"]
    c: 0
    why: "Local servers use stdio."
updated: "2026-12-01"
---
## Story
In November 2024 Anthropic open-sourced the **Model Context Protocol**. The problem it solved: M apps times N tools meant M×N custom integrations. With MCP, a tool provider writes one server and any MCP host can use it. Within a year every major AI app and IDE spoke it, and thousands of servers existed for everything from databases to design tools.

An MCP server offers three primitives: **tools** the model can call, **resources** the app can attach as context, and **prompts** the user can invoke. Servers run locally over stdio or remotely over streamable HTTP with OAuth. The 2026-07-28 specification added a stateless mode, so a server can be a plain serverless function, which is exactly how this course's own server runs.

## Key ideas
- **Host, client, server**: the app hosts a client per server it connects to.
- **Tools, resources, prompts**: model-controlled, app-controlled, user-controlled.
- **Transports**: stdio for local, streamable HTTP for remote.
- **Annotations** (read-only, destructive) help hosts decide what needs approval.

## See it
Follow one tool call from Claude, through an MCP client, to this site's own MCP server and back.

## Build it
This site is an MCP server. Add `https://gurukula.vikram-gorla.com/mcp` as a custom connector in Claude and ask it to split a bill or to teach you any square of this board: the server also exposes every lesson as tools. The source is in `examples/15-mcp-server`:

```ts
server.registerTool("chf_split", {
  description: "Split an amount in CHF, rounded to 5 centimes.",
  inputSchema: z.object({ amount: z.number().positive(), people: z.number().int().min(1) }),
  annotations: { readOnlyHint: true },
}, async ({ amount, people }) => ({ content: [{ type: "text", text: `CHF ${(amount / people).toFixed(2)}` }] }));
```

## Where it breaks
You now have tools, loops and protocols, but how do you know the agent is any good? The next square measures it.
