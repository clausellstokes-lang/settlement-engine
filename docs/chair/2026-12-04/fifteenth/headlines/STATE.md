# HEADLINES — STATE (builder seat of the fifteenth chair; branch `lane/headlines-2026-12-04`)

Cut at `cead7ba52565ca7926de1a5db6048ce2598b109e` (lane/close-2026-12-02's tip when the container started).
Files: `src/pdf/lib/headlines.js`, its tests (`tests/pdf/headlines.test.js`, `tests/pdf/headlinesTrueToSection.test.js`), and
the AR-21 standing test (`tests/pdf/headlinesStanding.walker.test.js`). Hours from `date -u`.

**DONE at the tip named in the last commit of this file's history (AR-21d 7ed8b6e116 + this STATE); held, quiet.**

## THE MEASURE (CONFIRMED, executed 18:51–18:54 UTC on cead7ba52, before any cure)

616 births: 4 tiers (hamlet, village, town, city) × 11 cultures × 14 seeds (`hl-1204-<tier>-<culture>-<i>`), the store's
defaults (DEFAULT_CONFIG, randomSliderMode → `_randomizePriorities`), born as ACCEPT B's birth does (the action's
post-steps, the public prose stamped), the print record as `generateSettlementPDF` builds it (`printRecordOf(normalize…)`,
owner), the view model as `SettlementPDF` builds it (dmView). Each head beside its section's reader. One PDF per town.
The harness is in scratch (outside the repository), not pushed.

| unit | denial counted | before (of 616) |
|---|---|---|
| AR-11 | "no crisis on its hands" beside a crisis-category hook or Tonight's "What is urgent" | 411 (hook 87, urgent 409) |
| AR-12 | a share of sales/income/living stated from the top export, not borne out by the INCOME list (≥50%) | 553 (557 state a share at all) |
| AR-19 | "feeds itself and needs no outside trade" beside a verdict that buys in / another band | 206 |
| AR-20 | "It sends out X" with X not in chapter 07's EXPORTS | 207 |
| AR-23 | "It leans on magic to hold." where Arcane Support is not Present | 150 |

The named seeds (ACCEPT A's ten, ACCEPT B's ten) born the same way print the readers' words (Novoichi, Kashikund,
Quirigtlan, Palaiopetra, Kulubatl, Uaxachuitz, Athenaarion confirmed by name and head).

## UNITS

