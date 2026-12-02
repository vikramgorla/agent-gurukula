---
n: 33
slug: open-and-small-models
title: "Open and small models"
part: 5
era: "2023–2026"
hook: "Models you can download, run on a laptop, fine-tune on your own data, and ship without sending anything to anyone."
minutes: 25
concepts: [open-weights, language-model, reasoning]
needs: [6]
snake: { to: 6, why: "An open model is the same next-token machine. Slide back to see what the weights actually learn." }
visual:
  kind: compare
  caption: "Choosing between a frontier API and a small open model. Neither always wins."
  left:
    title: "Frontier model by API"
    lines: ["Best at hard reasoning and long agent runs", "Nothing to host or update", "Pay per token", "Data leaves your machine"]
  right:
    title: "Small open model"
    lines: ["Runs on a laptop, phone or edge GPU", "Fine-tune it on your own data", "Fixed cost, works offline", "Weaker on long, complex tasks"]
sources:
  - { title: "Hu et al., LoRA: Low-Rank Adaptation of Large Language Models (2021)", url: "https://arxiv.org/abs/2106.09685" }
  - { title: "Hinton, Vinyals & Dean, Distilling the Knowledge in a Neural Network (2015)", url: "https://arxiv.org/abs/1503.02531" }
  - { title: "DeepSeek-AI, DeepSeek-R1 (2025)", url: "https://arxiv.org/abs/2501.12948" }
  - { title: "Ollama", url: "https://ollama.com" }
quiz:
  - q: "Distillation trains a small model to\u2026"
    a: ["Imitate a large teacher model", "Delete weights", "Run without data", "Draw images"]
    c: 0
    why: "Hinton and colleagues, 2015."
  - q: "LoRA fine-tunes a model by\u2026"
    a: ["Training small adapter matrices", "Retraining every weight", "Adding more GPUs", "Changing the tokenizer"]
    c: 0
    why: "Cheap adaptation."
  - q: "A good reason to choose a small open model is\u2026"
    a: ["Privacy, offline use or low fixed cost", "Hardest reasoning tasks", "Longest agent runs", "Fashion"]
    c: 0
    why: "Route by difficulty."
updated: "2026-12-01"
---
## Story
In 2023 Meta's Llama models put capable language models in researchers' hands, and Llama 2 in July 2023 came with a licence allowing commercial use. Mistral, Qwen, Gemma and many others followed. In January 2025 DeepSeek released R1, a strong reasoning model, with open weights under the MIT licence. Open models trail the frontier, but for many tasks a small model is good enough, faster and far cheaper.

Three techniques make small models practical. **Distillation** (Hinton and colleagues, 2015) trains a small student model to imitate a large teacher. **Quantization** stores weights in fewer bits so models fit on laptops and phones. **LoRA** (2021) fine-tunes a model by training small adapter matrices instead of all weights. Tools like Ollama and llama.cpp run them locally with one command, and Cloudflare Workers AI serves many of them at the edge.

## Key ideas
- **Open weights** you can inspect, run and fine-tune, under their licence.
- **Distillation, quantization, LoRA** shrink and adapt models.
- **Route by difficulty**: small models for easy steps, frontier for hard ones.
- **Privacy and offline** use cases favour local models.

## See it
The honest trade-offs between a frontier API and a small open model, side by side.

## Build it
The same chat on a local model with Ollama's HTTP API:

```ts
const res = await fetch("http://localhost:11434/api/chat", {
  method: "POST",
  body: JSON.stringify({ model: "llama3.2", stream: false, messages: [{ role: "user", content: "Explain attention in two sentences." }] }),
});
console.log((await res.json()).message.content);
```

Swap the base URL and the model name and the rest of your app stays the same.

## Where it breaks
Agents can now do almost anything, except pay for it. The next square gives them a wallet, carefully.
