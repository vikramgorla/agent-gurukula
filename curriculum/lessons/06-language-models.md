---
n: 6
slug: language-models
title: "Language models"
part: 1
era: "2018–2022"
hook: "Train a transformer to guess the next word on most of the internet, make it bigger, and abilities nobody programmed start to appear."
minutes: 25
concepts: [language-model, token, attention]
needs: [5]
visual: sampling
sources:
  - { title: "Brown et al., Language Models are Few-Shot Learners (GPT-3, 2020)", url: "https://arxiv.org/abs/2005.14165" }
  - { title: "Kaplan et al., Scaling Laws for Neural Language Models (2020)", url: "https://arxiv.org/abs/2001.08361" }
  - { title: "Holtzman et al., The Curious Case of Neural Text Degeneration (top-p sampling, 2019)", url: "https://arxiv.org/abs/1904.09751" }
quiz:
  - q: "A language model is trained to\u2026"
    a: ["Answer questions politely", "Predict the next token", "Search the web", "Translate only"]
    c: 1
    why: "Everything else emerges from next-token prediction at scale."
  - q: "Lowering the temperature makes sampling\u2026"
    a: ["More random", "More predictable", "Slower only", "Use more tokens"]
    c: 1
    why: "Low temperature sharpens the distribution toward the most likely token."
  - q: "Scaling laws (2020) showed that\u2026"
    a: ["Bigger is always worse", "Loss falls predictably with more parameters, data and compute", "Only data matters", "Models stop improving at 1B parameters"]
    c: 1
    why: "That predictability set off the race to scale."
updated: "2026-12-01"
---
## Story
A language model does one thing: given some text, it outputs a probability for every possible next token. OpenAI's GPT (2018) pretrained a transformer this way on books; GPT-2 (2019, 1.5 billion parameters) wrote paragraphs coherent enough that OpenAI released it in stages; GPT-3 (2020, 175 billion parameters) could translate, answer questions and write code from just a few examples in the prompt, without retraining.

In 2020 Kaplan and colleagues showed **scaling laws**: loss falls predictably as you add parameters, data and compute. That turned AI progress into an engineering and investment question, and set off the race to train ever larger models.

To produce text, you **sample**: pick a token from the distribution, append it, repeat. Settings like temperature and top-p decide how adventurous the choice is.

## Key ideas
- **Next-token prediction** on huge text corpora is the whole training objective of pretraining.
- **Parameters** are the learned weights; more data and compute improve them predictably.
- **Temperature** sharpens (low) or flattens (high) the distribution.
- **Top-p** keeps only the most likely tokens whose probabilities add up to p.

## See it
Watch the probability bars for the next word after a prompt. Drag temperature and top-p and sample repeatedly to feel the difference between careful and creative.

## Build it
Sampling with temperature and top-p from model logits:

```ts
export function sample(logits: Record<string, number>, temperature = 0.8, topP = 0.9) {
  const entries = Object.entries(logits).map(([t, l]) => [t, Math.exp(l / temperature)] as const);
  const z = entries.reduce((s, [, p]) => s + p, 0);
  const sorted = entries.map(([t, p]) => [t, p / z] as const).sort((a, b) => b[1] - a[1]);
  const kept: (readonly [string, number])[] = []; let cum = 0;
  for (const e of sorted) { kept.push(e); cum += e[1]; if (cum >= topP) break; }
  let r = Math.random() * cum;
  for (const [t, p] of kept) if ((r -= p) <= 0) return t;
  return kept[0]![0];
}
```

## Where it breaks
A raw pretrained model continues text; it does not follow instructions. Ask "What is the capital of France?" and it may continue with more quiz questions. The next square teaches it to answer.
