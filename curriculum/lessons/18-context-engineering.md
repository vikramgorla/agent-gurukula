---
n: 18
slug: context-engineering
title: "Context engineering"
part: 2
era: "2025"
hook: "Prompt engineering was about the words. Context engineering is about everything the model sees: tools, documents, memory, history, and what to leave out."
minutes: 30
concepts: [context, attention, prompt, retrieval]
needs: [5, 14]
visual: context
sources:
  - { title: "Anthropic, Effective context engineering for AI agents (2025)", url: "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents" }
  - { title: "Liu et al., Lost in the Middle (2023)", url: "https://arxiv.org/abs/2307.03172" }
  - { title: "Anthropic, Prompt caching", url: "https://docs.claude.com/en/docs/build-with-claude/prompt-caching" }
quiz:
  - q: "'Lost in the middle' found that models\u2026"
    a: ["Use information at the start and end of long contexts better than the middle", "Cannot read long texts at all", "Prefer short prompts always", "Only read the middle"]
    c: 0
    why: "Position in the window matters."
  - q: "Prompt caching works best when\u2026"
    a: ["The stable part (system, tools) comes first and stays the same", "Every request is different", "Tools change each turn", "History comes first"]
    c: 0
    why: "The cache matches a stable prefix."
  - q: "Compaction means\u2026"
    a: ["Deleting the system prompt", "Summarising old history to save context", "Zipping files", "Using fewer GPUs"]
    c: 1
    why: "Agents can run longer than one window."
updated: "2026-12-01"
---
## Story
Context windows grew from a few thousand tokens to hundreds of thousands and beyond, and agents began running for hundreds of steps. Bigger windows did not solve everything: in 2023 "Lost in the Middle" showed that models use information at the start and end of long contexts better than in the middle, and every extra token costs money and time.

By 2025 the craft got a name, **context engineering**: deciding what goes into the window at each step. Keep the system prompt clear and stable, expose few well-described tools, retrieve documents just in time instead of all up front, **compact** old history into summaries, give the agent a scratch file for notes, and load specialist instructions only when needed, the idea behind Agent Skills. **Prompt caching** makes the stable prefix cheap and fast to resend.

## Key ideas
- **The context window is a budget**: spend it on what changes the next decision.
- **Stable prefix, cached**: system prompt and tools first, so caching works.
- **Just-in-time retrieval** beats dumping everything in.
- **Compaction and notes** let agents run longer than one window.

## See it
Fill a context window with a system prompt, tools, documents and conversation. Watch the meter, then switch on caching and compaction and see what changes.

## Build it
Mark the stable prefix for caching:

```ts
const body = {
  model: "claude-sonnet-5-5",
  system: [{ type: "text", text: longStableInstructions, cache_control: { type: "ephemeral" } }],
  tools, // keep tools stable and before the conversation so the cache prefix matches
  messages: compact(history), // your function: keep the last turns, summarise the rest
  max_tokens: 1024,
};
```

## Where it breaks
The model is now capable, but people still meet it through a text box that shows nothing until it is done. Part 3 is about interfaces, starting with streaming.
