---
n: 17
slug: reasoning-models
title: "Reasoning models"
part: 2
era: "2024–2025"
hook: "Instead of answering at once, the model thinks first, sometimes for minutes. Spending compute at answer time became a new way to get smarter."
minutes: 25
concepts: [reasoning, prompt, language-model, open-weights]
needs: [8]
visual: reasoning
sources:
  - { title: "OpenAI, Learning to reason with LLMs (o1, September 2024)", url: "https://openai.com/index/learning-to-reason-with-llms/" }
  - { title: "DeepSeek-AI, DeepSeek-R1 (2025)", url: "https://arxiv.org/abs/2501.12948" }
  - { title: "Anthropic, Extended thinking", url: "https://docs.claude.com/en/docs/build-with-claude/extended-thinking" }
quiz:
  - q: "Reasoning models improve by\u2026"
    a: ["Thinking longer at answer time", "Using smaller vocabularies", "Skipping the prompt", "Avoiding tools"]
    c: 0
    why: "Test-time compute became a second scaling axis."
  - q: "Which tasks made reasoning trainable with RL?"
    a: ["Ones with verifiable answers like maths and tests", "Poetry", "Small talk", "Image captions"]
    c: 0
    why: "Checkable rewards let reinforcement learning work."
  - q: "A thinking budget trades\u2026"
    a: ["Accuracy for nothing", "Latency and cost for quality", "Memory for colour", "Privacy for speed"]
    c: 1
    why: "Set it per task."
updated: "2026-12-01"
---
## Story
Chain-of-thought prompting (square 8) showed that writing out steps helps. In September 2024 OpenAI's o1 made that a trained behaviour: reinforcement learning taught the model to produce long internal reasoning before answering, and performance kept improving the longer it was allowed to think. This opened a second scaling axis, **test-time compute**, next to model size.

In January 2025 DeepSeek released R1 with open weights and a paper showing that reinforcement learning on verifiable problems, maths with checkable answers and code with tests, could produce strong reasoning. Anthropic shipped **extended thinking** with a budget you control, so one model can answer quickly or think hard depending on the task.

## Key ideas
- **Test-time compute**: more thinking tokens can buy more accuracy on hard problems.
- **Verifiable rewards** (unit tests, exact maths answers) made reasoning trainable at scale.
- **Thinking budgets** trade latency and cost for quality, so set them per task.
- Not every task benefits: lookups and formatting rarely need deep thought.

## See it
Give the model a small logic puzzle and slide the thinking budget. With a tiny budget it guesses; with more, you watch it check cases and catch its own mistake.

## Build it
Asking Claude to think, with a budget:

```ts
const body = {
  model: "claude-sonnet-5-5",
  max_tokens: 16000,
  thinking: { type: "enabled", budget_tokens: 8000 },
  messages: [{ role: "user", content: "Plan a 3-day Swiss rail trip under CHF 300. Show the cheapest valid route." }],
};
// The response contains thinking blocks followed by the final text block.
```

## Where it breaks
Thinking fills the context window, and so do tools, documents and history. What the model sees decides what it does. The next square is about curating that.
