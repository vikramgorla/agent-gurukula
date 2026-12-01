# Notes for coding agents working in this repo

- TypeScript, ESM, npm workspaces. No build step for packages: they export `src/*.ts` directly.
- Before finishing any change: `npm run typecheck && npm test` must pass. `npm test` also fails if `curriculum/curriculum.json` is stale: run `npm run curriculum` after editing lessons.
- **The curriculum lives in `curriculum/lessons/NN-slug.md`** (YAML frontmatter validated by `curriculum/schema.ts`, sections: Story, Key ideas, See it, Build it, Where it breaks). The board, lesson pages, MCP tools and llms.txt are generated from it.
- Custom visuals: `apps/site/public/v/<id>.js` registering `GV.<id>`; generic ones (`sequence`, `pipeline`, `compare`) are configured in frontmatter.
- Runnable code for a square goes in `examples/NN-name/{README.md,src,test}` and is referenced with `example:` in frontmatter.
- Weekly research updates: follow `.github/radar-prompt.md`. Facts need a source URL; never invent numbers or dates.
- UX check: run the site (`npm run dev`) then `python3 ux/ux_check.py` (phone + desktop, console errors, overflow, axe-core).
- Tests must run offline with `mockModel`: never require an API key in `npm test`.
- Workers code (examples/15, apps/site) is checked with `tsconfig.workers.json`.
- Commits and PRs carry no AI attribution: no Co-Authored-By trailers, session links or "Generated with" footers.
