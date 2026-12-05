# PDF-CURE — STATE (the fifteenth chair's builder seat; branch `lane/pdf-cure-2026-12-04`)

Base: `cead7ba52565ca7926de1a5db6048ce2598b109e` (lane/close-2026-12-02's tip where the container started). Started 18:35 UTC 2026-12-04.

Measurement: 600 births, 100 each of thorp, hamlet, village, town, city, metropolis, seeds `pdfcure-<tier>-<i>`, the Create
page's defaults born as ACCEPT B's tools birth them (DEFAULT_CONFIG, the generate lane's riders, `_randomizePriorities`), read
through `printRecordOf(normalizeSettlement(town), owner)` and `buildViewModel`, the three chapters rendered to their text
(scratch tools, outside the repository). Re-renders: ACCEPT A's own `tools/pdf.render.jsx` (draft_brief and canon_dossier).

## AR-14 — the PDF sells what it says is abandoned (CONFIRMED)

- MEASURED (base): 10 of 600 PDFs list a venture-marked service as plain buyable (hamlet 1, village 3, town 4, city 2).
  Marks met: "Abandoned: a failed venture." 4 rows in 3 towns; "Failing: a failed venture." 9 rows in 7 towns. The PDF's
  print record and the owner's page give every row the same mark (0 differences).
- CLASSED: "Abandoned" = cannot be bought (not counted); "Failing" = the venture still trades (mark carried, counted).
  These are the only two marks `supplyStory.js :: ventureMarkText` gives.
- CURE: `src/pdf/sections/Services.jsx`: each pill carries the mark the page's gate gives the row
  (`shortOnPage` → `crisisStoppedRow.js :: rowShortOf`, i.e. `ventureMarkText`'s words) as `Name (mark)`, after any door
  word; the "N buyable" figure leaves out the "Abandoned" rows; the category figure counts only categories with something
  buyable. No new wording. Each category card's own "N options" count is unchanged (not in the ruling: asked of the chair).
- RED FIRST: `tests/pdf/pdfCureServicesVenture.test.jsx`, 3 tests, all 3 red on the base file, green after; mutants
  (the unbuyable set emptied: 2 red; the mark dropped from the pill: 3 red).
- NOVOICHI (w1-town-1, fingerprint 7db629931ea65ff3, both variants): before "34 buyable across 8 categories", "Fired brick",
  "Roof tiles" bare; after "32 buyable across 8 categories", "Fired brick (Abandoned: a failed venture.)",
  "Roof tiles (Abandoned: a failed venture.)".
- AFTER (600): the PDF's figure equals the rows less the abandoned in all 600; the category figure moved in none.
- Neighbouring tests run by name, green: 12 files, 153 tests (the Services readers in tests/pdf and the lint walkers).
- Stored figures moved: none found (no view-model slice touched; `goldenViewModel` unread by the change).

AR-14 pushed at ac50831f5f, hook green; reported to the chair.

## AR-16 — the institutions health strip always reads 0 / 0 / 0 (CONFIRMED; THE FALLBACK)

- WHY THE FALLBACK: the tab's tag is `InstitutionsTab.jsx :: houseStatus` + `statusOf` over
  `setsWithMarkedHousesWorse(computeChainSets(...))`, where `computeChainSets` lives in `src/components/new/tabHelpers.js`
  (the print may not import src/components: tests/architecture/layerBoundaries.test.js), plus the tab's per-house join
  (`institutionsWithServices`): more than one function and its helper.
- MEASURED (base): 600 of 600 PDFs print 0 / 0 / 0; in 323 of them the tab tags at least one house.
- CURE: `src/pdf/sections/Institutions.jsx`: the strip prints "Total N · Categories N"; the three counts are withheld.
  `servicesSlice` is untouched (its `totals` three counts now have no reader: the chair may rule them out; doing so moves
  the view-model golden).
- RED FIRST: `tests/pdf/pdfCureInstitutionsStrip.test.jsx` (Palaiopetra, Novoichi; each asserts the tab tags houses there):
  2/2 red on base, green after; mutant (one count put back): 2/2 red.
- RE-RENDERED (both variants, same fingerprints): Palaiopetra (w1-town-5, ebf2fab1e2a606d9) "Total 35 · Categories 8 ·
  Impaired 0 · Degraded 0 · Vulnerable 0" → "Total 35 · Categories 8"; Novoichi "Total 24 · Categories 6 · 0 · 0 · 0" →
  "Total 24 · Categories 6".
- AFTER (600): the three counts absent in all 600.
- RED ONLY BECAUSE OF THIS NAMED CHANGE (not weakened, not edited; the chair's to rule):
  `tests/pdf/labelLadderParity.test.jsx` › "the institutions chapter says IMPAIRED, REDUCED and VULNERABLE at three
  registers, each correct": its rung-2 arm pins the strip's Impaired / Degraded / Vulnerable columns, on a hand-built slice.
- Neighbouring tests by name (the 13 files that read sections/Institutions, and layerBoundaries): 181 passed, that 1 red.

AR-16 pushed at ad376b2b31, hook green; reported to the chair.

## AR-18 — "The settlement feeds itself" in a town that imports a third of its food (CONFIRMED)

- MEASURED (base): the level branch prints in 218 of 600; 200 of them import (import share of need 0.2%–53.6%; thorp 4,
  hamlet 1, village 13, town 52, city 60, metropolis 70); 18 level towns import nothing.
- WORDING (VETOABLE, for the owner's veto list), the level branch where the balance's `importCoverage` > 0:
  OLD "Production and need are in balance. The settlement feeds itself, with nothing spare against a bad year."
  NEW "What is grown here and brought in meets what people eat each day, with nothing spare against a bad year."
  (its siblings' "What is grown here and brought in" / "what people eat each day", and the old sentence's tail). A level
  town that imports nothing keeps the old sentence.
- CURE: `src/pdf/sections/IdentityDailyLife.jsx`, the one branch.
- RED FIRST: `tests/pdf/pdfCureFoodBalanceImports.test.jsx`, 3 tests (Uaxachuitz red on base; two keep cases green on
  both); mutants `importCoverage < 0` and `>= 0`: 1 red each.
- UAXACHUITZ (ACCEPT B W3-3, fingerprint f1fcb26986f58f14, both variants; ACCEPT B's own tool, imports pointed at this
  tree): 01 "FOOD BALANCE Produced 6710 · Needed 9582", "What the city consumes, it cannot fully produce."; 07 "The city
  grows only part of what it eats; the rest comes in from the farms around it and from trade."; 15 before "Production and
  need are in balance. The settlement feeds itself, ..." → after "What is grown here and brought in meets what people eat
  each day, with nothing spare against a bad year." The only line of either PDF's text that moved.
- AFTER (600): "feeds itself" while importing in 0; printed with no imports in 18 (unchanged).
- Neighbouring tests by name (the 15 files that read sections/IdentityDailyLife, the presumedThings walker and its
  sibling): green but for AR-16's named labelLadderParity arm.

AR-18 pushed at e37594de32, hook green; reported to the chair.

## THE CHAIR'S RULINGS ON THE QUESTIONS (2026-12-04)

- AR-14 accepted as built, the classing too. AR-14c (89b2055083): each category card's "N options" follows the same
  rule; a card left with none prints the section's own empty count ("0 options", as the chapter's figure prints 0) over
  its marked rows. Red first (Novoichi's card and an emptied card red on AR-14's file; the failing case green on both);
  mutant (failing rows dropped too) reds the failing case. 11 neighbouring Services files green (143 tests).
- AR-16 accepted by the fallback. FOR THE VETO LIST, the strip: OLD "Total N · Categories N · Impaired 0 · Degraded 0 ·
  Vulnerable 0" → NEW "Total N · Categories N".
- AR-16b: `tests/pdf/labelLadderParity.test.jsx`, the institutions arm, amended by the ruling: rung 2 now pins the
  strip's Total and Categories (once each, not shouted) and the three status words ABSENT there; pass B pins each status
  word ONCE (the pill) instead of twice; the card pill and category tag registers untouched; no arm dropped. The title
  said "at three registers", now false, so it reads "at two registers, each correct, and not at the strip". Reds on the
  pre-AR-16 strip and on a count put back.

## AFTER DEPLOY (named, left by ruling)

- `servicesSlice`'s `totals.impaired / degraded / vulnerable` and its `categoryHealth`, and the Institutions chapter's
  category header count tags, read `inst.status`, which no birth writes: unread or never printed. The strip's true counts
  need the chain-set reader (`tabHelpers.js :: computeChainSets` and the tab's `houseStatus`) lifted below src/components.

AR-14c and AR-16b pushed at 304d1be7fb, hook green; reported.

## AR-22 — "Watch to population 0.4" beside "about one for every hundred people" (CONFIRMED)

- MEASURED over the whole PDF element tree (canon_dossier, phase draft, ACCEPT A's props; 600 births): the label printed in
  600 of 600 Defense strips. After: 0 of 600.
- CURE: `src/pdf/sections/DefenseSecurity.jsx`, that one row entry only: the stat is ABSENT (the Overview's cure). The
  chapter states the fact in words in its Safety tile and guard assessment, and the Overview prints the worded reading
  (`Overview.jsx :: enforcementWords`); a sentence in a stat cell was the only other form.
- FOR THE VETO LIST: the readiness strip OLD "Readiness · Safety · Watch to population N · Food resilience N" → NEW
  "Readiness · Safety · Food resilience N".
- RED FIRST: `tests/pdf/pdfCureDefenseWatchRatio.test.jsx` (Uaxachuitz, Novoichi; the figure is in hand in both): 2/2
  red on base, green after; mutant (the figure back under another label): 2/2 red.
- UAXACHUITZ (fingerprint f1fcb26986f58f14, both variants): "Fortress · Unsafe · 0.4 · 63" → "Fortress · Unsafe · 63",
  the only lines that moved.
- STORED FIGURE MOVED, NAMED, NOT REFRESHED: `tests/ui/safetyReaderBytes.base.json` (read by
  `tests/ui/safetyReaderBytes.test.jsx`): every one of its 300 towns' `pdf.defense` hash moves. The test is ALREADY RED on
  the base cead7ba525 (3173 surfaces listed, 261 of them pdf.defense: the pin predates this base); with AR-22, pdf.defense
  lists all 300. The other 19 files that read sections/DefenseSecurity: green.

## AR-25 — raw keys in the PDF (MEASURED; nothing in this seat's files)

- MEASURED over the whole PDF element tree, every lower_case_with_underscore token, by section: 600 births: NO
  resource/good key (RESOURCE_DISPLAY_LABELS or the goods catalogue) prints anywhere. ACCEPT A's ten: one,
  Palaiopetra's `NotableNPCs` motivation "Win those who govern here over to bringing mountain_timber in for the work at
  the docks.", a person's goal written at birth by `src/generators/people/goals.js` (`resourceFill`, the `want` cell
  over `goodsNeededNotBroughtIn`): not this seat's file, sent to the chair.
- ALSO FOUND (not goods): `SystemStateSnapshot` "Active threat: under_siege" (8) / "plague_onset" (9) in 17 of 600: not
  this seat's file, sent to the chair.

AR-22 pushed at 18ac36918f, hook green; AR-22 and AR-25 reported.

## AR-14b — the abandoned house that is also working (MEASURED; PROPOSED; nothing built)

- MEASURED (600 births + ACCEPT A's ten; whole PDF tree): 11 venture towns (4 Abandoned, 7 Failing). The mark comes from
  the birth's pick (`supplyStory.js :: ventureAtBirth`: the only house using a material the town never had and does not
  buy; read back by `houseInputAtHand.js :: ventureHouseOf`). A chain "runs" by `computeActiveChains`: its resource on the
  land list (or bought, or a substitute) and ANY roster house its keyword patterns match (`matchedInsts`), whatever that
  house's own input.
- (1) A chain prints through a marked house in 4 towns: Abandoned 3 (Novoichi "Stone & Construction" running, no word,
  EXPORT, its ONLY house the Brickmaker; pdfcure-village-21 "Brewing & Malting" Running, EXPORT, only house the Cooper, and
  "Livestock & Dairy" Vulnerable with two other houses; pdfcure-city-16 "Salt & Preservation" Entrepôt, EXPORT, only house
  the Salt works), Failing 1 (pdfcure-town-40 "Livestock & Dairy" Running, with the Stable district). In the three
  abandoned cases the CHAIN is wrong, not the mark: the mark's material (clay, timber, salt) is absent by the same reader
  (`inputAtHandCore`), and the chain's own input is worked by no house (the page itself says "No one here works the stone
  near Novoichi").
- (2) The marked house's keeper appears in relationship or hook lines in all 4 abandoned towns; lines presuming a live
  trade in 2 clearly (Novoichi: clients, position, the hook's buy-out offer; pdfcure-city-20: "holds the licence ... the
  profit is split") and 1 weakly (city-16: "controls a supply he needs"). A failing house still trades, so its lines stand.
- (3) "A visitor ... may find a workshop ready to work and waiting on goods ..." prints in 1 of the 11 (Novoichi). It is
  DS-GEN-18's STALLED pool (`generalStateProse.js :: craftReasonPoolKey`) on a chain with `upstreamMissing`: Novoichi's
  `weapons_armor` (Blacksmiths, missing smelting). It is true of its own chain and reads no venture.
- PROPOSAL (sent to the chair): the cure is the chain card's one reading, shared by the owner's Economics tab, the PDF's
  Services and SupplyChainFlow chapters and the Foundry journal (`chainStateShown.js :: chainAsShown`, with
  `chainHouses.js :: chainHousesOf`): an ABANDONED venture house leaves a chain's houses; a chain left with no house
  prints the venture's mark (`ventureMarkText`), no running state, no export. A failing venture is untouched. Not this
  seat's files. The people's lines: a NAMED LIMIT.

AR-14b's STATE pushed at 4e51fa9535; the proposal sent.

## AR-24 — mentors younger than the people they made (MEASURED; PROPOSED; nothing built)

- WHERE: the kind is drawn in the draft pass of `src/generators/people/ties.js :: drawTies` (on the stream) by
  `src/generators/power/relationshipArchetypes.js :: computeRelTension` (mentor_legacy where the two powers differ by 4+,
  or by weight); the line is chosen draw-free, hash-keyed on the drawn order, by `relationshipArchetypes.js ::
  createTieProseDraw`, from `src/data/npcData.js :: STRESS_ECONOMIC_EFFECTS.mentor_legacy` (desc 8 + 2 reserve, tension
  8 + 2 reserve; every one casts the first card as the teacher). Ages are known at the draw (each card's `physical.age`;
  0 of 2754 ties without both; the years table `data/rareSecrets.js :: RARE_SECRET_AGE_YEARS`).
- NEW ON THE RELEASE against production 813e14228: the four twins ("took ... under their wing early", "spent seven years
  at ...'s side", "still keeps ...'s hours", "once told a full room ... best pupil"), the two reserve desc lines
  ("still gives ... advice", "taught ... patience") and two reserve tension lines; three desc lines reworded.
- COUNTS, 600 births (100 a tier, the Create defaults), mentor tie lines whose teacher's part is played by someone younger
  / by 10+ years: RELEASE 1323 / 982 of 2754 (341 towns at 10+); PRODUCTION 789 / 593 of 1630 (317 towns). The same rate
  on both (about 36% at 10+, every template alike): the age is never read; the release prints 69% more such lines.
- (b) a declared age order fails: every line of the pool casts the first card as teacher, so an inverted pair has no
  admitted line and the pick resolves as drawn.
- (a') ORIENTATION, BUILT IN SCRATCH AND MEASURED (not on this branch): in `createTieProseDraw`, a mentor tie whose drawn
  teacher is younger is WRITTEN the other way round by the product's own `REVERSED_TIE` (the draw, the index and the key
  untouched). Over the 600: the 1323 inverted ties' lines change (the elder teaches), 0 of the 1431 other mentor ties in
  those towns change, 0 towns without an inverted tie move; 372 of 600 records move. Also needed:
  `rareSecrets.js :: superiorOf` reads a mentor tie's `from` as the superior, so it must read the written order too.
  Not this seat's files (generation; the goldens move for 372 of 600).

AR-24's STATE pushed at 69f7f109d1; the proposal sent.

## THE CHAIR'S RULINGS OF 19:52 AND 19:56 UTC

AR-25 is cured at the read, both halves (no birth moves): AR-25b, then AR-25a. AR-14b is granted to this seat
(`chainStateShown.js :: chainAsShown`, `chainHouses.js :: chainHousesOf`), its condition measured before building. The
people's lines of AR-14b are a NAMED LIMIT, NL-4 (after deploy).

## AR-25b — "Active threat: under_siege" on the State snapshot (CONFIRMED)

- MEASURED: 17 of 600 snapshots printed a raw crisis key (under_siege 8, plague_onset 9). The line is composed by
  `deriveSystemState.js` (CLOSE 2's, untouched) from `t.name || t.type`; a stored stressor carries its word as `label`.
- CURE: `src/pdf/sections/SystemStateSnapshot.jsx :: riskShown`: each name on the "Active threat:" line that is exactly a
  stressor's type prints as the page's stress line prints it (`OverviewTab.jsx`: `v.label || v.type`); no new table.
- FOR THE VETO LIST, the names the threat filter can reach: under_siege → "Under Siege", plague_onset → "Disease
  Outbreak", occupied → "Under Occupation", wartime → "Wartime" (the stressors' own labels).
- RED FIRST: `tests/pdf/pdfCureSnapshotThreatLabel.test.jsx`: a siege, an outbreak, and the corpus arm over the 17
  measured towns: 3/3 red on base, green after; mutant (the raw line back): 3/3 red. AFTER (600, whole PDF tree): 0
  underscore tokens anywhere in any PDF.
- ALSO PRINTS IT (not cured here, named): the owner's page, `src/components/settlement/SystemStateBar.jsx` (its risks
  list, line ~177), from the same derived line.

AR-25b pushed at 46a043cbf6, hook green.

## AR-25a — a raw resource key inside a person's stored goal (CONFIRMED)

- MEASURED: the stored goal "Win those who govern here over to bringing mountain_timber in for the work at the docks."
  (Palaiopetra's wharfinger, written at birth by `generators/people/goals.js :: resourceFill`) prints on the PDF's 09
  MOTIVATION row; 0 of the 600 births carry such a key. Other surfaces: the owner's page and the players' page (ACCEPT B's
  owner and player renders on this tree) do NOT print that line (the players' payload carries it as data, unprinted); the
  Foundry journal prints its three first people's wants ("## Wants") through the same view-model string. Production
  813e14228: the same seed births ANOTHER Palaiopetra (population 815, another cast), so the line is NOT CONFIRMED there;
  production's PDF of it prints `mountain_timber` raw twice elsewhere ("Military focus highlights gap: mountain_timber
  processing is incomplete", "Charcoal burner exists but lacks access to mountain_timber"), lines the release no longer
  prints.
- CURE (display only; no birth moves): a new leaf `src/domain/display/resourceKeysInLine.js` (a token EXACTLY a key of
  `resourceDisplayName.js :: RESOURCE_DISPLAY_LABELS` prints as its label in lower case, the goal's own case for goods;
  any other token untouched), applied at `src/pdf/sections/NotableNPCs.jsx` (the major card's MOTIVATION row and the
  compact card's "Motive:") and `src/foundry/journalPages.js` ("## Wants"; no other builder's file).
- FOR THE VETO LIST, inside a stored goal, key → printed: fishing_grounds → "fishing grounds"; salt_flats → "salt flats"; deep_harbour → "deep natural harbour"; shipbuilding_timber → "coastal timber"; river_mills → "mill sites"; river_clay → "clay deposits"; fertile_floodplain → "fertile floodplain"; river_fish → "river fisheries"; hunting_grounds → "hunting grounds"; managed_forest → "managed woodland"; foraging_areas → "wild foraging areas"; ancient_grove → "ancient grove"; grain_fields → "extensive grain fields"; grazing_land → "open grazing land"; crossroads_position → "strategic crossroads"; iron_deposits → "iron ore deposits"; stone_quarry → "stone quarry"; precious_metals → "precious metal veins"; gemstone_deposits → "gemstone deposits"; coal_deposits → "coal or peat deposits"; ancient_ruins → "ancient ruins"; hot_springs → "hot springs / healing waters"; magical_node → "magical ley line node"; defended_pass → "mountain pass"; marshlands → "marshlands"; oasis_water → "oasis and water rights"; date_palms → "date palms and orchards"; glass_sand → "fine glass sand"; desert_salt → "salt pans"; camel_herds → "camel herds"; alpine_pasture → "alpine pastures"; mountain_timber → "mountain timber"; hot_springs_mineral → "mineral hot springs".
- RED FIRST: `tests/pdf/pdfCureGoalResourceKeys.test.jsx`: the reader over every key of the table and over unknown tokens;
  Palaiopetra's PDF and journal (the journal's arm reads the town with the wharfinger first): the Palaiopetra arm red
  with the reader unapplied, green after; mutants: the major card reverted (red), the journal reverted (red), the reader
  passing keys through (2 red). The compact card's site has no born case (its person is a major card in Palaiopetra).
- 59 neighbouring files by name green but for `tests/ui/safetyReaderBytes.test.jsx`, already red on the base; its
  foundry list is the base's own (300 of 300 at the base), unmoved.

AR-25a pushed at f07ded8fd9, hook green; AR-25b and AR-25a reported.

## AR-14b BUILT — a chain does not run through an abandoned house (CONFIRMED)

- GRANT CHECKED: no commit of lane/page-cure-2026-12-04, lane/faith-cure-2026-12-04, lane/headlines-2026-12-04 or
  lane/close-2026-12-02 since the base touches `chainStateShown.js` or `chainHouses.js`.
- THE CONDITION, MEASURED FIRST (Novoichi, pdfcure-village-21, pdfcure-city-16): the silenced chains' goods ("Quarried
  stone", "Building materials"; Brewing & Malting prints none; "Preserved foods") are in NO stored export list
  (`economicState.primaryExports` / `exports` of each town: 0 matches), not in the economics headline ("Top export:
  Sacred wood / Draft camels / Game meat"), not in the Foundry journal's exports. They print only on the chain cards
  (the owner's Economics tab, the players' page, the PDF's Services and SupplyChainFlow), all through the one chain
  reader the cure changes. So: built.
- CURE: `src/domain/display/chainHouses.js :: chainHousesOf` drops the town's ABANDONED venture house from a card's houses;
  where it was the card's only house, the card names it with the venture's mark ("Brickmaker (Abandoned: a failed
  venture.)", AR-14's pill form; the mark's words `ventureMarkText`'s): that is where the mark prints. New
  `chainRunsOnlyThroughAbandoned`; `chainStateShown.js :: chainAsShown` gives such a chain no state, no outputs, no export.
  `src/pdf/sections/Services.jsx`'s card reads EXPORT off the card's chain (it read the stored one). A FAILING venture
  is untouched. Display only: 600 births' born record, public prose and stamped record unmoved (0 of 600 each).
- FOR THE VETO LIST (each card that changes; both PDF variants, the owner's and the players' pages alike):
  Novoichi "Stone & Construction": OLD no word · "EXPORT yes" · "Stone quarry » Brickmaker » Quarried stone, Building
  materials" (tab: Via "Brickmaker", Outputs "Quarried stone · Building materials") → NEW no word · no EXPORT · "Stone
  quarry » Brickmaker (Abandoned: a failed venture.)" (tab: Via "Brickmaker (Abandoned: a failed venture.)", no Outputs).
  pdfcure-village-21 "Brewing & Malting": OLD "Running" · "EXPORT yes" · "Grain fields » Cooper" → NEW no state · no EXPORT ·
  "Grain fields » Cooper (Abandoned: a failed venture.)". Its "Livestock & Dairy": houses OLD "Cooper + Stable master +
  Common grazing land" → NEW "Stable master + Common grazing land" (state "Vulnerable" kept). Tab header OLD "Economic Flows
  (8 active)" / "Productive (4)" → NEW "(7 active)" / "Productive (3)".
  pdfcure-city-16 "Salt & Preservation": OLD "Entrepôt" · "EXPORT yes" · "Salt works » Preserved foods" → NEW no state · no
  EXPORT · "Salt works (Abandoned: a failed venture.)". Tab header OLD "42 active" → NEW "41 active" (players' "41" → "40").
  The Foundry journal prints none of these chains, before or after (unchanged).
- CORPUS (600 + ACCEPT A's ten): exactly the four abandoned-venture cards above change; the failing venture's card
  (pdfcure-town-40 "Livestock & Dairy", Cooper, Running) is unchanged.
- RED FIRST: `tests/pdf/pdfCureChainVenture.test.jsx` (the three towns on the one reading, the PDF's Services card and
  SupplyChainFlow, the journal; Ögedeikhurel's Livestock; the failing keep case): 4/5 red on base, green after; mutant (the
  abandoned house back in the chain): 4/5 red.
- WALKER: `tests/lint/chainPrintSites.walker.test.js` red once on a first form (a `{ chain, town }` literal made the file
  "touch chains"); the literal dropped (the chain was not needed), green. 127 neighbouring files by name: green but
  `tests/ui/safetyReaderBytes.test.jsx` (red on the base, its list unmoved); the page census walker and the raw-key census
  green.
- NL-4 (after deploy, the owner's known limits): a keeper of an abandoned house in a relationship or hook line that
  presumes a live trade (2 clear of 610 births: Novoichi, pdfcure-city-20); the cure is at birth.

AR-14b pushed at 348755deda, hook green; accepted by the chair (the header counts join the veto list).

## AR-25b (join) — 1ccfa9986a

CLOSE 2's e37429213 (AR-2, `dimensionLinesShown`) changed the same `DimensionCard` call, signature and risk rows of the
snapshot, and a trial merge of lane/close-2026-12-02 conflicted. The call site and the signature now read exactly as
CLOSE 2's, and `riskShown` moved to the end of the file: a trial merge in a scratch worktree is clean and the AR-25b test is
green on the merged tree. No behaviour change.

## AR-24 — mentors younger than the people they made (CONFIRMED; the one cure of the round that changes what a birth writes)

- RULED (a′), granted: `src/generators/power/relationshipArchetypes.js` (the tie's written order) and
  `src/generators/people/rareSecrets.js :: superiorOf` (reads the written order).
- CURE: in `createTieProseDraw`, where the card a mentor line would name first is younger AT ALL than the other (each
  card's age words in years, `RARE_SECRET_AGE_YEARS`), the line is written the other way round by the product's own
  `REVERSED_TIE`; the age test is made on the order the line would be written in (a pair's second tie written in its first
  tie's order is judged as written; the trial judged the drawn order). Equal or unknown ages keep it. `superiorOf` takes a
  mentor tie's mentor as the card its line names first.
- PROOF, measured on this branch over the 600 (every mentor tie, in the order WRITTEN):
  (1) no draw: the change reads two cards' ages and sets a flag; the same seed twice gives byte-identical records (600 of
  600; and in the test);
  (2) mentor lines whose teacher is younger: 1310 -> 0 (973 of them by 10+ years); the drawn-order count reported before,
  1323, counted 24 ties the base already wrote reversed (TAIL-TIES-2 T6); every one of the 1310 changes (desc and tension
  together), 0 of the 1444 other mentor lines change, 369 records move, 0 records of towns without such a line move; one
  town's secret moves (its `superior` now the written mentor);
  (3) THE SWEEP of the readers of a mentor tie's direction: `rareSecrets.js :: superiorOf` CHANGED (read `from`); the tie's
  re-render (`generateSettlementPipeline.js :: refreshRelationshipProjections`) and its temper (`ties.js ::
  temperOfTie`) read the stored variant through `tieIndexOf` and already follow the written order; the relationship rows
  on the owner's page and the players' page (`RelationshipsTab.jsx`), the PDF's Relationships chapter and person cards,
  and the Foundry journal print the stored line and an undirected pair header ("A and B · Mentor and Successor"): they
  read the written text; NOT direction readers: `goalFamilies.js` (the mentor goal cell is written true from either end),
  `settlementPolitics.js` (warm tie kinds, unordered), `settlementNarrative.js` ("are teacher and heir", both),
  `hookThemes.js` (the kind's theme), `publicSafe.js` (PAGE-CURE's: it reads `from` / `to` only to strip a veiled end's
  role, and the ends do not move), `factionDynamics.js` / `factionStanding.js` / `factionArchetypes.js` / `cardDoor.js`
  (no tie reads). The AI grounding bundle carries the kind's theme only. NAMED: `supabase/functions/_shared/engineBundle.js`
  bundles this generation code; it is not rebuilt here (no edge bundle is), so the server engine writes the old order
  until the deploy rebuilds it;
  (4) OLD SAVED TOWNS print as stored: their lines are stored text; a re-render keeps the stored variant (no flag, the old
  order); `superiorOf` runs at birth only. No migration and no re-stamp is implied.
- RED FIRST: `tests/generators/pdfCureMentorElderFirst.test.js`: the corpus arm (10 births, 2 a tier, each writing a
  younger teacher at the base; 21 such lines) and the `superiorOf` arm red on the base, green after; the same-seed arm;
  mutants: the reversal off (corpus red), `superiorOf` reading `from` (its arm red).

- STORED FIGURES (named, NOT refreshed). 402 test files that read generation goldens, the edge bundles or ties, run by
  name: 26 red with AR-24, 25 of them ALREADY RED ON THE BASE (the lane's unsigned goldens: generatorGoldenMaster,
  generatorGoldenMasterLit, engineBundleReplay, engineServiceStoreParity, engineServiceCore, edgeSharedBundleReproducibility,
  dossierProseManifest, editCorpusRatchet, dmLayerGoldenIsolation, heraldKnowledgeDeskGolden, pipelinePinnedMode / Choosers,
  generationForkCensus, mergeLadderHeldKeys, and the rest); AR-24 moves rows within them for the 369 records that carry an
  inverted mentor line. ONE red ONLY because of AR-24: `tests/domain/bar4PeopleKinds.test.js` › KEEP r2r-village-16
  ("Hildegard Maier named Zita Lange as successor in front of witnesses."): Zita Lange is the elder of the pair, so she is
  now the teacher, and as she heads no power Hildegard Maier sits in, the product's own successor rule gives the line's
  twin ("Zita Lange once told a full room that Hildegard Maier was the best pupil they had taught."). The pin is not
  edited (yours to rule). The edge bundle `supabase/functions/_shared/engineBundle.js` is stale until the deploy rebuilds
  it.
- THE LIGHTING CENSUS (its door, LAST; not refreshed here): `tests/lint/sovereigntyLightingContract.walker.test.js`'s
  file count 3988 -> 3996, the eight new test files of this seat (pdfCureServicesVenture, pdfCureInstitutionsStrip,
  pdfCureFoodBalanceImports, pdfCureDefenseWatchRatio, pdfCureSnapshotThreatLabel, pdfCureGoalResourceKeys,
  pdfCureChainVenture, pdfCureMentorElderFirst), with their titles. Its each-family park ceiling (106) was exceeded by four
  of them (110): those four now take the walker's own form, one plain test looping over its rows (no assertion changed),
  in their own commit; the ceiling holds at 106.

AR-24 accepted by the chair (NL-2 struck). `PDFCURE DONE c67a0f4544` sent.

## AR-24k — the KEEP witness moves with the ruled birth

- MEASURED over the 600: successor lines ("… named … as successor in front of witnesses.") 28 before AR-24, 32 after (not
  under half: the line stays in the product).
- `tests/domain/bar4PeopleKinds.test.js`, the KEEP row r2r-village-16 (its namer the younger of the pair, the class AR-24
  cures) → r2r-village-41 "Wen Tang named Haruka Wang as successor in front of witnesses." (the namer late sixties, the
  named late thirties; the namer heads the Elder Council the named sits in), the test's own `born()`, found among 240
  census towns (r2r-hamlet/village/town/city 0–59: 13 such lines, all true by the pin's condition). Two witnesses kept,
  the assertion untouched, r2r-hamlet-18 untouched; the whole file green (16 tests).

## NEXT

Done; CLOSE 2 takes this tip last at the join.

## AFTER THE JOIN (2026-12-05) — on lane/pdf-cure-2026-12-04, fast-forwarded to JOIN-1 240f365c6 (it held this tip)

- AR-26 (tab vs PDF threat badge): NOT REPRODUCED on 600 births (this tip, production, the close tip: 0 of 3000 rows),
  nor on CLOSE 2's named towns; closed by the chair.
- JOIN DEBTS: 51c8fbe907 (negativeAssertionAnchor: this seat's 6 negatives anchored), 1c4668022b (seedLoopTotality: 4
  loops collected), 0ee69aec9d (the mutation manifest's row for pdfCureMentorElderFirst, its two mutants run again on the
  joined tree, each killed). Left, not this seat's: FAITH-CURE's dailyLifeMagicPractitioner and politicalFlavorHeresyHunted
  (anchors), five other seats' manifest rows, the lighting census's file count (its door, LAST).
- AR-27 (the chair's ruling (b)): the Resource Pressure risk "N vulnerable supply chains" counts the chains with a depleted
  resource or a substitute in use, where the cards mark Vulnerable by the chain's state: the line printed in 426 of 600, N
  other than the cards' in 290 (production 289 of 402), N equal to the chains it counts in 426 of 426. Shown at the one
  reader both print sites use (`systemStateLinesShown.js :: dimensionLinesShown`, matched by its exact form,
  `SHORT_CHAINS_RISK`) as the chair's words. FOR THE VETO LIST: OLD "N vulnerable supply chain(s)" -> NEW "N supply
  chain(s) short of a resource" (426 of 600 births). After: the PDF prints "vulnerable supply chains" in 0 of 600; 426
  relabelled; no other driver or risk of any dimension moved; `deriveSystemState.js` byte-equal. Test
  `tests/pdf/pdfCureShortChainsShown.test.jsx` (W3-3 Uaxachuitz and Palaiopetra: the drift arm holding the model's written
  line to the reader's pattern, the reader arm, the PDF snapshot and the owner's bar opened): red on the base, green after;
  mutants: the relabel off (2 of 3 red), the pattern drifted (3 of 3 red). Stored figures: none found (the page census
  green; safetyReaderBytes, red on the base, hashes no snapshot); the lighting census's file count +1 (this file).
- AR-7c (d0c22376be; the chair's ruling, 2026-12-05): the threat assessment's well-off reader widened by one tier (prosperity
  >= comfortable), the same words. MEASURED on 1,200 (this seat's 600 + 600 of CLOSE 2's `ar-` shape): a denying lead in a
  Comfortable town 123 (short 94, late 25, none 4), every one beside its snapshot's "Comfortable prosperity cushions shocks";
  production words the row otherwise ("Chronic underfunding limits emergency response..." in 53 Comfortable towns, "Economic
  base cannot support crisis response." in 7). FOR THE VETO LIST: "Money is already short; a long crisis would empty the
  reserves." -> "A long crisis would empty the reserves." 94; "The defenders are already paid late; a long crisis would empty
  the reserves and wear down the people who defend the place." -> "A long crisis would empty the reserves and wear down the
  people who defend the place." 25; "There is no money to meet a crisis; ..." -> "A long crisis would empty the reserves." 4;
  0 rows outside the Comfortable tier. Pins: defencePayReadsStanding (the Comfortable shape joins the well-off arm),
  threatEconomicProsperity (the flag moved to the widened reader, a Comfortable arm gained), threatAssessmentTwoSurfaces
  (witnesses re-keyed by identity, r2r-thorp-3/-14 -> r2r-thorp-9/-31; assertions unchanged); red on base 5 of 11; mutants
  >= prosperous (5 red) and >= moderate (1 red). Yekebalik (w2-hamlet-1) re-rendered: the PDF's one line moved; the owner's
  page byte-equal (the tab prints no money line on that row).
- AR-14d NAMED, not built: the "workshop ready to work and waiting on goods" sentence (DS-GEN-18, STALLED, new on the
  release, production 0) prints in 33 of 600 and reads the first stalled chain whose house can be named
  (generalStateProse.js :: stalledChain); in 0 of 33 is that chain's house an abandoned venture (no venture town among
  them); in Novoichi it is the garrison chain (Town watch), not the brickworks. Seen, not ruled: 14 of the 33 are garrison,
  fortification or caravan chains a reader would not call a workshop.
- AR-14e BUILT, (D) (the chair's third ruling, 2026-12-05; VETOABLE by the owner): the workshop sentence is said only of
  a craft chain. The cure sits on the SENTENCE (`src/domain/display/stateProse/craftWorkshopLine.js :: craftReasonCorpus`,
  one condition at the call in `generalStateProse.js`): the chain is chosen as before, and for a chain whose `needLabel`
  is not Manufacturing & Crafts or Raw Materials & Fuel the composer is handed the STALLED pool without the workshop line
  (vid 5). The draw is rendezvous over stable vids, so only the births that drew it move, each to the pool's next line.
  Two earlier shapes measured and set aside: (a) the filter on the STALLED reading moved 90 of 600 (all to BOUGHT-IN,
  the other 80 STALLED lines included); a strict withhold would have emptied the same 90 callouts.
  MEASURED (the whole PDF, 600 births, before 2dfac1f63c / after): 16 moved, 584 byte-equal, nothing else in any section;
  the sentence 33 -> 17, off a non-craft chain 0. FOR THE VETO LIST (old -> new, 16 of 600; garrison 7, fortification 4,
  caravan_trade 3, furs_north 2), all from "A visitor at X may find a workshop ready to work and waiting on goods that no
  trade in the place makes." to: "Some of X's work goes only as far as the goods it needs from elsewhere allow, and stops
  where they stop." 4; "X has the hands for some of its work and not the goods that work starts from, and the hands alone
  cannot supply them." 4; "Some of X's work is held up for want of a supply that nothing in the place provides, and it
  stays held up until that supply is found." 3; "No trade at X makes what some of its work needs, so that much must come
  from elsewhere or be done without." 3; "Some of the work at X needs goods that nothing here makes." 2. Named: a stalled
  fur trade no longer gets the workshop sentence (2 of 600: Khanserai, Neadton). The owner's Economics tab reads the same
  desk: the same line on both faces.
  Test `tests/pdf/pdfCureCraftWorkshopLine.test.jsx` (Novoichi and Tallzamin, garrison: the tab and the PDF; Caerthorpe
  and Bhagaagam, one craft family each, the sentence kept; the cut; the rendezvous arm, 400 seeds): red on the base
  (Novoichi, Tallzamin), green after; mutants: the craft test inverted (3 of 4 red), the wrong vid cut (2 of 4 red).
  Lint family over the new test: clean; the reds are the join's, named above (FAITH-CURE's two anchors, five manifest
  rows). STORED FIGURES NAMED, NOT REFRESHED: the wiring census's stamp of `generalStateProse.js` (census 0b122d7f61c1;
  `dossierStateProseProjection.contract`: +2 red, "census STALE", the base already 2 red on the shift register); the
  lighting census's file count (3996 stored; 4018 measured, this file 1 of the 22). The file's max-lines ceiling (800)
  held, not raised.

## THE OWNER REOPENED THE LIST (2026-12-05: "fix those 10 before the release"): D-6, D-7, D-8 to this seat

- D-6 PROPOSED, nothing built (to the chair 02:3x UTC): "(Failing: a failed venture.)" is a display fill
  (`supplyStory.js :: ventureMarkText`), not stored; the birth stores only the kind, in the house's gap row line ("The
  pottery is failing: no clay lies near and none is brought in."). A cure there reaches saved towns too. Readers keyed on
  the words: `crisisStoppedRow.js` VENTURE_MARK, `journalPages.js` (the word before ":"); pins leftMarks, law8. Proposed:
  "Failing: a venture going under." (recommended) / "... short of what it works." / "... still trading, not for long."
- D-8 BUILT: DS-ECO-10's {good} reads the exports the page prints (`economyStateProse.js :: exportGoodAsPrinted`, the
  posture call's own slot; every other {good} as it was). MEASURED over the 600: the two fills equal in 600 of 600, the
  posture line on the tab desk and in print byte-equal in 600 of 600 (no birth's export passes the fill's lower-case shape
  `bareCommonFill`, so the {good} lines are drawn in none today: the slot is latent). Test
  `tests/domain/pdfCureExportGoodAsPrinted.test.js` on a constructed record (pdfcure-thorp-5 with exports "toll revenue",
  "salt": the page prints "salt" alone, the posture reads limited): red on the base (the line named the toll revenue), green
  after; mutants: the record's list read again (red), the slot not passed (red). No wording changed. Stored figure NAMED,
  not refreshed: the wiring census's stamp of `economyStateProse.js` (census 2914d7d5a7c2). The walkers red at this tip are
  the same 14 with and without D-8 (diffed).
- AR-14e DEBTS (this seat's own, found running the wider walker set over D-8): `proseDrawnAnchors` (the AR-14e test's 3
  literal state-prose anchors) and `tuningRegister` (`craftWorkshopLine.js`'s WORKSHOP_VID, one unregistered named
  constant, 541 -> 542). Cured: the anchors computed through `tests/helpers/drawnProse.js :: variantByVid` (the workshop
  member vid 5, the members taken vid 8); the vid carried as an id record, `WORKSHOP_LINE = { blockId, poolKey, vid }`
  (no ceiling raised). Both walkers green; the test green, the inverted-craft mutant red (3 of 4); behaviour byte-equal.
  Red before AR-14e (measured at 2dfac1f63c), not this seat's: proseComposed, proseWiringCensus (2), ruinFilterRoster,
  the projection's shift register.
- D-7 BUILT: THE ROOT is the flag's house test. `priorityHelpers.js :: crimeIsGovt` is raised before the roster of
  powers exists, on `hasCriminalInst` (a house by name: "smuggling" among the words), so a lone "Smuggling waypoint"
  raises it in a town whose powers hold no criminal faction; DS-POW-5 then said the gang bosses rule. MEASURED (this
  tip; production 813e14228 the same flag figures, and production draws no structure line at all: the line is new on
  the release): criminal dial (criminal 100, dials randomised) 700: flag 2, no criminal power 1; criminal 100 fixed 700:
  0; defaults 600: flag 6, no criminal power 2. All three are a waypoint's town. PAGE-CURE's crim-22 / crim-436 did not
  reproduce under the recipes tried (their recipe is not on their branch); the class did. THE CURE at the desk (the flag
  cannot be cured where it is raised in one condition: no roster exists there): `powerStateProse.js :: flagsBorne`
  hands `structureFlagPoolKey` the flag only where a criminal power holds a seat (`crimeSignal.js :: crimeSignalOf`,
  `seated`, the crime signal's one home); otherwise the next flag speaks, or none. No birth moves; the record, the flag
  and the label are untouched. FOR THE VETO LIST (3 of 1,300; each line -> no structure line): Kilfield (d7-127) "There
  is no law at Kilfield but what the gang bosses enforce. They keep a kind of order and charge for it, and whoever
  cannot pay goes unprotected."; Vatansaray (pdfcure-hamlet-1) "Newcomers at Vatansaray learn quickly that a grievance
  goes to whoever runs their part of the place, not to the Feudal Stewardship, and that the hearing has a price.";
  Drumshaw (pdfcure-village-53) "The Elder Council at Drumshaw holds the title and little else. The gang bosses settle
  disputes, collect debts and hand out punishments, and the village pays them as it would pay a tax." Every other field
  of the 2,000 births byte-equal. NAMED, NOT BUILT: Vatansaray's label "Unstable — criminal governance" stands over no
  criminal power (the baseline label reads the same flag, `governanceNarrative.js`); a generation cure (the waypoint not
  a criminal house for this flag) would move labels, services and safety text, and is the owner's to call.
  Test `tests/domain/pdfCureCrimeIsGovtBorne.test.js` (Vatansaray and Drumshaw red on the base, green after; Ventoplenum
  and Bhagaagam keep the line; the reader's arm); mutants: the powers not handed (1 red), the test inverted (3 red).
  PIN AMENDED: `powerStateProseDesk.test.js` ALIVENESS: the crime-as-government state now carries a criminal power (the
  ruling's definition of holding it); every other state as it was. Stored figures NAMED, not refreshed: the wiring
  census's stamp of `powerStateProse.js` (census 23a1d992dc07) and its counts (7 arms of proseWiringCensus beyond the
  base's 2: rows by source standing LICENSED 131 -> 125, relation rows, the alias draft, the synonym table).
- D-6 BUILT (the chair's ruling: wording 1; the owner holds all three): the failing venture's mark "Failing: a failed
  venture." -> "Failing: a venture going under." ("Abandoned: a failed venture." unchanged). A display fill, so saved
  towns read it too (nothing stored moves). ONE STRING: `supplyStory.js :: VENTURE_MARKS` is the marks' one home, and
  every reader of their words reads it there (`crisisStoppedRow.js :: isVentureMark` and its gate, the page laws law8
  and law11Supply, supplyStoryLaw, leftMarks); a swap is that one line and one re-run. MEASURED over the 600 (before /
  after): 7 towns; the owner's readers 16 rows old -> new (9 services, 7 houses), the 7 abandoned rows unchanged; the PDF
  25 prints old -> new (Services 9, Institutions 16), nothing else in any section; the Foundry journal prints only the
  mark's first word ("failing"), unchanged; the chain cards name only an abandoned venture, unchanged. FOR THE VETO LIST:
  "Failing: a failed venture." -> "Failing: a venture going under." (16 rows on the owner's tabs, 25 PDF prints, 7 of
  600 towns), e.g. "Charcoal supply (Failing: a venture going under.)". Test `tests/pdf/pdfCureFailingMark.test.jsx`
  (pdfcure-town-29, pdfcure-hamlet-3; Novoichi's abandoned mark kept; it pins the defect, not the words): red on the
  base (2 of 3), green after; mutants: the old words (2 red), the gate blind to the failing mark (1 red). PIN AMENDED,
  VETOABLE: supplyStoryLaw's E held the marks at exactly four words; it holds them at most five (the ruled words are
  five). Stored figure NAMED: the lighting census's file count (3996 stored; 4021 measured, this file 1 of them).
  Unchanged by D-6 (red on the base with the same count): safetyReaderBytes (3,233 rows).
- D-7b BUILT, candidate (ii) at the source (the chair's ruling: build the one that moves only the no-power towns).
  EVERY HOME OF THE FLAG writes at birth (stored): `servicesGenerator.js` (the gang's court: "Dispute resolution
  (criminal)" and its siblings), `safetyProfile.js` (the safety label "Dangerous — Criminal Governance" and its
  description; the crime type "Criminal governance"; a plot hook), `governanceNarrative.js` (the baseline stability label
  "Unstable — criminal governance"; a recent-conflict line), `ties.js` (anyActive); only the power desk's structure line
  (D-7) is read at display. CURE (ii): `priorityHelpers.js :: getStressFlags` reads the estate without its smuggling
  waypoints before it calls crime the government (`crimeSignal.js :: isSmugglingWaypoint`, the crime home; the waypoint
  stays a criminal house for every other reading). MEASURED, whole records fingerprinted field by field (two levels), 2,000
  births (700 criminal dial, 700 criminal fixed, 600 defaults): 3 moved, all no-power waypoint towns; 1,997 byte-equal.
  Kilfield (d7-127): 2 fields (the court, the safety profile's crime type and hook). Vatansaray (pdfcure-hamlet-1): 8 fields;
  "Unstable — criminal governance" -> "Vulnerable (decisions shaped from outside)", "Dangerous — Criminal Governance" ->
  "Moderate", "The criminals are the government here. ..." -> "People here watch over one another's doors, and word of any
  trouble travels fast.", the recent conflict "Two of the stronger families have been resolving disputes ..." -> "A dispute
  over water access has run for two seasons, ..."; the court, crime type and hook gone (its people and the trace follow).
  Drumshaw (pdfcure-village-53): 2 fields; the crime type "Criminal governance" -> "Background crime"; the court and hook
  gone. Each reads WHOLE: no criminal-governance word left anywhere in the three records. CANDIDATE (i) (the roster's
  consumers read the flag only where a criminal power is seated) was not built: the safety profile is written in the
  economy step, before any roster exists (steps: economy -> power -> reconcile -> population -> narratives -> assemble),
  so (i) would leave "Dangerous — Criminal Governance" and its crime type beside a cured stability label unless the
  profile were rebuilt after the roster; (ii) reaches every home at once. Witness towns beyond the 2,000 (the census
  corpora): r2r-village-53 and bar0-hamlet-under_siege-rand-7, both waypoint-only with no criminal power, lose the court
  too; r2s-wartime-town-3 (a Thieves' Guild) keeps it. A SAVED town keeps what it stored until its next save (the D-7
  desk guard still covers its structure line). Test `tests/generators/pdfCureCrimeGovtWaypoint.test.js` (red on the base,
  green after; mutants: the filter removed, the home reading another house, both killed; manifest row
  pdfcure-d7b-crime-govt-waypoint-mutants-executed-2026-12-05). PINS AMENDED: bar3ServicesRows REWORDED (the court's two
  rows proven in r2s-wartime-town-3; a new arm: the waypoint-only towns print the court in neither words; red on the base);
  tailDefeconSafetyLines #15308 (r2r-village-53: the vacuum line still absent, the anchor now a crime line the town
  prints); pdfCureCrimeIsGovtBorne (the waypoint arm reads a saved town carrying the old flag). Red at the base, not this
  unit: generationForkCensus A1 (the control row's hash).
- D-13 BUILT (the chair's ruling (A), amended to the RESTING VEIL): the public economy stamp's export posture counts, and
  its {good} names, the exports of the page the party link builds (`publicProseCompose.js :: ctx.servedRecord`:
  projectShareVeil(toPublicSafe(the owner's record), writeShareVeil({}, [])), built once per save; `economyDeskRead.js`
  takes it as `exportsFrom`; the owner's page, the DM desk and the owner's player-view screen draw on the record, as
  before). THE DROPPER, measured: not `toPublicSafe` and not the veiled record (both keep "Contraband goods (transit)"),
  but the resting share veil, which hides the criminal house; the export that house bears out leaves the printed column.
  MEASURED (2,100 births: 700 fixed dials, 700 Create's dials, 700 criminal dial; the page built as the party link builds
  it): before, 2 stamps disagreed with their players' column; after, 0 (the 2 moved, each to its column's class; the
  other 2,098 stamps byte-equal; the DM desk, the owner's player-view draw and both columns byte-equal, 2,100 of 2,100).
  FOR THE VETO LIST (existing pools, no new words): Nektarrema (d13-create-438, a thorp): "Ask what this thorp sells and
  you get one answer, given without hesitation and without a second item." -> "There is no trade out. Whatever surplus
  there is stays, and is eaten or worn here."; Knockwell (d13-create-330): "A merchant who comes to Knockwell for one thing
  usually leaves with two or three." -> "Ask what this thorp sells and you get one answer, given without hesitation and
  without a second item." THE NAMED LIMIT (pinned as the known shape): the stamp is composed at the save under the
  resting veil; a share whose veil the owner lifts on that house prints the export while the stamp counted it out, until
  the next save (the stamp says less than that page, never more). KNOWN-LIMITS SENTENCE (the guarantee side): "The
  players' page's trade sentence is counted from the export column the page shows at its resting veil, recounted at
  every save." COST AND REACH: the served record on the largest of 20 metropolises (Nahrganj, 478 KB) ~112 ms median per
  save, inside a compose of ~337 ms; chunks: galleryVeil.js was already in the composer's static graph (via
  shownTraditions.js -> traditionDescription.js; 610 modules either way), so no module moved; one chunk grew,
  `economyDeskRead` (+68 B raw, +17 B gzip), which is not among the 8 first-paint files and is referenced by no worker; first
  paint +0. No cycle (galleryVeil.js's 224-module graph never reaches the composer). OTHER COUNTS OFF THE OWNER's RECORD
  in the public economy composition, listed and not widened: `entrepotUnderNoImport` (the posture's entrepôt arm counts
  the printed imports and exports off the record; 414 entrepôt stamps over the 2,100), `partialUnderNoExport` (DS-ECO-11,
  the resources lens), the trade-profile key (the record's raw list), the shared {good} slot of the other blocks. Future
  stamps only: a saved town keeps its stamp until its next save. Test `tests/components/pdfCureStampServedExports.test.js`
  (red on the base 3 of 3; the standing arm over 50 births of the Create corpus through the party link's chain; the
  known-limit pin); mutants: the count off the owner's record (3 red), off the veiled record (3 red). Stored figures
  NAMED, not refreshed: the wiring census's stamp of `economyStateProse.js` (as D-8) and its count "held facts with no
  pool keyed on them" 33 -> 34. Red at the base, not this unit: dossierProseManifest (3 arms).

## MS-1 (the magic shop's printed lists; the owner: "Fix this release") and MS-2 (measure only)

- MS-1 MEASURED (the figure of record, the chair's acceptance): the rule applied in a harness only (HEADLINES' ten families;
  "Ritual components" not magical), 600 births at the defaults: withheld somewhere 252, exports 157, chain outputs 238 (as
  raw outputs; WITHDRAWN as a printed-surface count by the chair: re-stated after BH-1 as the CARD prints them), cards left
  with no output 24, Exports lists emptied 0. Readers through the printed list: the PDF headlines and cover, D-8/D-13's
  posture and stamp, entrepotUnderNoImport, partialUnderNoExport, systemStateLinesShown, validationOnPage, the cards.
- MS-2 MEASURED, no build (ruled): "Wizard Tower" (line 165) is reached by no house; the catalogue's "Wizard's tower"
  resolves to its own menu (line 1622); both from the first commit e608542bd2. Whole table: 31 of 299 menus reached by no
  catalogue house name and no birth. Draw stream: the union on the tower moves 33 of 600 towns, other houses' service rows
  too (one shared stream). To the after-deploy list as a data clean-up.
- MS-1 ROUTES (the chair's ruling (A), amended to routes 1-3): three readers that escaped the printed lists read them, as
  CURES: (1) the Summary tab's copied "Exports:" line -> `exportsAsPrinted`; (2) the Economics tab's market prices -> the
  printed list (`marketPrices.js :: deriveMarketPrices` takes `exportsShown`, handed `tradeListsAsPrinted` at the call
  site, so no file writes a trade list); (3) the PDF chain table's OUT cells on the killswitch path (`pdfVisualChains` off)
  -> `chainOutputsShown` (EconomicsTrade.jsx :: outsShown, over the record's chains in the slice's own order). The two
  custom-chain readers (the owner's flow nodes, the PDF's flow line) stay raw: custom chains print as their author defined
  them. MEASURED (600 births, base vs routes): the PDF at the defaults byte-equal 600 of 600; the Summary copy moved in 334,
  only its "Exports:" line, a subset by item in order in 334 of 334 (90 items now carry the column's own "(transit)" mark);
  the Economics tab (rendered, with and without a saveId) moved in 0 (37 towns print the price section; none changed); the
  killswitch chain table moved in 540, only OUT / NORMALLY YIELDS cells, each its chain's outputs less what the card
  withholds, 347 rows left with no OUT cell. FOR THE VETO LIST, verbatim: Summary (pdfcure-thorp-7) "Exports: Medicinal
  herbs, Wild honey, Transit trade, Coal." -> "Exports: Medicinal herbs, Wild honey, Coal."; (pdfcure-hamlet-21) "Exports:
  Furs and pelts." -> "Exports: Furs and pelts (transit)."; (pdfcure-town-16) "... Wild honey, Candles and wax, News and
  information, ..." -> "... Ritual components, News and information, ..."; the killswitch row with no output (pdfcure-
  thorp-2): "Grain & Bread · Running · OUT Baked goods" -> "Grain & Bread · Running" (the next chain's row follows);
  (pdfcure-thorp-16) "OUT Baked goods, Grain surplus, Agricultural surplus, Bulk food exports" -> "OUT Grain surplus, Bulk
  food exports"; (pdfcure-town-5) "OUT Flour and meal, Milled lumber, Fulled cloth" -> "OUT Flour and meal, Milled lumber".
  FOUND, NOT IN THE RULED ROUTES (to the chair): SupplyChainFlow's export mark reads the raw exports (an output already
  shown marked exported); the quick guide's "Its leading export is ..." reads the raw first export (30 of 600 differ from
  the printed first export, e.g. "Transit trade"). Tests: `tests/components/pdfCureTradeListRoutes.test.jsx` (red on the
  base 5 of 5; the players' page: Nektarrema's Summary prints "Exports: none."), `tests/architecture/printedTradeListsRoute.test.js`
  (the standing source test: every raw read on a printing surface a named allowance, the allowances live, the routes in
  place); mutants: each route reverted alone (Summary 5 red, prices 2 red, PDF 4 red). Stored figure NAMED, not refreshed:
  the observed-shape register's row "src/pdf/sections/EconomicsTrade.jsx / outputs on chains" (its read routed away; the
  erasure guard reads it as erosion because the custom chains' `c.outputs` remains in the file). No print golden moved.
- BH-1 MERGED (2026-12-05): 16c824e2b8 (lane/buy-hire-2026-12-05; `townOffers.js`, its table and its test) by merge
  c095777edd; a clean merge of its three files. The MS-1 rule reads it (`townOffersFamily`, `offerFamiliesOfLabel`) and
  writes no reader and no family table of its own.
- MS-1 ROUTES 2 (the chair's "ROUTES 2 SEATED"): the leading export's homes read the printed first export
  (`exportsAsPrinted`): the quick guide's "Its leading export is ..." (`settlementQuickGuide.js :: composeMaterialTruth`),
  the dossier view model's top export (`deriveTopExport`, through `tradeListsAsPrinted`), the PDF summary's
  (`pdf/lib/viewModel.js`), and the Cover's fallback where no printed list is handed in (now the summary's, never the raw
  first). The headline and the Cover already read the printed list. The PDF chain flow's EXPORT mark reads the printed
  list alone: no town, no printed list, no mark (its raw `primaryExports` prop and first-word match are gone, and the
  EconomicsTrade call hands none). MEASURED (600 births, base c095777edd vs cure): the guide line moved in 30, exactly the
  30 whose printed first export differs from the record's (27 name another good, 3 drop the clause where the page prints
  no export); the players' page the same 30; the dossier and PDF summaries agree with the guide in 600 of 600; the whole
  PDF byte-equal 600 of 600 (the guide's line prints on the web Overview; the mark had the town at its one product
  caller: 0 moved). FOR THE VETO LIST, verbatim: (pdfcure-thorp-47) "... secure. Its leading export is transit trade." ->
  "... secure. Its leading export is coal."; (pdfcure-thorp-82, no export printed) "The economy is struggling; the food
  supply is under pressure. Its leading export is transit trade." -> "The economy is struggling; the food supply is under
  pressure."; (pdfcure-hamlet-21) "... Its leading export is furs and pelts." -> "... Its leading export is furs and pelts
  (transit)."; (pdfcure-metropolis-77) "... Its leading export is toll revenue." -> "... Its leading export is healing
  waters (bottled).". The players' page names no export the page withholds (Nektarrema). The standing source test's
  allowances shrank by ten; what stands is each named with its sentence (the custom-chain readers and the compendium's
  chain manager as ruled; the view models' carriers that print nothing; the non-chain `.outputs` the pattern catches;
  the headline's bare-slice fallback; the chain flow's no-town outputs, which no product caller reaches). FOUND, NOT
  ROUTED (a different sentence, to the chair): the simulation drawer's "It survives by ..." (`simulationSpine.js ::
  deriveSurvivesBy`) reads the record's first two exports: 41 of 600 name "transit trade" or "toll revenue" that the
  Exports withhold. Tests: `tests/components/pdfCureLeadingExportRoutes.test.jsx` (red on the base in 4 of 5; the fifth,
  the mark with the town, is the standing hold) and the standing source test's ROUTES 2 arm.
  Mutants (each red in a behavioural arm): the guide, the dossier, the PDF summary, the Cover's fallback each back on the
  raw first export; the mark on a bare chain; the mark on every output of a town. Stored figures NAMED, not refreshed: the
  trade-list writers' register (`tradeListWriters.walker.test.js`: the rows for EconomicsTrade.jsx and SupplyChainFlow.jsx
  are now stale, their raw `primaryExports` hand-off gone) and the lighting file count (4026 -> 4027, the new test file).
  The 193 test files that import the changed modules: 192 green; the one red, safetyReaderBytes, was red before.
- MS-1 ROUTES 2 ACCEPTED (the chair, 2026-12-05). Its rulings: the allowances (a)-(d) stay, each with its sentence; "It
  survives by" stays raw on the OWNER's surface ("what the town lives by, not its export list") and reads the served
  page's printed exports on a players' surface (ROUTES 3); the tradeListWriters rows and the lighting count are named for
  the join's door; the rule's tests carry one arm on a magical LEADING export.
- MS-1 ROUTES 3 (ROUTES 2 WIDENED, after ROUTES 2 was pushed; the security reader's amend and addition):
  (1) THE AMEND: the PDF's fallback chain table (`pdfVisualChains` off) prints its OUT / NORMALLY YIELDS cell by the
  card's own reader (`economicsCrisisMarks.js :: chainOutputsOnCard`, ruling CY1), not `chainOutputsShown`; the row's
  yield word reads the same chain (`printedChains[i]`, not the record's i-th: 0 moved). MEASURED (600 births, flag off,
  base 0264b4c88c): 95 towns moved, only those cells; 7,652 cells -> 7,650 (two rows whose card prints no output keep
  their row with no cell: pdfcure-town-57, -city-88); after, every cell is its card's list, 7,650 of 7,650. Verbatim:
  (pdfcure-village-34) "NORMALLY YIELDS Processed textiles, Dyed cloth, Fine textiles" -> "NORMALLY YIELDS Processed
  textiles, Fine textiles"; (pdfcure-town-4) "NORMALLY YIELDS Finished clothing, Dyed cloth, Tailored garments, Livery
  and uniforms" -> "NORMALLY YIELDS Finished clothing, Dyed cloth, Tailored garments". THE TWINS: the default
  SupplyChainFlow and the Services chapter read `chainOutputsOnCard` already; the cell was the one twin on the reading
  beneath. NAMED for the chair: the card prints its first THREE outputs; the cell prints the card's whole list (3,063 of
  8,101 chains carry more than three).
  (2) THE ADDITION: the Economics tab's price list quotes the imports the page prints (`marketPrices.js ::
  deriveMarketPrices` takes `importsShown`, handed `tradeListsAsPrinted(...).imports`: none where a siege cuts trade).
  MEASURED: 63 towns' import quotes moved (3,637 -> 3,540), each a subset in order, the exports none; the tab's printed
  text 0 of 600 (at no campaign, the price section prints only where a quote moves). Verbatim: (pdfcure-village-1
  Aberbury) "Route maps and intelligence, Incense and votive candles, Gold and silver torcs, Timber, Fish" -> "Incense and
  votive candles, Gold and silver torcs, Timber, Fish"; (pdfcure-thorp-59 Umaagam, besieged; its Imports print none)
  "Grain, Salt, Iron" -> none.
  (3) THE IMPORT SIDE of every routed reader: the Summary's copy has no import line; the headline names no import (the
  food gap's share only); the Cover names none; the quick guide's "held by clan and caravan" read the record's trade lists
  (factsOf) and now reads the printed ones (1 moved: pdfcure-thorp-82 "... half-settled and half-moving, held by clan and
  caravan." -> "... held by clan."). The standing source test scans `primaryImports` too; its new allowances, each with
  its sentence: the PDF view model's carrier, a comment, and DS-GEN-18's bought-in reading (FOUND, to the chair, not
  routed: `generalStateProse.js :: boughtGood` names the record's first import).
  (4) "IT SURVIVES BY" prints on a players' surface: the public dossier (PublicDossierView -> OutputContainer, publicDossier
  -> PublicSimulationBand, the served record -> SimulationDrawer -> PipelineRail). No PDF prints it. There the rail hands
  the spine the page's printed exports (`simulationSpineRows(settlement, { exportsShown })`), and the line names those
  alone: 85 of 600 moved ("It survives by grain surplus and transit trade." -> "It survives by grain surplus."; "raw wool
  and livestock, among others." -> "raw wool and livestock."); the owner's surface 0.
  Tests: `tests/components/pdfCureRoutes3.test.jsx` (6 arms, red on the base in 6) and the standing source test (the
  import side; the route pins). Mutants: the cell back on the reading beneath (3 red); the prices ignoring the printed
  imports (1); the tab handing none (1, its source pin); the caravan back on the record (1); the rail handing no printed
  exports (2); the spine ignoring them (1); the yield word on the record's i-th (1, its source pin; 0 moved in 600).
  Gates: the 277 test files importing the changed modules: 270 green; red, each red on the base too: the four edge-bundle
  freshness files (9 arms; the bundle stale before this unit) and dossierProseManifest (3) and safetyReaderBytes (1).
  NAMED, not refreshed, not rebuilt: the aiGrounding edge bundle's input `simulationSpine.js` moved (no payload moves: the
  grounding calls the spine with no printed list); the lighting file count 4027 -> 4028 (the new test file). The lint
  walkers' reds are ROUTES 2's set, unchanged.
- ROUTES 3 ACCEPTED (no cap: the fallback cell prints the card's whole list; the tab card's silent first-three is for
  after the deploy). ROUTES 4 SEATED (DS-GEN-18's bought-in line), after D-13b.
- D-13b (the chair's ruling, measured first; "D-13b RULED"): the players' page counts its income mix from the rows it
  shows. The public economy sites hand the desk the SERVED record's income rows (`publicProseCompose.js`: `incomeFrom:
  ctx.servedRecord`; `economyDeskRead.js` forwards it; `economyStateProse.js`: the DS-ECO-12 income-mix lens counts
  `readings.incomeFrom`'s rows when handed). The veil filters rows and never re-weighs them, so the lens keys on the
  leader's share as each row prints it; no wording of the lens states a remainder. MEASURED (base d4115c37f5, two
  corpora: 600 at the criminal dial `rc-d13-<i>` priorityCriminal 90, 600 at the defaults): the stamp moved in 104 and
  31 towns, each the one unit `economy:economics :: incomeMix` (the other economy sites alias it), each a town whose page
  rows give another pool than the owner's; the owner's desk (player view and DM) 0 moved; after, the stamp is the draw on
  the page's rows. FOR THE VETO LIST, verbatim: (rc-d13-5 Cnocleigh) "Cnocleigh's biggest trade earns a real portion of
  its living, but none of its trades could carry the place alone." -> "Cnocleigh lives on many trades, and no one of them
  carries the metropolis."; (rc-d13-16 Yekegol) "Ask what Yekegol lives on and you will hear more than one trade named."
  -> "Yekegol would hardly notice losing one trade, but could not stand losing several at once."; (rc-d13-35 Mahapeth)
  "Mahapeth's biggest trade earns a real portion of its living, ..." -> "Mahapeth is not known for any one trade; it
  lives on many small ones.". THE OTHER UNITS (every public site drawn on the projection with the veil lifted vs at
  rest): the shadow-economy line prints nothing at rest (held by a test); the catalogue-standing line ships nothing at
  rest; three defence sentences, by ruling, keep the owner's draw: A NAMED LIMIT, in the chair's words: "On the players'
  page, three defence sentences (how the town would meet a raid, how its law answers offenders, and the state of public
  order) are worded from the town's full record. In about 1 town in 100 they read harsher or calmer than the houses the
  page shows would suggest. They name nothing the page hides." (12 of 1,200 towns; after the deploy it joins the
  stability line's switch as one question for the owner). Its pin: the three units on the served page equal the owner's
  draw, 3,556 of 3,556 unit instances over the two corpora, and carry 0 of the 2,362 names the page withholds (houses,
  powers, persons, goods; 579 towns). Tests: `tests/components/pdfCureIncomeMixServed.test.jsx` (red on the base in the
  two income arms). Mutants: the lens on the owner's rows, the desk dropping the reading, the composer handing none (each
  2 red); the defence sites drawn on the served record (the named limit reds); the drawn unit carrying the served rows
  (the no-record arm reds).
  The standing law test of the shared page (`tests/components/publicProseEquality.test.jsx`: the shared page prints the
  owner's player view, line for line) was amended by the ruling's consequence, narrowly: an owner line missing from the
  shared page passes only where it holds the owner's income-mix sentence, the stamp's sentence differs, and the same
  line with the stamp's sentence in its place IS on the shared page (soak1k-3, -5; every other character equal).
  Gates: the 286 test files importing the changed modules: 283 green; red, each red on the base too or stored:
  dossierProseManifest (3, red on base), dossierStateProseProjection (4: the census stamp of `economyStateProse.js`,
  stored, named for the join's door). `tests/lint` whole: the tip's reds are the base's reds, arm for arm (34 arms, 19
  files); the one the tip added (proseDrawnAnchors: this unit's literal anchors) is cured (anchors by `variantByVid`).
  Stored for the join's door, not refreshed: the lighting file count (one more test file), the census stamp above, and
  proseNumerics' EconomicsTab.jsx 436 -> 437 (ruled the door's at U3).
- D-13b BUILT 78793d9b90. MS-1 ROUTES 4 (the chair's word "B", with its four conditions): DS-GEN-18's bought-in line
  ("{settlement} brings in {good} from outside."; its siege form "... bought its {good} from outside, and since the siege
  nothing has come in ...") keys on and names the page's import list, `tradeListsAsPrinted(...).arriving` (the list
  before a siege's cut, which is what the siege form speaks of; the Imports column prints it where trade runs), on the
  owner's page from the owner's record (`generalDeskRead.js` hands it under the reading's name) and on the players' page
  from the SERVED record (`publicProseCompose.js :: general:economics` hands `importsFrom: ctx.servedRecord`; the print
  prose reads the owner's). Reading (A), the list after the cut, was measured and ruled out: it traded 9 besieged towns'
  true siege line for an unrelated one, or for none. MEASURED (base 78793d9b90; 600 at the defaults, 600 at the criminal
  dial; the owner's page DM and player view, the party link at rest): 0 of 1,200 moved on any surface; the whole PDF 0 of
  600. Every besieged town's siege line (8 + 8 besieged; 300 more built with a siege at the criminal dial, 167 of them
  with a hidden house) names a good on the SERVED record's list: 5 + 1 + 80 named, 0 off it, on each surface; in no
  besieged town does the served list differ from the owner's, so one was built (rc-r4s-21 Khānkot, a siege applied, an
  import naming its hidden house put first): the served column withholds it, and the players' line names "grain", not
  the house (on the base it named the house). Where the page's list is empty: no line outside an entrepôt; an
  entrepôt's line reads whole and names no good (pdfcure-hamlet-0 Ringworth: "Some of what changes hands at Ringworth
  came from somewhere else first."). Tests: `tests/components/pdfCureBoughtInRoutes.test.js` (5 arms; red on the base in
  2: the players' page and the built siege); the standing source test's allowance for the reading's name. Mutants (each
  red): the desk ignoring importsFrom; the public site handing the owner's record; the site handing nothing; reading A;
  the desk back on the raw list.
  Gates: the 197 test files importing the changed modules: 194 green; red, each red before this unit: the census stamp
  arms of dossierStateProseProjection (4, D-13b's stored figure, for the join's door), dossierProseManifest (3) and
  safetyReaderBytes (1). `tests/lint` whole: 34 arms in 19 files, the base's set arm for arm (the lighting count moves by
  the one new test file, stored for the door). tsc and eslint clean on the changed files.
- MS-1 ROUTES 4 ACCEPTED (to reader close). MS-1, THE RULE (the chair's words "TWO-FAMILY ANY" and "LOCAL"; counts AT
  BH-1 16c824e2b8, re-taken at BH LAST after its merge): a magical good is named for export, as a chain's output or as
  made here only where the town offers it. In the trade lists' one home (`tradeListDisplay.js`): `magicalGoodOfferedHere`
  (a label `townOffers.js :: offerFamiliesOfLabel` names prints where the record HANDED IN offers its one family, or ANY
  of its two: a class of trade) and `withMagicRule`, applied in `exportsAsPrinted`, `chainOutputsShown` and
  `localProductionAsPrinted`; the card's own reader holds ruling 4 at its line (`economicsCrisisMarks.js ::
  chainOutputsOnCard`: a card the rule would empty prints as it did; the card narrows its list further, so 36 cards
  would otherwise empty). The owner's page hands the owner's record, the players' page the record it shows. MEASURED (600
  births, base 3bdd8d50e3; the owner's record and the served page at rest move alike): 238 towns; Exports 140 towns, 194
  entries; cards 390, 519 outputs; price lists 101 (7 the same goods reordered); LOCAL PRODUCTION 109 towns, 123
  entries; the leading export's homes 0 in the corpus (a built arm: Silbersteig with the potion first, every home names
  "Medicinal herbs"). RULING 4, A NAMED LIMIT: 0 cards or lists emptied; 62 cards in 58 towns print as they did (Qingyuan
  pdfcure-village-48 herbalism "Potions and elixirs"; Collecastra -town-7 alchemy; Weiba -town-72 magical goods); no
  export or local list would empty. Two families, ANY: [potions, not reagents] Fjordnes keeps "Alchemical trade (potions,
  reagents)", [not potions, reagents] Krasnosk keeps it, [neither] Rundbrücke loses "Arcane services (identification,
  enchanting)". The players' page: 0 towns in 600 at the criminal dial offer a family only through a hidden house, so it is
  built (Caerby rc-d13-10, a potion row borne by its hidden house: the owner's card "Herbal remedies, Potions and
  elixirs", the players' "Herbal remedies"). Tests: `tests/components/pdfCureMagicRule.test.jsx` (6 arms). Mutants (each
  red): EVERY; never withhold; the list guard removed; the card guard removed; the Exports, the chain outputs, the local
  list each left on the raw list. FOUND, not the rule's (the chair: a named limit and a line for after the deploy): the
  price catalogue reads "Ritual components" as the good "Arcane reagents".
- PDF-CURE FINAL (2026-12-05). BH LAST 1c1efc497a merged (ec74e0dec9; READER CLOSE: BH FINAL STANDS). The Services
  venture pins read the rows the page lists (`servicesShownOf`, the owner's document): Novoichi re-taken, 39 rows (the
  acceptance read saw 34; 5 derived rows), 37 buyable (88b8dd649c). BH-8 (BARDS, b291c54b9e): the Bardic college is the
  last bearer of "Illusion shows"; 17 of 600 towns gain the row at the college (a college, magic, no theatre), on both
  pages; no theatre town moves; births byte-equal; "Magical entertainment" prints in 129 towns before the release, 112
  under the rule alone, 129 with BARDS. The maker law (MADE_GOOD_ROWS) and the seller law (the rule) stand side by side:
  a theatre sells "Illusion shows" and makes no magic (r2's arms stand in principle; arm 2 gains its Services half;
  ruled "(i)"). PREVIEW-AUDIENCE: the Institutions tab answers the players' audience on the owner's "view as player"
  screen as the Services tab does (`InstitutionsTab` takes `playerView`, its one caller hands it). AUDIENCE: the rule takes
  the surface's audience (default 'player', never 'owner' by mistake); the Economics tab passes the owner's on the owner's
  page; over 600 births no decision differs between the two audiences today, so it moves nothing. THE RULE'S COUNTS AT
  BH LAST WITH BARDS (the PR's; 600 births at the defaults, base the merge without the rule; the owner's record and the
  served page at rest move alike): 155 towns; Exports 86 towns, 121 entries; cards 174, 238 outputs; price lists 65 (7 the
  same goods reordered); LOCAL PRODUCTION 89 towns, 101 entries; 0 lists or cards emptied; the NAMED LIMIT (ruling 4):
  62 cards in 58 towns print as they did. NAMED LIMITS for after the deploy: a price list quotes "Arcane reagents" where
  no house offers reagents (the catalogue reads "Ritual components" as that good): 277 of 600 towns at the function
  level, on both pages alike (e.g. pdfcure-thorp-2 Erdenüüd: "Fuel and charcoal, Arcane reagents"); with no campaign the
  tab prints the price section only where a quote moves, 0 of 600 there; the PDF prints none. The "Spellcasting
  Services" income row (`generators/economy/economicState.js`, the income build; the Economics tab's Income Sources, with
  its percentage): 150 of 600 towns on both pages, and at BH LAST 0 of them lack a spellcasting row (the derived rows
  closed the 28 measured at BH-1), so it contradicts no line.
  Gates at the FINAL tree: the 352 test files importing the changed modules: 349 green, 1 skipped; red, each red on the
  base: dossierProseManifest (3) and safetyReaderBytes (1). `tests/lint` whole: 35 arms; against the base set, two new and
  one gone. NEW, both the rule's reach into BH LAST's reader (`tradeListDisplay.js` -> `townOffers.js`, which reads the
  town's conditions and imports `seat/seatCircumstances.js`), both stored registers NAMED for the join's door, not
  refreshed: factLayers (the leaf `importsAsPrinted` now touches history, npcs, powerStructure, undeclared) and
  tuningRegister (`seatCircumstances.js#SEAT_CIRCUMSTANCE_TUNING`: dependents moved). GONE: presumedThings ARM 1 (cured by
  the buy/hire merge). Tests: `tests/components/pdfCurePreviewAudience.test.jsx` (mutant: the old expression reds it);
  `tests/components/pdfCureMagicRule.test.jsx` gains THE AUDIENCE arm (mutant: the rule ignoring the audience reds it).
