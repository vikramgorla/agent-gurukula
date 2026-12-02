---
n: 10
slug: images
title: "Images: seeing and drawing"
part: 1
era: "2021–2024"
hook: "Models learned to read photos and to paint from words. Diffusion starts from pure noise and removes it, step by step."
minutes: 25
concepts: [image, embedding, neural-network]
needs: [5]
visual: diffusion
sources:
  - { title: "Radford et al., CLIP: Learning Transferable Visual Models From Natural Language Supervision (2021)", url: "https://arxiv.org/abs/2103.00020" }
  - { title: "Ho, Jain & Abbeel, Denoising Diffusion Probabilistic Models (2020)", url: "https://arxiv.org/abs/2006.11239" }
  - { title: "Rombach et al., High-Resolution Image Synthesis with Latent Diffusion Models (2021)", url: "https://arxiv.org/abs/2112.10752" }
quiz:
  - q: "Diffusion models generate images by\u2026"
    a: ["Drawing strokes left to right", "Removing noise step by step", "Copying training images", "Searching the web"]
    c: 1
    why: "Start from noise; predict and remove it, guided by text."
  - q: "CLIP learned to\u2026"
    a: ["Compress video", "Put images and captions in the same embedding space", "Translate speech", "Play chess"]
    c: 1
    why: "That shared space made text-guided image generation possible."
  - q: "In the denoising visual, what appears first?"
    a: ["Fine details", "Big coarse shapes", "Text labels", "Nothing until the end"]
    c: 1
    why: "Coarse structure emerges long before detail."
updated: "2026-12-01"
---
## Story
In January 2021 OpenAI's **CLIP** learned to put images and captions into the same embedding space by training on 400 million image-text pairs from the web. Now "a photo of a dog" and an actual dog photo landed near each other, which made it possible to steer image generation with words.

The method that won was **diffusion**. During training you add noise to images step by step and teach a network to predict the noise. To generate, you start from pure noise and repeatedly remove a little predicted noise, guided by the text. Latent diffusion did this in a compressed space, which made Stable Diffusion (2022) run on ordinary GPUs and released image generation to everyone.

Seeing came too. Chat models gained **vision input** in 2023 and 2024: you can send a photo of a whiteboard, a chart or a receipt and ask questions about it.

## Key ideas
- **Shared embedding space** links pictures and words (CLIP).
- **Diffusion** generates by iteratively denoising random noise.
- **Guidance** pulls each denoising step toward the text prompt.
- **Vision input** turns images into tokens the language model can attend to.

## See it
Drag the step slider from pure noise to a finished picture and watch structure appear from the coarse shapes down to the fine detail.

## Build it
Sending an image to Claude is one more content block:

```ts
const content = [
  { type: "image", source: { type: "base64", media_type: "image/jpeg", data: base64Photo } },
  { type: "text", text: "What is written on this whiteboard? Return a bullet list." },
];
// messages: [{ role: "user", content }]
```

## Where it breaks
Images are frozen moments. Conversation happens in real time, with interruptions. The next square adds voice.
