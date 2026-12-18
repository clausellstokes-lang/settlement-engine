# TOWN WEIGHT 1: STATE

Lane `lane/town-weight-2026-12-18`, made at `6a69553748aaf114db7a1b3745195acfa27b1fc9` (AMEND 1's tip). Seated
2026-12-18 by the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy). Start file
`docs/chair/2026-12-18/twenty-third/prompts/START-TOWN-WEIGHT-1.txt` on `lane/chair-2026-11-08` at `4724b1ed530e`,
sha256 `53c0eb74...2a01`, matched.

## Units

| Unit | State |
|---|---|
| (W0) measure | DONE, pushed `052b5e181`: `MEASURE-W0.md` beside this file; sent to the chair at 19:34 UTC |
| (W1) the rule as one function | DONE, pushed `0090e9acb` |
| (W2) the tables | DONE, pushed `5362393d2`; AMENDED (this push) by the chair's message of 19:39 UTC: the black markets work in every state; the passing-trade list in the README; the two rows `slave_market`, `slave_market_district` by catalogue id alone; the towns as forged today in `own-size.md` |
| (W3) | only after the chair's word |

## The rule and the function, in plain words

`src/domain/townEdit/townWeight.js :: weighTown(town, settings?)` takes a town record and gives back, without drawing
and without changing what it is handed:
- for each institution (each name once): how many sizes it stands above and below the town, its size weight (25, 75,
  150 at one, two, three or more sizes above; ceiling 150; 0 when it fits or is too small), how far it works (1, the
  half, 0) and why, its weight (size weight times working), and whether it is counted apart (a larger form of its
  ladder stands; a name the catalogue does not hold);
