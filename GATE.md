# Gate

Play before build. A feature goes here the day it is built. Nothing new gets built while entries are unticked.

- `- [ ]` built, not yet played
- `- [x]` played by Will (only Will ticks these)

Each entry: name, date built, how to try it in one line. After playing, add the playtest note under `docs/playtests/` and tick the box.

## Open

- [ ] Admin review of drafts (built 2026-11-29): `npm run content:draft -- one-piece 3` (needs `ANTHROPIC_API_KEY`), then approve or reject at `/admin`. Deferred by Will until ready to ship (no API key before then).
- [ ] Per-fandom tier names (built 2026-12-03): `npm run dev`, play `/league-of-legends` and `/one-piece` and check the legend, the verdict and the share text use that fandom's names; the hub shows Common to Deep Cut.
- [ ] Style tile: card shop look, two display faces (built 2026-12-03): `npm run dev`, open the hub, then lock in an answer on `/league-of-legends`. Flip the display face with the two-button switch in the header, or with `?face=shoulders` and `?face=fraunces` on any page (the choice sticks as you move around). Pick a face or reject the look.

## Played

Ticked on Will's instruction, 2026-11-29. Note: `docs/playtests/2026-11-29-will.md`.

- [x] Daily game (built 2026-11-29, played 2026-11-29): fun; wants a timer, a retry on a miss and visualizations.
- [x] Rarity scoring and tiers (built 2026-11-29, played 2026-11-29): works; music tier names don't land, per-fandom names planned.
- [x] Typo-tolerant answer matching (built 2026-11-29, played 2026-11-29): works.
- [x] Practice mode and gate (built 2026-11-29, played 2026-11-29): works.
- [x] Ad placements (built 2026-11-29, played 2026-11-29): works.
