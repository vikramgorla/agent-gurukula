import { z } from "zod";
import { generateObject, type Model } from "@gurukula/karta";

/**
 * Lesson 13 — Type-safe structured output.
 * Turn a messy group-chat message into a validated, typed object.
 * One Zod schema = JSON Schema for the model + runtime validation + TS type.
 */
export const EventSchema = z.object({
  title: z.string().min(1).describe("Short event name"),
  date: z.iso.date().describe("ISO date YYYY-MM-DD; resolve relative dates using today's date"),
  time: z
    .string()
    .regex(/^\d{2}:\d{2}$/)
    .nullable()
    .describe("24h HH:MM or null if not stated"),
  location: z.string().nullable(),
  attendees: z.array(z.string()).describe("People explicitly mentioned as coming"),
  needsRsvp: z.boolean(),
  confidence: z.number().min(0).max(1).describe("How sure you are about the date"),
});
export type Event = z.infer<typeof EventSchema>;

export async function extractEvent(model: Model, message: string, today = new Date()) {
  return generateObject({
    model,
    schema: EventSchema,
    name: "save_event",
    system: `You extract calendar events from chat messages. Today is ${today.toISOString().slice(0, 10)}. Never invent people or places.`,
    prompt: message,
  });
}
