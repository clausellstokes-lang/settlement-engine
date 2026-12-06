# DOORS 3 — state

## DOORS 3 (seat of the sixteenth chair): the mark, the walker, the pages that sell

- Seat: DOORS 3, builder of the sixteenth chair
- Branch: `lane/doors-cures-2026-12-06`
- Base HEAD: `1cdf61283be4c006ddfda19b86e7abfecc80a4c4` (held at start)
- Opened: 2026-12-06 21:43 UTC
- Plants: M-1, M-2, ... (numbered in this file as they are shown red and restored)
- Sites table: `tests/helpers/doorSites/selling.js`

## PART 1, THE MARK — BUILT (2026-12-06 21:45 UTC)
- `src/components/UnderDevelopmentMark.jsx`: `UnderDevelopmentMark({ doors, ground, block })` — renders nothing while every named door is open; while any is closed, the two words of `doors.underDevelopment` as real text in a span: inherited face, size and weight, italic, `white-space: nowrap`, no capitals; `ground` 'light' (default) = `GOLD_TXT` #6A511F, 'dark' = `GOLD` #C9A24C; after the line with the theme's small gap (`SP.sm`, 8 px, inline-start); `block` sets it as its own short line under a heading (`SP.xs` above). Imports the registry, the copy and the theme only. (`block` is an addition to the chair's signature, for the look's "under a heading" clause.)
- Test `tests/components/underDevelopmentMark.test.jsx`: 7 of 7 green (CONFIRMED).

| plant | fault | red (CONFIRMED, restored by sha256) |
|---|---|---|
| M-1 | the mark never renders | 4 of 7 (every closed arm) |
| M-2 | the mark ignores the registry (always renders) | 2 of 7 (both opened arms) |
| M-3 | two doors: shows only when EVERY door is closed | 1 (two doors, one opened) |
| M-4 | dark ground takes the light token | 1 (dark ground) |
| M-5 | light ground takes the theme's gold | 1 (one closed door, gold text on light) |

