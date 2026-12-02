/**
 * Compiles curriculum/lessons/*.md into apps/site/src/generated/curriculum.json.
 *   npm run curriculum          # write
 *   npm run curriculum -- --check   # fail if the committed JSON is stale (CI)
 */
import { readFileSync, readdirSync, writeFileSync, existsSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";
import { marked } from "marked";
import { LessonMeta, SECTIONS, PARTS, type Lesson } from "../curriculum/schema.js";

const DIR = "curriculum/lessons";
const OUT = "curriculum/curriculum.json";
const HEADINGS: Record<string, (typeof SECTIONS)[number]> = {
  "story": "story", "key ideas": "ideas", "see it": "see", "build it": "build", "where it breaks": "limits",
};

export function compile(): { parts: typeof PARTS; lessons: Lesson[] } {
  const files = readdirSync(DIR).filter((f) => f.endsWith(".md")).sort();
  const lessons: Lesson[] = files.map((file) => {
    const raw = readFileSync(join(DIR, file), "utf8");
    const m = raw.match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) throw new Error(`${file}: missing frontmatter`);
    const meta = LessonMeta.safeParse(parse(m[1]!));
    if (!meta.success) throw new Error(`${file}: ${meta.error.message}`);
    const parts = m[2]!.split(/^## /m).slice(1);
    const html = {} as Lesson["html"];
    for (const p of parts) {
      const nl = p.indexOf("\n");
      const key = HEADINGS[p.slice(0, nl).trim().toLowerCase()];
      if (!key) throw new Error(`${file}: unknown section "${p.slice(0, nl)}"`);
      html[key] = (marked.parse(p.slice(nl + 1).trim(), { async: false }) as string).trim();
    }
    for (const s of SECTIONS) if (!html[s]) throw new Error(`${file}: missing section ${s}`);
    const expect = `${String(meta.data.n).padStart(2, "0")}-${meta.data.slug}.md`;
    if (file !== expect) throw new Error(`${file}: should be named ${expect}`);
    const text = m[2]!.replace(/```[\s\S]*?```/g, "").replace(/[#*_`>\[\]]/g, "").replace(/\(https?:[^)]+\)/g, "").replace(/\n{2,}/g, "\n").trim();
    const year = Number(meta.data.era.match(/\d{4}/)?.[0] ?? 2026);
    return { ...meta.data, html, text, year };
  });
  return { parts: PARTS, lessons };
}

if (process.argv[1]?.endsWith("build-curriculum.ts")) {
  const json = JSON.stringify(compile(), null, 1) + "\n";
  if (process.argv.includes("--check")) {
    if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== json) {
      console.error(`${OUT} is stale. Run: npm run curriculum`);
      process.exit(1);
    }
    console.log("curriculum.json is up to date");
  } else {
    writeFileSync(OUT, json);
    console.log(`wrote ${OUT}`);
  }
}
