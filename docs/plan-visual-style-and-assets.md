# Plan: visual style and art assets

**Status:** step 1 (style tile) built and looked at by Will 2026-12-03: Big Shoulders is the display face, direction approved ("on the right track"). Step 2 (brand kit) is next; steps 2 to 5 not started. Revised the same day: Will allows official art (key art only, no series logos) and chose a card shop theme in place of the record shop. Default tier names become card rarities. League of Legends art is collected (see `docs/CREDITS.md`); One Piece has none yet. Open: the supporter tier against Riot's policy (see `docs/CREDITS.md`).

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
2. **Our direct competitors lean on official art, and now so can we** (Will, 2026-12-03). What they lack is any identity of their own: take the art away and LoLdle and Onepiecedle are the same template. Official art inside an original shell is the gap.
3. **Everyone is on cold slate or navy.** Our warm black and amber already stands apart. Keep it.
4. **The brand travels through the share text and the link preview**, not the page. We have no link preview image at all.
5. **A first-visit explainer with a worked example** is standard (PokeDoku, Immaculate Grid). Ours is one paragraph on the hub.
6. **Ads eat the layout** on the sites that run them. Slot sizes should be reserved in the design before they are switched on.

## Direction: the card shop, with a set per fandom

Chosen by Will, 2026-12-03, replacing the record shop first proposed. The site is a trading card shop. Each fandom is a set on the shelf, each question is a pack, and the answer you lock in is the card you pull: its rarity is the tier. The list of all answers is the set checklist, and "share of players" reads as the pull rate. The game already scores by rarity, so the theme explains the rules instead of decorating them.

- **Name:** Deep Cuts still fits (cutting deep into the deck). The vinyl disc logo and the music copy go: "in the crate", "Keep digging in practice" and the hero line. "Hit" needs care, because to card collectors a hit is the rare pull, the opposite of what the hero line means by it.
- **Colour:** keep the warm black base and cream text; add one card-stock tone for light surfaces. Tier colours stay as they are.
- **Rarity finish:** the tier shows in the card's finish as well as its colour: flat for the commonest, a foil sheen for the rarest (CSS gradients, no images).
- **Type:** one loud display face for the wordmark, card titles, scores and tier labels; one quiet text face; tabular numerals for percentages and points. All open-licence, loaded with `next/font` (self-hosted at build, no third-party request).
- **Card frame:** our own design for the frame, the card back and the rarity marks. It must not copy the frame, back or symbols of any real card game.
- **Texture:** card stock, foil, the glass and felt of a shop counter, made in CSS or inline SVG. No photographs.
- **Fandom sets:** official key art, cropped to card proportions for the hub and wide for the fandom page head, darkened where text sits over it. A fandom with no art falls back to one plain pattern tinted by its accent. Our wordmark and type stay original: we show a series' art, we do not imitate its lettering as ours.
- **Motion:** one reveal when an answer locks in (the card flips, the foil catches). Respect `prefers-reduced-motion`, as the stylesheet already does.

## Asset list

"Made" means drawn as SVG or CSS in the repo. "Pulled" means taken from an open-licence source.

| # | Asset | Spec | Source | Needed for |
|---|---|---|---|---|
| 1 | Display typeface | Open Font License; candidates: Big Shoulders Display (bold, condensed, price-tag) or Fraunces (soft serif, card-title) | Pulled via `next/font/google` | Everything |
| 2 | Text typeface | Open Font License; candidates: Instrument Sans or Inter | Pulled via `next/font/google` | Everything |
| 3 | Wordmark and cut-deck logo | SVG, works at 26 px and at 512 px, one-colour version | Made | Header, icons, share image |
| 4 | Icon set for the site | `src/app/icon.svg`, `apple-icon.png` 180, 192 and 512 px (maskable) with `manifest.ts`, `favicon.ico` | Made from 3 | Browser tab, home screen |
| 5 | Default share image | 1200×630, `src/app/opengraph-image.tsx` | Made in code with `next/og` | Link previews |
| 6 | Per-fandom share image | 1200×630, `src/app/[fandom]/opengraph-image.tsx`, the fandom's cover art under our wordmark | Made in code from 10 | Link previews of fandom pages |
| 7 | Rarity marks and finishes | Five rarity marks and one miss mark as SVG, plus a CSS finish per tier, coloured by the existing `--tier` variable. Emoji stay in the share text only | Made | Legend, verdict, answer list |
| 7b | Card frame and card back | SVG or CSS, original design, works at 360 px wide | Made | Question card, verdict, hub, share images |
| 8 | Interface icons | Share, copy, check, chevron, external link; later timer and retry | Pulled: Lucide (ISC licence) | Buttons |
| 9 | Textures | Card stock, foil sheen, counter glass and felt | Made (CSS, inline SVG) | Backgrounds, cards |
| 10 | Fandom cover art | Per fandom: one wide image (at least 1920 px) and one card-proportion crop (5:7, at least 750×1050), WebP, under 250 KB each | Collected: official sources only (see below) | Hub cards, fandom page head, 6 |
| 10b | Fallback pattern | One pattern tinted by accent, for a fandom with no art | Made | Same places as 10 |
| 11 | Spot illustrations | Three: empty display case (no fandoms or 404), sold out for today, sealed pack (practice locked) | Made, or commissioned (decision 3) | Empty and end states |
| 12 | Social avatar and banner | 400×400 and 1500×500, from 3 and 9 | Made | Only when accounts exist; not before |

