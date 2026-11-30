# Gate

Play before build. A feature goes here the day it is built. Nothing new gets built while entries are unticked.

- `- [ ]` built, not yet played
- `- [x]` played by Will (only Will ticks these)

Each entry: name, date built, how to try it in one line. After playing, add the playtest note under `docs/playtests/` and tick the box.

## Open

Seeded from the bootstrap commit on 2026-11-29. Will: tick any you have already played.

- [ ] Daily game (built 2026-11-29): `npm run dev`, open http://localhost:3000, pick a fandom and play today's set through to the results screen.
- [ ] Rarity scoring and tiers (built 2026-11-29): in a daily game, give one obvious and one obscure answer and compare points and tier (Radio Hit to Deep Cut).
- [ ] Typo-tolerant answer matching (built 2026-11-29): in a daily game, enter answers with odd case, accents, a leading "the" and one typo.
- [ ] Practice mode and gate (built 2026-11-29): open `/one-piece/practice`, play 3 questions, then go through the placeholder ad countdown to unlock more.
- [ ] Admin review of drafts (built 2026-11-29): `npm run content:draft -- one-piece 3` (needs `ANTHROPIC_API_KEY`), then approve or reject at `/admin`.
- [ ] Ad placements (built 2026-11-29): with `NEXT_PUBLIC_AD_PROVIDER=placeholder` in `.env.local`, check the labelled boxes on hub, game, results and practice.

## Played

<!-- - [x] Feature name (built YYYY-MM-DD, played YYYY-MM-DD): verdict in a few words -->
