# 12 · Tool calling

**Goal:** understand the wire protocol every agent is built on — before any SDK hides it.

## Concepts
- The model **never executes** anything. It emits a `tool_use` block (`id`, `name`, `input`); your code runs the function and replies with a `tool_result` carrying the same `tool_use_id`.
- A tool definition is `name + description + JSON Schema`. **The description is a prompt**: say *when* to use it and *what it returns*.
- The model is stateless: every request resends the whole conversation, including previous tool calls and results.
- `stop_reason: "tool_use"` means "I'm waiting for results"; `"end_turn"` means done.

```
user ──► [messages + tools] ──► model
                                  │ tool_use {get_departures, station:"Aigle"}
your code runs getDepartures() ◄──┘
user ──► [... + tool_result]  ──► model ──► "Next train 18:02, platform 2"
```

## Run
```bash
npm run dry -w examples/12-tool-calling     # print the exact JSON sent, no key needed
npm start   -w examples/12-tool-calling     # real call, needs ANTHROPIC_API_KEY
```

## Read the code
`src/main.ts` — ~100 lines, two `fetch` calls. Note how round 2 appends **the assistant's full content** (not just the text) before the `tool_result`.

## Exercises
1. Add a second tool `get_ticket_price` and ask a question that needs both. Does the model call them in parallel?
2. Make the tool throw and return `is_error: true`. How does the model react?
3. Delete the `description` fields. Watch tool selection get worse.
4. Port it to OpenAI's Responses API — compare `tool_use` vs `function_call` shapes.

## Further
- Anthropic tool use docs · OpenAI function calling · "Writing effective tools for agents" (Anthropic engineering blog)
