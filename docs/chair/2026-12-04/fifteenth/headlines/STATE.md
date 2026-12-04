# HEADLINES — STATE (builder seat of the fifteenth chair; branch `lane/headlines-2026-12-04`)

Cut at `cead7ba52565ca7926de1a5db6048ce2598b109e` (lane/close-2026-12-02's tip when the container started).
Files: `src/pdf/lib/headlines.js`, its tests (`tests/pdf/headlines.test.js`, `tests/pdf/headlinesTrueToSection.test.js`), and
the AR-21 property test (not yet written). Hours from `date -u`.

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

## STORED FIGURES THESE MOVE (named, NOT refreshed)
- `tests/lint/stablePickIds.baseline.json` `pdf.headlines.economics`: four ids re-worded (AR-12; see above).
- `scripts/census/sameness-census.register.json` rows "Viable: it feeds itself and needs no outside trade to survive."
  (lines 2068, 12033) and "#, a thorpe of 0, has no crisis on its hands this season." (4870, 14835), and
  `scripts/census/sameness-census.classes.json` lines 147–152 (the six tier forms of the calm clause): sentences that no
  longer print.

## THE GATE SHARD (CONFIRMED, 19:27–19:31 UTC at 836496b6d3): 102 files that read these heads or render the PDF
(`tests/pdf`, pageFramesRanked, renameKeepsThePage, nameHoldsItsRole, powerProseNameInSentences, stablePickIds walker,
proseNumerics, economyReadModelCoverage walker, layerBoundaries, defenceMeanAsShown, samenessCensus walker and eight
component/lint files): 921 pass, 1 red: `tests/lint/stablePickIds.walker.test.js` "NOTHING RE-WORDED UNBANKED", the four
re-worded economics ids named above (red only because of AR-12).

## AR-21 — THE CLASS (test written, RED on the unruled denials; NOTHING CURED beyond the five)
- The table: `docs/chair/2026-12-04/fifteenth/headlines/AR-21-TABLE.md` (every head, every variant line: claim, input, the
  body's reader, the arm, the denials).
- The standing test: `tests/pdf/headlinesStanding.walker.test.js`, 616 births (about three minutes), 21 arms and two
  guards (every birth read; every arm's claim printed at least once, the relationships head excepted: a fresh birth has no
  neighbouring place). CONFIRMED at the five cures: 20 pass, 3 RED, the unruled denials: economics food share words 1,
  defense "the F is all that stands guard" beside more forces 20, viability's dependent line in an isolated town 6.
- Mutant (CONFIRMED): the old AR-20 and AR-23 reads restored → those arms red at 207 and 150, the census's figures.
- Sent to the chair for ruling; not to be weakened to green.

## NEXT
The chair's rulings on the three red arms.
