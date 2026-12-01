# 02 · Type-safe structured output

**Goal:** get data out of a model that is guaranteed to match a type — or fail loudly.

## Concepts
- **One schema, three jobs.** A Zod schema produces (1) JSON Schema for the model via `z.toJSONSchema`, (2) runtime validation via `safeParse`, (3) the TS type via `z.infer`. No drift.
- **Three ways to force structure:**
  | Technique | How | Notes |
  |---|---|---|
  | Tool forcing | one tool + `tool_choice: {type:"tool"}` | works on every tool-capable model ← used here |
  | JSON mode | "respond in JSON" | weakest, no schema guarantee |
  | Native structured outputs | constrained decoding against the schema | strongest; provider-specific |
- **Validate & repair.** Even with constrained decoding, *semantic* rules (regex, ranges, "date not in the past") can fail. Send the Zod error back as a `tool_result` with `is_error` and retry, bounded.
- **`.describe()` is prompt engineering.** Field descriptions ship to the model.
- Use `nullable()` for "may be unknown" instead of letting the model invent values. Add a `confidence` field when you need to triage.

## Run
```bash
npm start -w examples/02-structured-output -- "Raclette at ours Saturday 7pm, Vedika coming"
npx vitest run packages/karta   # see the repair loop tested with a mock model
```

## Read the code
- `packages/karta/src/structured.ts` — `generateObject()` (forcing + repair loop)
- `src/extract.ts` — the `EventSchema`; note `z.iso.date()`, regex on `time`, `nullable`.

## Exercises
1. Add `recurrence: z.enum(["none","weekly","monthly"])`. Write an eval case for "every Friday".
2. Compare tool-forcing vs the provider's native structured outputs on 20 messages: accuracy, latency, cost.
3. Stream partial objects so a UI can fill fields as they arrive (preview of lesson 06).
4. Do the same in Python with Pydantic AI — notice the identical idea.

## Further
- Zod 4 JSON Schema docs · Standard Schema spec · AI SDK `Output` / `generateObject`
