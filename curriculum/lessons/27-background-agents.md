---
n: 27
slug: background-agents
title: "Background and autonomous agents"
part: 4
era: "2025–2026"
hook: "You file a ticket at night; in the morning there is a tested pull request waiting for review. Agents that work without anyone watching."
minutes: 25
concepts: [autonomy, code, durable]
needs: [25]
visual:
  kind: pipeline
  item: "Issue #42"
  stages:
    - { name: "Ticket filed", who: "human", note: "A person, a schedule or a monitoring alert creates the task." }
    - { name: "Agent picks it up", who: "agent", note: "Triggered by an event, not by someone at a keyboard." }
    - { name: "Isolated sandbox", who: "auto", note: "A fresh VM or container with the repo, tools and test suite." }
    - { name: "Code and tests", who: "agent", note: "It iterates until the tests pass or it gets stuck and says so." }
    - { name: "Pull request", who: "agent", note: "A reviewable result with a summary of what it did and did not do." }
    - { name: "Review and merge", who: "human", note: "A person stays the gate before production." }
sources:
  - { title: "OpenHands, Background agents for coding tasks", url: "https://www.openhands.dev/blog/background-agents-for-coding-tasks" }
  - { title: "Ona, Self-Driving Codebases white paper (2026)", url: "https://ona.com/files/background_agents_white_paper.pdf" }
  - { title: "Grok Build, Cursor is now Grok Build (30 November 2026)", url: "https://grok.com/news/cursor-is-now-grok-build" }
  - { title: "Anthropic, 2026 Agentic Coding Trends Report", url: "https://claude.com/resources/guides/2026-agentic-coding-trends-report" }
quiz:
  - q: "A background agent's output is usually\u2026"
    a: ["A reviewable pull request or report", "A silent change to production", "A phone call", "Nothing"]
    c: 0
    why: "Always reviewable."
  - q: "What becomes the bottleneck when agents write code at scale?"
    a: ["Typing speed", "Reviewing and verifying", "Electricity", "Naming files"]
    c: 1
    why: "So scope tasks small and keep tests strong."
  - q: "How are background agents usually triggered?"
    a: ["By events like issues, schedules or alerts", "Only by voice", "By rebooting", "Manually every minute"]
    c: 0
    why: "Nobody at the keyboard."
updated: "2026-12-21"
---
## Story
A **background agent** runs a scoped task asynchronously in its own environment and returns a reviewable result, usually a pull request. Every major coding tool shipped one by 2026: GitHub's Copilot coding agent works from issues inside GitHub Actions, OpenAI's Codex runs cloud tasks in sandboxes, Cursor renamed its background agents Cloud Agents (Cursor itself became Grok Build on 30 November 2026; the cloud agents kept their name), and Claude Code runs headless in CI.

The change is organisational more than technical. Ona's 2026 white paper reports that Stripe's internal Minions platform merges over 1,300 agent-generated pull requests a week. Anthropic's 2026 trends report describes task horizons stretching from minutes in early 2025 to agents working for days. The bottleneck moves from writing code to reviewing it, which is why good tests, small scoped tasks and clear review gates matter more than ever.

This course maintains itself this way: a scheduled agent researches new developments every week and opens a pull request.

## Key ideas
- **Event-triggered**: issues, schedules or alerts, not a person typing.
- **Isolated environments** with the repo, tools and tests.
- **Reviewable output**: a PR or report, never a silent change to production.
- **Review becomes the bottleneck**, so scope tasks small and keep tests strong.

## See it
Follow an issue down the line from ticket to merge, and see which steps are the agent's and which stay human.

## Build it
A scheduled background agent in GitHub Actions, using Claude Code headless (the step shape; configure auth as your setup requires):

```yaml
on:
  schedule: [{ cron: "0 2 * * 1" }]
jobs:
  agent:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v4
      - run: npx @anthropic-ai/claude-code -p "Update dependencies, run npm test, and open a PR with a summary." --max-turns 30
```

## Where it breaks
One agent per task works. When many agents and people share the same project, they need roles, hand-offs and a manager. The next square.
