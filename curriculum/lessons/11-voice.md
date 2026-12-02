---
n: 11
slug: voice
title: "Voice: hearing and speaking"
part: 1
era: "2022–2025"
hook: "Speech to text, text to speech, and finally models that listen and talk back in real time, even when you interrupt."
minutes: 20
concepts: [voice, streaming]
needs: [7]
visual: voice
sources:
  - { title: "Radford et al., Robust Speech Recognition via Large-Scale Weak Supervision (Whisper, 2022)", url: "https://arxiv.org/abs/2212.04356" }
  - { title: "MDN, Web Speech API", url: "https://developer.mozilla.org/en-US/docs/Web/API/Web_Speech_API" }
quiz:
  - q: "A classic voice assistant chains\u2026"
    a: ["Speech-to-text, language model, text-to-speech", "Only a language model", "Two image models", "A database and a printer"]
    c: 0
    why: "Three models in a row; realtime models merge them."
  - q: "Barge-in means\u2026"
    a: ["The agent interrupts you", "The agent stops talking when you interrupt", "Recording without consent", "Muting the microphone"]
    c: 1
    why: "Natural conversation needs instant stopping."
  - q: "Whisper (2022) is a model for\u2026"
    a: ["Speech recognition", "Image generation", "Payments", "Search ranking"]
    c: 0
    why: "Trained on 680,000 hours of audio, with open weights."
updated: "2026-12-01"
---
## Story
In September 2022 OpenAI released **Whisper**, a speech recognition model trained on 680,000 hours of audio collected from the web, with open weights. Transcription across dozens of languages became something any developer could run. Text-to-speech models reached a quality where synthetic voices sounded natural.

The first voice assistants chained three models: speech to text, a language model, text to speech. That works, but the delays add up and tone of voice is lost. From 2024, **speech-to-speech** realtime models began to take audio in and produce audio out directly, with streaming in both directions, so you can interrupt them mid-sentence like a person.

## Key ideas
- **Speech-to-text (STT)** and **text-to-speech (TTS)** are the classic pipeline.
- **Latency** is everything in conversation: stream audio, start speaking early.
- **Voice activity detection** and **turn-taking** decide when the user has finished.
- **Barge-in**: the agent must stop talking the moment you interrupt.

## See it
Your browser can already do both halves. Type a sentence and hear it spoken; where supported, press the microphone and see your speech transcribed.

## Build it
Speaking text with the Web Speech API, no server needed:

```ts
export function speak(text: string, lang = "en-IN") {
  const u = new SpeechSynthesisUtterance(text);
  u.lang = lang;
  u.rate = 0.95;
  speechSynthesis.cancel(); // barge-in: stop anything still talking
  speechSynthesis.speak(u);
}
```

## Where it breaks
Now the model can read, see, hear and speak, but it still cannot do anything in the world. The next part of the board gives it hands.
