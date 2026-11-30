# Plan: per-fandom tier names

**Status:** planned, not started — 2026-11-29. Names approved by Will 2026-11-29; ready to implement in a fresh session.

Source: playtest 2026-11-29 ("the album track references don't hit home").

## Goal

Each fandom shows its own five rarity names (and emoji) in place of Radio Hit / Single / Album Track / B-Side / Deep Cut. A fandom that defines none keeps the music names.

## Design

- Tier **ids and share thresholds do not change**. `src/engine/` is untouched: `TierId`, `TIERS`, `tierForShare`, scoring and the CSS colour classes (`.tier-radio-hit` and so on) stay as they are. Only the displayed label and emoji vary.
- `fandom.json` gains an optional `tiers` object keyed by tier id. If present, all five keys are required:
  ```json
  "tiers": {
    "radio-hit":   { "label": "...", "emoji": "..." },
    "single":      { "label": "...", "emoji": "..." },
    "album-track": { "label": "...", "emoji": "..." },
    "b-side":      { "label": "...", "emoji": "..." },
    "deep-cut":    { "label": "...", "emoji": "..." }
  }
  ```
- New `src/lib/tiers.ts`: `tiersFor(fandom)` returns the five engine tiers with the fandom's label and emoji merged over the defaults. Every display site calls this, never `TIERS` directly.
- The hub (`/`) keeps the music legend, since it is the site's own brand. Each fandom page shows that fandom's legend.

## Files

| File | Change |
|---|---|
| `src/content/schema.ts` | Add optional `tiers` to `fandomSchema` (label 1 to 20 chars, emoji required). Contract change: coordinator only. |
| `src/lib/tiers.ts` | New. `tiersFor(fandom)`. |
| `src/lib/tiers.test.ts` | New. Defaults when absent; overrides applied; ids, order and `minShare` unchanged. Assertions print expected versus actual. |
| `src/components/Game.tsx` | Lines 9, 61, 155 to 159: take the fandom's tiers as a prop for the verdict label and the share-text emoji. |
| `src/app/[fandom]/page.tsx`, `practice/page.tsx` | Pass `tiersFor(fandom)` to `Game`; render the fandom legend. |
| `content/fandoms/*/fandom.json` | Add the approved names. |
| `vitest.config.ts` | Check the include pattern picks up `src/lib/*.test.ts`. |

About 10 tool calls; no fan-out needed.

## Names (approved by Will 2026-11-29; emoji are the implementer's choice)

Most common answer first, rarest last.

| Tier id | Music (default) | League of Legends | One Piece |
|---|---|---|---|
| `radio-hit` | Radio Hit | Bronze | East Blue |
| `single` | Single | Gold | Grand Line |
| `album-track` | Album Track | Diamond | New World |
| `b-side` | B-Side | Master | Emperor |
| `deep-cut` | Deep Cut | Challenger | Laugh Tale |

Note: these borrow in-universe terms (Riot's ranked ladder, One Piece place names). The README's fan-content note applies: check each rights holder's policy before ads or paid features run against that fandom.

## Out of scope

- Per-fandom tier colours or thresholds.
- Renaming the hub legend or the site.
- Retry on a miss, the timer and visualizations (separate plans).

## Done when

- `bash tools/verify.sh` passes.
- `/league-of-legends` and `/one-piece` show their own names in the legend, the verdict and the share text; a fandom with no `tiers` shows the music names.
- `GATE.md` has an open entry for it.
