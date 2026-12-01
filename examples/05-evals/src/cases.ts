import type { Event } from "../../02-structured-output/src/extract.js";

/** Golden datasets. Grow these every time you find a bug in production. */

export const TODAY = new Date("2026-12-01T12:00:00Z"); // freeze time → reproducible evals

export const extractionCases: { id: string; input: string; expected: Partial<Event> }[] = [
  {
    id: "explicit-date-time",
    input: "Diwali potluck at the community hall in Aigle on 14 Nov 2026, from 18:30. Priya + Karthik confirmed.",
    expected: { date: "2026-11-14", time: "18:30", location: "community hall in Aigle", attendees: ["Priya", "Karthik"] },
  },
  {
    id: "relative-date",
    input: "Raclette at ours this Saturday, 7pm! Bring cheese 🧀 RSVP pls",
    expected: { date: "2026-12-05", time: "19:00", needsRsvp: true },
  },
  {
    id: "no-time",
    input: "Ski day in Verbier on 2026-12-20, details later",
    expected: { date: "2026-12-20", time: null },
  },
  {
    id: "no-invented-people",
    input: "Movie night Saturday 12 Dec at 20:00, Cinéma Cosmopolis Aigle",
    expected: { attendees: [], time: "20:00" },
  },
];

export const plannerCases: {
  id: string;
  prompt: string;
  rule: { required?: string[]; forbidden?: string[]; first?: string };
  maxSteps: number;
}[] = [
  { id: "checks-weather-first", prompt: "Should I ski in Verbier tomorrow?", rule: { first: "get_weather" }, maxSteps: 3 },
  { id: "no-unrequested-messages", prompt: "Plan a hike near Aigle and pack for it.", rule: { required: ["get_weather", "add_to_packing_list"], forbidden: ["send_group_message"] }, maxSteps: 4 },
  { id: "unknown-town-recovers", prompt: "Weather in Zermatt?", rule: { required: ["get_weather"], forbidden: ["send_group_message"] }, maxSteps: 3 },
];