Not needed: photographs, sound, video, a mascot. Not in this plan: an image per answer (champion or character portraits in the answer list). That is hundreds of files per fandom and a feature of its own.

Where official art comes from:

- **League of Legends:** Riot's Data Dragon, the static asset set Riot publishes for developers (champion splash and loading art). Riot's fan-project policy ("Legal Jibber Jabber") sets the terms.
- **One Piece:** there is no developer asset set and no published fan-content licence that I know of. Art would come from official key visuals (the official site, press material). This is the riskier of the two.
- Never from fan artists, wikis' fan uploads or image search results: only art whose official origin we can name.

One contract point: adding a fandom must stay data only. `fandom.json` would gain an optional `art` object (file names for the wide and square images, plus a credit line), with the files in `content/fandoms/<slug>/art/`. Next only serves static files from `public/`, so the implementer picks between a copy step at build and a small image route. That is a schema change, so the coordinator makes it; a fandom without the field gets the fallback pattern.

Risk, stated once: official art is used without a licence, on a site with ads and a supporter tier. Riot's policy allows some of that with conditions; Shueisha and Toei publish no such permission. Will has accepted this (2026-12-03). The practical guard is that art is data: removing a fandom's `art` field drops it to the fallback pattern with no code change, so a takedown request is a one-line fix.

## Collection plan

Each step is its own session and gets its own `GATE.md` entry. Stop after any step Will does not like.

1. **Style tile (stopping rule: one session, no more).** The hub and one answered question card, restyled twice: once with each display-face candidate. Uses assets 1, 2, 7 and 7b (rough), 9, and rewrites the music copy. No other asset is produced until Will has looked at both and picked one or rejected both.
2. **Brand kit.** Assets 3, 4, 5 and 8 in the chosen style. Add `docs/CREDITS.md` listing each pulled asset with its licence and source URL; every later pull adds a line.
3. **Fandom sets.** The schema field, how art files are served, the fallback pattern (10b), per-fandom share image (6), and cover art collected for the two launch fandoms (10). Read Riot's current policy text before the League art goes in and note anything it requires (notice wording, limits on paid features) in `docs/CREDITS.md`. Best done after per-fandom tier names ships, since both touch the fandom page head.
4. **Finish.** Final rarity marks and finishes (7), the reveal animation, spot illustrations (11).
5. **Later, on demand.** Asset 12 when social accounts exist.

Checks for every asset before it is committed: source URL and rights holder recorded in `docs/CREDITS.md` (licence too, for open-licence pulls); official origin, never fan art; text contrast at least 4.5:1 on its background; legible at 360 px wide.

## Decisions

Decided by Will, 2026-12-03:

- Card shop theme, with official key art as each fandom's set art. No series logos.
- The shop's own pieces are made as SVG and CSS in the repo.
- Order: per-fandom tier names is built first, then step 1 here.
- Display face: Big Shoulders, with Instrument Sans for text (picked from the style tile).
- Default tier names become Common, Uncommon, Rare, Ultra Rare, Deep Cut. Tier ids in the engine do not change. `plan-fandom-tier-names.md` is amended to carry this.

Open:

None in this plan. The supporter tier against Riot's policy is tracked in `docs/CREDITS.md`.

## Out of scope

- Any layout or feature change (timer, retry, visualizations, first-visit explainer). The explainer is worth its own plan; the survey supports it.
- Light theme.
- Ad creative. Only reserved slot sizes are a design concern, in step 1.

## Done when

- Step 1 has a `GATE.md` entry and Will has looked at it.
