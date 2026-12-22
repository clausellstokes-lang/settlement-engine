# GOVERNMENT 2, STATE

Lane `lane/government-2-2026-12-22`, base cb1d721e76. The making of a government: the grid, the contest, the one roll, decided once.

## Built, by unit
- TWO 1, first half: `src/data/governmentGrid.js` (boxes, closed boxes with reasons, rows of the roll, houses, crises, old names;
  `boxFor`, `folkBoxFor`, `boxOfOldName`, `printedGovernmentName`, `ALL_GOVERNMENT_NAMES`, `OLD_GOVERNMENT_NAMES`, `wayRowOf`,
  `governmentOfBox`, `boxHasTwoForms`, `gridPowerOf`, `KIND_OF_POWER`). `rollWayOnce` stands whole in `src/domain/seat/wayOfRuling.js`.
  `whyLineOf` is a stub (GOVERNMENT 6 writes it).

## For the other seats
- `boxFor` and `rollWayOnce` take an optional `facts` bag ({ garrison, watchAlone, cityState, soldiers }): what stands in the place
  names Garrison Command, Watch Command, City-State Council and opens a town's Soldiers' Assembly. No bag: nothing is closed for it.
- `governmentOfBox(box, { sex })` makes the `Government` of plan 1.5 from a box (its verdicts come with the next commit).
- A folk's crown in a town or larger is closed; `folkBoxFor` reads it as the office. A kind the grid does not name is the folk.

## Red and why
- none

## FOR STRIKING
- none

## Tests re-aimed
- none

## RESUME PLAN
1. TWO 1, second half: the verdicts of each box, the refused words of a crown. 2. TWO 2 (law 3, unlit). 3. TWO 3. 4. TWO 5. 5. TWO 6.
6. TWO 7. 7. TWO 8. 8. R-16. 9. TWO 11, the measure.
