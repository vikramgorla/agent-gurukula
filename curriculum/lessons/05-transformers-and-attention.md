---
n: 5
slug: transformers-and-attention
title: "Transformers and attention"
part: 0
era: "2017"
hook: "In 2017 a paper asked: what if every word could look at every other word at once? Everything after it on this board grows from that idea."
minutes: 35
concepts: [attention, token, embedding, neural-network]
needs: [4]
ladder: { to: 18, why: "Attention decides what the model looks at. Context engineering is the craft of choosing what it gets to look at." }
visual: attention
sources:
  - { title: "Vaswani et al., Attention Is All You Need (2017)", url: "https://arxiv.org/abs/1706.03762" }
  - { title: "Jay Alammar, The Illustrated Transformer", url: "https://jalammar.github.io/illustrated-transformer/" }
quiz:
  - q: "In self-attention, each token\u2026"
    a: ["Only looks at the next token", "Weighs every other token to build its meaning", "Is processed one at a time", "Ignores word order completely"]
    c: 1
    why: "Queries meet keys; the scores mix the values."
  - q: "Why did transformers train faster than RNNs?"
    a: ["Fewer parameters", "All tokens are processed in parallel", "They skip training", "They use rules"]
    c: 1
    why: "No step-by-step recurrence, so GPUs stay busy."
  - q: "The 2017 paper that introduced the transformer was called\u2026"
    a: ["Deep Residual Learning", "Attention Is All You Need", "ImageNet Classification", "Language Models are Few-Shot Learners"]
    c: 1
    why: "Eight Google researchers, June 2017."
updated: "2026-12-01"
---
## Story
In June 2017 eight researchers at Google published "Attention Is All You Need." They threw away recurrence entirely. In a **transformer**, every token computes a query, a key and a value; each token compares its query with every other token's key, and the scores decide how much of each value to mix in. "Bank" can attend to "river" or to "money" depending on the sentence.

Because all tokens are processed in parallel, transformers train far faster on GPUs than recurrent networks. Stack dozens of these attention layers, add positional information so word order is not lost, and you get a model that captures long-range structure. BERT (2018) used it to understand text, GPT used it to generate text, and today it powers nearly every frontier model, including the one that may be reading this page to you.

## Key ideas
- Text is split into **tokens** (word pieces), each turned into an embedding.
- **Self-attention**: softmax(Q·Kᵀ / √d) · V, every token weighs every other token.
- **Multi-head** attention looks for several kinds of relation in parallel.
- **Parallelism** made it possible to train on internet-scale data.

## See it
Tap a word in the sentence. Lines fan out to every other word, thicker where attention is stronger. Switch the sentence and watch "bank" change what it pays attention to.

## Build it
Scaled dot-product attention for one query:

```ts
export function attend(q: number[], keys: number[][], values: number[][]) {
  const d = q.length;
  const scores = keys.map((k) => k.reduce((s, kj, j) => s + kj * q[j]!, 0) / Math.sqrt(d));
  const max = Math.max(...scores);
  const w = scores.map((s) => Math.exp(s - max));
  const sum = w.reduce((a, b) => a + b, 0);
  const weights = w.map((x) => x / sum); // softmax
  return values[0]!.map((_, j) => values.reduce((s, v, i) => s + weights[i]! * v[j]!, 0));
}
```

## Where it breaks
A transformer is an architecture, not yet a talker. The next square trains one to predict the next token, and something surprising emerges.
