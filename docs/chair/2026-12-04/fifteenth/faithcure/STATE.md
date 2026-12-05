# FAITH-CURE: STATE (the fifteenth chair's builder seat; branch `lane/faith-cure-2026-12-04`)

**Base:** `cead7ba52565ca7926de1a5db6048ce2598b109e` (`lane/close-2026-12-02`). Hours from `date -u`.
**Started:** 2026-12-04 18:09 UTC. **This state:** 2026-12-04 18:50 UTC.

## AR-8: another culture's worship words printed as the town's own (built; commit named in the report `FAITHCURE AR-8 <sha>`)

### Measure (CONFIRMED, before any edit)
- DS-FTH-4: 26 variants, **8** carry a tabled or named worship word (church 6, pulpit 2, crusaders 2; some lines carry two).
- The faith.* headings and labels the PDF and the Faith tab print: **1** (`StateProse.jsx :: PRINT_KICKER['faith.templeGround']`,
  "The church and the town's other powers"). The Faith tab prints no heading for this position (SCREEN_KICKER has none).
  DS-FTH-1/2/3: 0. The Faith panel (`FaithSection.jsx`, `faithReading.js`): 0 beyond 127's own ruled words ("chapel" is a
  DM's own house name, 127's ruling).
- Outside the faith walk, not cured, named: DS-WAR-3 v2 (War tab, `war.dormantNote`) "…no muster lists and no parish books…".
- TABLE-127 does not table "pulpit" or "crusade/crusader"; they are cured here because the ruling names them.

### Mechanism (one line)
The culture-neutral wording for every town, in the content document, projected through its door: 127's own mechanism IS a
neutral word in a culture-blind fallback (cultures' own rows keep their words), and DS-FTH-4 is a culture-blind pool with no
culture row, so the two are the same thing here; no new machinery.

### Every changed wording, old -> new (for the owner's veto)
| where | old | new |
|---|---|---|
| DS-FTH-4 crusaderSynthesis v1 | In {settlement} the church has the garrison at its side: soldiers keep the feast days, priests stand at the musters, and an offence against the faith is answered by armed men who call themselves crusaders. | In {settlement} the temple has the garrison at its side: soldiers keep the feast days, priests stand at the musters, and an offence against the faith is answered by armed men sworn to defend it. |
| DS-FTH-4 crusaderSynthesis v2 | Soldiers in {settlement} keep the faith's feast days like crusaders, and the priests' word carries the weight of the garrison behind it. | Soldiers in {settlement} keep the faith's feast days as if under holy vows, and the priests' word carries the weight of the garrison behind it. |
| DS-FTH-4 heresySuppression: hunted v1 | The church in {settlement} hunts heresy openly: anyone suspected of working magic against the faith is denounced from the pulpit and handed to the authorities. | The temple in {settlement} hunts heresy openly: anyone suspected of working magic against the faith is denounced at the rites and handed to the authorities. |
| DS-FTH-4 heresySuppression: hunted v2 | The church in {settlement} watches for heresy: … | The temple in {settlement} watches for heresy: … (rest unchanged) |
| DS-FTH-4 heresySuppression: preached v1 | The church in {settlement} preaches that magic is heresy … | The temple in {settlement} preaches that magic is heresy … (rest unchanged) |
| DS-FTH-4 heresySuppression: preached v2 | Magic is called heresy from {settlement}'s pulpit, and … | Magic is called heresy at {settlement}'s rites, and … (rest unchanged) |
| DS-FTH-4 religiousFraud v2 | … The church and the town's thieves share what their faith pays. | … The temple and the town's thieves share what their faith pays. |
| DS-FTH-4 mageTheocracy v1 | … the church blesses the mages' work, … | … the temple blesses the mages' work, … |
| PDF kicker `faith.templeGround` | The church and the town's other powers | The faith and the town's other powers |

Each line presumes exactly what it presumed before (the presumed-things walker: same thing, same variant, 10 rows out, 10 in).
The eight in-place corrections pass the projection's numbering guard through eight `WORD_CORRECTIONS` rows (ruling
'FAITHCURE-AR8, the fifteenth chair, 2026-12-04'); no number moved.

