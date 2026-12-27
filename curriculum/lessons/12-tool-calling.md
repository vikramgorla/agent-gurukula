---
n: 12
slug: tool-calling
title: "Tool calling"
part: 2
era: "2022–2024"
hook: "The model never runs anything. It asks your code to, with a name and JSON arguments, and reads the result. That is the whole trick behind agents."
minutes: 30
concepts: [tool-call, schema, chat]
needs: [7]
visual:
  kind: sequence
  actors: ["You", "Your code", "Model", "Train API"]
  steps:
    - { from: 0, to: 1, label: "Next train to Lausanne?", note: "Your app sends the question plus a list of tool definitions: name, description, JSON Schema." }
    - { from: 1, to: 2, label: "messages + tools", note: "The model sees the tools as text and decides one would help." }
    - { from: 2, to: 1, label: "tool_use get_departures", note: "Stop reason tool_use: the model asks for a call with arguments {station: Aigle}. It runs nothing itself." }
    - { from: 1, to: 3, label: "GET departures?station=Aigle", note: "Your code validates the arguments and calls the real API." }
    - { from: 3, to: 1, label: "18:02 platform 2", note: "The result comes back as data." }
    - { from: 1, to: 2, label: "tool_result (same id)", note: "Your code appends the result with the same tool_use_id and calls the model again." }
    - { from: 2, to: 0, label: "18:02 from platform 2", note: "Stop reason end_turn: the final answer, grounded in the tool result." }
example: "examples/12-tool-calling"
sources:
  - { title: "Yao et al., ReAct: Synergizing Reasoning and Acting in Language Models (2022)", url: "https://arxiv.org/abs/2210.03629" }
  - { title: "OpenAI, Function calling and other API updates (June 2023)", url: "https://openai.com/index/function-calling-and-other-api-updates/" }
  - { title: "Anthropic, Tool use overview", url: "https://docs.claude.com/en/docs/agents-and-tools/tool-use/overview" }
quiz:
  - q: "When a model 'calls a tool', who runs the tool?"
    a: ["The model itself", "Your application code", "The user's browser always", "Nobody, it is simulated"]
    c: 1
    why: "The model only asks; your code stays in control."
  - q: "How does the model know a tool_result belongs to its request?"
    a: ["By the same tool_use id", "By timestamps", "By the tool's colour", "It guesses"]
    c: 0
    why: "The result echoes the id from the tool_use block."
  - q: "A tool's description is best written\u2026"
    a: ["For lawyers", "As a prompt: when to use it and what it returns", "As short as possible, one word", "In JSON only"]
    c: 1
    why: "The model chooses tools by reading descriptions."
updated: "2026-12-01"
---
## Story
In October 2022 the ReAct paper showed that a language model could interleave reasoning with **actions**, such as searching Wikipedia, and use the observations to continue. In June 2023 OpenAI added **function calling** to its API: describe functions with JSON Schema and the model replies with a structured request to call one. Anthropic, Google and every other provider followed, and in 2024 tool use became standard.

The mechanism is simple and worth knowing by heart. You send messages plus tool definitions. If the model wants a tool, it stops with a `tool_use` block holding a name, arguments and an id. Your code runs the tool and sends back a `tool_result` with the same id. The model continues, maybe asking for more tools, until it gives a final answer.

## Key ideas
- **The model never executes code**; your application stays in control.
- **Tool descriptions are prompts**: say when to use the tool and what it returns.
- **Validate arguments** before running anything, and return errors as results.
- **Parallel calls**: a model may ask for several independent tools in one turn.

## See it
Step through one question becoming two HTTP requests, with the tool call in the middle.

## Build it
The full raw protocol with plain `fetch`, no SDK, is in `examples/12-tool-calling`. Run `npm run dry -w examples/12-tool-calling` to print the exact JSON without an API key. The core of a tool definition:

```ts
const tools = [{
  name: "get_departures",
  description: "Next train departures from a Swiss station. Use when the user asks about trains.",
  input_schema: { type: "object", properties: { station: { type: "string" } }, required: ["station"] },
}];
```

## Where it breaks
The model sends JSON, but nothing guarantees it is the JSON you expect. The next square makes it type-safe.