### AR-11 — the calm clause: WITHHELD in every town (CONFIRMED red first, cure, mutant)
(b) the Plot Hooks list and (c) Tonight's "What is urgent" line are NOT in the head's hand: `Overview.jsx` calls
`overviewHeadline(o, id)` with the overview slice and the identity; neither carries `vm.hooks` nor the record's pressure
sentence (`o.pressureSentence` is the AI edition's only). So the clause is withheld everywhere.
- OLD: `<Label>. <Town>, a <tier> of <n>, has no crisis on its hands this season.`
- NEW: `<Label>. <Town>, a <tier> of <n>.` (no place: `<Label>.`; the viability tail unchanged)
- Red first: `tests/pdf/headlinesTrueToSection.test.js` AR-11, 2 of 3 red on the base; green after; the mutant restoring the
  old clause reds 2 of 3.

### AR-12 — the top export, in the cover's words, no share (CONFIRMED red first, cure, mutant)
Every row of `ECONOMICS_HEADLINES` (ids kept, no pick moves) says `Its top export is X` (the cover prints "Top export: X",
read from the same `exportsShown[0]`). No quantity word: the chapter's printed shares are INCOME SOURCES, a list the export
is not keyed into, so no share read is in hand.
- OLD trade: `Most of what it sells is X` → NEW `Its top export is X`
- OLD local: `Its people make their living from X` → NEW `Its top export is X`
- OLD official: `Its income rests on X` → NEW `Its top export is X`
- OLD traveller: `What goes out of here is mostly X` → NEW `Its top export is X`
- The veto-list row (VETO-LIST.md #1324: "Its income rests on milled flour / salted fish … false under a famine of that
  food"): the income claim is gone; the head now says only what the chapter's EXPORTS list prints first. Whether that list
  itself should print a failed food under a famine is the list's question (not widened).
- STORED FIGURE MOVED (named, NOT refreshed): `tests/lint/stablePickIds.baseline.json` scope `pdf.headlines.economics`,
  the four ids re-worded in place (trade 48f73d0e9372, local 307360116bf0, official 111445d652d0, traveller d2108c3fc583);
  `tests/lint/stablePickIds.walker.test.js` "NOTHING RE-WORDED UNBANKED" reds on these four only, until the door
  (`node scripts/stable-pick-ids-door.mjs --write`) re-banks them.
- Red first: AR-12 arms 2 of 2 red on the base; green after; the mutant restoring 'official' reds 2.

### AR-19 — the viability head takes the band of the verdict printed under it (CONFIRMED red first, cure, two mutants)
The band is read from the token of the slice's `summary` (deriveViability's, the line the chapter prints under the head,
token stripped by `viabilityFilter.js`). The old last line is WITHHELD: "feeds itself and needs no outside trade" may print
only where the verdict's reader says the town buys in nothing, and that fact (`outlookFactsOf(...).buysIn`, read off the
record) is NOT in the viability slice. So in the self-sufficient band, in a band the head's table lacks, or where the band's
own figure is absent here, the head is the verdict line's own first clause.
- OLD: `Viable: it feeds itself and needs no outside trade to survive.`
- NEW: `Viable: <the verdict line's first clause>.` e.g. Novoichi `Viable: Novoichi gets through the year.`;
  `Viable: Caercombe feeds itself and pays its own way.`; no verdict line at all: `Viable.`
- The strained and dependent lines are unchanged where the verdict's band is theirs and their own figure stands (census:
  bands agree in every such town).
- Red first: AR-19 arms 3 of 3 red on the base. Mutant A (the old last line) reds 3; mutant B (the band ignored) reds 1.

### AR-20 — export potential named as potential (CONFIRMED red first, cure, mutant)
"It sends out X" may print only for goods in chapter 07's EXPORTS; the Resources head is handed `exportPotential` and
`nearbyDepleted` alone (`ResourcesProduction.jsx`), so chapter 07's list is NOT in its hand: the goods are named in the
section's own label words, from the list the section prints under EXPORT POTENTIAL. The `primaryExports` fallback (never
passed by the call, not the section's list) is no longer read.
- OLD: `It sends out X and Y.` → NEW: `Export potential: X and Y.` (the depleted clause unchanged)
- `tests/pdf/headlines.test.js` "resources: …": its exact expectation moves to the new wording (same exactness).
- Red first: AR-20 arms 3 of 3 red on the base; the mutant restoring "It sends out" reds 3.

### AR-23 — the magic clause reads the chapter's Arcane Support row (CONFIRMED red first, cure, mutant)
`def.magicDependency` is the town's dependency on magic, not its defence's. The clause now also needs the slice's
`supportingCapabilities` row "Arcane Support" (deriveSupportingCapabilities, the row the chapter prints) to say Present.
- OLD: `… It leans on magic to hold.` wherever magicDependency → NEW: the same clause only where Arcane Support is Present
  (and magicDependency); otherwise absent. No new words.
- Red first: AR-23 arms 2 of 2 red on the base; the mutant restoring the old read reds 2.

## AFTER (CONFIRMED, executed 19:17–19:21 UTC on the five cures, the same 616 births and the same harness)
AR-11 0 · AR-12 0 (no share word at all: 0) · AR-19 0 · AR-20 0 (and 0 goods named outside EXPORT POTENTIAL) · AR-23 0.
The twenty named seeds: 0 of every unit. Novoichi: "Poor. Novoichi, a town of 757." / "Poor. Its top export is sacred
wood." / "Export potential: pig iron and iron bars." / "Viable: Novoichi gets through the year." Kashikund "Poor. Kashikund,
a hamlet of 93."; Quirigtlan "Prosperous. Its top export is healing waters; it grows more food than it eats."; Palaiopetra
"Lightly defended: town walls, held by the town watch."; Uaxachuitz "Export potential: bread and animal feed. …";
Kulubatl and Athenaarion print no calm clause.

