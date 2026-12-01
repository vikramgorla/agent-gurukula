import { describe, expect, it } from "vitest";
import { z } from "zod";
import { call, defineTool, generateObject, mockModel, runAgent, say } from "../src/index.js";

const add = defineTool({
  name: "add",
  description: "Add two numbers",
  input: z.object({ a: z.number(), b: z.number() }),
  execute: ({ a, b }) => a + b,
});

describe("runAgent", () => {
  it("runs tool, feeds result back, finishes", async () => {
    const model = mockModel([call("add", { a: 2, b: 3 }), (req) => {
      const last = req.messages.at(-1)!;
      const r = Array.isArray(last.content) && last.content[0]?.type === "tool_result" ? last.content[0].content : "?";
      return say(`The answer is ${r}`);
    }]);
    const res = await runAgent({ model, tools: [add], prompt: "2+3?" });
    expect(res.text).toBe("The answer is 5");
    expect(res.steps).toBe(2);
    expect(res.toolCalls).toEqual([{ name: "add", input: { a: 2, b: 3 }, isError: false }]);
  });

  it("returns validation errors to the model instead of throwing", async () => {
    const model = mockModel([call("add", { a: "two", b: 3 }), say("sorry")]);
    const res = await runAgent({ model, tools: [add], prompt: "x" });
    expect(res.toolCalls[0]?.isError).toBe(true);
    const fed = model.calls[1]!.messages.at(-1)!.content as any[];
    expect(fed[0].content).toMatch(/Invalid input/);
  });

  it("denies tools needing approval by default", async () => {
    let ran = false;
    const del = defineTool({
      name: "delete_all", description: "danger", input: z.object({}),
      needsApproval: true, execute: () => { ran = true; return "deleted"; },
    });
    const model = mockModel([call("delete_all", {}), say("ok, not deleted")]);
    await runAgent({ model, tools: [del], prompt: "wipe it" });
    expect(ran).toBe(false);
    await runAgent({ model: mockModel([call("delete_all", {}), say("done")]), tools: [del], prompt: "wipe", approve: () => true });
    expect(ran).toBe(true);
  });

  it("stops at maxSteps", async () => {
    const model = mockModel([call("add", { a: 1, b: 1 })]); // loops forever
    const res = await runAgent({ model, tools: [add], prompt: "x", maxSteps: 3 });
    expect(res.stopReason).toBe("max_steps");
  });
});

describe("generateObject", () => {
  it("repairs invalid output", async () => {
    const schema = z.object({ city: z.string(), population: z.number().int() });
    const model = mockModel([call("respond", { city: "Aigle", population: "10k" }), call("respond", { city: "Aigle", population: 10500 })]);
    const { object, attempts } = await generateObject({ model, schema, prompt: "x" });
    expect(object.population).toBe(10500);
    expect(attempts).toBe(2);
  });
});
