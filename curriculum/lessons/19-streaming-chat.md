---
n: 19
slug: streaming-chat
title: "Streaming chat interfaces"
part: 3
era: "2023–2026"
hook: "Nobody wants to stare at a spinner for twenty seconds. Stream every token, show every tool call, and let people stop the run."
minutes: 25
concepts: [streaming, chat, ui, tool-call, voice]
needs: [12]
visual: streaming
sources:
  - { title: "MDN, Server-sent events", url: "https://developer.mozilla.org/en-US/docs/Web/API/Server-sent_events" }
  - { title: "AI SDK documentation", url: "https://ai-sdk.dev/docs" }
  - { title: "Cloudflare Agents documentation", url: "https://developers.cloudflare.com/agents/" }
quiz:
  - q: "Streaming feels fast because of\u2026"
    a: ["Total time", "Time to first token", "Larger fonts", "Bigger models"]
    c: 1
    why: "People feel the wait before the first word."
  - q: "Server-sent events are\u2026"
    a: ["A one-way stream from server to browser over HTTP", "A database", "A video codec", "An email format"]
    c: 0
    why: "The usual transport for model streams."
  - q: "A good chat UI renders tool calls\u2026"
    a: ["As raw JSON only", "As their own parts, like cards, distinct from text", "Not at all", "After the answer only"]
    c: 1
    why: "Typed message parts make agents legible."
updated: "2026-12-01"
---
## Story
ChatGPT made one interface detail universal: text appears word by word. Behind it is **streaming**: the API sends small events as tokens are generated, usually over server-sent events (SSE), and the browser renders each delta. Perceived speed comes from the time to the first token, not the total time.

Agents made streaming richer. A response now interleaves text, tool calls being decided, tool results, thinking, and status. Good chat UIs show each kind differently: a card while a search runs, a table when data arrives, an approval button when an action needs permission, and a stop button that really stops. Libraries such as the AI SDK's `useChat` and Cloudflare's `AIChatAgent` handle the event plumbing, the message history and reconnection.

## Key ideas
- **Time to first token** is the latency people feel.
- **Typed message parts**: text, tool call, tool result, reasoning, each rendered differently.
- **Cancellation**: abort the request and the model call behind it.
- **Resumability**: reconnect to a running stream after a network drop.

## See it
A simulated agent response streams in: text deltas, then a tool call card that fills with arguments, then the result, then more text. Slow it down to see each event.

## Build it
Reading an SSE stream in the browser:

```ts
const res = await fetch("/api/chat", { method: "POST", body: JSON.stringify({ messages }), signal: abort.signal });
const reader = res.body!.pipeThrough(new TextDecoderStream()).getReader();
for (;;) {
  const { value, done } = await reader.read();
  if (done) break;
  for (const line of value.split("\n")) if (line.startsWith("data: ")) render(JSON.parse(line.slice(6)));
}
```

## Where it breaks
Every framework invented its own event format, so frontends were tied to one backend. The next square standardises the events between agent and app.
