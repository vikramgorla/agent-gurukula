---
n: 13
slug: structured-output
title: "Type-safe structured output"
part: 2
era: "2023–2025"
hook: "One schema to rule them all: it tells the model the shape, checks what comes back, and gives your code real types."
minutes: 25
concepts: [schema, tool-call]
needs: [12]
visual: schema
example: "examples/13-structured-output"
live: "/api/extract"
sources:
  - { title: "OpenAI, Introducing Structured Outputs in the API (2024)", url: "https://openai.com/index/introducing-structured-outputs-in-the-api/" }
  - { title: "Zod documentation", url: "https://zod.dev" }
  - { title: "Standard Schema", url: "https://standardschema.dev" }
quiz:
  - q: "One Zod schema gives you\u2026"
    a: ["Only a TypeScript type", "JSON Schema for the model, runtime validation and the TS type", "A database", "Faster GPUs"]
    c: 1
    why: "One definition, three jobs, no drift."
  - q: "If the model's JSON fails validation, a good harness\u2026"
    a: ["Crashes", "Sends the error back and lets it repair, a bounded number of times", "Retries forever", "Ignores the field"]
    c: 1
    why: "Validate and repair, with a limit."
  - q: "Constrained decoding guarantees\u2026"
    a: ["Valid syntax against the schema", "Correct facts", "Short answers", "No hallucinations ever"]
    c: 0
    why: "Syntax yes; meaning still needs validation and evals."
updated: "2026-12-01"
---
## Story
Software needs data in a predictable shape: a date field that is a date, a list that is a list. Early on, developers begged models to "respond in JSON" and then wrote fragile parsers. Providers added **JSON mode** in 2023, and in 2024 OpenAI introduced **structured outputs** with constrained decoding, where the model is only allowed to produce tokens that keep the output valid against your JSON Schema.

In TypeScript the elegant answer is a schema library such as **Zod**: one definition produces the JSON Schema you send to the model, validates what comes back at runtime, and gives you the static type. If validation still fails (a regex, a range, a rule the decoder cannot enforce), send the error back to the model and let it repair its answer, a bounded number of times.

## Key ideas
- **Tool forcing**: expose your schema as the only tool and require the model to call it.
- **Constrained decoding** guarantees syntax; validation still checks meaning.
- **Validate and repair**: errors go back to the model as feedback.
- **Field descriptions** in the schema are part of the prompt.

## See it
Edit the model's JSON answer and watch the schema accept or reject it, with the exact repair message the model would receive.

## Build it
The real code is in `examples/13-structured-output` and runs live on this site (try it from the lesson's live demo). The heart of it:

```ts
const Event = z.object({
  title: z.string(),
  date: z.iso.date().describe("YYYY-MM-DD, resolve relative dates"),
  time: z.string().regex(/^\d{2}:\d{2}$/).nullable(),
  attendees: z.array(z.string()),
});
const { object } = await generateObject({ model, schema: Event, prompt: message });
object.date; // typed as string
```

## Where it breaks
One call, one answer. Real tasks need several tool calls in a row, deciding the next step from the last result. That is a loop.
