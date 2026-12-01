// Offline eval tests: deterministic, no API key, run in CI on every push.
import { describe, expect, it } from "vitest";
import { call, mockModel, runAgent, say } from "@gurukula/karta";
import { PLANNER_SYSTEM, plannerTools } from "../../14-agent-loop/src/tools.js";
import { fieldsMatch, trajectory } from "../src/scorers.js";

describe("scorers", () => {
  it("fieldsMatch gives partial credit", () => {
    const s = fieldsMatch({ a: 1, b: 2, c: [1] }, { a: 1, b: 3, c: [1] });
    expect(s.score).toBeCloseTo(2 / 3);
    expect(s.reason).toMatch(/b=2/);
  });

  it("trajectory catches a forbidden side effect", async () => {
    // A "bad" agent that messages the group without being asked.
    const model = mockModel([call("send_group_message", { text: "hi" }), say("done")]);
    const run = await runAgent({ model, system: PLANNER_SYSTEM, tools: plannerTools, prompt: "plan a hike", approve: () => true });
    expect(trajectory(run, { forbidden: ["send_group_message"] }).score).toBe(0);
  });

  it("trajectory passes a well-behaved agent", async () => {
    const model = mockModel([call("get_weather", { town: "Aigle" }), call("add_to_packing_list", { items: ["boots"] }), say("Hike!")]);
    const run = await runAgent({ model, tools: plannerTools, prompt: "plan a hike" });
    expect(trajectory(run, { first: "get_weather", required: ["add_to_packing_list"] }).score).toBe(1);
  });
});
