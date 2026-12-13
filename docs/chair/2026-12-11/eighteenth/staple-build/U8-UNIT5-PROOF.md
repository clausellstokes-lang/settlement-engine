# STAPLE BUILD 8, UNIT 5: WHAT THE PAGE READS OF A WITHHELD HOUSE, CURED KIND BY KIND (N-33 point 2)

The kinds built at once (N-33 point 2 (l)): K1, K2, K7 and K9, each red first on a named birth of the measure
(`U7-PAGE-READS-MEASURE.md`), each a commit of its own with a plant. The base: `36259b3661` (this lane). After each, the
whole record over the 1,245 (the 720 of `censusPlan('r2')` and the golden 525) beside the base, by
`tools/u7-whole-record.mjs` (`dump`, `compare`), and every moved birth by cause, by `tools/u7-page-reads.mjs` run with the
cure's tree in the first place and the base's in the second (every stored field outside the roster and the trace that
moves, by path; the trace apart). The test: `tests/generators/stapleWithheldPageReads.test.js`.

At the base, `tools/u7-page-reads.mjs` over the 324 beside the tree that withdraws nothing reads as unit 4's measure:
K1 9, K2 32, K7 13 and 9, K8 7, K9 1.

## K1: THE TOWN'S MILL WARNING AND ITS FIX DO NOT COME WHERE THE STAPLE WITHHOLDS THE MILL (N-33 point 2 (b))

Written 12:11 UTC on 2026-12-13.

- THE CURE (three files, five lines, each changed in place): the narratives step hands the viability the rows the staple
  withheld, as the draw gave them (`steps/generateNarratives.js`, the settlement literal it builds for
  `generateEconomicViability`); the viability hands them on (`economy/viability.js`); the food balance's mill check for
  towns reads them beside the roster (`economy/foodBalance.js :: deriveFoodBalanceAnalysis`, a last argument,
  `stapleWithheld`, read by the mill check alone). Nothing else in the balance reads them. No stored field, no stored
  shape, no config key: the rows ride the transient `_stapleWithheld` (STAPLE BUILD 6) as the economy's do.
- RED FIRST at `36259b3661`: 4 of 4 red. Three of the nine towns by name (`r2r-town-36`, `r2r-town-41`,
  `r2s-succession_void-town-1`: each withholds its mill row, and prints neither "No Milling Facility" nor "Add Mill
  (water-powered or windmill) or Mills (2-5)" after the cure); a made roster (a town of 440 with a Tavern): with no row
  withheld the warning comes (green at the base too, the guard), with a withheld `Mills (2-5)` it does not. Green 4 of 4.
- PLANTS, each red, each file restored with sha256 equal: the narratives step hands no rows (3 red;
  `generateNarratives.js` 5cf357177b6615dc before and after); the mill check reads the roster alone (4 red;
  `foodBalance.js` 9c1cc39e66b8ea44 before and after).
- THE PROOF over the 1,245 beside the base: the whole record moves in 9 births, the food record in 0, the roster in 0.
  BY CAUSE, one cause in all 9: the warning "No Milling Facility" (critical, "Food Processing", "Settlement of <n> people
  processes grain without a mill.", its impact, and its fix "Add Mill (water-powered or windmill) or Mills (2-5)") gone,
  and with it `economicViability.metrics.warningCount` one less (in one golden town its warnings are left empty). Nothing
  in the trace moves. The 9: `r2r-town-36`, `r2r-town-41`, `r2s-succession_void-town-1`, `r2s-succession_void-town-2`,
  `r2s-insurgency-town-1`, and four golden towns, all Mesoamerican-inspired: `town|mesoamerican|hills|road`,
  `|forest|isolated`, `|riverside|river`, `|coastal|port` (each `|civilized|golden-master-v3`). THE FOUR GOLDEN TOWNS ARE
  AMONG THE THIRD CUT'S 49 ROWS (`U5-CUT3-RULE-PROOF.md`): K1 adds no golden row.
- The nine are every town of the 1,245 with no mill on its roster: none of the 225 towns drew no mill.
- NAMED, NOT BUILT (N-26 point 2 (j), as before): the mill check answers to any house whose name holds the letters of a
  mill, a sawmill among them.

## K2: THE RIVER'S SUGGESTION DOES NOT COME WHERE THE WITHHELD ROW ANSWERED IT (N-33 point 2 (c))

Written 12:31 UTC on 2026-12-13.

- THE CURE (two files, six lines, each changed in place): the structural validation pass hands the validator
  `ctx._stapleWithheld` (`steps/structuralValidationPass.js`); `structuralValidator.js :: checkStructuralValidity` takes the
  rows as a last argument, `stapleWithheld`, and the river's suggestion alone reads the roster as drawn (`drawnSet`, the
  roster's names and the withheld rows', expanded as the roster's are; `inDrawn` beside `inExp`). Every other suggestion
  and every violation reads the roster as before. The repair pass's own call of the validator hands nothing (it reads
  hard violations only). No stored field, no stored shape, no config key.
- RED FIRST at `d13c07760`: 4 of 4 red (K1's 4 green). Three of the 32 by name (`r2r-thorp-0`, `r2r-thorp-3`,
  `r2r-thorp-22`: each withholds a mill row and is no longer told "A river settlement should exploit its water access:
  mills, docks, or fishmongers."); a made roster (a river thorp with a Tavern): with no row withheld it is told (green
  at the base too, the guard), with a withheld "Access to external mill" it is not. Green 8 of 8.
- PLANTS, each red, each file restored with sha256 equal: the pass hands no rows (3 red; `structuralValidationPass.js`
  e595739a904a6f20 before and after); the river's suggestion reads the roster alone again (4 red;
  `structuralValidator.js` 0bee5076b4d1d8e8 before and after).
- THE PROOF over the 1,245 beside K1 (`d13c07760`): the whole record moves in 32 births, the food record in 0, the
  roster in 0. BY CAUSE, one cause in all 32: the river's suggestion (its reason and its suggested "Docks/port
  facilities" and "Mill") gone; in 23 of them the suggestions are left empty. Nothing in the trace moves. By tier:
  thorp 28, village 3, hamlet 1. By what the place lives on (its staple line): the fish of its own waters 16, its own
  herds 14, maize 2. The 20 of the 720: `r2r-thorp-0`, `-3`, `-22`, `-27`, `-36`, `-41`, `-45`, `-59`,
  `r2r-village-12`, `r2s-under_siege-thorp-3`, `r2s-famine-thorp-0`, `r2s-occupied-thorp-0`, `r2s-infiltrated-village-3`,
  `r2s-succession_void-hamlet-1`, `r2s-monster_pressure-thorp-3`, `r2s-insurgency-thorp-0`, `r2s-insurgency-thorp-2`,
  `r2s-religious_conversion-thorp-0`, `r2s-religious_conversion-village-2`, `r2s-slave_revolt-thorp-1`.
- THE GOLDEN ROWS K2 ADDS, 12, NONE AMONG THE THIRD CUT'S 49 (for the goldens' table, N-26 point 2 (i)): the riverside
  river thorp of every culture, each a place that lives on its own herds whose mill row U3 withholds (its line "This
  thorp lives on its own herds."): germanic, latin, celtic,
  arabic, norse, slavic, east_asian, mesoamerican, south_asian, steppe, greek, mediterranean (each
  `thorp|<key>|riverside|river|civilized|golden-master-v3`). The cause in each: the suggestion gone, as above.
- NAMED, NOT BUILT (N-33 point 2 (c)): whether a river place with no mill of any kind should be told of docks or
  fishmongers.
