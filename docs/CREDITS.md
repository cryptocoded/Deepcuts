# Credits and asset sources

Every asset that was not made in this repo gets a line here: file, source URL, rights holder, date collected. Official origin only, never fan art. Key art only, no series logos.

## League of Legends (Riot Games)

Collected 2026-12-03 from Data Dragon, the static asset set Riot publishes for developers. Files are unmodified, 1215×717 JPEG (the largest size Data Dragon serves; smaller than the 1920 px the plan asked for).

| File | Source |
|---|---|
| `content/fandoms/league-of-legends/art/jinx-splash.jpg` | https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Jinx_0.jpg |
| `content/fandoms/league-of-legends/art/ahri-splash.jpg` | https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Ahri_0.jpg |
| `content/fandoms/league-of-legends/art/yasuo-splash.jpg` | https://ddragon.leagueoflegends.com/cdn/img/champion/splash/Yasuo_0.jpg |

Terms: Riot's "Legal Jibber Jabber" policy, https://www.riotgames.com/en/legal (page dated August 2018; read 2026-12-03). What it means for this site:

- **Required notice.** Section 6 of the policy gives a notice that must appear conspicuously on the site. Copy it word for word from the policy page (it begins "[The title of your Project]") onto the League of Legends pages before the art ships. The current "Not affiliated with or endorsed by" line is not that notice.
- **Ads are allowed** as passive ad revenue.
- **Paywalls and paid tiers are not allowed** without a written licence from Riot. The supporter tier (`isSupporter`, which hides ads) is a conflict while Riot art is on the site. Open, for Will.
- **No Riot logos or trademarks** anywhere on the site, and nothing that implies Riot's endorsement.
- The policy also lists "using Riot IP in apps or games" as prohibited. Whether a trivia website counts is a reading Will should make from the policy text itself.
- Riot may withdraw permission at any time. Removing the fandom's `art` field is the response.

## One Piece (Eiichiro Oda, Shueisha, Fuji TV, Toei Animation)

Nothing collected. Searched one-piece.com (home, about and anime pages) on 2026-12-03: every large image there is a news or promotional graphic carrying the series logo or event lettering, which the key-art-only rule excludes, and the site publishes no fan-use permission. One Piece uses the fallback pattern until Will supplies or points to an official image.

## Fonts and icons

Loaded with `next/font/google` (downloaded at build and self-hosted; no request to Google from the browser). All three are under the SIL Open Font License 1.1. Added 2026-12-03 for the style tile; the display face Will does not pick is removed.

| Font | Use | Source |
|---|---|---|
| Big Shoulders (published until 2025 as Big Shoulders Display) | Display candidate | https://fonts.google.com/specimen/Big+Shoulders |
| Fraunces | Display candidate | https://fonts.google.com/specimen/Fraunces |
| Instrument Sans | Text | https://fonts.google.com/specimen/Instrument+Sans |

## Style tile copy

`public/style-tile/jinx-splash.jpg` is a byte-for-byte copy of `content/fandoms/league-of-legends/art/jinx-splash.jpg`, placed there by hand for the style tile only. Step 3 of the plan replaces it with the fandom `art` field; delete the copy then.
