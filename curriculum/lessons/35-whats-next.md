---
n: 35
slug: whats-next
title: "What's next"
part: 5
era: "Updated weekly"
hook: "The last square never stays still. A research agent updates it every week with what changed, and why it matters."
minutes: 15
concepts: [autonomy, factory, protocol]
needs: [29, 34]
visual: radar
sources:
  - { title: "Gartner, Innovation Insight: AI Software Factories (2026)", url: "https://www.gartner.com/en/documents/8397881" }
  - { title: "Cloudflare, Agents SDK adds MCP Specification 2026-07-28 support", url: "https://developers.cloudflare.com/changelog/post/2026-07-27-agents-sdk-v0.20.0-mcp-sdk-v2/" }
  - { title: "Google, A2UI 1.0", url: "https://developers.googleblog.com/a2ui-10-build-delightful-fast-reliable-agentic-experiences/" }
  - { title: "Ona, Self-Driving Codebases (2026)", url: "https://ona.com/files/background_agents_white_paper.pdf" }
quiz:
  - q: "Who updates square 35?"
    a: ["A scheduled research agent, with a human approving the PR", "Nobody", "Readers anonymously", "It never changes"]
    c: 0
    why: "The course maintains itself with the techniques it teaches."
  - q: "Which is a strong 2026 signal on this board?"
    a: ["Verification became the bottleneck", "Agents got shorter tasks", "Protocols fragmented further", "Chatbots disappeared"]
    c: 0
    why: "Generation is fast; checking is the work."
  - q: "What should you do after square 35?"
    a: ["Throw the dice again or follow a thread", "Uninstall", "Start a new course only", "Nothing"]
    c: 0
    why: "The second walk teaches more."
updated: "2026-12-01"
---
## Story
You have walked from Dartmouth's rules to software factories. Seventy years of AI, of which the last four moved faster than the first sixty. This square is different from the others: it is rewritten every week by a scheduled research agent that reads the news, checks the sources, and proposes updates to the whole board as a pull request for a human to approve. The course maintains itself with the techniques it teaches.

As of December 2026 the strongest signals are: agents working for hours and days instead of minutes; the bottleneck moving from writing code to verifying it; protocols settling into layers (MCP for tools, A2A for agents, AG-UI for apps, MCP Apps and A2UI for interface, UCP, AP2 and x402 for commerce); identity and keyless auth for agents; and software factories as an operating model.

## Key ideas
- **Longer task horizons** need durability, memory and better review.
- **Verification is the new bottleneck**: evals, review agents, human gates.
- **The protocol stack is consolidating** under open foundations.
- **Agent identity** (who is acting, on whose behalf) is becoming infrastructure.

## See it
The radar: this week's signals, each with its source and the square it changes.

## Build it
Build your own radar: a scheduled agent with web search that writes a dated note and opens a pull request. This repository's weekly task is the worked example; its instructions live in `.github/radar-prompt.md`.

## Where it breaks
It doesn't. Throw the dice again from square zero, or follow a thread, and see how much more you notice the second time round.
