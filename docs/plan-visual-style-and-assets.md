# Plan: visual style and art assets

**Status:** planned, not started — 2026-12-03. Direction and the open decisions below await Will. Nothing is built.

Source: Will, 2026-12-03 ("the bones are in a good position; what we need now is style").

## Where the app is today

One stylesheet (`src/app/globals.css`), system fonts, a warm near-black palette (`#14110f` with amber `#e9b44c`), a CSS-gradient vinyl disc as the logo, emoji as tier marks, and a per-fandom `accent` colour. There is no `public/` folder: no favicon, no social image, no fonts, no icons, no illustration.

## Survey (2026-12-03)

Opened in a browser at 800 px wide; fonts and colours read from computed styles.

| Site | What carries the look | Fonts | Take |
|---|---|---|---|
| LoLdle | Full-bleed collage of official champion art, darkened; gold on black | Friz Quadrata (Riot's own face) | Identity is entirely borrowed from the rights holder. |
| Onepiecedle | Same template: official anime art, parchment and wood panels, a logo that imitates the series logo | Ubuntu | Same. Closest competitors for our two launch fandoms both depend on art we have ruled out. |
| Immaculate Grid | Plain dark grey, blue links, team logos; the 3×3 grid is the brand | Inter, Helvetica | Scores by rarity like we do, and shows it with almost no decoration. Ads and a video overlay cover the content. |
| PokeDoku | Dark slate panels; first-visit "how to play" modal with a worked example | Press Start 2P | One pixel typeface gives the fandom flavour with no licensed art in the chrome. |
| Framed | Navy, a red block wordmark, numbered 1 to 6 progress boxes; the film still is the hero | Barlow, Anton | Tiny asset set: a wordmark, one accent, one display face. |
| Sporcle | Light, yellow and orange, an original astronaut mascot, photo thumbnails | Roboto | The only one with original illustration; it reads as a brand, but the page is busy. |

Not opened: NYT Games and Puzzmo (the browser needs Will's say-so for those sites). From memory, unverified: NYT gives each game one flat colour and one simple geometric icon on white; Puzzmo looks like a hand-drawn newspaper page.

What this says for Deep Cuts:

1. **A single distinctive typeface does most of the work.** Friz Quadrata, Press Start 2P and Anton each identify their site at a glance. We have none.
2. **Our direct competitors lean on official art; we cannot** (repo rule: text-only, no official art or logos). An original look is both the differentiator and the legal position.
3. **Everyone is on cold slate or navy.** Our warm black and amber already stands apart. Keep it.
4. **The brand travels through the share text and the link preview**, not the page. We have no link preview image at all.
5. **A first-visit explainer with a worked example** is standard (PokeDoku, Immaculate Grid). Ours is one paragraph on the hub.
6. **Ads eat the layout** on the sites that run them. Slot sizes should be reserved in the design before they are switched on.

## Direction: the record shop, with a sleeve per fandom

The site is a record shop; each fandom is a sleeve in the crate. The shop (hub, header, footer, share image) keeps the crate-digging language the copy already uses. Inside a fandom the sleeve takes over: its accent, its tier names (see `plan-fandom-tier-names.md`) and its own abstract motif. This answers the playtest note that music wording "doesn't hit home" in play, without throwing away the name.

- **Colour:** keep the warm black base and cream text. Add one paper tone for light surfaces (sticker labels, the share image). Tier colours stay as they are and become "hype stickers": solid, slightly rotated labels, not outlined pills.
- **Type:** one loud display face for the wordmark, scores and tier labels; one quiet text face; tabular numerals for percentages and points. All open-licence, loaded with `next/font` (self-hosted at build, no third-party request).
- **Texture:** fine grain and vinyl grooves, made in CSS or inline SVG. No photographs.
- **Fandom sleeves:** abstract, original and free of characters, logos, lettering styles or emblems from the series. Example motifs: sea-chart contour lines and a compass rose for One Piece; an angular lattice with three diagonal lanes for League of Legends.
- **Motion:** one reveal when an answer locks in (the sticker slaps on, the bar fills). Respect `prefers-reduced-motion`, as the stylesheet already does.

## Asset list

"Made" means drawn as SVG or CSS in the repo. "Pulled" means taken from an open-licence source.

| # | Asset | Spec | Source | Needed for |
|---|---|---|---|---|
| 1 | Display typeface | Open Font License; candidates: Big Shoulders Display (gig poster) or Fraunces (liner notes) | Pulled via `next/font/google` | Everything |
| 2 | Text typeface | Open Font License; candidates: Instrument Sans or Inter | Pulled via `next/font/google` | Everything |
| 3 | Wordmark and disc logo | SVG, works at 26 px and at 512 px, one-colour version | Made | Header, icons, share image |
| 4 | Icon set for the site | `src/app/icon.svg`, `apple-icon.png` 180, 192 and 512 px (maskable) with `manifest.ts`, `favicon.ico` | Made from 3 | Browser tab, home screen |
| 5 | Default share image | 1200×630, `src/app/opengraph-image.tsx` | Made in code with `next/og` | Link previews |
| 6 | Per-fandom share image | 1200×630, `src/app/[fandom]/opengraph-image.tsx`, drawn from the fandom's accent and motif | Made in code | Link previews of fandom pages |
| 7 | Tier stickers | Five rarity marks and one miss mark, SVG, coloured by the existing `--tier` variable. Emoji stay in the share text only | Made | Legend, verdict, answer list |
| 8 | Interface icons | Share, copy, check, chevron, external link; later timer and retry | Pulled: Lucide (ISC licence) | Buttons |
| 9 | Textures | Grain, vinyl grooves, sleeve edge wear | Made (CSS, inline SVG) | Backgrounds, cards |
| 10 | Fandom motifs | A small fixed set of pattern generators (about six), each tinted by accent | Made | Hub cards, fandom page head, 6 |
| 11 | Spot illustrations | Three: empty crate (no fandoms or 404), finished-for-today, practice locked | Made, or commissioned (decision 3) | Empty and end states |
| 12 | Social avatar and banner | 400×400 and 1500×500, from 3 and 9 | Made | Only when accounts exist; not before |

Not needed: photographs, official art, sound, video, a mascot.

One contract point: adding a fandom must stay data only, so sleeves cannot be hand-drawn per fandom. `fandom.json` would gain an optional `motif` (one of the fixed set) and optional second colour. That is a schema change, so the coordinator makes it, and a fandom without the field gets a default.

## Collection plan

Each step is its own session and gets its own `GATE.md` entry. Stop after any step Will does not like.

1. **Style tile (stopping rule: one session, no more).** The hub and one answered question card, restyled twice: once with each display-face candidate. Uses assets 1, 2, 7 (rough), 9. No other asset is produced until Will has looked at both and picked one or rejected both.
2. **Brand kit.** Assets 3, 4, 5 and 8 in the chosen style. Add `docs/CREDITS.md` listing each pulled asset with its licence and source URL; every later pull adds a line.
3. **Fandom sleeves.** The schema field, the motif set (10), per-fandom share image (6), and motifs chosen for the two launch fandoms. Best done after per-fandom tier names ships, since both touch the fandom page head.
4. **Finish.** Final tier stickers (7), the reveal animation, spot illustrations (11).
5. **Later, on demand.** Asset 12 when social accounts exist.

Checks for every asset before it is committed: licence recorded; no series character, logo, emblem or imitation of a series' lettering; text contrast at least 4.5:1 on its background; legible at 360 px wide.

## Decisions for Will

1. **Direction.** Record shop with fandom sleeves, as above? The alternative is a neutral shell where each fandom restyles everything, which loses the Deep Cuts identity and needs more art per fandom.
2. **Display face.** Left to the style tile; say now if either candidate is already ruled out.
3. **Illustration source.** Recommended: everything made as SVG and CSS in the repo (no cost, no rights question, scales as data). Commissioning an illustrator for the three spot illustrations is the only place money would buy something code cannot. AI image generation is not recommended for fandom motifs: it drifts toward recognisable characters and styles.
4. **Order against the open plan.** Per-fandom tier names is approved and unbuilt. Recommended order: tier names, then step 1 here.

## Out of scope

- Any layout or feature change (timer, retry, visualizations, first-visit explainer). The explainer is worth its own plan; the survey supports it.
- Light theme.
- Ad creative. Only reserved slot sizes are a design concern, in step 1.

## Done when

- Will has answered decisions 1, 3 and 4.
- Step 1 has a `GATE.md` entry and Will has looked at it.