## PART 2, THE WALKER and PART 3, THE ROWS — BUILT (2026-12-06 21:52 UTC)
- Walker `tests/components/doorSites.walker.test.js` (4 arms) reads every table in `tests/helpers/doorSites/`; table `tests/helpers/doorSites/selling.js` (8 rows). Row arms `tests/components/sellingDoors.test.jsx` (17 arms: a closed and an opened arm per site, one file for all of this seat's sites). Shared map `src/components/pricing/closedLines.js` (the selling lines that name a closed thing, keyed by their words).

| plant | fault | red (CONFIRMED, restored by sha256) |
|---|---|---|
| M-6 | a row whose file does not ask | walker 1 (row's file asks) |
| M-7 | a file that asks, in no table | walker 1 (file in a table) |
| M-8 | an unknown door name | walker 1 (known doors) |
| M-9 | tier cards: no mark | sites 1 |
| M-10 | comparison rows: no mark | sites 1 |
| M-11 | task menu: no mark | sites 1 |
| M-12 | teaser: no mark | sites 1 |
| M-13 | save meter: pitch never withheld | sites 1 |
| M-14 | save meter: withheld only when BOTH doors closed | sites 1 |
| M-15 | save meter: pitch always withheld | sites 1 (opened arm) |
| M-16 | ladder: no mark | sites 1 |
| M-17 | landing: See Cartographer never withheld | sites 1 |
| M-18 | landing: See Cartographer always withheld | sites 2 (both opened arms) |
| M-19 | landing: no mark under the heading | sites 2 |
| M-20 | landing: no mark on the closer line | sites 2 |
| M-21 | landing: no mark at the waypoint | sites 2 |
| M-22 | seo: clause always withheld | sites 1 (opened arm) |
| M-23 | seo: clause never withheld | sites 1 |
| M-24 | closedLines loses a keyed line | sites 2 (drift arm, tier cards) |

## CLOSE (2026-12-06 22:54 UTC) — DOORS STOP PART 1 (the look's contrast), every row built
### The mark's contrast, MEASURED in Chromium on the local preview (dominant ground = median pixel behind the mark; worst = 5th percentile)
| site | ground (token) | 1440 median / p5 | 390 median / p5 | 4.5:1 |
|---|---|---|---|---|
| tier cards: tagline, lead, bullets (6 marks) | light, GOLD_TXT #6A511F | 3.62–4.82 / 3.32–4.26 | 3.66–4.83 / 3.48–4.26 | FAILS |
| comparison rows (3) | light | 6.87 / 6.87 | 6.87 / 6.87 | passes |
| task menu (2) and the third row of the cards' list | light | 3.37–4.62 / 3.22–3.82 | 3.55–4.25 / 3.43–4.15 | FAILS |
| landing waypoint | light | 5.98 / 5.77 | (no below-fold on the phone) | passes |
| landing, under the heading | light | 7.08 / 7.02 | — | passes |
| closer, Cartographer line | dark, GOLD #C9A24C | 4.00 / 3.87 | — | FAILS |
| visitor's teaser (2) | light | 6.41 / 6.35 | 6.35 / 6.30 | passes |
| dossier ladder | light (CARD) | NOT MEASURED in a browser | | PLAUSIBLE |
The price page's grounds and the closer's card sit darker than parchment; the chair's two golds do not reach 4.5:1 there. A third ground or token is the chair's.
Face/size CONFIRMED in the browser: the line's own face, italic, nowrap, one line box each; phone sizes 14 px (prose) and 12 px (table and waypoint, chrome).

### Rows and cures
| row | site | cure |
|---|---|---|
| 33 | tier bullets (D1: advance time, war layer + pantheon, the variant's pantheon, chronicle; D2: custom content) | marked |
| 35 | pitch lines (variant taglines; pricingPitch cartographer x3, founder worldbuilder) | marked at the line's end |
| 36 | `band2.serviceLine` | NOT CURED: rendered in `src/components/PricingPage.jsx`, not this seat's file (also the page subtitle there) |
| 37 | comparison rows custom-content (D2), living-realm, map-chains (D1) | marked, beside the row's name |
| 38 | tasks customContent (D2), constructRealm (D1) | marked |
| 34 | teaser bullets 1 and 2 (bullet 3, Campaigns, is open) | marked |
| 30 | save meter: the pitch WITHHELD while either door is closed; Upgrade STAYS (the meter's own words "N of 3 saves left" give its reason) | withheld |
| 31 | ladder: the mark after "plus the living simulation." | marked |
| 40 | waypoint (D1+D2), under the heading (D1+D2); See Cartographer WITHHELD (D1) | marked, withheld |
| 41 | closer: the mark after the Cartographer line's first sentence ("…gallery import."), not after "Unlimited saves and unlimited exports." | marked |
| 39 | seo pricing description asks the registry | withheld |

### Strings for the chair's ruling (old → new)
- Split (en.js `pricing.tiers.cartographer.features` and `pricing.variant.tiers.cartographer.features`): 'Custom content + import settlements from the Gallery' → 'Custom content' (marked) + 'import settlements from the Gallery'.
- Split (variant only): 'Campaigns + a chronicle that writes itself' → 'Campaigns' + 'a chronicle that writes itself' (marked). The joiner "+" is dropped, no word changed; the second lines start lower-case.
- Withheld: 'Unlock the simulation: advance time, run campaigns, create your own gods.'
- seo.js pricing, while D1 is closed: 'SettlementForge pricing. Generate and save settlements for free, or unlock the Realm, AI narration, and cross-settlement simulation.' → 'SettlementForge pricing. Generate and save settlements for free, or unlock AI narration.' (removes the Realm and the cross-settlement simulation; adds nothing; 88 characters).
- Noticed, not cured (not this seat's row): SaveQuotaMeter's premium line '· the living world is unlocked.'; the landing's 'Turns on when you do. The free tier keeps working.' stands alone once See Cartographer is withheld; 'Campaigns: link settlements into one living world' left unmarked (campaign folders work).

### First paint (the size gate's three figures, budgets set aside in a scratch copy; nothing re-recorded)
| figure | base 1cdf6128 | this tip | move | ceiling |
|---|---|---|---|---|
| raw | 1,219,476 | 1,219,669 | +193 | 1,175,492 (base already over) |
| gzip | 390,211 | 390,234 | +23 | 373,999 (base already over) |
| brotli | 327,004 | 327,052 | +48 | 313,994 (base already over) |
Cause: the teaser (eager in HomeHero) now carries the mark and the closed-lines map; seo.js asks the registry. Under VERIFY_DIST unset the size file is 41 green, 14 skipped; with VERIFY_DIST=1 its three ceilings are red on the base and here alike. Reported, not raised.

### Gates (each whole, to its own file)
- mine: mark 7/7, walker 4/4, sites 17/17, re-casts 22/22 — CONFIRMED.
- tests/components: 10 red in 7 files before re-cast; 3 files mine (re-cast since); 4 the base's (dossierPhoneFloorAllViews 2, pdfCureIncomeMixServed 2, phoneChromeFloor.census 1 — the same deltas measured on the base — silentFamilyRenders 1).
- tests/lint: 20 red in 10 files; mine was mutationCoverageManifest (the walker's row, added: 10/10). The rest name no file of mine (CONFIRMED by search of the full log); ledgerCitationIntegrity needs the ledger ref fetched.
- tests/security: 2626 passed, 1 skipped.
- build: exit 0. Pre-commit: eslint on staged files at every commit. Type ratchet / domain strict / lint ran in the push hook.
- Re-cast (opened by the helper, every assertion held): `tests/components/launchLock.libraryHeaderLanding.test.jsx`, `tests/components/saveQuotaMeter.test.jsx`, `tests/components/welcomeJourney.test.jsx`.
- NOT RUN: tests/ui, tests/copy, tests/lib/seo*.test.js, tests/build/prerenderRoutes|metaShell|sitemap, tests/design/deepCraftKillList, tests/store/phantomQuota (all read files I touched).
- Deviation, said plainly: `src/copy/en.js` and `src/lib/seo.js` were read in the sections changed, not whole (context).

### Left
Row 36 (PricingPage.jsx, not mine). The look at three sites (above). The ladder's in-browser contrast. The NOT RUN suites.

### The chair's addition to PART 2 (read 2026-12-06 22:58 UTC) — LEFT
The walker should count a call to `customContentMayDraw(` (src/lib/customContentDraw.js, on lane/doors-draw-2026-12-06) the same as asking the registry, in both rules, with that helper's own file exempt by name, and should be shown red on a file that calls the helper but is in no table (a fixture file is allowed). NOT STARTED: this seat was past its context line when the message arrived.

## DOORS 12 (seat of the sixteenth chair): the mark's colour, the splits, rows 36 and 41, the third stop, the meter, the walker's addition
- Seat: DOORS 12, builder of the sixteenth chair
- Branch: `lane/doors-cures-2026-12-06`
- Base HEAD: `cfa9b055bbf2fe7161dfb3a0bb65ee6e3bfdf3ce` (DOORS 3's last commit, held at start)
- Opened: 2026-12-06 23:07 UTC
- Plants: numbered on from M-24 (M-25, M-26, ...)
