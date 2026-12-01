/**
 * Lesson 12 — Tool calling by hand, no SDK, no harness.
 *
 *   npx tsx examples/12-tool-calling/src/main.ts            # real call (needs ANTHROPIC_API_KEY)
 *   npx tsx examples/12-tool-calling/src/main.ts --dry-run  # just print the wire format
 *
 * The whole protocol is two HTTP requests:
 *   1. user message + tool definitions  -> model replies with a tool_use block
 *   2. ...append tool_result            -> model replies with the final text
 */

export {};

const API = "https://api.anthropic.com/v1/messages";
const MODEL = process.env.MODEL ?? "claude-haiku-5-5";
const dryRun = process.argv.includes("--dry-run");

// A tool is just: name + description + JSON Schema. The description is a prompt —
// write it for the model (when to use it, what it returns), not for humans.
const tools = [
  {
    name: "get_departures",
    description:
      "Next train departures from a Swiss station. Use when the user asks about trains. Returns JSON list of {time, to, platform}.",
    input_schema: {
      type: "object",
      properties: {
        station: { type: "string", description: "Station name, e.g. 'Aigle'" },
        limit: { type: "integer", minimum: 1, maximum: 10, default: 3 },
      },
      required: ["station"],
    },
  },
];

// The actual implementation lives in YOUR code. The model never executes anything.
function getDepartures(input: { station: string; limit?: number }) {
  const fake = [
    { time: "18:02", to: "Lausanne", platform: "2" },
    { time: "18:09", to: "Brig", platform: "1" },
    { time: "18:32", to: "Genève-Aéroport", platform: "2" },
  ];
  return fake.slice(0, input.limit ?? 3).map((d) => ({ ...d, from: input.station }));
}

async function post(body: unknown) {
  if (dryRun) {
    console.log("→ POST /v1/messages\n" + JSON.stringify(body, null, 2));
    return null;
  }
  const res = await fetch(API, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      "x-api-key": process.env.ANTHROPIC_API_KEY ?? "",
      "anthropic-version": "2023-06-01",
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) throw new Error(`${res.status} ${await res.text()}`);
  return (await res.json()) as any;
}

const messages: any[] = [{ role: "user", content: "When's the next train from Aigle to Lausanne?" }];

// Round 1 — the model decides to call a tool.
const r1 = await post({ model: MODEL, max_tokens: 512, tools, messages });

const toolUse = dryRun
  ? { type: "tool_use", id: "toolu_demo", name: "get_departures", input: { station: "Aigle" } }
  : r1.content.find((b: any) => b.type === "tool_use");

if (!toolUse) {
  console.log("Model answered without tools:", r1.content);
  process.exit(0);
}
console.log("\n← model wants:", toolUse.name, toolUse.input, dryRun ? "(simulated)" : "");

// Round 2 — run the tool, send the result back with the SAME tool_use_id.
messages.push({ role: "assistant", content: dryRun ? [toolUse] : r1.content });
messages.push({
  role: "user",
  content: [
    {
      type: "tool_result",
      tool_use_id: toolUse.id,
      content: JSON.stringify(getDepartures(toolUse.input)),
    },
  ],
});

const r2 = await post({ model: MODEL, max_tokens: 512, tools, messages });
if (r2) console.log("\n← final:", r2.content.map((b: any) => b.text ?? "").join(""));
