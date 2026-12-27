---
n: 23
slug: durable-agents
title: "Durable agents"
part: 4
era: "2025–2026"
hook: "An agent that remembers, sleeps, wakes on a schedule and answers on WhatsApp needs a home that outlives a single request."
minutes: 30
concepts: [durable, agent-loop, context]
needs: [14]
visual:
  kind: sequence
  actors: ["WhatsApp group", "Agent (Durable Object)", "Scheduler", "Model"]
  steps:
    - { from: 0, to: 1, label: "who is driving Saturday?", note: "A message arrives. The same agent instance handles every message for this group, with its own SQL state." }
    - { from: 1, to: 3, label: "context + tools", note: "It loads memory from its own storage and runs the agent loop." }
    - { from: 1, to: 0, label: "Ravi and Anita so far", note: "Reply sent; state saved before the request ends." }
    - { from: 1, to: 2, label: "schedule Fri 18:00", note: "It schedules its own future work." }
    - { from: 2, to: 1, label: "wake up", note: "Friday evening the agent wakes, even though nobody wrote." }
    - { from: 1, to: 0, label: "reminder: 2 seats left", note: "Proactive message, then it sleeps again and costs nothing while idle." }
sources:
  - { title: "Cloudflare Agents documentation", url: "https://developers.cloudflare.com/agents/" }
  - { title: "Cloudflare Durable Objects", url: "https://developers.cloudflare.com/durable-objects/" }
  - { title: "Cloudflare Workflows", url: "https://developers.cloudflare.com/workflows/" }
quiz:
  - q: "Cloudflare's Agents SDK builds each agent on\u2026"
    a: ["A Durable Object with its own storage", "A static file", "A spreadsheet", "A cron job only"]
    c: 0
    why: "Stateful, wakes on requests or schedules, hibernates when idle."
  - q: "Why do agents need durability?"
    a: ["To remember, wait and wake up across days", "To render faster", "To avoid models", "To compress images"]
    c: 0
    why: "Conversations and jobs outlive one request."
  - q: "A hibernating durable agent costs\u2026"
    a: ["Nothing while idle", "Double", "The same as running", "A fixed monthly fee only"]
    c: 0
    why: "It sleeps until something wakes it."
updated: "2026-12-01"
---
## Story
A serverless function forgets everything when the request ends. Agents need the opposite: a conversation that spans weeks, a memory of people and decisions, jobs that run tomorrow, and the ability to wait for a human for hours. Cloudflare's Agents SDK builds each agent on a **Durable Object**, a tiny stateful server with its own storage that wakes on a request or a schedule and hibernates when idle. Other platforms offer similar primitives: durable workflow engines that checkpoint every step and resume after failures.

Durability also unlocks **channels**. The same agent can sit behind a WhatsApp group, a Telegram bot, email or a web chat, keyed by the conversation, with state that persists between messages.

## Key ideas
- **One instance per conversation** with its own state.
- **Schedules and alarms**: the agent can wake itself.
- **Durable workflows** checkpoint long jobs so a crash resumes instead of restarting.
- **Hibernation**: idle agents cost nothing.

## See it
Follow a group-chat agent through a message, a reply, a self-scheduled reminder, and a proactive message days later.

## Build it
A minimal Cloudflare agent with state and a schedule:

```ts
import { Agent } from "agents";
export class CarpoolAgent extends Agent<Env, { drivers: string[] }> {
  initialState = { drivers: [] };
  async onRequest(req: Request) {
    const { from, text } = await req.json<{ from: string; text: string }>();
    if (/i can drive/i.test(text)) this.setState({ drivers: [...this.state.drivers, from] });
    await this.schedule("0 18 * * 5", "remind", {}); // Fridays at 18:00
    return Response.json({ reply: `Drivers so far: ${this.state.drivers.join(", ")}` });
  }
  async remind() { /* send a WhatsApp message through your channel */ }
}
```

## Where it breaks
One agent with many tools gets confused and its context overflows. The next square splits the work between several agents.