## THE GATE SHARD (CONFIRMED, 19:27–19:31 UTC at 836496b6d3): 102 files that read these heads or render the PDF
(`tests/pdf`, pageFramesRanked, renameKeepsThePage, nameHoldsItsRole, powerProseNameInSentences, stablePickIds walker,
proseNumerics, economyReadModelCoverage walker, layerBoundaries, defenceMeanAsShown, samenessCensus walker and eight
component/lint files): 921 pass, 1 red: `tests/lint/stablePickIds.walker.test.js` "NOTHING RE-WORDED UNBANKED", the four
re-worded economics ids named above (red only because of AR-12).

## AR-21 — THE CLASS (CONFIRMED)
- The table: `docs/chair/2026-12-04/fifteenth/headlines/AR-21-TABLE.md` (every head, every variant line: claim, input, the
  body's reader, the arm, the denials at 32993b1e45).
- The standing test: `tests/pdf/headlinesStanding.walker.test.js`, 616 births (about three minutes), 22 arms and two
  guards (every birth read; every arm's claim printed at least once, the relationships head excepted: a fresh birth has no
  neighbouring place). At 32993b1e45: 3 RED (the unruled denials 1, 20, 6), sent and ruled.
- AR-21a (9137a54f47): the food words band the per cent the FOOD SECURITY row prints (the slice's `coveragePct`, equal to
  `foodBlockShown`'s in 616 of 616); Wadifort 1 → 0. Mutant (the raw ratio) reds.
- AR-21b (e2312b34d6): "the F is all that stands guard" only where exactly one force prints in the chapter's ARMED FORCES
  groups (standing, contracted, charter, arcane); 20 → 0. The arm now counts the arcane group too. Mutant reds.
- AR-21c (821c252401): the dependent line never where `metrics.tradeAccess` reads isolated (equal to the Trade tile in 616
  of 616; the arm reads the tile itself); 6 → 0. Mutant reds.
- AR-21d (7ed8b6e116): the arcane group in the arm found 3 more ("no walls and no organized force" beside a hedge wizard
  under Arcane Defense: Prabhagarh, Navabari, Ulaanbuurt). Ruled: the head says "and no organized force" only where no
  group of `def.armedForces` holds a row (the chapter's own no-force condition, restated by ruling). The standing test's
  EQUIVALENCE arm, both ways: the head says it ⇔ the chapter's element tree (DefenseSecurity called as a function) holds
  NO_FORCE_LEAD. Red first 3; after 0. Mutants: the head's condition loosened → red; the arcane group dropped from the
  head's list → red.
  The walls half: the head's "no walls" reads `institutions.walls[0]`, the chapter's fortifications group is
  `deriveArmedForces` (`standing(inst.walls)`, a ruined house dropped). In 616: a head naming a wall where no fortification
  prints, 0; a town whose only printed group is a fortification, 9, and the head prints "<wall>, and no one trained to hold
  it." — true by the chapter (no force group prints; no no-force line either, as the chapter's line needs no group at all).
- FINAL (CONFIRMED, 20:12–20:15 UTC at 7ed8b6e116): the standing test 24 of 24 green.

## THE GATE SHARD, LAST RUN (CONFIRMED, 20:15–20:21 UTC at 7ed8b6e116): the same 102 files by name plus the standing walker
(103): 951 pass, 1 red: `tests/lint/stablePickIds.walker.test.js` "NOTHING RE-WORDED UNBANKED", the four re-worded
economics ids (AR-12's, named below), red only because of that named change.

## THE VETO-LIST TABLE (every head form changed, old → new)

| unit | head | old | new | towns (of 616) |
|---|---|---|---|---|
| AR-11 | Overview | `<Label>. <Town>, a <tier> of <n>, has no crisis on its hands this season.` | `<Label>. <Town>, a <tier> of <n>.` (no place: `<Label>.`) | 411 denied; every calm town changes |
| AR-12 | Economics `trade` | `Most of what it sells is X` | `Its top export is X` | 553 denied of 557 |
| AR-12 | Economics `local` | `Its people make their living from X` | `Its top export is X` | (in the 557) |
| AR-12 | Economics `official` | `Its income rests on X` | `Its top export is X` | (in the 557) |
| AR-12 | Economics `traveller` | `What goes out of here is mostly X` | `Its top export is X` | (in the 557) |
| AR-19 | Viability | `Viable: it feeds itself and needs no outside trade to survive.` | `Viable: <the verdict line's first clause>.` (none: `Viable.`) | 206 denied of 209 |
| AR-20 | Resources | `It sends out X and Y.` | `Export potential: X and Y.` | 207 denied |
| AR-23 | Defense | `… It leans on magic to hold.` (wherever magicDependency) | the same clause only where Arcane Support is Present | 150 |
| AR-21a | Economics food | `imports make up <band> of the gap` banded on the raw ratio | the same words banded on the printed per cent | 1 |
| AR-21b | Defense | `<Label>: no walls; the F is all that stands guard.` (more than one force printed) | `<Label>: no walls.` | 20 |
| AR-21c | Viability | `Viable, as long as the N trade route(s) it depends on stay(s) open.` (isolated town) | `Viable: <the verdict line's first clause>.` | 6 |
| AR-21d | Defense | `<Label>: no walls and no organized force.` (a group prints, e.g. Arcane Defense) | `<Label>: no walls.` | 3 |

## STORED FIGURES THIS BRANCH MOVES (named, NOT refreshed: the release's last close)

| what | where | figure | reds |
|---|---|---|---|
| stable pick ids | `tests/lint/stablePickIds.baseline.json`, scope `pdf.headlines.economics` | 4 ids re-worded in place: trade 48f73d0e9372, local 307360116bf0, official 111445d652d0, traveller d2108c3fc583 | `tests/lint/stablePickIds.walker.test.js` "NOTHING RE-WORDED UNBANKED" until `node scripts/stable-pick-ids-door.mjs --write` re-banks them |
| sameness census register | `scripts/census/sameness-census.register.json` | rows 2068, 12033 ("Viable: it feeds itself and needs no outside trade to survive.") and 4870, 14835 ("#, a thorpe of 0, has no crisis on its hands this season."): sentences that no longer print | none (no test reads them against the tree) |
| sameness census classes | `scripts/census/sameness-census.classes.json` | lines 147–152, the six tier forms of the calm clause | none |
| (NOT a stored figure) | `tests/pdf/headlines.test.js` "resources: …" | its exact expectation moved to AR-20's ruled wording: a quotation of a ruled form, not a figure | — |

## AFTER DEPLOY
- AR-12: the four economics rows print one sentence (a true line four times beats four false ones, the chair 19:31). They
  want their voices back once the head can read the section's shares (an export keyed into the INCOME SOURCES list); keep
  the four ids.
- AR-11, AR-19, AR-20: each withholding is for want of a field in the head's hand (the hooks and Tonight's pressure line in
  the overview slice; `buysIn` in the viability slice; chapter 07's EXPORTS in the Resources call). With that plumbing, the
  ruled true forms can return ("no crisis this season" on the three conditions; "needs no outside trade" where nothing is
  bought in; "It sends out X" for goods in EXPORTS).
- AR-21a/c read the slice's `coveragePct` and `metrics.tradeAccess`, equal to the chapter's own figures in 616 of 616; the
  standing test reads the chapter's figures, so a drift reds there. AR-21d restates the chapter's no-force condition; the
  equivalence arm holds it.

## D-9 — two test-tool repairs (the owner reopened the list, 2026-12-05; the chair's rulings D-9a, D-9b). No product code, no wording.
Built on the second join: this branch merged with `lane/close-2026-12-02` at dfdb3eceda. One commit each.

**D-9a** (`src/domain/prose/entryWalker.js :: claimsField`): a word that "far from", "anything but" or "nowhere near" stands
directly before claims nothing (DS-GEN-11's "its story is far from clean" was read as a claim on `readings.recordClean`). The word
standing bare elsewhere still claims; a `{slot}` still claims outright; "no X" stays a claim. proseComposed A0b on the joined
tree: over-claims 20 → 19 (ceiling 19); implicit negations 13 → 13; under-claims 2,326 → 2,326 (that limb is red at the line
before and after: a known red, not this unit's). Red first (seven constructed cases); mutant (the idiom list emptied) red.

**D-9b** (`tests/lint/factLayers.shared.mjs :: helperRows`): the READERS arm now sees a name test inside a helper a reader
calls (a one-line arrow, or a column-0 function of twelve lines at most; called on a test-call line in its own file or in a
file importing it by name; homes excluded). **The register's readers rise 452 → 462 on the joined tree: a rise BY SIGHT,
NOT BY CODE** (the ten lines stood in the tree before; the arm changed). (The chair's ruling said 455 → 465 from my earlier
figure; the register held 453 at the line and 452 here, and 452 is the measure.) The ten rows are banked by hand and pinned
in `factLayers.walker.test.js :: REBASED_D9B` (ceiling ten, shrink-only; cause: "the walker now sees a name test inside a
helper a reader calls"), each with its disposition by the register's own law:

| row | the helper answers | disposition |
|---|---|---|
| display/defenseDisplay.js :: isArcaneSupportRow | the printed defence row's own label | LAWFUL: another sense (the row is built from the magic home) |
| display/stateProse/powerStateProse.js :: operationRolePoolKey | the operation-role reader's fallback label → pool key | LAWFUL: another sense |
| foodways.js :: stoppedBy | the failed food source ('mill' is a food-source atom) | LAWFUL: another sense |
| tradeRouteSemantics.js :: waterAccessKind | the world law's water rule | LAWFUL: the rule the docks home itself reads through |
| facts/supplyStory.js :: onCoast | is the town on a coast | VIOLATION: owed to facts/water.js |
| people/cardVeil.js :: isCriminalInstitution | is a house criminal | VIOLATION: owed to corruption.js |
| people/cardVeil.js :: isVeiledPower | is a power veiled | VIOLATION: owed to crimeSignal.js |
| seat/seatTable.js :: isVeiledRow | the same, off the row | VIOLATION: owed to crimeSignal.js |
| voices/houseFamily.js :: houseFamilyOf | a criminal house's family | VIOLATION: owed to corruption.js |
| display/systemStateLinesShown.js :: crimeReadsContrary | does a criminal power rule | VIOLATION: owed to crimeSignal.js |

The violations are reported to the chair, not cured here. Measured read-only for three of them (the chair's ask): helper
against home on 600 default births and 600 with the criminal dial at 100 (randomizing off): 0 disagreements in each (coast in
105 and 105 towns; 922 and 1,545 criminal houses; a criminal seat governing in 24 and 127). Custom content was not measured.
The three veil rows are PAGE-CURE's to measure. Red first: the helper test fails on the old arm, and the joined tree's walker
read 10 rises before the rows were banked. Mutants: the comparison limb dropped and the caller requirement dropped each redden
the constructed-helper test; an eleventh marked row reddens the declaration. The door reads 0 rises and 0 falls after, and
REFUSED a planted helper and caller (1 rise, exit 1, nothing written).

## SHAS (all on `lane/headlines-2026-12-04`)
AR-11 b19ab42f2f · AR-12 95a237b7d8 · AR-19 8f97235174 · AR-20 22983e98a2 · AR-23 4723032c3a · STATE 836496b6d3 ·
AR-21 32993b1e45 · AR-21a 9137a54f47 · AR-21b e2312b34d6 · AR-21c 821c252401 · AR-21d 7ed8b6e116 · this STATE.

## NEXT
Held, quiet. The chair has one more task (a reading-and-compiling one) after DONE.