- the powers after, to 100 by the largest remainder (ties to the larger exact share, then the name by codepoint):
  one size too big, the weight goes to the power it backs (the backing catalogue's shares; the governing power for
  "government"; else the largest power of that kind; a share whose kind is lacking goes to the row's fallback kind,
  and where that is lacking too, to a power of the institution's own); two sizes or more, a power of its own, named
  for the institution, with its person (the person whose house it is);
- the incomes after, to 100: a line of the institution's own with its weight;
- the prosperity before and after: one step up when any institution weighs, once, whatever the number.
Working: under siege 0; needing a traded good (the simulator's own 65 marks) that the town does not supply, on a road
the simulator reads as disconnected, the half; else 1. `passersNeedRoad` (off) applies the half to W0's proposed list
of houses that live on people passing through. Sizes: `weightSizes.js :: sizesFromTown` (the catalogue's smallest and
largest size for the name). Working: `weightWorking.js`.

## What is measured, with the command for each figure

- (W0): `node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w0-measure.mjs <out.json>` then
  `node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w0-summary.cjs <out.json>`. The roster held under a
  siege (0 in, 0 out in six towns) and forged again under isolation was read by a scratch run of the same entry.
- (W1, with W2's settings): `sh scripts/gate-tail.sh npx vitest run tests/domain/townEdit/townWeight.test.js`: 24 passed.
- The twelve W2 towns as forged hold no house above their size (a scratch run of `weighTown` on each: 0 weigh).
- (W2): `node docs/chair/2026-12-18/twenty-third/town-weight/scripts/w2-tables.mjs docs/chair/2026-12-18/twenty-third/town-weight/tables`
  (about 15 seconds; run twice, equal). The README's counts (30 of 80 counted beside the simulator's line; 30 of 80
  two prosperity steps) are read from `tables/summary.md`.
  `npx tsc --noEmit -p tsconfig.domain-strict.json`: no error in `src/domain/townEdit/`. `npx eslint
  src/domain/townEdit tests/domain/townEdit`: clean.

## Cases, red first, each with a plant

Red first: the 19 cases ran red on the base (the module absent), 19:38 UTC. Plants (each put in, the file run, taken
out, the file's sha256 shown equal), 19:40 UTC:

| Plant | Reds |
|---|---|
| P1 weight at three sizes 150 to 140 | the five worked examples at three sizes, the income line |
| P2 ladder's smaller form keeps its weight | the ladder case |
| P3 a name counted twice | "no institution weighs twice" |
| P4 ties not broken by the exact share and name | "two of them: 38, 38, 11, 7, 6" |
| P12 no codepoint order anywhere | "the order never matters" |
| P5 prosperity one step per institution | the prosperity case |
| P6 the town's list sorted in place | 18 cases (the frozen town throws), Q2 among them |
| P7 siege works in full | the siege example, the income factor |
| P11 a poor road works in full | "cut off from trade" |
| P8 no largest remainder | Q4 and four examples |
| P9 too small weighs 25 | "too small" and "nothing too big" |
| P10 a hidden count across calls | "taking one out", Q2, Q4, order and others (11) |
| P13 (W2) `lackingKind` ignored | "with lackingKind governing" |
| P14 (W2) `politicalWeight` ignored | "politicalWeight" |
| P15 (W2) `civicToSeat` ignored | "civicToSeat" |
| P16 (W2 amended) the black-market line taken out | "a black market works in full in every state" |

The three settings of W2 (`lackingKind`, `politicalWeight`, `civicToSeat`) are off by default; each went red by its
plant (its line taken out) and green with it, 19:46 to 19:49 UTC.

## Guarantees

- Q1: no file under `src/generators/` or `src/data/` changes through (W0) to (W2):
  `sh docs/chair/2026-12-18/twenty-third/town-weight/scripts/q1-forging-untouched.sh` holds (exit 0); planted by a
  line added to `src/data/economicData.js`, it went red (exit 1); taken out, sha256 equal.
- Q2: the cases run on a deep-frozen town; two calls equal; the JSON of the town unchanged (P6, P10).
- Q3: (f), each stop, one case each (P2, P3, P5, P12, P10).
- Q4: shares and incomes sum to 100, none negative, for 0 to 5 institutions under two settings (P8).

## Words drafted (old beside new; there is no old)

| Where | New |
|---|---|
| the warning where several institutions do not fit | "3 institutions do not fit Kabahcoatl's size." (the chair's draft, kept) |
| where institutions larger than the town hold most of its power | "Institutions larger than Kabahcoatl hold most of its power." (the chair's draft, kept) |

## CHOICES MADE, FOR STRIKING

- (W0) "road closed" measured as `tradeRouteAccess: 'isolated'`; the simulator forges such a town again, so the
  figure is a different town's, named so in the table.
- (W1) one size too big: the weight is SPLIT by the backing catalogue's shares (a gambling district one size too big
  gives 0.6 to the criminal power and 0.4 to the merchants), not given whole to the largest share.
- (W1) where the town holds no power of the backing's kind nor of the fallback's: the share becomes a power of the
  institution's own (W2 shows the other setting).
- (W1) income: every weighing institution takes a line OF ITS OWN, named for it; the simulator's own fixed line for
  the same house (W0: a banking district's "Financial Services" 22) stays beside it. W2 measures whether that reads
  as counting twice.
- (W1) prosperity: one step UP when any institution weighs and works.
- (W1) a siege is read from the town's crises (`config.stressTypes` or the record's `stress`); a poor or closed road
  is a route the simulator reads as disconnected (`isolated`); teleportation trade is not read.
- (W2) the towns are forged with no crisis (`selectedStressesRandom: false`), so the siege column is the siege alone.
- (W2) "road closed" in the tables is the same record with its route read as `isolated` (the town not forged again),
  so the rule's own effect shows; W0 shows what forging again does.
- (W2) the forced houses are picked by size alone, spread over the shelves, never the rows `slave_market` or `slave_market_district`, none in a ladder
  with another; they repeat across towns (README fault 11).
- (W1) Q1 is held by a script beside this file, not a case in the suite: a case that reads git would hang on the
  checkout's history.

## FOR THE MERGER

- `src/domain/townEdit/` is shared with TOWN PEOPLE 1 and TOWN FIT 1; this lane adds `townWeight.js`,
  `weightSizes.js`, `weightWorking.js` and `tests/domain/townEdit/townWeight.test.js`.
- `weightSizes.js :: sizesFromTown` reads the count of sizes from the catalogue; it is TOWN FIT 1's to answer, and
  gives way to TOWN FIT 1's answer where the two meet.

## SIGNED BY THE SEAT (N-96)

None.

## RESUME PLAN

A successor on another account starts from this file alone. Read COMMON-TWENTIETH, -TWENTY-FIRST, -TWENTY-SECOND,
-TWENTY-THIRD and the start file on the record, then the chair's file's Z entries newer than Z-9 naming TOWN WEIGHT.
Run the W1 cases by name (above). W0, W1 and W2 are DONE and pushed. NEXT: wait for the chair's word on the tables
(`tables/README.md`: faults 1 to 5 and the settings it would turn on). (W3) is built ONLY after that word: the rule
laid into the town editor's change for an institution (with its builder) and into the simulator's own run for a
forged town with forced institutions, a siege or a closed road; the stored copies it moves are the owner's to sign.
OPTIONAL FOLLOW-UPS, NOT BUILT: README faults 3 to 5 (the income joined to the simulator's line, income only for
houses that trade, the prosperity step counted from the town without them); the own-size rule of `tables/own-size.md`.