### Guard (CONFIRMED by run)
`tests/components/cultureTrueGrid.shared.mjs` + its owner and players tests: arm B widened by (1) the acceptance read's two
towns (accb-1204-w3-4 Becanha, accb-1204-w3-5 Uaymhuacan; city, mesoamerican, magicExists false, the store's random sliders),
(2) the draft PDF's state-prose chapters (kickers and paragraphs, `printLinesOf` over `StateProse`), (3) every DS-FTH-4
variant in every grid culture; the faith views judged with the frozen list plus pulpit and crusade. No allowance row added
(ceiling 17 unchanged).
- RED on the base wording: owner 3 failed / 25 passed (Becanha's Faith line; the PDF heading and line on both towns; the pool
  8 lines × 11 cultures = 88). Players: green on base and tip (the players' page prints no DS-FTH-4 line for these towns).
- GREEN after: owner 28/28, players 28/28, sex arm green.
- MUTANTS: the old hunted v1 restored in the leaf and the old heading restored: owner reds 3 (pool in all 11 cultures,
  Becanha's Faith line, the heading on both towns); restored, green.
- THE SCOPE CUT, measured: a whole-page judge on the two new towns and pulpit on the whole census grid red three lines in
  files outside this cure (sent to the chair by name): power/conflictIssues.js "A preacher has named three traders from the
  pulpit…" (dp-town-0); data/historyData.js "…or a cathedral raised from local quarry stone." (Becanha); power/
  governanceNarrative.js "The priest has summoned someone before the church court." (Uaymhuacan). So the new rows are judged
  on their faith views only, and the census rows' other views by the frozen list as before.

### Proof (CONFIRMED by run)
- Becanha: before "The church in Becanha hunts heresy openly: … denounced from the pulpit …" under "The church and the town's
  other powers"; after "The temple in Becanha hunts heresy openly: … denounced at the rites …" under "The faith and the
  town's other powers" (Faith tab and PDF, the owner grid's render). Uaymhuacan: its line ("Anyone at Uaymhuacan suspected …
  named aloud and shunned.") was already neutral; its PDF heading moves the same.
- 600 births at product defaults (village to metropolis × 11 cultures, random sliders) + 600 with religion 70–95 / magic
  5–35: the temple-ground line prints in 73 and 229 towns, all 11 cultures; a tabled or named worship word in it: base 51 and
  128, tip **0** and **0**; births moved **0** of 1,200 (record hashes byte-equal).

### Stored figures and tests this moves (NAMED, NOT refreshed)
- `tests/lint/presumedThings.widened.register.json` (a register with its own door; I believe CLOSE 2's file): 10 stale, 10
  fresh, one to one, same thing, same variant: crus v1 temple+clergy dac7d42ed1149cee -> bbacb40112e0a509; crus v2 clergy
  514c8db34d435d7a -> e7f65489b189c832; hunted v1 temple 248f68a589794067 -> 0660a634f443974c; hunted v2 temple
  009f169bc17f7ef9 -> f9cb8e0301c8bc62; preached v1 temple+clergy 3d28361f7d0de22b -> a8304ef3e8fbf8cd; fraud v2 temple
  9622b65942cafccb -> 731d4c6cd7457ca2; mage v1 temple+clergy d11364183b413885 -> 9d2f957cbc75434f. Reds
  `tests/lint/presumedThings.walker.test.js` (2 tests) until re-keyed by its door.
- `tests/domain/bar3CorpusGuards.test.js`: 1 test ("batch 2 · DS-FTH-4::FLAG: crusaderSynthesis v1") pins the old words
  `now: /the church has the garrison at its side/`; its meaning ("the garrison at its side", not "act as one") holds. Listed,
  not edited.
- `scripts/.prose-byte-baseline.json`: warFaith.generated.js raw 181,996 -> 181,986 (−10 B); gzip inside its band. The test
  `tests/lint/proseCorpusBytes.test.js` is red on the base already (6 raw rows, 4 gzip rows), and identically at the tip
  save warFaith's figure.
- Red on the base and unchanged at the tip (not mine): `tests/data/dossierStateProseProjection.contract.test.js` (2: variant
  count 3182 vs 3192, identical messages), `tests/property/dossierProseManifest.test.js` (3: the drift corpus, identical 1,050
  rows; DS-FTH-4 fires on no town of that corpus).
- The generator's golden capture, the lit manifest: no birth moves (0 of 1,200), so nothing there moves from AR-8.

## AR-13c: the seat's holder is not told on its own card that it has little say (built; its own commit)

- Ruled 19:57 UTC; my STOP (the "Still ahead of…" opener) ruled (c) at 21:22 UTC.
- Built (claimStanding.js's final-record pass, the AR-13 holder by `rulingChainOf`'s own condition): nine whole "little
  say" lines by their own constants (LEADING_LOCAL_MERCHANTS, MERCHANTS_AT_MARGINS, militaryForceLine's
  MERCHANTS_OF_LITTLE_WEIGHT_LARGE, CRAFT_AT_MARGINS, LESSER_LANDED, the feudal rung's Minor and Suppressed lines hoisted to
  NOBLE_AT_MARGINS / NOBLE_RESIDUAL with the words unchanged, CLERGY_AT_MARGINS, CLERGY_WITH_WEIGHT's "holds no office in
  the hall", and powerSiblings' market-day traders) are withheld on the holder's own card; (c): the noble rank note
  `NOBLE_STILL_AHEAD` ("Still ahead of merchant interests in real influence, for now. They know the gap is narrowing and are
  arranging marriages accordingly.", one unit of two sentences, moved unchanged from factionStanding.js, which now reads the
  constant) goes with the line it directly follows. CLAIM_RUNGS and rulingStructure's base lines: what a birth draws is
  untouched.
- Proof (CONFIRMED, against 44ae1dda5): holder cards with a little-say line 42 -> 0 (create) and 36 -> 0 (arcane); births
  moved exactly those 78, 0 others; in the 78 every byte outside the holder's card is unchanged (so every non-holder keeps
  both lines); no card empty; all 78 keep their seat-holder standing line; none opens on a connective. The rank note stands
  on a holder card WITHOUT a withheld line before it in 22 (create) and 18 (arcane) towns, and stays there, as ruled (the
  chair expected 0: the figure is not 0).
- The two cards, final text: create-287 (Royal Authority's noble holder): "They govern through the Royal Authority, and what
  it orders is their order." arcane-417 (Feudal Appointee's noble holder): "The steward runs things day to day; the
  household gives the steward the right to. When a petitioner finds one of them more willing than the other, the line
  between them blurs. They govern through the Feudal Appointee, and what it orders is their order."
- Pins RE-PICKED BY MEANING: claimRungReadsRoster.test.js (r2r-town-9's Merchant Guilds hold the seat -> r2r-town-25, the
  first town of the same census whose leading merchants do not); standingAgainstFigure.test.js (b) (rw3-metropolis-calm-9's
  rival holds the seat and its anchor is a withheld line; measured: with its fault planted, `const host = null;` in
  rosterText.js, that arm stayed GREEN at 44ae1dda5 -> rw3-city-calm-11's The Merchant Bloc, a non-holder rival of Craft
  Guilds, where the same fault reds it).
- Guard: tests/generators/littleSayNotOnHolder.test.js: red on 44ae1dda5 (2 of 2), green after; the mutant (the little-say
  lines dropped from the withholding) reds 2.
- FOLLOW-UP (its own commit): 4b8e6bb0c selected the market-day line by `/come on market days/`, which the fact-layers
  walker's READERS arm reads as a matcher on `market` (a shrink-only register row it may not grow); it now selects the
  siblings' one little-say line by its own clause ('carry little weight'): the same line, behaviour and figures unchanged.

## AR-8c: every pool of the war-and-faith document walked (built; its own commit)

- Measure (CONFIRMED): all 9 blocks, 455 variants (DS-WAR-1..5, DS-FTH-1..4), for the frozen list plus pulpit, crusade /
  crusader, parish, church, cathedral: ONE line, DS-WAR-3 v2 (the War tab's dormant note).
- Changed wording (for the owner's veto list): DS-WAR-3 v2 "{settlement} keeps no muster lists and no parish books: it is
  fighting no one, and faith is a private matter here." -> "{settlement} keeps no muster lists and no rolls of the
  faithful: it is fighting no one, and faith is a private matter here." Through the door (one WORD_CORRECTIONS row,
  'FAITHCURE-AR8c'); no number moved; the presumed-things door unchanged (the old line was never banked; the new presumes
  nothing).
- Guard: arm B's pool arm now judges every DS-WAR-* and DS-FTH-* variant in every grid culture
  (`cultureTrueGrid.shared.mjs :: warFaithDeskVariants`), and the faith views widen to the War tab (`World/War`, walked) and
  the PDF's war chapter. Red on the AR-8b leaf (the line, in all 11 cultures), green after: owner 28/28, players 28/28.
- Stored figures: warFaith.generated.js raw 182,088 -> 182,097 (+9 B); the projection contract's reds identical to the base.
- The three generator lines outside the document (conflictIssues.js "…from the pulpit…", historyData.js "…a cathedral
  raised…", governanceNarrative.js "…before the church court.") are 127c's named residue, by the chair's ruling of 18:54 UTC:
  NOT cured.

## THE BAR3 QUOTATION (its own commit; the chair's ruling D (ii), 18:54 UTC)

tests/domain/bar3CorpusGuards.test.js, batch 2 · DS-FTH-4 crusaderSynthesis v1: the quoted words `now: /the church has the
garrison at its side/` follow the line as AR-8 re-worded it: `/the temple has the garrison at its side/`. The test's logic
untouched; green.

## THE 10 -> 10 RE-KEY FOR CLOSE 2 (tests/lint/presumedThings.widened.register.json; to apply at the join)

Each stale row (old key) is replaced by one row with the SAME file, thing and reason, its literal and key the new line's
(`node scripts/presumed-things-door.mjs --check` at this tip prints exactly these 10 fresh and 10 stale, nothing else).

| file | thing | reason (unchanged) | old key | new key | new text (the walker's 120-character literal, as the door prints it) |
|---|---|---|---|---|---|
| src/data/dossierStateProse/warFaith.generated.js | temple | after-base: close-true | dac7d42ed1149cee | bbacb40112e0a509 | In {settlement} the temple has the garrison at its side: soldiers keep the feast days, priests stand at the musters, and |
| src/data/dossierStateProse/warFaith.generated.js | clergy | after-base: close-true | dac7d42ed1149cee | bbacb40112e0a509 | In {settlement} the temple has the garrison at its side: soldiers keep the feast days, priests stand at the musters, and |
| src/data/dossierStateProse/warFaith.generated.js | clergy | family | 514c8db34d435d7a | e7f65489b189c832 | Soldiers in {settlement} keep the faith's feast days as if under holy vows, and the priests' word carries the weight of  |
| src/data/dossierStateProse/warFaith.generated.js | temple | after-base: close-true | 248f68a589794067 | 0660a634f443974c | The temple in {settlement} hunts heresy openly: anyone suspected of working magic against the faith is denounced at the  |
| src/data/dossierStateProse/warFaith.generated.js | temple | implied | 009f169bc17f7ef9 | f9cb8e0301c8bc62 | The temple in {settlement} watches for heresy: a charm sold in the street or a spell worked behind a shutter can bring a |
| src/data/dossierStateProse/warFaith.generated.js | temple | implied | 3d28361f7d0de22b | a8304ef3e8fbf8cd | The temple in {settlement} preaches that magic is heresy against the faith, and a newcomer seen working a spell will be  |
| src/data/dossierStateProse/warFaith.generated.js | clergy | family | 3d28361f7d0de22b | a8304ef3e8fbf8cd | The temple in {settlement} preaches that magic is heresy against the faith, and a newcomer seen working a spell will be  |
| src/data/dossierStateProse/warFaith.generated.js | temple | implied | 9622b65942cafccb | 731d4c6cd7457ca2 | Folk in {settlement} pay for blessings and relics they half suspect are a fraud. The temple and the town's thieves share |
| src/data/dossierStateProse/warFaith.generated.js | temple | implied | d11364183b413885 | 9d2f957cbc75434f | Priests and mages in {settlement} share authority: the temple blesses the mages' work, and the mages' learning serves th |
| src/data/dossierStateProse/warFaith.generated.js | clergy | family | d11364183b413885 | 9d2f957cbc75434f | Priests and mages in {settlement} share authority: the temple blesses the mages' work, and the mages' learning serves th |

## AR-8b: DS-FTH-4 states no worked magic in a town without magic (built; its own commit)

- Classing (CONFIRMED, every DS-FTH-4 variant): STATES MAGIC WORKED, gated with the `magic` atom on the line: hunted v2
  ("…a spell worked behind a shutter…"), hunted v4 ("A charm worked in the open…"), preached v1 ("…a newcomer seen working
  a spell…"), preached v2 ("…who know a charm or two…"), preached v3 ("…a neighbour who works it…"), preached v4 ("…look away
  from anyone who does it"), mageTheocracy v1 ("…blesses the mages' work…"), mageTheocracy v2 ("…rites use spellcraft…").
  SUSPICION ONLY, kept: hunted v1, v3, v5; preached v5. NEITHER: the other 14. No band is left empty; 'preached' under
  magic off keeps ONE line (v5, "A newcomer … soon hears that the faithful count magic a heresy…"): 400 of 400 draws are it.
  mageTheocracy's flag already needs a magic priority of 68+, so its gate moves no town.
- Words unchanged; marks only (`colour` replaced by `magic` on the three colour lines that state it). No register row.
- Proof (400 draws per band, Becanha's record): magic off, worked lines 154 -> 0 (hunted), 328 -> 0 (preached); the draws
  that changed are exactly those (246 and 72 of 400 identical); magic on, 400 / 400 identical at both bands.
- Guard: `tests/domain/faithGroundMagicGate.test.js`: red on the AR-8 leaf (3 of 6), green on the cure (6 of 6); mutant
  (hunted v4's `magic` mark removed) reds 2.
- Siblings DS-FTH-1/2/3: no line states magic; nothing to list.
- RULED (the chair, 19:03 UTC): the single voice at 'preached' under magic off (v5) is acceptable for this release; a
  second suspicion-only line there goes to THE LIST AFTER DEPLOY.
- Stored figures: warFaith.generated.js raw 181,986 -> 182,088 (+102 B; against the committed baseline 180,478, as named
  above); the presumed-things door's move is unchanged from AR-8 (10 / 10); the projection contract's two reds identical to
  the base; bar3CorpusGuards the same one pin as AR-8.

## AR-10: the headline no longer calls the heresy danger past where the faith hunts it now (built; its own commit)

- Measure (CONFIRMED): pairs 0 of 600 at the product's defaults (random sliders, 4 tiers x 11 cultures), 6 of 600 with
  religion 70-95 / magic 5-35. Order of birth: the headline is drawn in generateCoherence (substream
  'historical-character') with factsOf(settlement); the heresy flag is set at the economy step, earlier, and never rewritten.
- Built, as granted (the chair's 18:23, 19:20 and 20:13 UTC rulings): the atom `heresy: hunted` (factVocabulary.js, keyed,
  the hunted band only), its home `factsOf.heresy` (only `heresyStance.js :: heresyStanceOf`), the row
  POLITICAL_FLAVOR.religious_heavy[6] `colour: true` -> `excludes: ['heresy: hunted']` (words unchanged), and its three
  followers: factLayers.js LEAVES `heresy: home('heresy', 4, ['economicState.safetyProfile'])` (layer 4: the safety profile
  is a layer-3 stratum), the census ledger docs/census/declarations/POLITICAL_FLAVOR.json religious_heavy[6] (excludes
  ['heresy: hunted'], colour false), census2fColour.test.js FLAVOR_COLOUR religious_heavy [1,3,4,5,6] -> [1,3,4,5] (the
  BAR5-THINGS / TAIL-HISTORY precedent). factLayers.register.json UNCHANGED; the walker 15/15 green.
- Proof (CONFIRMED, against the committed AR-13 tip): pairs 6 -> 0 and 0 -> 0; births moved exactly the 6 pair births,
  0 others (1,200). Becanha re-rendered with ACCEPT A's tools (Create config at city, mesoamerican, magic off): the
  wariness headline 2 -> 0 on the owner's page and 2 -> 0 on the players' page (Summary and History), 4 lines each, its
  place taken by the religious row "Visitors sometimes ask why…"; the Faith line unchanged.
- Guard: tests/generators/politicalFlavorHeresyHunted.test.js: red on the AR-13 tip (3 of 4), green after; the mutant
  (the exclusion back to colour) reds 2.
- NOTE for the list: the drawn row's "The Heresy Trials is the explanation" reads a plural event name with "is" (a
  number-agreement line of the existing row, not touched).

## AR-10c: NOT BUILT (measured; reported)

- The occupation branch "The {event} ended, but the habits of occupation never fully left…" is one of THREE branches of the
  closure POLITICAL_FLAVOR.catastrophic[0] (disaster / occupation / else), not one declared line. `crisis: occupied` exists,
  but a declaration on the row refuses all three branches under an occupation.
- Measured (1,200 births: ACCEPT A's Create config across six tiers, and the same with `occupied` forced): the occupation
  branch beside a live occupation 0 and 0; the row's OTHER branches under an occupation 1 and 32, the towns a row-level
  exclusion would move without carrying the pair. Needed to cure it narrowly: a per-branch declaration channel (CENSUS-2g's
  "wave 2"), or splitting the row (CENSUS-2g measured a split as moving 166 of 1,000 births by the modulus: refused then).

## AR-15: no "no healer" line where the Defense tab prints care (built; its own commit)

- Measure (CONFIRMED, 600 births, ACCEPT A's Create config across six tiers): H2/H3/H7/H8/H9 beside a Medical Readiness
  other than None: 6, all "Clergy care" (H2 2, H3 1, H7 1, H8 2). Why the exclusion missed: `sick care` read a sick house by
  name or a resident service flagged tendsSick; the readiness row's "Clergy care" read `defenseDisplay.js :: clergyHere`
  (a house of worship or senior cleric by the faith reading, or a priest ruler). (2) Readiness None beside a healing seller
  and an H line: 0.
- Built (granted 20:13 UTC): `clergyHere` moved UNCHANGED to `sickCare.js :: clergyCareOf`; `sickCareOf` reads it;
  defenseDisplay.js's clergyHere delegates to it (its body and its import only). factLayers.js LEAVES `sickCare` 2 -> 4,
  strata widened to config, npcs, powerStructure, stress (the faith reading and the ruler). The walker: "Tests 15 passed
  (15)"; factLayers.register.json UNCHANGED. Readers of `sick care`: the five H lines (daily life, display) and the
  coherence finder NOHEAL (`pageCensusFindings.js`, which fires where an H line prints beside sick care: 0 before, since the
  fact was false in the six, and 0 after, since the lines are withheld; its detail names "a sick house by name" where the
  care is clergy, a label of the finder's own, not touched). No leaf and no corpus pool reads it: no reader stranded below
  layer 4.
- Proof (CONFIRMED, against the AR-10 tip): the pairs 6 -> 0; printed outsider lines changed in exactly those 6 towns (each
  now H4, H5 or H6, true where care is basic and short); the fact flips true in 85 towns, and only those 6 print
  differently; births moved 0; the Medical Readiness bytes moved in 0 of 600; the fact and the readiness row now agree in
  600 of 600 (85 disagreed before). Lipotsy re-rendered (ACCEPT A's tools): "A visitor who falls sick here will find no
  healer to call on." 1 -> 0 on the owner's page, the players' page, the draft PDF and the canon PDF (one line each, now
  "Care for the sick is short here, and people know better than to fall ill."); "Clergy care" unchanged; the session 0.
- Guard: tests/domain/dailyLifeSickCareClergy.test.js: red on the AR-10 tip (2 of 4), green after; the mutant (the
  clergy arm dropped from sickCareOf) reds 2.

## AR-15b: no line of people who work magic HERE where Arcane Support finds none (built; its own commit)

- Measure (CONFIRMED, the same 600): G0 "Those who work magic here have more asked of them than they can give." beside
  "Arcane Support · None": 22. `magic reliance ≥ present` is not that reader (it holds in 71 towns with no practitioner).
- Built (granted 20:13 UTC): one atom `magic practitioner` (factVocabulary.js), home `factsOf.magicPractitioner` =
  `magicReliance.js :: magicPractitioners(record).length > 0` (the Arcane Support row's census); G0 `needs: ['magic',
  'magic practitioner']` (words unchanged); G1 kept (it presumes no one here). factLayers.js LEAVES
  `magicPractitioner: home('magicPractitioner', 4, ['institutions', 'npcs'])`; the register unchanged; the walker green.
- Proof (CONFIRMED, against the AR-15 tip): 22 -> 0; in all 22 G1 prints instead ("Magical help is hard to come by here,
  however much it is wanted.", true where magic works and no one here works it); printed lines changed in exactly those
  22; births moved 0. G0 still prints in 4 towns where a practitioner stands and the Arcane Support row is withdrawn (the
  defence's own tradition absent): its premise holds there. Kitatang re-rendered: G0 1 -> 0 on the owner's page, the
  players' page and both PDFs (now G1); "No arcane practitioners on the rolls" unchanged; the session 0.
- Guard: tests/domain/dailyLifeMagicPractitioner.test.js: red on the AR-15 tip (2 of 3), green after; the mutant (G0's
  need dropped) reds 2.

## AR-13: the power that holds the seat is not told it stands outside it (built; its own commit)

- Measure (CONFIRMED, before the cure): an advisory line on the card of the power the "Seat held by" row names: arcane pair
  10 of 600 (ACCEPT A's w1-town-1 config, Create defaults, across the six tiers) and 48 of 600 (magic 75-95, others random).
  Other categories carry a "marginal" line on the holder's card too (create 42, arcane 36: noble "at the margins" / "limited
  political reach", merchant "other powers set the course" / "little say", craft "carry little weight", clergy "at the
  margins"): those come from CLAIM_RUNGS (the label ladder) and rulingStructure's base lines, not the one condition: sent to
  the chair as a list, NOT cured.
- The cure: `claimStanding.js :: settleArcaneToPractitioners` (the final-record pass) first withholds both advisory lines
  and both practitioner-free twins on the card of the holder, read by the Power tab's own reader and condition
  (`powerStrata.js :: rulingChainOf`, owner: the faction whose name is not the governing power's). Read on the FINAL record,
  because the power step's holder (`seatHolderApartOf` on the roster alone) is not always the page's (measured:
  r2r-city-160, where the power step named Arcane Orders and the page names the Council; a first, power-step build stripped
  that NON-holder's twin and was replaced). No new sentence: the card opens on its seat-holder line.
- Proof (CONFIRMED): pairs 10 -> 0 and 48 -> 0; births moved exactly 10 and 48 (the pair births), 0 others. The twin
  stays on every non-holder: the r2r census (town/city/metropolis 0-199) prints it on 8 non-holders before and after, and
  on 10 holders before, 0 after. Novoichi re-rendered with ACCEPT A's own tools (owner, players, session): one line differs
  on each page (the holder's card), the session 0.
- Guard: `tests/generators/arcaneAdvisoryNotOnHolder.test.js` (Novoichi, both audiences name the same holder) and
  `tests/generators/arcaneAdvisoryReadsTheSeat.test.js` RE-PICKED BY MEANING: its three towns (r2r-town-1,
  r2s-under_siege-city-3, r2s-occupied-city-71) were towns where the twin sat on the HOLDER's card, now ruled out; they move
  to a HOLDER_SEAT arm held to "neither line", and the twin's pin moves to three towns where a NON-holder takes it
  (r2r-city-160, r2r-city-176, r2r-metropolis-103). Red on the base: 4; green after; the mutant (the withholding call
  removed) reds 4.
- Stored figures: births move (10 / 48 of 600); the golden master is already red on the line (525 of 525).

## AR-13b: the holder is said to sit in the form only where one of its members does (built; its own commit)

- Proposal accepted (the chair, 19:56 UTC): S1 "Mages govern…" stays (its head is of its kind in 97 of 97 arcane seats); S2
  cured; councils not refilled. Checked before the edit: factionDynamics.js, factionStanding.js, seatHolderLines.js and
  membership.js untouched on lane/page-cure-2026-12-04 (bc449d37b7), lane/pdf-cure-2026-12-04 (f07ded8fd9) and
  lane/headlines-2026-12-04 (3032ef30c8).
- Built: `seatHolderLines.js :: standingSaysSeated` (a predicate, not a list: the sameness walker reads an exported list
  of lines as a second pool) classes v2 "They sit in the {form} themselves…", v4 "They hold the {form}, and nothing it
  decides is decided without them." (a voice in every decision: the SITTING side) and v5 "They are the ones who sit in the
  {form}…". `factionDynamics.js :: seatHolderLineOf` takes `{ seated }`: the full pool is drawn by the same key as before;
  only a pick that claims sitting, where `seated` is false, re-resolves through the same key among v1 and v3.
  `factionStanding.js :: settleSeatHolderToRecord` (the final record) reads `seated`: one of the holder's members on the
  form's roster (`membersByRank`, the ruling three's reader). The vacant pools are untouched.
- Proof (CONFIRMED, against the AR-15b tip, 600 + 600 as AR-13): the towns that move are EXACTLY the "apart, not sitting,
  v2/v4/v5 drawn" set: create 24 (v2 7, v4 12, v5 5), arcane 19 (v2 8, v4 6, v5 5); every town where the holder sits keeps
  its byte (0 others). Moves: create v4->v1 5, v4->v3 7, v2->v3 4, v2->v1 3, v5->v1 2, v5->v3 3; arcane v2->v3 4, v2->v1 4,
  v4->v3 4, v4->v1 2, v5->v1 3, v5->v3 2. Novoichi re-rendered: "They are the ones who sit in the Arcane Council, and its
  word is theirs." -> "They govern through the Arcane Council, and what it orders is their order." on the owner's and the
  players' page (one line each); the session 0.
- FOR THE VETO LIST (no new words; pairs that can now differ per town): standing v2, v4 or v5 -> v1 "They hold the {form's}
  seat, and answer for what it does." or v3 "They govern through the {form}, and what it orders is their order."
- Guard: tests/generators/seat/standingSaysSeated.test.js: red on the base (3 of 3), green after; the mutant (the final
  pass always `seated: true`) reds 1 (Novoichi). seatHolderLines.test.js green.
- ALSO (a fault of mine, cured in its own commit 6cbac3590): AR-15's note on the sickCare row named the faith's houses in a
  string literal; factLayers.js is an admitted instrument of the presumed-things walker (exact count 3), and it read 5.

## THE LAST RUN (21:5x UTC, at the tip)

The 17 files of every unit's guard, the re-pointed pins, the two census tests, the three walkers and the layer map: green
but for the presumed-things walker's two arms, which are AR-8's named 10 -> 10 re-key (CLOSE 2 applies it at the join;
the table above).

## THE JOIN DEBTS (the chair, 00:57 UTC 2026-12-05; four commits on JOIN-1 240f365c6)

The branch: this seat may push only lane/faith-cure-2026-12-04, so it was fast-forwarded to JOIN-1 240f365c6 (the old tip
18d7cac1a is its ancestor) and the four commits sit on top; no force push.
- negativeAssertionAnchor: 4236ed9c4. dailyLifeMagicPractitioner.test.js and politicalFlavorHeresyHunted.test.js anchored
  (expectAbsentWithAnchor). Still red only on PDF-CURE's files: pdfCureChainVenture (2), pdfCureDefenseWatchRatio (1),
  pdfCureServicesVenture (1), pdfCureSnapshotThreatLabel (2).
- mutationCoverageManifest: b9b4abf9a. Four rationale rows (arcaneAdvisoryNotOnHolder, littleSayNotOnHolder,
  politicalFlavorHeresyHunted, seat/standingSaysSeated), each naming its mutant run. TOTALITY is still red only on
  pdfCureMentorElderFirst and headlinesStanding.walker.
- wiringCensusDeclared: 7628159147. The census re-taken by its door: 9/9 green.
- writerReach: 63cd7ae2c. The baseline re-frozen by its door (`--write`, shrink-only), the heresy flags' reach stated
  truly: 52/52 green.
- Nothing banked. Red at the join and not this seat's: proseComposed 20 against a ceiling of 19 (none in a DS-FTH or
  DS-WAR pool), the projection contract, dossierProseManifest.

## AR-28: a handler is not named where that person leads or sits in another criminal power of the town (built; its own commit)

The chair's ruling of 01:20 UTC 2026-12-05 on FAITH-CURE's STOP: YES to both questions (the test reads "another criminal
power of the town", in the tree or not; the same reader also governs the fronts and the ruling three).
- Measure (600 Create births at ACCEPT A's config, seeds ar28-create-<i>, and 600 with the criminal dial 80-95, seeds
  ar28-crime-<i>):
  - m1 (towns printing the tree, and with two or more powers in it): 185 and 58; 261 and 82.
  - m2 (towns where a handler leads or sits in another power of the tree): 8 (9 lines, all leaders) and 39 (86 lines:
    52 leaders, 34 members).
  - The other class (the handler leads a criminal power that has no agents, so is not in the tree): 1 and 7 towns.
- m3 (the root): the record is crossed at birth. allegiance.js :: handlerPoolOf's crim-house-face tail takes the faces of
  EVERY criminal house, the leader and members of a rival network included; assignHandlers deals them.
  patronage.js :: dmPowerViewOf printed the stored handler faithfully. NOT TOUCHED in this release; FOR AFTER THE DEPLOY,
  the birth root's counts are 9 towns at the defaults and 46 at the criminal dial (the stored handlers stay in the record).
- m4 (production beside it): the crossed handler's house "Backs" line names the OTHER power for 6 of 9 lines at the
  defaults and 51 of 86 at the criminal dial; both "led by" lines are true.
- THE TEST AS BUILT (sent to the chair as a surprise, veto open): "leads or sits in another INDEPENDENT criminal power of
  the town". A criminal GOVERNING power is set apart: read literally, the ruling also caught handlers who sit in their own
  network AND in a criminal seat (Nandahalli: "Thieves' Guild · handled by Dharmaraj Devdas", in the Guild and the
  Senate), 4 lines at the defaults and 13 at the criminal dial. Those lines are true; the ruled counts (8+1 and 39+7) are
  exactly the independent class.
- Built: allegiance.js :: handlerNameableOf (beside the allegiance's other readers; both print files already import the
  module, so no tuning register's dependents move). patronage.js :: dmPowerViewOf reads it for the ruling three's
  "through", the tree's "handled by" (a crossed handler's line is withheld with the agents beneath it; the power keeps
  its "led by" line) and the fronts' "handled by". npcComponents.jsx (the person card's DM "answers to …, through …")
  reads it after its own handler-of-the-house test. The owner's panel and the PDF chapter print the view unchanged. No
  word was added: a front prints its line to its guild; a "through"-less ruling-three row ends on its guild.
- The sweep of every site that prints a handler:
  - Through the reader: the DM tree, the fronts and the ruling three (the owner's page and the PDF), and the person
    card's DM line.
  - Named, NOT withheld: the agent's covert handler tie (relationships; its lines name no network) in 10 lines at the
    defaults and 98 at the criminal dial. Also the goal lines written at birth that name the handler (goalFamilies.js
    ALLEGIANCE cell; some also name the guild): 2 lines in 2 towns, and 20 lines in 15 towns.
  - Foundry and every public projection: the allegiance is covert (dropped), and npcs' goal and relationships are
    stripped (publicSafe.js). No players' surface prints a handler.
- VETO ROW: "a handler is not named where that person leads or sits in another (independent) criminal power of the town".
  - Defaults: 9 towns. Tree "handled by" lines 10 -> 0, fronts' "handled by" 8 -> 0 (8 towns), ruling three's "through"
    1 -> 0 (Vedavaram).
  - Criminal dial: 46 towns. Tree lines 97 -> 0, fronts 40 -> 0 (25 towns), ruling three 0.
  - A power left with no handler line: 1 (ar28-crime-442 Chrissolimani, The Underground: its "led by" line only).
  - The person card's line: 0 lines move in 1200 (its own handler-of-the-house test already withheld every independent
    cross).
- Proof (CONFIRMED by run):
  - After: 0 crossed handler lines at every print site, 600 + 600.
  - dmPowerViewOf's output moves in EXACTLY the 9 and 46 crossed towns and is byte-equal in the other 1145.
  - houseBacksShownOf is byte-equal in all 1200.
  - tests/components/handlerNotCrossed.test.jsx covers Uaxachuitz (accb-1204-w3-3), Breitenholz (ar28-create-268, the
    other class), Vedavaram (ar28-create-430, the ruling three) and Nandahalli (ar28-create-239, kept), the owner's page
    and the PDF twin, the reader, and a synthetic person card. Red at 63cd7ae2c: 7 of 9.
  - THE MUTANT RUN (planted, run, reverted by hand), each red: the tree's withholding removed (4); the fronts reading the
    stored handler (4); the reader testing leaders only (4); the governing power not set apart (2); the ruling three
    reading the stored handler (1); the person card bypassing the reader (1).
  - The neighbours green: whoRunsThisTownPanel, peopleRowsApart, patronage, patronageStyledTitle, whoRunsThisTownDm,
    relationLinesSayTheRecord, bar2PeoplePowers, bar8People, bar8People2, allegianceVeil, hallLineReadsCrime.
  - The lint family over the new file: the same reds as at 63cd7ae2c and none new. Reds, all others' or the base's:
    domainAnyCast (systemStateLinesShown.js), factLayers (pdf/lib/headlines.js), mutationCoverageManifest TOTALITY
    (pdfCure*, headlinesStanding), negativeAssertionAnchor (pdfCure*), seedLoopTotality (pdfCure*),
    observedShapeReaders (warFaith.generated.js input drift), proseNumerics, proseComposed 20/19, proseCorpusBytes,
    ruinFilterRoster, siteCoherence C1, sovereigntyLighting, stablePickIds (pdf.headlines), ledgerCitationIntegrity (the
    ref branch absent).
  - tests/components is outside the mutation manifest's enumeration, so no row was written.
  - typecheck:domain has 167 errors, none in a touched file; eslint is clean on the touched files.
- Stored figures NAMED, not refreshed: none read red. A stored figure that hashes the DM view would move in exactly the
  9 / 46 towns above.

## AR-13d: NOT BUILT (measured; the STOP fired: over 60 of 600; a NAMED LIMIT)

The chair's unit of 01:17 UTC 2026-12-05 (ACCEPT A's re-read of JOIN-1, its stop 15). Novoichi's PDF p.17 prints "Mages
govern, and their magic is their claim to rule." over p.18's ruling three: the wizard, the granary keeper, the master
butcher.
- The line is the governing row's `desc`: rulingStructure.js's govDescByFaction or govDescByLabel, written at birth. The
  ruling group is patronage.js :: dmPowerViewOf's rulingThree.
- The measure: 600 Create births (ar28-create-<i>), and 600 with one of magic, religion, military or economy at 85-95 and
  the rest 5-50 (ar13d-kinds-<i>). "Outside the kind" is read by the card's own `category` (economy, magic, military,
  religious, government, other …).
- A line claims ONE kind governs:
  - mages: "Mages govern…", "A senate of senior mages governs…";
  - merchants: "Wealthy merchants hold exclusive power…", "The richest merchant houses … sit as its senate…", "A senate
    of the wealthiest merchant houses governs…";
  - soldiers: "Military commanders hold direct political authority…";
  - clergy: "Senior clergy hold civic authority…";
  - guild masters: "A consortium of guild masters holds power…", "…most powerful guild masters holds civic
    authority…", "The guilds govern together…".
- Shared-authority lines are not counted: "alongside civic governance", "dominate council seats", "decisive influence",
  "commanders and their allies".

| claim (kind) | Create: printed / a member outside | kinds dial: printed / outside |
|---|---|---|
| Mages govern (magic) | 14 / 14 | 36 / 36 (every one at the magic dial) |
| A senate of senior mages (magic) | 9 / 9 | 12 / 12 |
| Wealthy merchants, exclusive (economy) | 22 / 22 | 19 / 19 |
| The richest merchant houses sit as its senate (economy) | 18 / 15 | 14 / 12 |
| A senate of the wealthiest merchant houses (economy) | 8 / 6 | 8 / 6 |
| Military commanders, direct authority (military) | 11 / 11 | 11 / 11 |
| Senior clergy hold civic authority (religious) | 5 / 5 | 11 / 11 |
| The guild lines (economy or crafts) | 32 / 29 | 32 / 30 |
| ALL | 119 / 111 | 143 / 137 |
| without the guild lines | 87 / 82 | 111 / 107 |

- Both counts are well over 60 of 600 (111 and 137; 82 and 107 even without the guild lines). The claim is nearly always
  false beside the printed group: the ruling three nearly always seats a civic officer (category government), so the
  cure is not a withholding.
- Deciding "outside the kind" would also need a new table: one row per claim line naming its kind. Card kinds are already
  in the record (category, and npcProfile.js's CATEGORY_TO_ARCHETYPE), but the line-to-kind rows are new.
- NAMED LIMIT, with these counts: the governing row's kind-claim line vs the ruling three it heads. The birth root (how a
  council is filled) is already on the after-deploy list and is NOT touched. Nothing was written to src.

## THE REOPENED LIST (the chair, 2026-12-05: the owner's word "fix those 10 before the release"; four are this seat's)

## D-1 (was AR-13d): the one-kind line withheld where the ruling three seat NOBODY of that kind (built; its own commit)

- The table and the reader: `powerStrata.js :: KIND_CLAIM_LINES` and `powerDescShownOf`.
  - The table is keyed by each claim sentence as rulingStructure.js writes it (12 lines; the test checks each against the
    generator's source). Each value names the card categories of the kind the line claims.
  - The reader withholds the governing card's claim sentence where the power's first, second and third (membersByRank,
    ranks 1-3: the members the card names beneath its count) hold no card of that kind. A mix keeps its line, and the rest
    of the description stands as written. No word is added.
- Print sites: the Power tab's card (PowerStrata.jsx :: FactionRow; the owner's page, the players' page and the dossier
  search mount), and viewModel.js :: powerSlice (the PDF chapter and the Foundry journal, which reads the same slice).
  ChroniclePanel.jsx's "Powers" list (the AI chronicle snapshot, which prints no ranked three) is NAMED and not routed.
- Left out of the table: "Mages and scholars hold the offices here; skill in magic is what earns a seat." (a scholar cannot
  be read from the record), and the shared-authority lines ("alongside civic governance", "dominate council seats",
  "decisive influence", "commanders and their allies").
- Rule 13: the reader reads the record the page holds. On the players' page that is the projected record (veiled
  memberships dropped), whose ranked members the same row prints, so the line's presence or absence tells nothing the page
  does not already show.
- VETO ROW: "the governing line that says one kind governs is withheld where its first, second and third seat nobody of
  that kind".
  - Defaults (600, ar28-create-<i>): 11 towns, 11 -> 0. Tarkhanshari, Eldaker, Khānoasis, Ripavetum, Huajin, Ormkvam,
    Yuncheng, Hongcheng, Naranjobalam, Ulankhurel, Nanguan.
  - The kind dials (600, ar13d-kinds-<i>): 15 towns, 15 -> 0.
  - The governing card is left with no description in 3 and 8 of those towns: the line was its whole description; the row
    still prints its name, its holding and its members.
  - Every other description (the 100 and 122 mixes, and every other power) is byte-equal: 0 moved in 1200.
- A NOTE FOR D-4: the generator's own kind reading (castPowers.js FLOOR 2, the ruler's kind) is by HOUSE kind. The
  librarian's and the sage's houses read arcane there, though the cards' category is `other`. The flat Arcane Senate towns
  seated the librarian as "of the kind" by that table.
- Proof (CONFIRMED by run):
  - tests/components/kindClaimNotFlat.test.jsx: red at 05013bf60c, 4 of 5.
  - Huajin, Khānoasis and Ripavetum re-rendered (the owner's card and the PDF slice); Novoichi, a mix, kept.
  - THE MUTANT RUN (planted, run and reverted by hand), each red: the owner's card bypassing the reader; the PDF slice
    bypassing it; a mix withheld too (2); the Arcane Senate row dropped (2).
  - presumedThings: the table is keyed by its lines (a table key is not a hit). An array of those literals first redded
    ARM 1 on "clergy", so the table took that shape.
  - The lint family: the same reds as at 63cd7ae2c, none new.
  - eslint is clean; 40 neighbouring test files (every test that reads PowerStrata, FactionRow, the view model, the PDF
    power chapter or the Foundry journal) pass but one.
- STORED FIGURE, NAMED and not refreshed: tests/ui/safetyReaderBytes.test.jsx (safetyReaderBytes.base.json) is red at
  05013bf60c already, with 3233 surfaces moved (the same count at the tip). Its door re-records it on purpose.

## D-2: the birth root of AR-28, a power's agents dealt only to plausible handlers (built; its own commit)

- Built (a generation change):
  - allegiance.js :: handlerPoolOf takes `admits`, a filter on its free cards before the deal order is laid.
  - allegiance.js :: assignHandlers passes AR-28's test for a power's pool (handlerNameableOf: never the leader or a member
    of ANOTHER independent criminal power of the town; a criminal governing power set apart).
  - The houses' pool names no power and is dealt as before.
  - AR-28's reader stays, as the belt for a town saved before D-2.
- What moves (600 + 600, against 655ed72a5d's generation, which equals 05013bf60c's): EXACTLY the towns whose record held
  a crossed handler, 9 at the defaults and 46 at the criminal dial. No other town moves a byte. Inside them:
  - handlers re-dealt: 13 and 114 agents (the crossed ones, and the round of the same pool's deal shifting behind them);
  - the agent's covert handler tie, re-drawn to the new handler (its target is forced; its prose is drawn on the card's
    own fork): 16 and 123 ties, and no other tie;
  - card goals: 36 and 261. Of those, 14 and 110 are on cards whose handler changed or who handle them; 22 and 151 are on
    other cards, because the goal deal's held-line rule (GOALS-I13: a line already held is not drawn again) carries a
    changed line on to later cards;
  - the simulation trace (the receipts of the same).
- Every other card field is byte-equal in every town. Agents left unhandled: 0 before, 0 after (682 and 1483 agents).
- Stored crossed handlers on births: 10 -> 0 and 98 -> 0.
- Uaxachuitz re-dealt: Zac Chel (the Black Circle) -> Acamapichtli Tut, the Circle's own head (was the Thieves' Guild's
  leader); Tecpatl Kakupacal (the Thieves' Guild) -> Owl Nauat, the Guild's second (was the Circle's leader).
  Nandahalli kept (Rakesh Chakravarti -> Dharmaraj Devdas, of his own Guild and the criminal Senate).
- VETO ROW: "a criminal power's agent is never dealt to a handler who leads or sits in another independent criminal power
  of the town".
- tests/components/handlerNotCrossed.test.jsx (AR-28's belt): its fixtures were births that carried the crossed handlers,
  which D-2 no longer deals. They are re-keyed to SAVED towns: the D-2 birth with each fixture's pre-D-2 handlers restored
  as its record held them (BEFORE_D2, read from the 05013bf60c birth). Every assertion is unchanged; 9 of 9 green.
- Proof (CONFIRMED by run):
  - tests/generators/people/handlerPoolAdmits.test.js: red at 655ed72a5d, 3 of 3.
  - THE MUTANT RUN, each red: the deal passing no `admits` (2); the pool ignoring it (3).
  - The neighbours: 328 test files that read allegiances, handlers, ties or goals. The same 32 tests fail at 655ed72a5d and
    at the tip; none is new.
- STORED FIGURES, NAMED and not refreshed (each already red at 655ed72a5d; D-2 moves births only in the 9 and 46 crossed
  towns): generatorGoldenMaster, pipelinePinnedMode, pipelinePinnedChoosers, editCorpusRatchet,
  heraldKnowledgeDeskGolden, dossierProseManifest, x46NpcBand.

## D-3: AR-28's two residues (births: 0 / 0, its own commit with the test; saved towns: measured, recommended)

- Births, after D-2: a crossed handler's covert tie, and an ALLEGIANCE goal line of a crossed pair (the agent's serve or
  escape line, and the handler's keep-in-line line whose target is the agent), are 0 and 0 in both 600s. Before:
  - defaults: 10 ties and 6 goal lines (2 on agents' cards, 4 on handlers');
  - criminal dial: 98 ties and 46 goal lines (20 and 26).
  tests/generators/people/noCrossedTieOrGoal.test.js covers the nine Create towns that held them: red without D-2.
- SAVED towns (stored before D-2): one reader CAN find both residues from the record alone, matching no text:
  - the tie: `relationships[]` with `handler: true`, from an agent to its stored handler, where the pair fails
    handlerNameableOf;
  - the goal line: `goal.intent[short|long].family === 'ALLEGIANCE'`, on the agent's card (target: a power) or on the
    handler's card (target: the agent's npc id), for the same pair.
- Which is honest (the recommendation; not built):
  - THE TIE: leave it. Its line names two people and a private arrangement and no network ("Adela Gärtner's silver
    bought the friends who raised Aleidis Lenz…"). It is the record's true relation in that saved world; withholding it
    would drop a person's covert relation without anything false having been said.
  - THE GOAL LINE: withhold it where the town's belt withholds the pair. These lines restate the handling as a network
    claim: "Do what Fastrada Schmidt asks this season, and collect the payment from the Underground.", or, said by a
    rival network's leader, "Keep Daksha Nair paid well enough to stay loyal to the Thieves' Guild." Leaving them would
    state on the card what the tree withholds. Only the one half (short or long) goes; the other half stands; no stored
    prose is rewritten.
  - The goal's print sites are 8 (npcComponents.jsx, SummaryTab.jsx, EngineSections.jsx, SessionMode.jsx,
    ChroniclePanel.jsx, tonightSheet.js, tonightAtTheTable.js, and viewModel.js's NPC slice for the PDF and the Foundry
    journal), so the reader would be one function read at each.

## D-4: the filling of councils (design X-45): MEASURED AND PROPOSED, NOT BUILT

### How a council's seats are filled today

castPowers.js :: rankPowers, per power, on its own keyed fork (`people-powers::ranks::<slug>`):
- FLOOR 1: the governing power's first is the seat's face (or the dual-hat leader, who joins at share 0).
- FLOOR 2, THE RULER'S KIND: where the first is not of the ruler's kind, the heaviest member house OF THAT KIND is seated
  second. "Kind" here is the HOUSE's kind (representatives.js :: houseKindOf).
- Otherwise the power's landmark house is seated second.
- The rest is a weighted roll without replacement over the power's members: landed share × house weight × the guild's
  push.
- No one is borrowed or minted for a rank.

The ruler's kind thus seats at most ONE of its kind, and only from the power's own members.

### The measure

The 119 and 143 claim towns of D-1's 600 + 600. "Mostly of the kind" means 2 of the 3, with the first, the seat, kept.

| reading of "of the kind" | set | already | ranks 2-3 re-dealt among members | + join existing cards | + new people | flat today |
|---|---|---|---|---|---|---|
| card category (D-1's reading) | defaults | 45 | 59 | 4 | 11 | 11 |
| card category | kind dials | 48 | 67 | 17 | 11 | 15 |
| house kind (the generator's FLOOR 2) | defaults | 57 | 52 | 0 | 10 | 0 |
| house kind | kind dials | 48 | 75 | 12 | 8 | 0 |

The two readings disagree on the scholars: the librarian's and the sage's houses are arcane by the house table, but the
cards' category is `other`. Every D-1 flat Arcane Senate seated the librarian as "of the kind" by the house table.

### The two sizes

- SIZE A, SEAT ASSIGNMENT ONLY: in a power whose governing line claims one kind (D-1's table), ranks 2 and 3 are dealt
  first from the power's own members of that kind, then the roll as now. No card is made and no membership is added.
  - Moves 59 / 67 towns (category) or 52 / 75 (house kind).
  - In each, what moves: the `rank` of the re-seated members and the importance band read from it; the goals' RANK
    lines and every importance-weighted goal draw; patronage (the boost the ruling three's other memberships lend);
    hallCapture (the hall's rung reads the three's agents); and the DM view's ruling three.
  - Unmoved: "Seat held by" (holderOfSeat reads rank 1, which is kept), every membership, the cast itself, and AR-13b's
    reader (standingSaysSeated reads the holder's MEMBERSHIP on the form's roster, not its rank). So AR-13b's "sit in
    the council" variants do not return.
  - Left not "mostly": 15 / 28 (category) or 10 / 20 (house). D-1's withholding still covers any of them that is flat.
- SIZE B, CAST CHANGE: also (i) cards of the kind outside the power JOIN it at share 0 (the dual hat's precedent), +4 /
  +17 towns (category), and (ii) a face of the kind is MADE where the cast has none, +11 / +11 towns.
  - (i) adds memberships to the governing power. Where a joiner is a member of the seat's holder, AR-13b's reader turns
    `seated` true and its "sit in the council" lines can print again; those lines would then be true.
  - (ii) adds people: names, ties, goals and hooks, every draw downstream of the cast in those towns.
- Downstream readers of the roster's ranks: 31 src files. Among them: membership.js, patronage.js, hallCapture.js,
  holderOfSeat.js, seatHolder.js, seatKeeper.js, cardPowers.js, goals.js, ties.js, rareSecrets.js, factionStanding.js,
  conflicts.js, npcLadderState.js, crisisCast.js, factsOf.js, seatMembers.js, PowerStrata.jsx, WhoRunsThisTownPanel.jsx
  and WhoRunsThisTown.jsx.

### Recommendation

SIZE A, reading "of the kind" by the card's category (what the page names: a librarian is not a mage), limited to the
governing powers whose line is in D-1's table, with the first kept. It moves seat assignments only (about 60 / 70 of 600)
and makes no one.
- I would not take SIZE B (ii), new people, for a line of prose: D-1 already withholds the line in the flat towns.
- B (i), joining, is a small addition (+4 / +17) if the owner wants "mostly" wherever the cast can give it.

## D-3b: a saved town's goal line of a crossed pair is withheld where the belt withholds the pair (built; its own commit)

The chair's ruling on D-3: LEAVE the tie; WITHHOLD the goal line where AR-28's belt withholds the pair, and only there.
- THE FUNCTION: `npcInteriorityRead.js :: npcGoalShownOf(settlement, npc)`. It reads the belt's own test,
  `allegiance.js :: handlerNameableOf` (no second copy of the rule). For a crossed pair it withholds:
  - on the AGENT's card, the ALLEGIANCE half (intent.family) that names the crossed handler. The agent's serve or escape
    lines that name only its power or its front are true of its allegiance and stand ("Cover for the Hidden Hand this
    season…", "Find an honest source of money big enough to replace the money from the Thieves' Guild.");
  - on the HANDLER's card, the ALLEGIANCE half whose target is that agent.
  The half reads ''; the other half stands; the record is untouched (a copy is handed to the page). A card outside the
  pairs is handed back as the same object. It is memoised per settlement object.
- Its home: npcInteriorityRead.js already imported allegiance.js and carries no tuning row, so the new importers move no
  tuning register's dependents.
- THE PRINT SITES, each through the door:
  - the person card (npcComponents.jsx: the Goal trait, the goal facet and the Wants read-model);
  - the Summary tab's people and its copy-out text (SummaryTab.jsx);
  - the AI chronicle snapshot (ChroniclePanel.jsx);
  - the session page's people (SessionMode.jsx);
  - the PDF's NPC chapters and the Foundry journal (viewModel.js :: npcsSlice);
  - the tonight sheet (tonightSheet.js) and the table-night cards (tonightAtTheTable.js);
  - the quick guide (settlementQuickGuide.js, voicedLineOf's caller);
  - the DM's search over goals and over the dossier index's Goal trait (dossierSearch.js, `goalWithheld`).
  The "8 sites" of D-3 became these 9 files once the goal-reading helpers were followed (npcFacetOf(…, 'goal'),
  normalizeNpcTraits, npcInteriority, voicedLineOf).
- The dossier index (entityLinks.js :: buildDossierEntityIndex) stamps a Goal trait from the record, and only
  dossierSearch.js reads the index's traits; the search withholds it there. entityLinks.js does NOT import the door: it
  sits in the Defense desk's closure, and pulling the door (npcInteriorityRead.js and its worldPulse readers) into that
  closure redded proseTasteCorruption (+ src/data/npcTraitWeights.js in the desk), so it was undone. The walker pins the
  index's traits to their one reader.
- Not printed (named): npcProfile.js's privateAgenda and wantsFromPlayers (read by no surface: explanation.js,
  causalState.js and aiGrounding.js read the profile, and the AI grounding feeds the model, not a page); personaSlicer.js
  (the AI persona's input); npcOps.js (the bank's op log); EngineSections.jsx's NpcAgencySection (mounted nowhere).
- THE PLAYERS' PAGE: every public projection strips the npcs' `goal` (publicSafe.js), so no players' surface prints a
  goal; the door is not run there twice.
- THE STANDING TEST: tests/lint/goalPrintSites.walker.test.js (a named list, pinned with its counts).
  - Over the print code, the files that read a `.goal` are exactly the pinned 15: 8 THROUGH, the door, entityLinks.js (the
    helper's home, above), and 5 NOT PRINTED with reasons.
  - The callers of the goal-reading helpers are exactly the pinned 5: 4 through the door, and NpcTrailSection.jsx, which
    hands a name only.
  - The dossier index's traits are read by dossierSearch.js alone, and it withholds the Goal trait.
  - Every THROUGH file and helper caller calls npcGoalShownOf, and the "mounted nowhere" file has no importer.
  - Planted and run: SessionMode taken off the door (1 red); a new unpinned reader in PowerTab.jsx (1 red).
- Proof (CONFIRMED by run):
  - tests/components/goalNotCrossed.test.jsx, on Uaxachuitz as saved before D-2: the D-2 birth with its pre-D-2 handlers
    and the four crossed cards' pre-D-2 goals restored (read from the 05013bf60c birth). Red at 504461b360, 4 of 4.
  - THE MUTANT RUN, each red: the reader withholding nothing (3); the handler's side forgotten (2); the PDF slice
    bypassing the door (2).
- A CARD LEFT WITH NO GOAL LINE reads whole. On the saved Uaxachuitz, Zac Chel was given a second crossed line in the
  fixture:
  - the person card prints no "Wants" label;
  - the PDF/Foundry motivation is empty (NotableNPCs.jsx's TextRow returns null on '', and its compact card and the
    Foundry page test truthiness);
  - the players' page holds no goal at all.
  None occurs in the 1200 measured towns.
- COUNTS on PRE-D-2 records (births at 655ed72a5d, read through the tip's door):
  - defaults: 6 goal lines withheld in 5 towns, all short halves;
  - criminal dial: 46 lines in 29 towns, all short halves;
  - cards left with no goal line: 0 and 0.
- Births after D-2 (600 + 600 at the tip): the door hands back every card as it is (0 towns, 0 cards), so every print site
  is byte-equal.
- No wording changes (a line is absent).
- The viewModel.js route reads `npcGoalShownOf(s, n)?.goal` inside the NPC slice's own map. Mapping the npcs through the
  door first made the observed-shape detector lose the slice's `npcs` shape (8 rows erased) and the writer-reach judge
  lose its culture rows, so that form was undone.
- The lint family over the new tests: the same reds as at 63cd7ae2c, none new. The 252 neighbouring test files (every
  test that reads a changed print file): the same failing tests as at 504461b360, none new.
- THE WRITER-REACH REGISTER, re-taken by its door (scripts/check-writer-reach.mjs --write): "intent on goal" is now read on
  the Foundry journal and the web display (the door reads `goal.intent`), N -> R on both. The cohort is 1365 -> 1365, no
  row is newly lit or folded, and the scan stamps are re-measured.

## D-4 SIZE A: BUILT, MEASURED, STOPPED (held as a patch, not applied)

Built as ruled (castPowers.js :: rankPowers, D-1's one reading of the claim through powerStrata.js :: claimedKindsOf /
ofClaimedKind; rank 1 kept; ranks 2 and 3 dealt first from the power's own members of the kind). The code is held,
unapplied, in D4-sizeA-held.patch beside this file (apply with `git apply`). Both STOP conditions fired; the numbers went
to the chair.
- The goal was met: claim towns mostly of the kind 45 -> 104 at the defaults and 48 -> 115 at the kind dials; D-1's flat
  three 11 -> 1 and 15 -> 5; D-1's line printed 108 -> 118 and 128 -> 138; towns outside scope byte-equal (499 and 485).
- SIZE: 101 and 115 towns moved, outside 55-80. Towns already mostly of the kind also re-deal ranks 2 and 3 (Aryahalli
  swaps its second and third).
- CLASSES not named, counted by card id over every moved town (defaults / dials):
  - ties re-drawn: 100 / 113 towns;
  - conflicts: 53 / 59 (with pressureSentence 23 / 36 and prominentRelationship 42 / 50);
  - factionRelationships: 30 / 14;
  - handlers re-dealt: 9 / 6 towns (26 / 17 cards);
  - structuralPosition, activeConstraint and settlementCondition: 17 / 22 towns;
  - a stored secret: 2 / 1 cards;
  - the cast's order (sorted by importance).
  Ranks feed importance, which weights the tie draw (ties.js), the conflict parties (conflicts.js) and the structural
  pass; the handler pool deals rank 2 and 3 first.
- Options sent to the chair:
  - (a) accept as built;
  - (b) a post-pass that changes seats only where today's three holds fewer than 2 of the kind (about 59 / 67 towns),
    with the same classes moving inside them;
  - (c) leave D-4 a named limit.

## THE SHAPE DEBTS (the chair, 2026-12-05: the join's rehearsal, tests/lint/observedShapeReaders' shrink-only arm)

- How to compare this arm: BY IDENTITY, never by the failing test's name. My earlier "same reds as base" compared names,
  and this arm was red at base already, so it hid my lane's new rows.
- At 63cd7ae2c (before D-1) the arm reads 2 violations, both another seat's:
  - src/components/new/tabs/power/PowerStrata.jsx, "name on factions": readerChipOf (commit 08786afa49, AR-4);
  - src/pdf/lib/headlines.js, "coveragePct on foodBalance" (the headlines lane).
- At ef37f7d7d8 it reads 3: those two and mine, src/domain/display/npcInteriorityRead.js, "family / target on intent"
  (D-3b).
- CURED here, with no register row added:
  - D-3b's door now finds the pair's lines by the names they print: the agent's line that names its crossed handler, and
    the handler's line that names that agent. No field of the goal's `intent` is read. Counts unchanged: pre-D-2 records
    6 lines in 5 towns and 46 in 29, all short halves; births 0.
  - D-1's powerStrata.js :: powerDescShownOf reads the power's name through rulingPower.js :: nameOf, the module's
    sanctioned reader, not `faction.faction || faction.name`. Its JSDoc no longer declares a `name` key.
- After this commit the arm reads exactly the 2 of 63cd7ae2c. The chair has ruled the PowerStrata.jsx row cured in its
  own commit; the headlines row is sent to its lane.
- #1 CURED (its own commit, on the chair's word "YES, cure #1 too"): PowerStrata.jsx :: readerChipOf reads
  `f.faction === name`, byte for byte the line JOIN-2 (9d8a1b64ac) already carries as AR-4r, so the join merges clean.
  The chair asked for nameOf(f) === name; 9d8a1b64ac's own line was taken instead, to avoid a conflict.
  - The overlap: origin/lane/pdf-cure-2026-12-04 still carries the old line, `(f.faction || f.name) === name` (its base
    predates AR-4r); tie-veil, live-page and buy-hire do not touch the file (buy-hire's branch is not on the remote).
  - No printed byte moves: in 1200 births (600 + 600) every one of 4170 power rows carries `faction`, none carries
    `name` alone, and none has a `name` that differs from it. The 43 test files that read PowerStrata, readerChipOf or
    the Power tab pass (918 tests).

## D-4 (b): a one-kind governing power seats its own members of the kind where its three hold fewer than two (built; its own commit)

The chair's ruling (b), after Size A's STOP. Size A's held patch (D4-sizeA-held.patch) is superseded and removed in this
commit.
- Built: castPowers.js :: rankPowers. The pass runs after the deal of the three (floors and roll as today) and BEFORE a
  rank is written. Where a governing power's line is in D-1's table (powerStrata.js :: claimedKindsOf) and its three hold
  fewer than two of the kind (ofClaimedKind: the card's category, D-1's own reading, so the two can never disagree), the
  power's own unranked members of the kind (veiled houses aside; heaviest house, then share, then roster order) take its
  non-kind seats, from the third upward, as far as its members allow.
  - The first is kept, and a three already mostly of the kind is untouched (no draw above moves).
  - No person is made, no membership added, no share changed.
  - The importance band and everything after read the new seats, so the town is dealt once.
- PROOF (2), the order of generation (narrativeGenerator.js :: enrichNpcCoherence). When the pass runs, these are written:
  - every card's name, role, title, category, house, personality, presentation, secret (settleMisfitSecrets) and
    political narrative (buildPoliticalNarrative);
  - every membership, with rank null (landMemberships);
  - the hidden allegiances, with no handler yet (dealAllegiances);
  - inside rankPowers, the first seat's office title (FLOOR 1, kept).
  None of these reads a rank or an importance: importance is first written by rankPowers itself, after the deal, from
  the best rank, and the handlers, the hall capture, the structural pass, the ties and the goals all come after it.
- The measure: 600 Create births and 600 at the kind dials, against ef37f7d7d8.

| | defaults | kind dials |
|---|---|---|
| towns moved | 61 | 69 |
| moved outside the scope / already mostly of the kind | 0 / 0 | 0 / 0 |
| outside the scope, byte-equal | 481 | 457 |
| claim towns mostly of the kind | 45 -> 104 | 48 -> 115 |
| D-1's flat three (D-1 withholds the line) | 11 -> 1 | 15 -> 5 |
| D-1's line printed | 108 -> 118 | 128 -> 138 |
| AR-13b's "sit in the council" lines (in the moved towns) | 61 -> 61, the same towns | (in the 61) |

- Classes moved, all on the chair's accepted list, counted by card id over every moved town (defaults / dials):
  - ranks, importance and structuralRank: 61 / 69;
  - goals: 61 / 69 towns (1055 / 1179 cards);
  - ties: 61 / 69;
  - conflicts: 27 / 27, with pressureSentence 15 / 32 and prominentRelationship 27 / 25;
  - factionRelationships: 11 / 3;
  - hall capture and the factions row: 3 / 1;
  - handlers: 5 / 0;
  - structuralPosition, activeConstraint and settlementCondition: 14 / 15;
  - a secret: 0 / 1;
  - the cast order and the simulation trace;
  - generationCoherenceReceipt (accepted by the chair for this field only): judgments[4].evidence, one row per conflict.
    In all 130 moved towns every other part of the receipt is byte-equal, and the rows equal the conflicts before and
    after.
- SELF-CONSISTENCY (all 130 moved towns; the first 10 also read whole by hand):
  - coherenceBattery's findings over the Foundry journal's text and the record are the same as at base (0 new);
  - AR-28's belt prints 0 crossed handlers; D-2's stored crossed handlers 0; D-3's crossed ties and goal lines 0 / 0;
  - every card's importance is its best rank's band (0 off);
  - the DM view's ruling three are the seats (130 / 130).
- RE-RENDERED, old -> new: Cnocham (ar28-create-16, Merchant oligarchy).
  - The owner's page and the players' page: "first Líadan O'Mahony · second Scáthach Tobin · third Tailte Farrell" ->
    "… third Blathnaid MacCulloch".
  - The DM panel and the PDF's DM chapter: "Third · Tailte Farrell, the chief magistrate" -> "Third · Blathnaid
    MacCulloch, the banker".
  - The RANK goal ("Give Scáthach Tobin one task this season that will show whether they can be trusted.") reads whole.
  - The conflicts read whole (the third now "Merchant oligarchy vs Military/Guard … the cost of keeping the guard"), and
    so does the pressure sentence.
  - A prominent relationship from another moved town (ar28-create-33) reads whole: "Khurelbaatar Jalayir holds the debts
    Nergüi Suldus has run up…" -> "Borte Suldus and Nergüi Suldus have each watched the other do good work…".
- D-1's test fixtures re-keyed BY IDENTITY: tests/components/kindClaimNotFlat.test.jsx's Huajin and Khānoasis now seat a
  mage (no longer flat). They are replaced by Tarkhanköl (kinds 177, Merchant oligarchy) and Katolimani (kinds 65, Arcane
  Senate), which stay flat. Every assertion is unchanged in kind; D-1's mutants (the owner's card bypassing the reader; a
  mix withheld) re-run red on them.
- Proof (CONFIRMED by run):
  - tests/generators/people/councilSeatsOfTheKind.test.js (Taidao, the scholar town; Cnocham; Aryahalli, untouched): red
    at ef37f7d7d8, 3 of 4.
  - THE MUTANT RUN, each red: the pass ignoring the kind (2); the pass reading HOUSE kind (the scholar town: the
    librarian counts, one seat changes; 1); the pass run AFTER the importance band was taken (a patch on the ranks: the
    self-consistency check reds, Taidao with 4 cards' importance off; 3).
- No wordings change (who is named changes, not the words).
- STORED FIGURES for U3, named and not refreshed: the generation goldens and pins that hold births (generatorGoldenMaster,
  pipelinePinnedMode / Choosers, editCorpusRatchet, heraldKnowledgeDeskGolden, dossierProseManifest, x46NpcBand) were
  already red at base, and move further in these 61 / 69 towns.

## D-4 FLOOR: the pass takes only ROLLED seats, never a floor seat (built; its own commit, on D-4 (b))

The chair's floor ruling ("D-4 FLOOR RULED"), after D-4 (b) redded castPowers I-5 (under a maximal push every floor
holds; a LAW, kept green and untouched).
- Built: castPowers.js :: rankPowers counts the seats the floors dealt (`floored`: the seat's first, the ruler's kind, the
  landmark) before the roll, and the pass's loop stops above them. It takes only a seat the roll dealt; everything else in
  (b) is unchanged.
- THE RE-MEASURE (600 Create births and 600 at the kind dials, against ef37f7d7d8; (b)'s first build in brackets):

| | defaults | kind dials |
|---|---|---|
| one-kind councils whose three hold fewer than two of the kind | 74 | 95 |
| cured by the rolled seats only | 48 (59) | 57 (67) |
| NOT curable: only a floor seat could give way (a NAMED LIMIT, worded by the chair) | 11 | 10 |
| the power holds no member of the kind to seat | 15 | 28 |
| towns moved / moved outside the scope / already mostly of the kind | 58 / 0 / 0 | 67 / 0 / 0 |
| D-1's flat three | 11 -> 1 | 15 -> 5 |
| D-1's line printed | 108 -> 118 | 128 -> 138 |
| AR-13b's "sit in the council" lines (all 1200 towns) | 272 -> 272, the same towns | |

- The floor-limited towns (the named limit): defaults Tarkhanshari 39, Eldaker 131, Khānoasis 227, Ormkvam 262, Megaltion
  305, Fengwan 341, Satyaghat 371, Hongcheng 389, Naranjobalam 477, Ulankhurel 545, Nanguan 599; dials Tumeniin 99,
  Indravaram 113, Mingfeng 239, Pianomagnum 280, Shangkou 287, Weitang 383, Flachdorf 401, Taidao 419, Lidostagnum 467,
  Polanick 551.
- The conditions: (a) castPowers.test.js 13 / 13 green, I-5 among them; (b) 48 of 59 and 57 of 67 cured, over half of
  what (b)'s first build cured. Built.
- Classes moved, by card id over the 125 moved towns (defaults / dials), all on the chair's accepted list: ranks,
  importance and structuralRank 57 / 67 towns; goals 58 / 67 (879 / 1075 cards); ties 57 / 67; conflicts 30 / 29
  (pressureSentence 12 / 28, prominentRelationship 24 / 22); factionRelationships 11 / 3; hall capture and the factions
  row 2 / 0; handlers 4 / 0; structuralPosition, activeConstraint and settlementCondition 12 / 12; a secret 0 / 1; the
  cast order; generationCoherenceReceipt's judgments[4].evidence (the conflicts' mirror).
- SELF-CONSISTENCY (all 125 moved towns): coherenceBattery's findings as at base (0 new); crossed handlers, ties and goal
  lines 0; importance off 0; the DM view's ruling three are the seats 125 / 125; the receipt byte-equal outside the
  conflicts' mirror, which equals the conflicts before and after.
- The test re-keyed BY IDENTITY: tests/generators/people/councilSeatsOfTheKind.test.js's scholar town Taidao (kinds 419)
  is floor-limited; it is replaced by Dagoy (ar28-create-527, an Arcane Senate), whose third seat goes to the
  circle-keeper (category magic), where the house table would have given it to the librarian (house arcane, card
  `other`). Cnocham and Aryahalli unchanged.
- THE MUTANT RUN, each red: the pass ignoring the kind (this test, 2); the pass reading HOUSE kind (this test, 1, Dagoy);
  the pass taking a floor seat (castPowers I-5); the pass run after the importance band (this test, 3, Dagoy's importance off).
- THE NEIGHBOUR COMPARISON (run before the commit; 328 files, the tip against 693bcfabc9, by failure content): one test
  cured (castPowers I-5); none newly red; two already red at the parent move further: dossierProseManifest's drift
  corpus cells (a stored figure, U3) and goals I-13's anti-vacuity count, 19 -> 18 compared (re-keyed in part (2)).
  The lint family (tests/lint), its executed-corpus walkers re-run one tree at a time: the same 15 failures at the tip
  and the parent, byte-equal by content; observedShapeReaders' shrink-only arm read BY IDENTITY is the same one row on
  both (src/pdf/lib/headlines.js coveragePct on foodBalance: shape #3, the headlines lane's). Run in two trees AT ONCE
  these walkers interfere (each tree's results swapped arms); the comparison is read from the one-at-a-time run.

## THE FAITH DEBTS (the chair, 2026-12-05: two debts of this lane found by the rehearsal join's lint run; built, two commits)

- domainAnyCast: D-3b's door and the dossier search carried 5 any-casts (npcInteriorityRead.js 4, dossierSearch.js 1)
  against an allowance of 0. The TYPES are cured (722aa97644): a GoalCard typedef and Record<string, unknown> reads; no
  allowance row, no baseline edit. domain-strict and the full typecheck ratchet sit at their ceilings (1113 / 167).
- mutationCoverageManifest: rationale rows for tests/lint/goalPrintSites.walker.test.js and
  tests/generators/people/councilSeatsOfTheKind.test.js, each with its mutants executed red (b59c6fc474).

## PART (2): THE FIXTURES RE-KEYED BY IDENTITY, AFTER THE FLOOR FIX (the chair's D-4 FLOOR ruling (2))

Each test below was green at the pre-D-4 base f4a1ca6d2b and red at the floor fix, and is green again with its own
mutant red on the new fixture:
- handlerNotCrossed (Vedavaram, the ruling three's "through"): over 1800 births at the pre-D-2 base (create 0-1199, crime
  0-599) Vedavaram is the only town whose ruling three seat an agent with a crossed handler. Kept, in the saved-town form:
  SEATS_BEFORE_D2 restores the saved third seat (Daksha Nair; Mohan Desai unseated) with its importance and structural rank.
  Mutant: the DM view names every stored handler (patronage.js :: shownHandlerOf), red.
- blocLineSharedPower B3: rr3-town-under_siege-port-0 (Dharmagarh) draws no bloc tie; the same class's
  rr3-town-under_siege-port-6 (Hupo) prints it for a pair sharing a power. Mutant: the "shared power" word never granted,
  red on all three guard towns.
- goals I-13: its seed set widened from 3 towns to 4 (the bar of more than 20 compared is kept, not lowered). Mutant: the draw
  keyed by position, not by the card (goals.js), red.
- tailTies4Batch2: r2r-city-24's Citadel row moves to r2r-city-33; r2r-city-13's Garrison and city-watch rows move to
  r2r-city-585 (the pair in one town; r2r-city 0-584 searched). Mutant: the three office lines put back, red on all three.
- personRenameGuardWide K12-S32: Qingan (dp-town-2)'s re-dealt ties print the factor's bracketed possessive ("Masao Deng
  the warehouse factor's hours"); the expectation states that form beside the full name, exactly. Mutant: the cascade keys
  no production-shaped edge (EDGE_END_KEYS without npc1Id / npc2Id), red.
- personRenameHeldForms K12-S2: dp-town-2 no longer prints the brewer's possessive; re-keyed to the lowest dp-town that
  holds the case, Markazmahal (dp-town-297: two Dalila al-Wahabis). Mutant: the shield knows no other printed form
  (personShieldsOf's forms emptied), red. (K12-S5, red at the base, is green at the tip on the re-dealt ties.)
- personRenameReachesSentences K12-S3 (the chair's ruling (A)): no born carrier at the tip over dp-city 0-599, dp-town and
  dp-metropolis 0-199, r2r-city and r2r-town 0-299, r2r-metropolis 0-149; dp-city-78 kept in the saved-town form (tie 5's
  description, tension and prose variant as the pre-D-4 record held them). Mutant: the later-mention step removed, red.
  (K12-S1 in the same file is red at the base and stays red: not this lane's.)
- goalSentencesOnceInTown (u) (the chair's U-ARM RULED 2): D-4's set-aside, the sibling of 117-5 (C). The pass moved into
  its own module (src/generators/people/councilOfTheKind.js :: seatTheClaimedKind, which returns the seats it moved;
  births byte-equal over all 125 moved towns), spied by the test. A town whose roster is not d3937c3f8's is a stray except on
  a withholding land or where the pass moved a seat in that birth; there it is counted and must hold the same card SET as at
  f4a1ca6d2b (tests/fixtures/roster-sets-f4a1ca6d2b.json, NEW, recorded once by tests/fixtures/rosterSets.mjs;
  goal-hashes-d3937c3f8.json byte-untouched, asserted by its sha256). FOUND: the pass moved a seat in 21 of the 300 law-1
  towns; 18 set aside (town 10, city 8), 3 also on a withholding land (town 12, 38; city 19) counted under the land's 16;
  (u) read on 266. Bounds: exactly 18, at least 264 read, the land's 20. Planted cases (i)-(iv) red in memory; the pass
  reporting nothing reds the arm (4 tests).

THE U3 LIST (the executed-corpus registers, not re-taken in this lane; frozen -> live at the tip):
- writerReach: shapes 1748 -> 1746; DARK "weakness on osr001:npc_stone_quarry" and "weakness on osr004:npc_banking_houses"
  (instance rows of npcAgency's npcStates[].weakness, 227 already banked); banked "weakness on osr004:npc_town_crier" no
  longer written.
- newsHeadlineContract and newsVoiceContract: Wizard News introductions 424 -> 421.
- observedShapeReaders' executed corpus: wizardNewsAccumulatedEntries 2661 -> 2647, FinalEntries 422 -> 419, Unique 424 -> 421.
- proseFamilyContract: scalarRows 38587 -> 38417 (and the Wizard News figures above).
- poolDominance: a new drawn pool, NPC_STRUCTURE.magic__stable__subordinate (one entry; a finding, measured below).
- proseWiringCensus: producerIndexFiles 1505 -> 1506 (the new src file councilOfTheKind.js); its door writes the file whole.

SEAT LAW 1 (the chair's question): `_seatLawVersion` 2 lights the seat-holder train (seatLaw.js :: seatsByHolder: the holder's
band, standing, coup and strata readers); a town saved under law 1 keeps law 1 on every regen (withRecordSeatLaw). D-4's pass
reads no seat law, so it acts under law 1, and a user's "Regenerate a section" for people (generateSettlementPipeline.js ::
regenNPCsPipeline -> enrichNpcCoherence -> rankPowers) re-deals a saved law-1 town's council through it.

## THE STRUCTURE LINES OF A SEATED COUNCILLOR (the chair's "K12 AND STRUCTURE RULED" (3)): MEASURED, NOT BUILT, A NAMED LIMIT

Cards that hold a seat (rank 1-3) on the governing power AND print an NPC_STRUCTURE position or constraint line drawn only
under a `subordinate` rank key, over 600 Create births and 600 at the kind dials, at f4a1ca6d2b (before D-4) -> the tip
(cards, defaults / dials; probe: the npcStructure T table read in a sandbox as scripts/census/census4-extract-pools.mjs reads it,
each card's line matched to the keys that print it):

| key | before D-4 | tip |
|---|---|---|
| government__stable__subordinate | 39 / 50 | 39 / 47 |
| economy (crafts) __stable__subordinate | 11 / 13 | 18 / 20 |
| government__economic_stress__subordinate | 9 / 27 | 10 / 25 |
| military__stable__subordinate | 12 / 8 | 12 / 7 |
| other__*__subordinate | 6 / 8 | 6 / 8 |
| military__governance_fractured__subordinate | 7 / 5 | 7 / 5 |
| government__corruption__subordinate | 10 / 0 | 10 / 0 |
| government__governance_fractured__subordinate | 4 / 5 | 4 / 5 |
| the 14 rarer keys (military, economy, magic, religious, other) | 17 / 13 | 19 / 18 |
| all (distinct cards) | 116 / 129 | 126 / 135 |

The class stands at the base (D-4 adds 10 / 6 cards, the claim towns' new seats). By the ruling, nothing is built: a NAMED
LIMIT, worded by the chair. For the record: the people card (src/components/new/npcComponents.jsx) prints
`structuralPosition` and `activeConstraint` from the card's own fields through no shared reader; the PDF prints neither line;
SettlementWorkbench.jsx reads `structuralPosition` as a summary fallback.

## Next
D-1, D-2, D-3, D-3b and D-4 (b) built; the branch's tip goes to the chair for the join.