# Notes for coding agents working in this repo

- TypeScript, ESM, npm workspaces. No build step: packages export `src/*.ts` directly.
- Before finishing any change: `npm run typecheck && npm test` must pass.
- New lesson = `examples/NN-name/{README.md,src,test}` + route in `apps/site/src/index.ts` + status in `apps/site/src/lessons.ts` + tick in `ROADMAP.md`.
- Tests must run offline with `mockModel` — never require an API key in `npm test`.
- Workers code (examples/04, apps/site) is checked with `tsconfig.workers.json`.
- Commits and PRs carry no AI attribution: no Co-Authored-By trailers, session links or "Generated with" footers.
