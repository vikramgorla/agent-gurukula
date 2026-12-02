import { z } from "zod";

/**
 * The curriculum's single source of truth. Every lesson is a markdown file in
 * curriculum/lessons/ whose YAML frontmatter must match this schema. The board,
 * lesson pages, handoffs, MCP tools and llms.txt are all generated from it.
 */

export const PARTS = [
  { id: 0, name: "Before generative AI", years: "1950s–2017" },
  { id: 1, name: "Generative AI", years: "2018–2023" },
  { id: 2, name: "Models that act", years: "2023–2025" },
  { id: 3, name: "Agent interfaces", years: "2024–2026" },
  { id: 4, name: "Agents at work", years: "2025–2026" },
  { id: 5, name: "Production and the frontier", years: "Now" },
] as const;

const Jump = z.object({ to: z.number().int().min(0).max(35), why: z.string().min(10) });

const SequenceVisual = z.object({
  kind: z.literal("sequence"),
  actors: z.array(z.string()).min(2).max(5),
  steps: z
    .array(z.object({ from: z.number().int(), to: z.number().int(), label: z.string(), note: z.string() }))
    .min(2),
});
const PipelineVisual = z.object({
  kind: z.literal("pipeline"),
  stages: z.array(z.object({ name: z.string(), who: z.enum(["agent", "human", "auto"]), note: z.string() })).min(3),
  item: z.string(),
});
const CompareVisual = z.object({
  kind: z.literal("compare"),
  left: z.object({ title: z.string(), lines: z.array(z.string()).min(1) }),
  right: z.object({ title: z.string(), lines: z.array(z.string()).min(1) }),
  caption: z.string(),
});

export const Visual = z.union([z.string().regex(/^[a-z0-9-]+$/), SequenceVisual, PipelineVisual, CompareVisual]);

export const LessonMeta = z.object({
  n: z.number().int().min(0).max(35),
  slug: z.string().regex(/^[a-z0-9-]+$/),
  title: z.string().min(3),
  part: z.number().int().min(0).max(5),
  era: z.string().min(2),
  hook: z.string().min(20).max(200),
  minutes: z.number().int().min(5).max(120),
  concepts: z.array(z.string().regex(/^[a-z0-9-]+$/)).min(1),
  needs: z.array(z.number().int().min(0).max(35)),
  ladder: Jump.optional(),
  snake: Jump.optional(),
  visual: Visual,
  example: z.string().optional(),
  live: z.string().optional(),
  sources: z.array(z.object({ title: z.string(), url: z.string().url() })).min(1),
  quiz: z
    .array(z.object({ q: z.string().min(8), a: z.array(z.string()).length(4), c: z.number().int().min(0).max(3), why: z.string().min(8) }))
    .length(3),
  updated: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
});
export type LessonMeta = z.infer<typeof LessonMeta>;

export const SECTIONS = ["story", "ideas", "see", "build", "limits"] as const;
export const SECTION_TITLES: Record<(typeof SECTIONS)[number], string> = {
  story: "Story",
  ideas: "Key ideas",
  see: "See it",
  build: "Build it",
  limits: "Where it breaks",
};

export type Lesson = LessonMeta & {
  html: Record<(typeof SECTIONS)[number], string>;
  text: string; // plain-text body for search, MCP and llms.txt
  year: number; // first year in the era, for the timeline
};
