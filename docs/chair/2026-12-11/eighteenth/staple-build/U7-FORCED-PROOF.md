# STAPLE BUILD 7, UNIT 2: A ROW THE MAKER FORCED ON IS NEVER WITHHELD (N-26 point 2 (e))

Written 10:24 UTC on 2026-12-13. Base `405b1c22f88a`.

## THE CURE

`src/generators/steps/assembleInstitutions.js`, the staple's withdrawal after every draw: a row whose source is `forced`
(a maker's toggle, or a drawn row a toggle then required) or `custom` (a maker's own row) is passed over before the
mill's test and the Bakers' test. THE STAPLE WITHHOLDS ONLY A ROW THE DRAW GAVE. Added on an existing line, so no cited
line moves. The cascade is not touched: it withholds only its own drawn additions (source `cascade`).

## RED FIRST

`tests/generators/stapleForcedRowStands.test.js`, 5 cases: the Bakers forced on by a toggle in two towns that eat maize
whole (`r2r-town-36`, `r2r-town-41`) and two whose first grain is rice at bread .2 (`r2r-town-4`, `r2r-town-25`), each
must stand bearing `forced`; a maker's own row of the Bakers' name in `r2r-town-36` must stand bearing `custom`. Each seed
was found by birth at the base: the row forced on was withdrawn there.

- Red 5 of 5 at `405b1c22f8`, each by the row absent (`expected [] to deeply equal [[ 'Bakers (5-15)', 'forced', true ]]`).
- Green 5 of 5 with the cure; beside it `stapleMillBakersByBread` 16 of 16, `stapleWithheldKeepsDraws` whole and
  `labelJoins` green (28 of 28 over the four files).
- PLANTS, each file restored with sha256 equal (`bdb84f4a...7808`): the guard reading `forced` alone (red 1, the custom
  case); the guard reading `custom` alone (red 4, the toggled cases).

## THE PROOF OVER THE 1,245 (the 720 and the 525 golden births)

`tools/u7-whole-record.mjs dump <tree> <out.json>`, then `compare`: the sha256 of each WHOLE stored record, the food
record and the roster with sources, the base tree beside this one.

| Over the 1,245 | moved |
|---|---|
| the whole record | 0 |
| the food record | 0 |
| the roster (names and sources) | 0 |

No birth of the corpus forces a row by a toggle and none holds a maker's row, so nothing moves.

## EVERY SOURCE A WITHDRAWN ROW BEARS (the base, by count; for the chair's ruling)

Read in a scratch tree (the base with two logging lines, never committed; its whole record equal to the base's in all
1,245): 324 births withhold a row, 362 rows.

| row | source | where withheld | rows |
|---|---|---|---|
| a mill row (the stand-in among them) | `required` | the roster step | 284 |
| the Bakers | `generated` (a draw) | the roster step | 74 |
| the Bakers | `cascade` (the cascade's second chance, a draw) | the cascade | 4 |

No withdrawn row bears a repair's source (`coherence_repair`), a nearby resource's, `forced` or `custom`. Every withdrawn
row over the 1,245 is a row a draw or the tier gave.

## NAMED, NOT BUILT (for the chair)

A maker's toggle on a REQUIRED row leaves its source `required` (the roster step marks `forcedByToggle` only on a row that
is not required). So a mill a maker forces on in a place whose staple holds no bread grain is still withdrawn: by birth,
`Mills (2-5)` toggled on in `r2r-town-36` and in `r2r-city-16` leaves no mill standing in either. The test that would
tell it is the toggle itself (`institutionToggleFor`), not the source. Not built: the ruling names the source.

## N-30 POINT 4 (c): A REQUIRED ROW THAT A MAKER'S TOGGLE REQUIRES STANDS (ruled by message at 10:41 UTC; built 11:04 UTC)

- THE CURE: the same guard reads the toggle where the source reads `required`: a required row whose toggle
  (`institutionToggleFor`, the step's own reader, at the row's tier and category) requires it stands. A toggle that only
  allows a row requires nothing and changes nothing. On the same line.
- RED FIRST: `stapleForcedRowStands`, its new arm on the seat's two births: `Mills (2-5)` toggled on in `r2r-town-36` and
  `r2r-city-16` (both maize whole) must stand bearing `required`, red 2 at `52a8e842b7`; beside them, the same row only
  allowed stays withdrawn (a guard, green). Green 9 of 9; beside it `stapleMillBakersByBread`, `stapleWithheldTraceLine`,
  `stapleWithheldKeepsDraws`, `labelJoins` (38 of 38 over the five files).
- THE PLANT: the toggle not read (red 2); `assembleInstitutions.js` restored with sha256 equal (`035f8841...2c7f`).
- THE PROOF over the 1,245, the whole stored record beside `52a8e842b7`: 0 moved (no corpus birth holds a toggle).
