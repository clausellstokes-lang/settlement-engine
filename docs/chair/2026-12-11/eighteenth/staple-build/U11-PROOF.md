# STAPLE BUILD 11: THE PROOFS OF ITS UNITS

The base: `baa8eed3a595` (its code is K6's `f52e5a62c`). The trees: a scratch worktree of the base outside the
repository, `node_modules` linked, and the repository's checkout with the cure. The scan is
`tools/u11-k8-scan.mjs` (`dump <tree> <out.json>`, then `compare <base> <cure> <out.json>`).

## THE BASE (STEP 1, 20:06 UTC)

`npm ci` exit 0; type ratchet 167 (ceiling 167), strict domain 1113 (ceiling 1113), lint 0 errors (40 warnings), each
exit 0. The 203 files (the named 127 and the 98 host files, 22 in both; listed as STAPLE BUILD 7's RESUME PLAN point 3
and STAPLE BUILD 9's point 0 give them): 2819 passed, 54 failed, 33 skipped, in 23 minutes. The 54: STAPLE BUILD 10's
51, equal by file (`U10-PROOF.md`), and K8's three new cases, written before the run reached their file, red at the
base (below).

## K8: THE MILLER'S FLOUR SECRET TAKES ITS TWIN WHERE THE ROSTER HOLDS NO HOUSE OF THE BAKERS' TRADE (N-41 point 3 (f), reading (A) by N-73 point 5)

THE CURE: `U10-K8-DRAFT.patch` applied as it stands (`TITLE_LINE_TWINS.secret`, keyed by the miller's flour secret,
`needs: ['institution: bakery']`; `people/poolMap.js :: settleTitleLines` prints the twin's stakes where its
declaration refuses the row's own, the slot and the draw unmoved). One line of its doc comment changed: "(a place whose
staple withheld them)" now reads "whatever the cause (N-73 point 5, reading (A))", as the ruling words the reach.

RED FIRST at `baa8eed3a`, `stapleWithheldPageReads.test.js`, K8's four cases: red 3 of 4 (`r2r-city-42`, its Bakers
withheld; `r2r-village-4`, it never drew Bakers; the made card through the settle step); the control `r2r-town-24`,
whose Bakers stand, green. With the cure: 29 of 29 green.

THE PLANTS, each taken out and the file's sha256 shown equal:
- the twin's declaration emptied (`needs: []`, so it admits everywhere and never prints): red 3 of 29;
  `titleSecretsPresentations.js` restored, sha256 `bcaaaafba5d4fc01` equal.
- the settle step's condition turned (`admits(sTwin)` for `!admits(sTwin)`): red 4 of 29; `poolMap.js` restored,
  sha256 `b991f4b27e0292f8` equal.

THE PROOF over the 1,245 (the base tree's dump beside the cure's):
- 92 births move, exactly N-73 point 5's 92. In each, one occurrence of the old stakes becomes the new, and nothing
  else: the whole record with the two stakes lines folded to one token is equal in all 1,245; food record 0, roster 0.
  Old: "The bakers would turn on the miller at once, and the people who ate the bread would not forgive it". New: "The
  households who buy the flour would turn on the miller at once, and none of them would forgive it".
- BY CAUSE: 7 whose staple withheld the Bakers (`r2r-city-9`, `r2r-city-32`, `r2r-city-42`, `r2r-metropolis-40`, `r2r-metropolis-45`, `r2r-metropolis-57`, `r2s-mass_migration-metropolis-0`); 85 that never drew them (village 64, town 16, city 3, metropolis
  2; 45 of them golden; none holds a roster row of the trade).
- THE BOUND, by count: every roster row of the bakers' trade in the 1,245 (a name matching bak, bread, oven or pastr)
  is "Bakers (5-15)", the catalog's one row of the trade (town, city, metropolis); it stands in 379 births. The twin
  prints in 0 of them. The old line stays in 55 births, each with Bakers standing; it stays in 0 where none stands. The
  atom `institution: bakery` answers as the trade's rows do in all 1,245: it admits every tier's row of the trade, so
  no STOP.
- The census births of the 85 (40): `r2r-village-4`, `r2r-village-6`, `r2r-village-9`, `r2r-village-17`, `r2r-village-20`, `r2r-village-23`, `r2r-village-25`, `r2r-village-31`, `r2r-village-34`, `r2r-village-47`, `r2r-town-6`, `r2r-town-15`, `r2r-town-19`, `r2r-town-21`, `r2r-town-28`, `r2r-town-30`, `r2r-town-46`, `r2r-town-47`, `r2r-town-50`, `r2r-city-29`, `r2r-metropolis-19`, `r2r-metropolis-36`, `r2s-famine-village-0`, `r2s-famine-town-1`, `r2s-politically_fractured-village-0`, `r2s-recently_betrayed-village-2`, `r2s-recently_betrayed-town-0`, `r2s-recently_betrayed-city-0`, `r2s-infiltrated-village-2`, `r2s-infiltrated-town-0`, `r2s-plague_onset-village-3`, `r2s-monster_pressure-village-3`, `r2s-insurgency-village-3`, `r2s-slave_revolt-village-3`, `r2s-slave_revolt-town-0`, `r2s-slave_revolt-town-1`, `r2s-wartime-village-1`, `r2s-wartime-city-1`, `r2s-mass_migration-village-3`, `r2s-mass_migration-town-0`.
- The golden births of the 85 (45): `village|germanic|plains|road|civilized|golden-master-v3`, `village|germanic|hills|road|civilized|golden-master-v3`, `village|germanic|riverside|river|civilized|golden-master-v3`, `village|germanic|mountain|road|civilized|golden-master-v3`, `village|latin|plains|road|civilized|golden-master-v3`, `village|latin|hills|road|civilized|golden-master-v3`, `village|latin|riverside|river|civilized|golden-master-v3`, `village|latin|mountain|road|civilized|golden-master-v3`, `village|celtic|plains|road|civilized|golden-master-v3`, `village|celtic|hills|road|civilized|golden-master-v3`, `village|celtic|riverside|river|civilized|golden-master-v3`, `village|celtic|mountain|road|civilized|golden-master-v3`, `village|arabic|plains|road|civilized|golden-master-v3`, `village|arabic|hills|road|civilized|golden-master-v3`, `village|arabic|riverside|river|civilized|golden-master-v3`, `village|arabic|mountain|road|civilized|golden-master-v3`, `village|norse|plains|road|civilized|golden-master-v3`, `village|norse|hills|road|civilized|golden-master-v3`, `village|norse|riverside|river|civilized|golden-master-v3`, `village|norse|mountain|road|civilized|golden-master-v3`, `village|slavic|plains|road|civilized|golden-master-v3`, `village|slavic|hills|road|civilized|golden-master-v3`, `village|slavic|riverside|river|civilized|golden-master-v3`, `village|slavic|mountain|road|civilized|golden-master-v3`, `village|east_asian|plains|road|civilized|golden-master-v3`, `village|east_asian|hills|road|civilized|golden-master-v3`, `village|east_asian|riverside|river|civilized|golden-master-v3`, `village|east_asian|mountain|road|civilized|golden-master-v3`, `village|south_asian|plains|road|civilized|golden-master-v3`, `village|south_asian|hills|road|civilized|golden-master-v3`, `village|south_asian|riverside|river|civilized|golden-master-v3`, `village|south_asian|mountain|road|civilized|golden-master-v3`, `village|steppe|plains|road|civilized|golden-master-v3`, `village|steppe|hills|road|civilized|golden-master-v3`, `village|steppe|riverside|river|civilized|golden-master-v3`, `village|steppe|mountain|road|civilized|golden-master-v3`, `village|greek|plains|road|civilized|golden-master-v3`, `village|greek|hills|road|civilized|golden-master-v3`, `village|greek|riverside|river|civilized|golden-master-v3`, `village|greek|mountain|road|civilized|golden-master-v3`, `village|mediterranean|plains|road|civilized|golden-master-v3`, `village|mediterranean|hills|road|civilized|golden-master-v3`, `village|mediterranean|riverside|river|civilized|golden-master-v3`, `village|mediterranean|mountain|road|civilized|golden-master-v3`, `town|germanic|mountain|random_trade|civilized|gm-seed-c`.

THE TESTS (the 203 files) with the cure, 20:38 UTC: 2821 passed, 52 failed, 33 skipped. The reds are THE BASE's 51 by
file and ONE MORE: `presumedThings.walker`, ARM 1 ("every source literal that names a thing declares it, or has its
row"): `src/data/people/titleSecretsPresentations.js :: mill :: "The households who buy the flour would turn on the
miller at once, and none of them would forgive it"`. K8's four cases green.

WHY IT REDS. The walker names a thing a literal names (here the mill, by "miller") and counts it declared only by a
declaration a draw door reads around the literal; `TITLE_LINE_TWINS` is no table the walker reads so, and the old line
("The bakers would turn on the miller ...") stands in `presumedThings.register.json` as a banked row (`mill`,
`after-release`, hash `b197b64ead64c9e9`). The walker's own words: "declare the thing on the line (needs or excludes,
with its twin), never add a row".

MEASURED, NOT KEPT: `institution: mill` added beside `institution: bakery` on the twin's `needs` moves 0 births of the
1,245 against the cure (every birth whose miller drew the flour secret holds a mill), and the walker's ARM 1 still reds
on the same line. No declaration inside `TITLE_LINE_TWINS` answers it.

A STOP FOR THIS KIND ALONE, sent to the chair. Nothing of K8 committed to source: the cure as tested is
`U11-K8-CURE.patch` (the draft, the one comment line, K8's four cases). The ways the chair may rule: (1) a register row
for the twin's line beside the old line's (`mill`, `after-release`), a holder for signing; (2) the walker reads the
twins' declarations (a test's change, not this seat's); (3) a twin sentence that names no miller (the owner's words).

## K8 RULED (the chair's message of 20:55 UTC, N-86 to carry it): OPTION (1), NARROWLY; BUILT

- THE ROW: one row in `tests/lint/presumedThings.register.json`, arm 1, directly after the old line's, same thing, same
  reason: `["mill", "after-release", "The households who buy the flour would turn on the miller at once, and none of them
  would forgive it", "159d6a43f1be872d"]` (the hash the walker's `literalHash`, the sha256 of the whole line, 16 hex).
  Nothing else in the register. ARM 1's ROWS: 743 old, 744 new. The walker pins no count or ceiling of arm 1's rows (its
  one ceiling is the look-twin rows' four, unmoved).
- THE ROW'S PROOF, the walker with the cure: WITHOUT the row 2 failed of 44 (ARM 1 on the twin's line; ARM 2, the
  base's own red); WITH it 1 failed of 44 (ARM 2 alone, as at the base). With `stapleWithheldPageReads`: 72 of 73 green.
- THE 203 FILES: the cure's run (2821 passed, 52 failed: the 51 and ARM 1) with ARM 1 answered by the row; the register
  is read by the walker's own files alone, so the reds are THE BASE's 51 by file.

## THE 203 FILES AT K8's PUSH (`7b844aae3`, 21:32 UTC)

2822 passed, 51 failed, 33 skipped; the reds equal by file to THE BASE's 51. K8 SIGNED by the chair (N-88).

## K10 AND K11, READ AND SAID, NOT BUILT (N-33 point 2 (j), (k)), at `7b844aae3`

Tool: `tools/u11-k10-k11-read.mjs <tree> <out.json>`. The births: the 324 of the 1,245 whose staple withholds a row (362
staple lines among them).

K10, THE REQUIRED ROW'S OWN TRACE LINE. THE CONDITION: no page prints the draw's line without the staple's line after it.
- The trace as stored is a log in order: in 358 of the 362 staple lines an earlier line of the same row stands (the 4
  others have none); in all 358 both lines are in one step (`assembleInstitutions`) and the draw's line comes first.
- THE PAGE THAT PRINTS THE TRACE is the pipeline rail (`PipelineRail.jsx`, in the simulation drawer): each step, opened,
  prints ITS FIRST 8 LINES ONLY (`stepTraces.slice(0, 8)`). Of the 358 pairs: both among the 8, 47; neither, 110; THE
  DRAW'S LINE AMONG THE 8 AND THE STAPLE'S LINE PAST THEM, 201, one in each of 201 births (thorp 47, hamlet 97, village
  43, town 11, city 3; 88 golden). In each the draw's line is the required row's: "Every <tier>-sized settlement has a
  access to external mill." 144, "... has a mill." 43, "... has a mills (2-5)." 14. E.g. `r2r-thorp-8`: the draw's line
  is the step's 3rd line, the staple's line its 11th.
- THE CONDITION FAILS ON THAT PAGE: TABLED, NOT CURED. No other page prints these lines: the per-house explanations
  (`domain/explanation.js`) read a house's own lines, and a withheld row has no card. NAMED, NOT BUILT, the owner's if he
  asks: the line's own slip of grammar ("has a access", "has a mills (2-5)").

K11, WHAT THE ROWS ALONE CARRIED. THE CONDITION: no line left in the 324 names a withheld house or its people as
standing. Every stored string outside the roster and the staple's own trace lines that holds the words of a withheld
house or its people (mill, miller, baker, bakery, bakehouse; not a sawmill's, a fulling mill's, a paper mill's or a
windmill's own), with the Resources tab's two readers as the tab calls them:
- 284 births: the trace's draw line of the required row (K10's own line, above; a log, ruled by N-33 point 2 (j)).
- 10 births: the land's resource "Mill Sites" (a resource, no house).
- 1 birth (`r2r-city-33`): a district's name in history, "the mill and lumber district" (a district, no house).
- 1 birth (`r2s-wartime-city-3`): the river mills' chain, "River Mill Industry" on "Mill Sites", standing by its sawmill
  (N-41 point 3 (c)); its food record's stored source `mill`, the record as drawn (N-33 point 2 (i), K9).
- The Resources tab: an unexploited card's "Needs:" naming a withheld house, 0; a gap line, 0.
- The faces: every face a tie names (`relationships[].from`, `.to`) stands in all 324; no line names a withheld face.
THE CONDITION HOLDS: no line left names a withheld house or its people as standing. The move is for the goldens'
signing by cause and count (N-26 point 2 (i)).
