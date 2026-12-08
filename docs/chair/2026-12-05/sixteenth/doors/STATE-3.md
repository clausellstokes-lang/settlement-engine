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

### DOORS 12 — PAUSED (2026-12-06 23:35 UTC) by the owner's order relayed by the chair (weekly usage); the gate batch of part 9 was stopped mid-run
Tip before this record: `06b8fe976` (build `b74e08b0c`, pictures `06b8fe976`). Parts 1 to 8 BUILT; part 9 (the gates) NOT DONE.

#### Part 1, the mark's colour — BUILT, MEASURED (CONFIRMED in Chromium, vite preview of a fresh build; p5 = 5th percentile of the pixels behind the mark)
- Light: new step `gold-900` **#5C461B** (gold-800's hue, 40°, HLS saturation kept) in `src/design/tokens.js`; export `GOLD_TXT_PAINTED` (tokens.js, re-exported by theme.js). Dark: `gold-400` #D9B566 (theme's `GOLD_B`). `UnderDevelopmentMark.jsx` takes both; its header says so.
- Candidates on the hue, worst light p5 over every light site: #6A511F 3.78 · #634B1D 4.16 · #5F481C 4.37 · #5D471B 4.46 · #5C471B 4.48 · **#5C461B 4.53** · #5B451B 4.59 · #574219 4.83 · #4A3812 (the chair's estimate) 5.69. Chosen: the lightest that reaches 4.5.
- Dark, the closer card: #C9A24C 3.94 / 3.82 → **#D9B566 4.84 / 4.69**.
- Every site with the chosen colours (median / p5): the worst three are the comparison rows at 1440 (Map chains 4.66/4.53; Custom gods 4.83/4.57) and the service line 4.87/4.63; tier cards 5.00–5.06 / 4.88–5.00; task menu 8.23/8.23; subtitle 6.29/6.23; landing waypoint 7.16/6.91; under the heading 8.47/8.40; teaser 7.67/7.67 and 7.60/7.60; the dossier ladder (mounted on the dev server) 7.89/7.89. At 390 every site measures 4.97 or better at p5. The whole table follows. (The first copy of this line, in the commit before, carried figures written before the table was read. They are corrected here.) The landing's below-fold stops are not rendered at 390, so there is no mark there to measure.
- No test under tests/design lists every palette step, so none was changed. `tests/design` on the base: 1 red, `deepCraftKillList` borderRadius 83 > 82, from DOORS 1's `UnderDevelopment.jsx` (819b47fe6). Not this seat's file. The `tests/design` run after the change was NOT RUN (paused).

