import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { compile } from "../scripts/build-curriculum.js";

const { lessons } = compile();
const byN = new Map(lessons.map((l) => [l.n, l]));

describe("curriculum integrity", () => {
  it("has 36 squares numbered 0–35", () => {
    expect(lessons.map((l) => l.n)).toEqual([...Array(36).keys()]);
  });
  it("parts never go backwards along the board", () => {
    for (let n = 1; n < 36; n++) expect(byN.get(n)!.part).toBeGreaterThanOrEqual(byN.get(n - 1)!.part);
  });
  it("ladders go up, snakes go down, and no square has both", () => {
    for (const l of lessons) {
      if (l.ladder) expect(l.ladder.to).toBeGreaterThan(l.n);
      if (l.snake) expect(l.snake.to).toBeLessThan(l.n);
      expect(!!(l.ladder && l.snake)).toBe(false);
    }
  });
  it("a square is the start of at most one jump and no jump lands on another jump's start", () => {
    const starts = new Set(lessons.filter((l) => l.ladder || l.snake).map((l) => l.n));
    for (const l of lessons) for (const j of [l.ladder, l.snake]) if (j) expect(starts.has(j.to)).toBe(false);
  });
  it("prerequisites come earlier on the board", () => {
    for (const l of lessons) for (const n of l.needs) expect(n).toBeLessThan(l.n);
  });
  it("every custom visual has a script", () => {
    for (const l of lessons) if (typeof l.visual === "string") expect(existsSync(`apps/site/public/v/${l.visual}.js`), l.visual).toBe(true);
  });
  it("sequence visuals reference real actors", () => {
    for (const l of lessons) if (typeof l.visual === "object" && l.visual.kind === "sequence")
      for (const s of l.visual.steps) { expect(s.from).toBeLessThan(l.visual.actors.length); expect(s.to).toBeLessThan(l.visual.actors.length); }
  });
  it("every thread connects at least two squares", () => {
    const counts = new Map<string, number>();
    for (const l of lessons) for (const c of l.concepts) counts.set(c, (counts.get(c) ?? 0) + 1);
    for (const [c, k] of counts) expect(k, c).toBeGreaterThanOrEqual(2);
  });
  it("examples referenced by squares exist", () => {
    for (const l of lessons) if (l.example) expect(existsSync(l.example), l.example).toBe(true);
  });
});

describe("quizzes", () => {
  it("every square has 3 questions with 4 distinct options", () => {
    for (const l of lessons) {
      expect(l.quiz).toHaveLength(3);
      for (const q of l.quiz) expect(new Set(q.a).size, `${l.n}: ${q.q}`).toBe(4);
    }
  });
});
