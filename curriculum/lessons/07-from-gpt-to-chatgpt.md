---
n: 7
slug: from-gpt-to-chatgpt
title: "From GPT to ChatGPT"
part: 1
era: "2022–2023"
hook: "The same kind of model, taught with human feedback to follow instructions, became the fastest-spreading software the world had seen."
minutes: 20
concepts: [chat, language-model]
needs: [6]
visual:
  kind: compare
  caption: "The same question to a raw pretrained model and to an instruction-tuned chat model (illustrative)."
  left:
    title: "Base model continues"
    lines: ["What is the capital of France?", "What is the capital of Spain?", "What is the capital of Italy?", "Answers on page 12."]
  right:
    title: "Chat model answers"
    lines: ["user: What is the capital of France?", "assistant: Paris.", "user: And its population?", "assistant: About 2.1 million in the city itself."]
sources:
  - { title: "Ouyang et al., Training language models to follow instructions with human feedback (InstructGPT, 2022)", url: "https://arxiv.org/abs/2203.02155" }
  - { title: "OpenAI, Introducing ChatGPT (30 November 2022)", url: "https://openai.com/index/chatgpt/" }
  - { title: "Bai et al., Constitutional AI (Anthropic, 2022)", url: "https://arxiv.org/abs/2212.08073" }
quiz:
  - q: "RLHF trains a model using\u2026"
    a: ["Human rankings of its answers", "Only Wikipedia", "Random rewards", "Compiler errors"]
    c: 0
    why: "People compare answers; the model is rewarded for preferred ones."
  - q: "Why must a chat app resend the whole conversation each turn?"
    a: ["To save money", "The model is stateless", "It is required by law", "To make answers longer"]
    c: 1
    why: "The model only sees what you send in that request."
  - q: "ChatGPT was released as a research preview on\u2026"
    a: ["30 November 2022", "1 January 2020", "14 March 2023", "June 2017"]
    c: 0
    why: "It changed what people expected from computers within weeks."
updated: "2026-12-01"
---
## Story
Early in 2022 OpenAI published InstructGPT: take a pretrained model, fine-tune it on examples of good answers written by people, then use **reinforcement learning from human feedback** (RLHF), where people rank several answers and the model is rewarded for the preferred ones. A much smaller instruction-tuned model was preferred by people over the raw 175-billion-parameter GPT-3.

On 30 November 2022 OpenAI released ChatGPT as a free research preview. It reached a mass audience within weeks and changed what people expected from computers. Anthropic published **Constitutional AI** in December 2022, training with a written set of principles instead of only human rankings, and released Claude in March 2023, the same month as GPT-4.

The interface also changed. Instead of raw text, models now take a list of messages with roles: a **system** prompt that sets behaviour, then alternating **user** and **assistant** turns.

## Key ideas
- **Instruction tuning** teaches the format: question in, helpful answer out.
- **RLHF** and **Constitutional AI** shape behaviour toward helpful, honest and harmless.
- **Chat roles** (system, user, assistant) are the API you build on.
- The model is **stateless**: your app resends the conversation every turn.

## See it
The same question sent to a raw base model and to a chat model, side by side.

## Build it
Your first API call: a chat loop in a dozen lines.

```ts
const messages: { role: "user" | "assistant"; content: string }[] = [];
export async function chat(text: string, apiKey: string) {
  messages.push({ role: "user", content: text });
  const res = await fetch("https://api.anthropic.com/v1/messages", {
    method: "POST",
    headers: { "content-type": "application/json", "x-api-key": apiKey, "anthropic-version": "2023-06-01" },
    body: JSON.stringify({ model: "claude-haiku-5-5", max_tokens: 512, system: "You are a patient guru.", messages }),
  });
  const reply = (await res.json()).content[0].text as string;
  messages.push({ role: "assistant", content: reply });
  return reply;
}
```

## Where it breaks
A chat model answers, but the quality depends heavily on how you ask. The next square is the craft of asking.