| width | page | mark beside | colour | median | p5 |
|---|---|---|---|---|---|
| 1440 | / | (waypoint) | #5C461B | 7.16 | 6.91 |
| 1440 | / | (under the heading) | #5C461B | 8.47 | 8.40 |
| 1440 | / | Unlimited saves and unlimited exports. The l | #D9B566 | 4.84 | 4.69 |
| 1440 | /pricing | Generate a town in seconds. Then run the reg | #5C461B | 6.29 | 6.23 |
| 1440 | /pricing | Generate a town in seconds, then run the reg | #5C461B | 5.00 | 4.88 |
| 1440 | /pricing | Advance time and the region runs for years | #5C461B | 5.00 | 4.89 |
| 1440 | /pricing | The self-ending war layer: sieges, coalition | #5C461B | 5.00 | 4.94 |
| 1440 | /pricing | The living pantheon: deities contest convert | #5C461B | 5.00 | 4.89 |
| 1440 | /pricing | A chronicle that writes itself | #5C461B | 5.06 | 5.00 |
| 1440 | /pricing | Custom content | #5C461B | 5.05 | 4.94 |
| 1440 | /pricing | Cartographer is a service, not a feature key | #5C461B | 4.87 | 4.63 |
| 1440 | /pricing | Compile homebrew content | #5C461B | 8.23 | 8.23 |
| 1440 | /pricing | Construct a realm from intent | #5C461B | 8.23 | 8.23 |
| 1440 | /pricing | Custom gods, guilds, and goods | #5C461B | 4.83 | 4.57 |
| 1440 | /pricing | The living Realm (advance time, neighbours) | #5C461B | 4.85 | 4.63 |
| 1440 | /pricing | Map chains | #5C461B | 4.66 | 4.53 |
| 1440 | /create | · Advance time and run the region for years | #5C461B | 7.67 | 7.67 |
| 1440 | /create | · The self-ending war layer + the living pan | #5C461B | 7.60 | 7.60 |
| 1440 | ladder | Unlimited PDFs of every settlement you save, | #5C461B | 7.89 | 7.89 |
| 390 | /pricing | Generate a town in seconds. Then run the reg | #5C461B | 6.48 | 6.41 |
| 390 | /pricing | Generate a town in seconds, then run the reg | #5C461B | 5.17 | 5.10 |
| 390 | /pricing | Advance time and the region runs for years | #5C461B | 5.14 | 5.00 |
| 390 | /pricing | The self-ending war layer: sieges, coalition | #5C461B | 5.17 | 5.10 |
| 390 | /pricing | The living pantheon: deities contest convert | #5C461B | 5.16 | 5.10 |
| 390 | /pricing | A chronicle that writes itself | #5C461B | 5.14 | 5.04 |
| 390 | /pricing | Custom content | #5C461B | 5.16 | 5.10 |
| 390 | /pricing | Cartographer is a service, not a feature key | #5C461B | 5.09 | 4.97 |
| 390 | /pricing | Compile homebrew content | #5C461B | 8.23 | 8.23 |
| 390 | /pricing | Construct a realm from intent | #5C461B | 8.23 | 8.23 |
| 390 | /pricing | Custom gods, guilds, and goods | #5C461B | 5.09 | 4.98 |
| 390 | /pricing | The living Realm (advance time, neighbours) | #5C461B | 5.13 | 5.03 |
| 390 | /pricing | Map chains | #5C461B | 5.13 | 5.00 |
| 390 | /create | · Advance time and run the region for years | #5C461B | 7.62 | 7.60 |
| 390 | /create | · The self-ending war layer + the living pan | #5C461B | 7.60 | 7.54 |
| 390 | ladder | Unlimited PDFs of every settlement you save, | #5C461B | 7.89 | 7.89 |

#### Strings (old → new)
| where | old | new |
|---|---|---|
| en.js pricing.tiers.cartographer.features / variant | 'import settlements from the Gallery' (×2) | 'Import settlements from the Gallery' |
| en.js pricing.variant.tiers.cartographer.features (+ closedLines key) | 'a chronicle that writes itself' | 'A chronicle that writes itself' |
| landing.js closer.tiers Cartographer | 'The living simulation: …gallery import. Unlimited saves and unlimited exports.' | 'Unlimited saves and unlimited exports. The living simulation: …gallery import.' (the mark ends the line) |

#### Rows and cures (selling.js gains two rows, one row's words widened)
| row | site | cure | arms |
|---|---|---|---|
| 40 | landing third stop: the caption 'Turns on when you do…' | withheld with See Cartographer (D1) | closed, Realm opened, all opened |
| 30b | save meter, Cartographer: ' · the living world is unlocked.' | withheld while D1 is closed; 'Unlimited saves' stays | closed (×2), opened |
| 36 | PricingPage.jsx: subtitle ('…Then run the region for years.') and band2.serviceLine | marked at each line's end (D1) | closed, opened |
| 41 | closer Cartographer line | reordered; mark at the end, gold-400 | closed |
| walker | a call to `customContentMayDraw(` counts as asking, in both rules; `src/lib/customContentDraw.js` exempt by name | — | M-27 |
Noticed, not cured (PricingBands.jsx FAQ, same page): 'Canceling stops the living simulation service…' says the simulation runs. The chair rules.

