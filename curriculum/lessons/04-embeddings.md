---
n: 4
slug: embeddings
title: "Embeddings and sequence models"
part: 0
era: "1997–2014"
hook: "King minus man plus woman equals queen. Words become points in space, and meaning becomes distance."
minutes: 25
concepts: [embedding, neural-network, token]
needs: [3]
visual: embeddings
sources:
  - { title: "Mikolov et al., Efficient Estimation of Word Representations in Vector Space (2013)", url: "https://arxiv.org/abs/1301.3781" }
  - { title: "Hochreiter & Schmidhuber, Long Short-Term Memory (1997)", url: "https://doi.org/10.1162/neco.1997.9.8.1735" }
quiz:
  - q: "In word2vec, king \u2212 man + woman lands near\u2026"
    a: ["prince", "queen", "woman", "kingdom"]
    c: 1
    why: "Directions in the space carry relations like gender."
  - q: "Cosine similarity measures\u2026"
    a: ["How long two words are", "How closely two vectors point the same way", "How often words appear", "The number of dimensions"]
    c: 1
    why: "It is the most used comparison in AI search."
  - q: "What problem did LSTMs address?"
    a: ["Memory fading over long sequences", "Image resolution", "Slow disks", "Spam filtering"]
    c: 0
    why: "Gates let recurrent networks keep information for longer."
updated: "2026-12-01"
---
## Story
To feed words into a network you need numbers. Early systems gave each word an arbitrary ID, so "cat" and "kitten" looked as different as "cat" and "carburettor." In 2013 Tomas Mikolov and colleagues at Google released **word2vec**: train a shallow network to predict a word from its neighbours, and the hidden layer becomes a vector for each word. Words used in similar contexts end up close together, and directions carry meaning, famously vector("king") − vector("man") + vector("woman") lands near vector("queen").

Sentences are sequences, so researchers used **recurrent networks** that read one word at a time while carrying a memory. LSTMs (Hochreiter and Schmidhuber, 1997) kept that memory from fading, and by 2014 sequence-to-sequence models were translating languages. But reading one word at a time is slow, and long sentences still blurred.

## Key ideas
- An **embedding** is a list of numbers that places an item in a meaning space.
- **Cosine similarity** measures how close two meanings are.
- **Vector arithmetic** captures relations like gender, tense or capital-of.
- **RNNs and LSTMs** process sequences step by step with a memory state.

## See it
A small map of words in two dimensions. Pick three words and do the arithmetic yourself; the nearest word lights up. Real embeddings have hundreds of dimensions, but the idea is the same.

## Build it
Cosine similarity, the most used function in modern AI search:

```ts
export function cosine(a: number[], b: number[]) {
  let dot = 0, na = 0, nb = 0;
  for (let i = 0; i < a.length; i++) { dot += a[i]! * b[i]!; na += a[i]! ** 2; nb += b[i]! ** 2; }
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}
```

On Cloudflare, `env.AI.run("@cf/baai/bge-base-en-v1.5", { text })` returns real embeddings you can compare this way.

## Where it breaks
A fixed vector per word cannot tell a river bank from a savings bank, and recurrent models forget the start of long texts. The next square lets every word look at every other word at once.
