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

## K7: NO STORED LIST OF A CHAIN'S OR A RESOURCE'S HOUSES NAMES A WITHHELD HOUSE (N-33 point 2 (g))

Written 12:53 UTC on 2026-12-13.

- THE RULE AS BUILT (`stapleOf.js :: housesNotWithheld`, new, at the end of the leaf): a stored list keeps every house a
  live row of the roster bears by name; of the rest it drops a withheld row's own name and, where a withheld row works
  a staple grain, every house that works the same grain (`institutionalCatalog.js :: worksStapleOf`: "Mill", "Mills
  (2-5)", "Access to external mill"; a sawmill or a fulling mill works none). Where nothing is withheld a list is
  returned as it came.
- WHERE IT IS READ (each changed line changed in place, the imports on existing import lines): the economy's chains as
  stored (`economy/economicState.js`, the map after `computeActiveChains`, so its processors and the chain's line in the
  trace, which reads the stored list, follow); the resource record's chains and its three exploitation lists as stored
  (`resourceGenerator.js :: generateResourceAnalysis`, a last argument, `stapleWithheld`, read at its return alone);
  the narratives step hands the rows (`steps/generateNarratives.js`). `computeActiveChains.js` IS NOT CHANGED: what it
  matches, the dependency it joins and the chains it activates read the roster as before.
- RED FIRST at `62d7184e1`: 4 of 4 red (K1's and K2's 8 green). `r2r-metropolis-6` (the grain chain listed "Mill", the
  sawmill read as its processor, and its trace line "processor.Mill"); `r2r-hamlet-40` (the resource record's grain
  listed "Mill" and "Access to external mill"); `r2r-city-42` (it listed "Bakers (5-15)"); a made list (a live "Mill"
  stays beside a withheld "Mills (2-5)"; a sawmill and a fulling mill stay; nothing withheld, nothing dropped).
  Green 12 of 12.
- PLANTS, each red, each file restored with sha256 equal: the economy's chains unfiltered (1 red; `economicState.js`
  b138b6ef543225bd); the resource record unfiltered (2 red; `resourceGenerator.js` 05730fc5ed34e759); the helper blind
  to the live roster (1 red; `stapleOf.js` 3208b50ffd11a42b).
- THE PROOF over the 1,245 beside K2 (`62d7184e1`): the whole record moves in 19 births, the food record in 0, the
  roster in 0. BY CAUSE: (1) a stored chain's houses, "Mill" gone, in 13 (the grain chain in 12, read by a sawmill; the
  river mills' chain in `r2s-wartime-city-3`), in 12 of them the list left empty; (2) the chain's line in the trace
  (`economyReconcilePass`, its result as before: stable 6, strained 4, substituted 2, scarce 1) without its cause "Mill
  converts raw inputs into chain output.", in the same 13; (3) the resource record's grain row and its fully worked
  row, "Mill", "Access to external mill" or "Bakers (5-15)" gone, in 7, in 2 of them the list left empty. Nothing else
  moves. The 12 of the 720: `r2r-hamlet-40`, `r2r-city-42`, `r2r-metropolis-6`, `r2s-politically_fractured-metropolis-0`,
  `r2s-indebted-village-0`, `r2s-indebted-city-0`, `r2s-infiltrated-metropolis-1`, `r2s-infiltrated-metropolis-2`,
  `r2s-plague_onset-city-3`, `r2s-succession_void-metropolis-0`, `r2s-insurgency-town-1`, `r2s-wartime-city-3`. 7 GOLDEN
  ROWS, ALL AMONG THE THIRD CUT'S 49: K7 adds no golden row.
- FOR K3'S TABLE (not built here): a chain whose one listed house was a withheld mill (12 grain chains read by a
  sawmill, and the river mills' chain of `r2s-wartime-city-3`) now stands with an empty list. Whether it stands at all
  is K3's and K4's question, on the chair's table.

## K9: THE FOODWAYS SENTENCE IS COMPOSED FROM THE SOURCES LESS THE WITHHELD ROWS' (N-33 point 2 (i))

Written 13:14 UTC on 2026-12-13.

- THE CURE (two files, three lines, each changed in place): the food writer whose record is stored is handed the rows
  the staple withheld (`economy/economicState.js`, the `_keptFoodSec` call); `foodGenerator.js :: generateFoodSecurity`
  takes them as a last argument, `stapleWithheld`, and composes the foodways sentence from the record's sources less
  those the withheld rows alone gave (the sources the land's reader, `foodLandOf`, a draw-free read, finds on the roster
  as it stands). THE RECORD'S SOURCES STAY AS DRAWN (N-25 point 3 (a)): every figure, the stores, the band and the
  staple read them as before. The first food-writer call (read for prosperity and the surplus) is not handed them.
- RED FIRST at `5ce31a4fb`: 1 red (`r2s-wartime-city-3`: the record's sources `fish`, `mill` held, the sentence, the
  reader's line and the identity's line name the fish alone); the twelve before it green. Green 13 of 13.
- PLANTS, each red, each file restored with sha256 equal: the stored call hands no rows (1 red; `economicState.js`
  eabac2a4147609f1); the writer composes from every source (1 red; `foodGenerator.js` 13aa2e44b22fe924).
- THE PROOF over the 1,245 beside K7 (`5ce31a4fb`): the whole record moves in 1 birth, `r2s-wartime-city-3`, by one
  cause, its foodways sentence, stored in the food record (`foodRecord.foodwaysLine`) and in the identity
  (`culturalIdentity.foodways`); no other leaf of the food record moves, the roster 0, the trace 0. Not a golden birth.
- THE VISIBLE LINE, old beside new, the owner's to strike (no new words: the composer's own one-source frame and fish
  phrase): old "The table is fish from the local waters, with flour from the mill beside it."; new "What it puts on the
  table itself is fish from the local waters."
- ITS CHAIN'S NAME: the food record names no chain. The "River Mill Industry" of the same birth is the economy's river
  mills' chain, read by its sawmill (its list emptied by K7); whether it stands is K3 with K4's, on the table.
- NAMED, NOT BUILT (found by reading the reader; 0 births of the 1,245): the famine's reader of the stored sentence
  (`domain/foodways.js :: fedLineOf`) reads it back over the record's sources as drawn. Where a famine fails a source in
  a place whose withheld mill gave the `mill` source, the sentence, composed without it, does not read back, and the
  reader prints its no-source line. No birth of the corpus holds a famine with a withheld mill's source.
