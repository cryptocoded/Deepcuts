# Deep Cuts

Daily trivia for fandoms where the obvious answer scores least. Every question
has a closed list of correct answers; the fewer players who give yours, the
more points it earns. One codebase serves every fandom from a single hub
(`/one-piece`, `/league-of-legends`, ...).

## Run it

```bash
npm install
cp .env.example .env.local
npm run dev            # http://localhost:3000
```

No database setup is needed in development: without `DATABASE_URL` the app
uses an embedded Postgres stored in `.data/`. Set `DATABASE_URL` to a real
Postgres in production.

| Command | What it does |
| --- | --- |
| `npm test` | Engine unit tests |
| `npm run content:check` | Validates every content pack (also runs in CI) |
| `npm run content:draft -- <fandom> [count] [theme]` | Drafts questions with Claude |
| `npm run typecheck` / `npm run build` | Type check / production build |

## How scoring works

- A guess is normalised (case, punctuation, accents, leading "the") and
  matched against each answer's text and aliases. One or two typos are
  forgiven on longer answers when the match is unambiguous.
- An answer's **share** is the fraction of correct daily players who gave it.
  Until real data accumulates, shares are seeded from each answer's editorial
  `popularity` estimate, weighted as 30 imaginary players.
- Points are `100 × (1 − share)²`, floor 10. Tiers by share: Common (40%+),
  Uncommon (20%+), Rare (8%+), Ultra Rare (2%+), Deep Cut (under 2%). A fandom
  can show its own names for the five tiers (`tiers` in its `fandom.json`).
- Each fandom's daily set is picked deterministically from the UTC date, and
  the whole pool is played before any question repeats.

The tunables live in `src/engine/scoring.ts` and `src/lib/config.ts`.

## Adding a fandom

Create `content/fandoms/<slug>/fandom.json` (copy an existing one) and add
questions under `content/fandoms/<slug>/questions/`. It appears on the hub once
it has at least `questionsPerDay` approved questions. No code changes.

## Content workflow: AI-drafted, human-approved

1. `npm run content:draft -- one-piece 10` writes questions with
   `"status": "draft"`. Needs `ANTHROPIC_API_KEY`.
2. `npm run dev`, open `/admin`, and check each answer list against a source.
   Approve or reject; to fix a draft, edit its JSON file.
3. Commit. Only `"approved"` questions are ever served.

`/admin` edits files in the working tree, so it returns 404 in production.

## Where things are

```
content/fandoms/      question packs (data, reviewed in pull requests)
src/engine/           matching, rarity, scoring, daily selection (pure, tested)
src/content/          pack schema, loader, lint rules
src/db/               schema.sql and the Postgres / embedded-Postgres client
src/lib/game.ts       daily + practice rules; the only code that reads answers
src/lib/ads.ts        ad placements and provider switch
src/app/              pages and API routes
scripts/              content:check and content:draft
```

## Monetisation: what's built and what isn't

| Stream | State |
| --- | --- |
| Display ads | `AdSlot` placements on hub, game, results and practice. `NEXT_PUBLIC_AD_PROVIDER=placeholder` draws labelled boxes; `adsense` loads AdSense. `/ads.txt` is served from `ADS_TXT`. |
| Practice mode | Built. 3 free questions a day, then a gate. The rewarded "ad" is a placeholder countdown that trusts the browser; a real network must confirm views server-side before launch. |
| Supporter tier | Data model only (`players.supporter_until` hides ads and lifts the practice cap). No checkout or billing webhook yet. |
| Sponsored packs | Optional `sponsor` on a fandom or a question renders a "Presented by" credit. |

## Not built yet

- Accounts. Players are anonymous, identified by a cookie, so progress doesn't
  follow them across devices.
- Streaks, stats and an archive of past dailies.
- Rate limiting and bot protection on `/api/guess`.
- A per-question timer (nothing stops a player from looking answers up).
- Schema migrations: `schema.sql` is applied idempotently at startup.

## Fan-content note

This is an unofficial fan project. Questions are text; fandom covers may use
official art (see `docs/plan-visual-style-and-assets.md`), and every fandom page carries a "not affiliated" notice. Check
each rights holder's fan-content policy before running ads or paid features
against that fandom.