#### Plants (each red, each restored, sha256 checked)
| plant | fault | red |
|---|---|---|
| M-25 | light ground back to gold-800 | mark 1 |
| M-26 | dark ground back to gold-500 | mark 1, sites 1 |
| M-27 | fixture file in src/lib calling the helper, in no table | walker 1 |
| M-28 | meter clause never withheld | sites 1 |
| M-29 | meter clause withheld under custom content too | sites 1 (Realm-opened arm) |
| M-30 | third-stop caption not withheld | sites 1 |
| M-31 / M-32 | subtitle / service line unmarked | row 36: 1 each |
| M-33 | closer order reverted | sites 1 |
| M-34 | chronicle split back to lower case | sites 4 |

#### Gates
- Mine (7 files, incl. DOORS 3's three re-casts): 54 of 54, CONFIRMED twice. Push hook (type ratchet, domain strict, lint) green at b74e08b0c, CONFIRMED.
- NOT RUN (stopped by the pause): tests/components, tests/ui, tests/copy, tests/design (after), tests/lint, tests/security, the seo/prerender/meta-shell/sitemap files, tests/store/phantomQuota, the size gate. No first-paint figures yet. Expected to move: the eager tokens gain one `color` key and one export (PLAUSIBLE, not measured).
- No new re-casts were needed in the files run.

#### Pictures — `pictures/marks/` (replaced; JPEG, all under 300 KB)
pricing-subtitle, tier-cards, comparison-rows, task-menu, visitor-teaser at 1440 and 390; landing-third-stop and closer-strip at 1440. At 390 the landing's below-fold is not rendered. The Cartographer save meter can't be reached as a visitor; its arms in `tests/components/sellingDoors.test.jsx` prove it.

#### LEFT, and how to resume
1. Part 9, each whole, to its own file: `sh scripts/gate-tail.sh npx vitest run tests/components` (then tests/ui, tests/copy, tests/design, tests/lint, tests/security, `tests/lib/seo.test.js tests/lib/seoCompendium.test.js tests/build/metaShell.test.js tests/build/prerenderRoutes.test.js tests/build/sitemap.test.js`, `tests/store/phantomQuota.test.js`); `npm run build` then `VERIFY_DIST=1 npx vitest run tests/build/vendorPdfLazy.test.js` for the three first-paint figures against DOORS 3's tip (raw 1,219,669 · gzip 390,234 · brotli 327,052). A red is this seat's if it names a file of the build commit.
2. The chair's ruling on the FAQ sentence (above).

## DOORS 16 (seat of the seventeenth chair): the FAQ's answer on cancelling, the mark's measuring tool committed, the small suites
- Seat: DOORS 16, builder of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3); start file `docs/chair/2026-12-08/seventeenth/prompts/START-DOORS-16.txt` on the record at a55d814327.
- Branch: `lane/doors-cures-2026-12-06`
- STATE: base HEAD `9383e70c8cb3ba4c25249da252f0e666e95bfe42` (DOORS 12's last commit, held at start). Opened 2026-12-08 15:35 UTC.
- Plants: numbered on from M-34 (M-35, ...).

### Part 1, the FAQ's answer on cancelling (T-4 (d) as corrected; class W) — BUILT (2026-12-08 15:59 UTC)
- MEASURED FIRST: the answer is one string in `src/copy/pricingPage.js` `band5.items[0].a`, its two figures (`{freeSaves}`, `{retentionMonths}`) filled by `PricingFaq` in `src/components/pricing/PricingBands.jsx`, rendered as one `<p>` inside a `<details>`. NO SECOND ROAD: no FAQPage or other structured data anywhere in `src/` or `scripts/`; `scripts/prerender-routes.mjs` writes each route's title, description, canonical, JSON-LD and a noscript summary from `seo.js`, never the page body; no search index carries the sentence (`grep` of the sentence over `src scripts public tests index.html`: one hit, the copy). No test read the answer's words before this part (`tests/ui/pricingPageBands.test.jsx` pins only RETENTION_MONTHS against migration 023).
- THE CURE: `CLOSED_FAQ_SENTENCES` (exported, keyed by the sentence's own words, door `realm`) and `faqAnswerShown` in `PricingBands.jsx`: while any of a sentence's doors is closed it is cut, with the space before it, before the figures are filled. NO WORD CHANGES; no mark; `src/copy/pricingPage.js` untouched. Row added to `tests/helpers/doorSites/selling.js` (PricingBands.jsx, `realm`, `withheld`).
- Old beside new, as a visitor reads it while the Realm is closed: OLD "…then they are removed. Canceling stops the living simulation service, never your ownership of what you exported." NEW "…then they are removed." (the owner's to veto; RULED-4 PR5 replaces this when applied).
- PROOFS, `tests/components/sellingDoors.test.jsx`, four arms: the key follows the copy (today's answer word for word, the key's door); every door closed (the sentence absent, the rest exact, the other four answers exact, no mark); the Realm opened with the others closed (byte for byte today's); every door opened (byte for byte today's). RED FIRST on 9383e70c8 (CONFIRMED): 2 red (the key arm, the closed arm), both opened arms green.

| plant | fault | red (CONFIRMED, restored by sha256) |
|---|---|---|
| M-35 | the sentence never withheld | 1 (every door closed) |
| M-36 | the sentence withheld with every door open | 2 (Realm opened; every door opened) |
| M-37 | the sentence keyed to custom content, not the Realm | 2 (the key arm; Realm opened) |

- Readers of the changed files, run by name (17 files): 150 of 151 green; the one red was `tests/lint/negativeAssertionAnchor.walker.test.js`, naming this lane's new negative (line 152) and DOORS 12's (line 216, the meter's `living world`) in `sellingDoors.test.jsx`, and three in DOORS 1's `tests/components/doorMounts.walker.test.js` (lines 111, 112, 124; from 819b47fe65, the base's, laid in part 3). CURED for this lane's two: each now goes through `expectAbsentWithAnchor` with a live sibling ('then they are removed.'; 'Unlimited saves'). After: sellingDoors 23/23, doorSites walker green, the anchor walker red ONLY on doorMounts (CONFIRMED).
- Files read for this part: `tests/components/copyRawKeyRender.test.jsx tests/components/doorSites.walker.test.js tests/components/founderPurchasePathAbsent.test.jsx tests/components/invitationOnlyTiers.census.test.jsx tests/components/launchLock.pricing.test.jsx tests/components/publicChromeFloor.census.test.js tests/components/referralFunnelTelemetry.test.jsx tests/components/sellingDoors.test.jsx tests/components/sellingDoorsPricingPage.test.jsx tests/config/entitlementLadder.enforcement.test.js tests/lint/launchPillHostWrap.walker.test.js tests/lint/premiumGateSingleSource.test.js tests/store/campaignRuntimeRouteGate.test.js tests/ui/pricingPageBands.test.jsx tests/ui/pricingPageHydrationGate.test.jsx tests/ui/pricingPageVariant.test.jsx tests/lint/negativeAssertionAnchor.walker.test.js` (`tests/design/contrast.test.js` and `deepCraftKillList.test.js` also read PricingBands: run with `tests/design` in part 3).
- Pushed 46dc326099 (hook green: type ratchet, domain strict, lint).

### Part 2, the mark's measuring tool — COMMITTED, RUN (2026-12-08 16:06 UTC)
- `tools/markContrast.mjs` beside this file (with `tools/ladderHarness.jsx`). For every `[data-under-development-mark]` on the pages the sites table's 'marked' rows name (/, /pricing, /create; the dossier ladder), at 1440 x 900 and 390 x 844, scale 1: the WCAG contrast between the mark's computed colour and every pixel of its box photographed with its text made transparent; median and 5th percentile. Visitor pages on `vite preview` of a fresh build; the ladder, which a visitor cannot open while purchases are locked, mounted by the harness on the vite dev server (as DOORS 12 did). `/create`'s teaser shows only to a visitor at the day's cap, so the tool seeds `sf.anon.gens` (one full, two re-rolls) before load. Coverage guard: exit 2 if a 'marked' row's file maps to no page, or a page has no mark at 1440. `--compare` pairs each mark with DOORS 12's row (width, page, words; then order) and names any move over 0.1.
- THE COMMAND (from the repository root):
  `npm run build && (npx vite preview --port 4173 --strictPort &) && (npx vite --port 5173 --strictPort &)` then
  `node docs/chair/2026-12-05/sixteenth/doors/tools/markContrast.mjs --preview http://localhost:4173 --dev http://localhost:5173 --compare docs/chair/2026-12-05/sixteenth/doors/STATE-3.md --json <out> --chromium /opt/pw-browsers/chromium` (`--chromium` because the repository's pinned Playwright finds no browser of its own in these containers).
- RUN ON 46dc326099 + this tool (CONFIRMED, exit 0): 35 marks (17 at 1440, 16 at 390; the landing's below-fold is not rendered at 390, as DOORS 12 found). EVERY SITE AT 4.5 TO 1 OR BETTER AT p5; the worst, Map chains at 1440, 4.52 (DOORS 12: 4.53). AGAINST DOORS 12: 35 of 35 paired, every median and p5 within 0.1 and every colour the same; NO FIGURE NAMED. The largest moves: the ladder 7.89 -> 7.94 (+0.05), several 0.01 to 0.02.

| width | page | mark beside | colour | median | p5 |
|---|---|---|---|---|---|
| 1440 | /pricing | Generate a town in seconds. Then run the reg | #5C461B | 6.29 | 6.23 |
| 1440 | /pricing | Generate a town in seconds, then run the reg | #5C461B | 4.99 | 4.87 |
| 1440 | /pricing | Advance time and the region runs for years | #5C461B | 5.00 | 4.88 |
| 1440 | /pricing | The self-ending war layer: sieges, coalition | #5C461B | 5.00 | 4.93 |
| 1440 | /pricing | The living pantheon: deities contest convert | #5C461B | 5.00 | 4.88 |
| 1440 | /pricing | A chronicle that writes itself | #5C461B | 5.06 | 5.00 |
| 1440 | /pricing | Custom content | #5C461B | 5.05 | 4.94 |
| 1440 | /pricing | Cartographer is a service, not a feature key | #5C461B | 4.87 | 4.63 |
| 1440 | /pricing | Compile homebrew content | #5C461B | 8.23 | 8.23 |
| 1440 | /pricing | Construct a realm from intent | #5C461B | 8.23 | 8.23 |
| 1440 | /pricing | Custom gods, guilds, and goods | #5C461B | 4.82 | 4.57 |
| 1440 | /pricing | The living Realm (advance time, neighbours) | #5C461B | 4.83 | 4.63 |
| 1440 | /pricing | Map chains | #5C461B | 4.66 | 4.52 |
| 1440 | /create | · Advance time and run the region for years | #5C461B | 7.67 | 7.67 |
| 1440 | /create | · The self-ending war layer + the living pan | #5C461B | 7.60 | 7.60 |
| 1440 | ladder | Unlimited PDFs of every settlement you save, | #5C461B | 7.94 | 7.94 |
| 1440 | / | (waypoint) | #5C461B | 7.16 | 6.91 |
| 1440 | / | (under the heading) | #5C461B | 8.47 | 8.40 |
| 1440 | / | Unlimited saves and unlimited exports. The l | #D9B566 | 4.84 | 4.69 |
| 390 | /pricing | Generate a town in seconds. Then run the reg | #5C461B | 6.48 | 6.41 |
| 390 | /pricing | Generate a town in seconds, then run the reg | #5C461B | 5.16 | 5.10 |
| 390 | /pricing | Advance time and the region runs for years | #5C461B | 5.14 | 4.99 |
| 390 | /pricing | The self-ending war layer: sieges, coalition | #5C461B | 5.17 | 5.10 |
| 390 | /pricing | The living pantheon: deities contest convert | #5C461B | 5.16 | 5.10 |
| 390 | /pricing | A chronicle that writes itself | #5C461B | 5.14 | 5.04 |
| 390 | /pricing | Custom content | #5C461B | 5.16 | 5.10 |
| 390 | /pricing | Cartographer is a service, not a feature key | #5C461B | 5.09 | 4.97 |
| 390 | /pricing | Compile homebrew content | #5C461B | 8.23 | 8.23 |
| 390 | /pricing | Construct a realm from intent | #5C461B | 8.23 | 8.23 |
| 390 | /pricing | Custom gods, guilds, and goods | #5C461B | 5.09 | 4.97 |
| 390 | /pricing | The living Realm (advance time, neighbours) | #5C461B | 5.11 | 5.03 |
| 390 | /pricing | Map chains | #5C461B | 5.11 | 4.99 |
| 390 | /create | · Advance time and run the region for years | #5C461B | 7.62 | 7.60 |
| 390 | /create | · The self-ending war layer + the living pan | #5C461B | 7.60 | 7.54 |
| 390 | ladder | Unlimited PDFs of every settlement you save, | #5C461B | 7.94 | 7.94 |

- Pushed d455bffc57 (hook green).

### Part 3, the small suites DOORS 12 left — RUN (2026-12-08 16:10 to 16:13 UTC), each whole through `sh scripts/gate-tail.sh`, each to its own log, on d455bffc57
| suite | result | red laid on DOORS 3's base 1cdf61283b (red file alone, detached scratch worktree) | class |
|---|---|---|---|
| `tests/copy` (15 files) | 174 of 175; 1 red: `landingProseGrounding` › the realm body narrates the advance timeline ("uathach o'neill shields their people" not in the fixture) | the same arm, the same message | THE BASE'S |
| `tests/design` (18 files) | 242 of 243; 1 red: `deepCraftKillList` borderRadius 83 > 82 | the same, 83 > 82 | THE BASE'S (DOORS 1's door; the doors lane's seat cures it; not moved here) |
| `tests/lib/seo.test.js tests/lib/seoCompendium.test.js tests/build/metaShell.test.js tests/build/prerenderRoutes.test.js tests/build/sitemap.test.js` | 49 passed, 6 skipped, exit 0 | — | — |
| `tests/store/phantomQuota.test.js` | 7 of 7 | — | — |
| this lane's own files (`sellingDoors`, `sellingDoorsPricingPage`, `doorSites.walker`, `underDevelopmentMark`, and DOORS 3's three re-casts `launchLock.libraryHeaderLanding`, `saveQuotaMeter`, `welcomeJourney`) | 58 of 58 | — | — |
| (from part 1) `tests/lint/negativeAssertionAnchor.walker.test.js` | red only on `tests/components/doorMounts.walker.test.js` (3 sites) | the same 3 sites | THE BASE'S (DOORS 1's file, 819b47fe65) |
- `tests/design/contrast.test.js` (reads PricingBands.jsx) is green inside the `tests/design` run.
- NOT RUN, by T-2 and COMMON-SEVENTEENTH point 2: `tests/components`, `tests/ui`, `tests/lint`, `tests/security` whole, the first-paint figures: the joiner's, on the joined tree.

### DOORS 16 BUILT d455bffc57 (this record commit on top)
- Built: part 1 (the FAQ sentence withheld while the Realm is closed, M-35 to M-37), part 2 (the tool, run: every site at 4.5 or better at p5, none moved over 0.1), part 3 (every small suite run; three reds, each the base's).
- Words: no new words; one sentence withheld (old beside new in part 1), the owner's to veto; RULED-4 PR5 replaces it when applied.
- Left to others: the base's three reds above (the doors lane's seat: the kill list; landingProseGrounding and doorMounts' anchors: unowned here); the pictures and the joined tree's contrast run with `tools/markContrast.mjs` (T-6 amended).
