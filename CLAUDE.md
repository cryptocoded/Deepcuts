# Deep Cuts

Daily trivia for fandoms where the rarest correct answer scores most. Next.js 16 (App Router), React 19, TypeScript, Postgres (embedded PGlite in development), vitest. One codebase serves every fandom from a hub (`/one-piece`, `/league-of-legends`).

The global rules in `~/.claude/CLAUDE.md` apply (play-before-build gate, one feature per session, commits, subagents). This file adds only what is specific to this repo. Keep it under 8 KB; reference material lives in `README.md` and `docs/` and is linked from here.

## Verify

Run from the repo root after `npm install`. These work headless and must pass before any commit that is not marked WIP.

```
bash tools/verify.sh            # all four stages, about 10 seconds
bash tools/verify.sh compile    # npm run typecheck
bash tools/verify.sh content    # npm run content:check
bash tools/verify.sh test       # npm test
bash tools/verify.sh build      # npm run build
```

- `compile` proves the TypeScript type-checks. `content` proves every pack under `content/fandoms/` passes the schema and lint rules. `test` runs the engine unit tests. `build` proves the production Next build succeeds.
- These are the same four checks as `.github/workflows/ci.yml`. CI runs Node 22; keep the two lists in step.
- There is no automated smoke run of the game itself. To play: `npm run dev`, then http://localhost:3000. No database setup is needed; without `DATABASE_URL` the app stores an embedded Postgres in `.data/`.

## Ownership map

| Area | Path | Notes |
|---|---|---|
| Engine (contract) | `src/engine/` | Pure functions: matching, rarity, scoring, daily pick. `types.ts` is the shared contract; only the coordinator edits it. |
| Content schema | `src/content/` | Pack schema, loader, lint rules. A schema change is a contract change. |
| Game rules | `src/lib/game.ts` | Daily and practice rules. |
| Database | `src/db/` | `schema.sql` and the client. |
| Pages and API | `src/app/`, `src/components/` | |
| Ads | `src/lib/ads.ts`, `src/components/AdSlot.tsx` | |
| Content packs | `content/fandoms/` | Data only. |
| Scripts | `scripts/`, `tools/` | `content:check`, `content:draft`, verify. |

## Rules for this repo

- `src/lib/game.ts` is the only code that reads answer lists. Never send unguessed answers to the browser.
- Only questions with `"status": "approved"` are served. AI-drafted questions are written as `"draft"` and a human approves them in `/admin`. Never approve a draft yourself.
- `/admin` edits files in the working tree and must keep returning 404 in production.
- Keep `src/engine/` pure: no I/O, no database, no clock other than the date passed in.
- Adding a fandom is data only (`content/fandoms/<slug>/`). If it seems to need a code change, stop and ask.
- `schema.sql` is applied idempotently at startup; there are no migrations, so every statement in it must be safe to re-run.
- Official art is allowed for fandom covers (Will, 2026-12-03). Use art of official origin only, never fan art, and record each file's source and rights holder in `docs/CREDITS.md`. Series logos are not yet decided: ask before adding one.

## Gotchas

- Guesses fail with a 500 and the server log shows a Postgres connection error, though `.env.local` leaves `DATABASE_URL` empty → this machine has a user-level `DATABASE_URL` environment variable from another project, and Next never lets `.env.local` override a variable that is already set → start the dev server with it cleared (`.claude/launch.json` does this; in PowerShell, `$env:DATABASE_URL=''; npm run dev`).
- Add one (symptom, cause, fix) the first time something costs more than ten minutes.

## Where things are

- Gate ledger: `GATE.md`
- Scoring rules, content workflow, what is and is not built: `README.md`
- Briefs and plans: `docs/` (template: `docs/BRIEF-TEMPLATE.md`; each plan doc has a status line at the top)
- Playtest notes: `docs/playtests/` (template: `docs/playtests/TEMPLATE.md`)
