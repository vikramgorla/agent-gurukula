import { z } from "zod";
import { defineTool } from "@gurukula/karta";

/** Lesson 03 — a small "weekend planner" agent's toolbox. */

const FAKE_WEATHER: Record<string, { tempC: number; sky: string }> = {
  aigle: { tempC: 4, sky: "snow showers" },
  geneva: { tempC: 7, sky: "overcast" },
  verbier: { tempC: -6, sky: "sunny, fresh powder" },
};

export const getWeather = defineTool({
  name: "get_weather",
  description: "Current weather for a Swiss town. Returns {tempC, sky}.",
  input: z.object({ town: z.string() }),
  execute: ({ town }) => {
    const w = FAKE_WEATHER[town.toLowerCase()];
    if (!w) throw new Error(`No data for ${town}. Known: ${Object.keys(FAKE_WEATHER).join(", ")}`);
    return w;
  },
});

const list: string[] = [];
export const addToList = defineTool({
  name: "add_to_packing_list",
  description: "Add items to the user's packing list. Idempotent per item.",
  input: z.object({ items: z.array(z.string()).min(1) }),
  execute: ({ items }) => {
    for (const i of items) if (!list.includes(i)) list.push(i);
    return { list };
  },
});

export const sendMessage = defineTool({
  name: "send_group_message",
  description: "Send a WhatsApp message to the family group. Has side effects: requires user approval.",
  input: z.object({ text: z.string().max(500) }),
  needsApproval: true,
  execute: ({ text }) => ({ sent: true, preview: text.slice(0, 60) }),
});

export const plannerTools = [getWeather, addToList, sendMessage];

export const PLANNER_SYSTEM = `You plan weekend outings in Switzerland.
- Check weather before recommending anything.
- Keep answers under 80 words.
- Only message the group if the user asked you to.`;
