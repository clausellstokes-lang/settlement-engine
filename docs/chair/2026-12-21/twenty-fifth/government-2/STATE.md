# GOVERNMENT 2, STATE

Lane `lane/government-2-2026-12-22`, base cb1d721e76. The making of a government: the grid, the contest, the one roll, decided once.

## Built, by unit
- TWO 1, first half: `src/data/governmentGrid.js` (boxes, closed boxes with reasons, rows of the roll, houses, crises, old names;
  `boxFor`, `folkBoxFor`, `boxOfOldName`, `printedGovernmentName`, `ALL_GOVERNMENT_NAMES`, `OLD_GOVERNMENT_NAMES`, `wayRowOf`,
  `governmentOfBox`, `boxHasTwoForms`, `gridPowerOf`, `KIND_OF_POWER`). `rollWayOnce` stands whole in `src/domain/seat/wayOfRuling.js`.
  `whyLineOf` is a stub (GOVERNMENT 6 writes it).
- TWO 1, second half: `verdictsOfBox` (ruler, body, office, sovereign, form), `governmentOfCrisis`, and
  `tests/helpers/crownRefusedWords.js`, the refused words of a crown (GOVERNMENT 6 holds its reasons to the same list).
- TWO 2: seat law 3 readable and not lit (`ruledByTheGrid`, `GRID_SEAT_LAW_VERSION`); `seatsByHolder` is "2 or later".
- TWO 5, the leaf: `wayOfABirth`, `leaningsThatHold`, `wayOdds`, `reasonsFor`, `reasonsTheSharesBear`, `wayBoundBy`.
- TWO 3, the leaf alone, CALLED BY NOTHING: `src/domain/seat/seatContest.js`. ITS RULE WAITS FOR THE CHAIR'S PAGE (04:17 UTC);
  the office's weight in the contest and in the printed figure are two values (`OFFICE_WEIGHT`, `OFFICE_PRINTED`).

## For the other seats
- `boxFor` and `rollWayOnce` take an optional `facts` bag ({ garrison, watchAlone, cityState, soldiers }): what stands in the place
  names Garrison Command, Watch Command, City-State Council and opens a town's Soldiers' Assembly. No bag: nothing is closed for it.
- `governmentOfBox(box, { sex })` makes the `Government` of plan 1.5 from a box (verdicts included); `ruler: 'officer'` is new: one person whom a trade, an army, a guild or a tower seats.
- A folk's crown in a town or larger is closed; `folkBoxFor` reads it as the office. A kind the grid does not name is the folk.

## Red and why
- `tests/lint/densityCreateBoundary.walker.test.js`, "every reacher declares who awaits ...": red on cb1d721e76 too (townEditSession.js).

## NOT BUILT
- `GENERATOR_VERSION` is not raised with TWO 2: no birth moves while the dial is at 2, and the stamp is in every birth's bytes.
  It rises with the dial (TWO 12).

## FOR STRIKING
- none

## Tests re-aimed
- `tests/domain/seatLawWiring.test.js`: the versions [1, 2] to [1, 2, 3], the unshipped version 3 to 4 (law 3 is readable).

## RESUME PLAN
1. TWO 7's making in `src/generators/power/**` under `ruledByTheGrid` (one row, the first answer, the decision, the replay held).
2. TWO 3's rule as the chair's new page gives it, into `seatOf`. 3. TWO 6. 4. TWO 8. 5. R-16. 6. TWO 11, the measure.
