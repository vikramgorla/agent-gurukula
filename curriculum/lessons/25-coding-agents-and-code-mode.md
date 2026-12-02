---
n: 25
slug: coding-agents-and-code-mode
title: "Coding agents and code mode"
part: 4
era: "2025–2026"
hook: "Agents that read a repository, edit files, run the tests and open a pull request, and agents that solve tasks by writing a little program instead of fifty tool calls."
minutes: 30
concepts: [code, agent-loop, mcp, tool-call]
needs: [14, 15]
visual:
  kind: compare
  caption: "The same job, \"total this month's invoices by customer\", done two ways."
  left:
    title: "Tool calls one by one"
    lines: ["list_invoices(page=1) → 50 rows into context", "list_invoices(page=2) → 50 more", "… 18 calls later", "model adds numbers in its head"]
  right:
    title: "Code mode"
    lines: ["model writes one TypeScript function", "it calls the typed API in a sandbox", "loops, sums and filters in code", "only the final table returns"]
sources:
  - { title: "Cloudflare, Code Mode: the better way to use MCP (2025)", url: "https://blog.cloudflare.com/code-mode/" }
  - { title: "Anthropic, Code execution with MCP (2025)", url: "https://www.anthropic.com/engineering/code-execution-with-mcp" }
  - { title: "Jimenez et al., SWE-bench (2023)", url: "https://arxiv.org/abs/2310.06770" }
quiz:
  - q: "Why are coding agents so effective?"
    a: ["Tests give fast, honest feedback", "Code is short", "Computers like code", "They never make mistakes"]
    c: 0
    why: "Checkable work lets agents iterate."
  - q: "Code mode means the model\u2026"
    a: ["Writes a small program against a typed API instead of many tool calls", "Only writes Python", "Refuses tools", "Edits compilers"]
    c: 0
    why: "Intermediate data stays in the sandbox."
  - q: "When models write and run code, you must use\u2026"
    a: ["An isolated sandbox", "Your production server", "Root access", "No logging"]
    c: 0
    why: "Non-negotiable."
updated: "2026-12-01"
---
## Story
Coding turned out to be the killer application for agents: the work is text, the environment is a computer, and tests give fast, honest feedback. SWE-bench (2023) measured whether models could resolve real GitHub issues; scores climbed from a few percent to most of the benchmark within two years. Terminal and IDE agents such as Claude Code, Codex and Cursor's agent made this daily practice in 2025.

A second insight followed: models are often better at **writing code that calls tools** than at calling tools one by one. In 2025 Cloudflare called this **Code Mode**: convert an MCP server's tools into a typed TypeScript API and let the model write a script that runs in an isolated sandbox. Anthropic described the same pattern for MCP: intermediate data stays in the sandbox, and only the result enters the context window. The Cloudflare connector used to deploy this very site works this way, with just a search and an execute tool for 2,500 API endpoints.

## Key ideas
- **Repository as environment**: read, edit, run tests, iterate.
- **Tests are the reward**: agents improve fastest where correctness is checkable.
- **Code mode** saves tokens and is more reliable for loops and data crunching.
- **Sandboxes** are non-negotiable when models write and run code.

## See it
The same data task done by calling tools one by one versus writing one small program.

## Build it
What a code-mode script looks like (the model writes this; your sandbox runs it against a typed API):

```ts
async () => {
  const invoices = await api.invoices.list({ month: "2026-11" }); // typed, paginates inside
  const byCustomer = new Map<string, number>();
  for (const inv of invoices) byCustomer.set(inv.customer, (byCustomer.get(inv.customer) ?? 0) + inv.total);
  return [...byCustomer].sort((a, b) => b[1] - a[1]).slice(0, 10);
}
```

## Where it breaks
Many systems have no API at all, only a website or a desktop app. The next square teaches agents to use computers like people do.
