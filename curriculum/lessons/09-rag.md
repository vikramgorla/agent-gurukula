---
n: 9
slug: rag
title: "Retrieval-augmented generation (RAG)"
part: 1
era: "2020–2025"
hook: "Let the model read your own documents right before it answers, so it can cite them instead of guessing."
minutes: 30
concepts: [retrieval, embedding, context]
needs: [4, 8]
snake: { to: 4, why: "RAG search is embeddings in action. Slide back to understand why similar meanings land close together." }
visual:
  kind: sequence
  actors: ["You", "App", "Vector index", "Model"]
  steps:
    - { from: 0, to: 1, label: "When is the festival?", note: "A question arrives." }
    - { from: 1, to: 2, label: "embed + search", note: "The question becomes a vector and is compared with every chunk of your documents." }
    - { from: 2, to: 1, label: "top 3 chunks", note: "The closest passages come back, with their sources." }
    - { from: 1, to: 3, label: "question + chunks", note: "The passages are placed in the prompt with an instruction to answer only from them." }
    - { from: 3, to: 1, label: "answer + citations", note: "The model answers and points to the passages it used." }
    - { from: 1, to: 0, label: "14 Nov, see page 2", note: "You can check the source yourself." }
sources:
  - { title: "Lewis et al., Retrieval-Augmented Generation for Knowledge-Intensive NLP Tasks (2020)", url: "https://arxiv.org/abs/2005.11401" }
  - { title: "Anthropic, Introducing Contextual Retrieval (2024)", url: "https://www.anthropic.com/news/contextual-retrieval" }
  - { title: "Cloudflare Vectorize documentation", url: "https://developers.cloudflare.com/vectorize/" }
quiz:
  - q: "The order of a RAG pipeline is\u2026"
    a: ["Generate, then retrieve", "Chunk, embed, index, retrieve, generate", "Train, deploy, chat", "Embed, delete, answer"]
    c: 1
    why: "Retrieve the right passages first, then answer from them."
  - q: "Why ask the model to cite retrieved chunks?"
    a: ["To use more tokens", "So answers are grounded and checkable", "Because vectors require it", "To slow it down"]
    c: 1
    why: "Citations let people verify the answer."
  - q: "Which trick often fixes pure vector-search misses?"
    a: ["Hybrid search with keywords plus reranking", "Higher temperature", "Bigger fonts", "Removing documents"]
    c: 0
    why: "Exact terms and a second-pass reranker catch what similarity alone misses."
updated: "2026-12-01"
---
## Story
In 2020 Patrick Lewis and colleagues at Facebook AI named **retrieval-augmented generation**: before generating, retrieve relevant passages from a document store and condition the answer on them. With chat models it became the standard way to make AI useful on private knowledge: support articles, contracts, policies, wikis.

A RAG pipeline splits documents into **chunks**, turns each chunk into an embedding, stores them in a **vector index**, and at question time finds the chunks closest to the question. Practice taught refinements: combine vector search with keyword search (hybrid), **rerank** candidates with a second model, and add context to each chunk before embedding it, which Anthropic called contextual retrieval in 2024.

## Key ideas
- **Chunk, embed, index, retrieve, generate**: the five steps.
- **Grounding**: instruct the model to answer only from the retrieved text and to cite it.
- **Hybrid search and reranking** fix many of the misses of pure vector search.
- **Retrieval quality is measurable**: test whether the right chunk was found before judging the answer.

## See it
Step through a question travelling from you to the vector index, into the prompt, and back as a cited answer.

## Build it
RAG on Cloudflare in three calls:

```ts
const q = await env.AI.run("@cf/baai/bge-base-en-v1.5", { text: [question] });
const hits = await env.VECTORIZE.query(q.data[0], { topK: 3, returnMetadata: "all" });
const context = hits.matches.map((m, i) => `<doc id="${i}">${m.metadata?.text}</doc>`).join("\n");
// then: messages = [{ role: "user", content: `${context}\nAnswer only from the docs, cite ids.\n${question}` }]
```

## Where it breaks
RAG feeds text in, but the model still can only talk. It cannot check a calendar or book a ticket. That needs tools, square 12, after two more senses: sight and sound.
