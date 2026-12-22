# GOVERNMENT 1: STATE

Lane `lane/government-1-2026-12-22`, base cb1d721e76 (THE GROUND). Order: `seats/SEAT-GOVERNMENT-1.txt` on the record branch.

## BUILT
- A, ONE 1: `src/domain/seat/governmentRecord.js`, `tests/domain/seat/governmentRecord.test.js` (17 cases green).

## FOR THE OTHER FIVE SEATS (what the leaf does beyond the signature in the plan)
- `layGovernment`: a marked row that is not `decision.power`, on a structure with no `seat`, is the old council: its figure joins the power's and it goes. With no such row the row's figure is the power's OWN weight and the whole is own / (1 less the parts). A power with no weight of its own (`officePart: 1`) must be handed in as a row with the office's points on it.
- It makes ties and quarrels name the power, drops one of a power with itself, keeps one tie a pair (the power's own), and sets every power's word again from its share.
- `legitimacyCrisis` and `crisisNote` stay on the marked row and move with the mark.
- `seat.born` stands only on a folded record: the old row whole. Never served to a reader, printed by no page: only `weighedRows` reads it (GOVERNMENT 3: it is not in the closed list of keys).
- Beside the plan's names it exports `decisionOf(ps)`, `withCrisis(ps, crisis)`, `withoutCrisis(ps)`, `withStandingBack(ps)`: a crisis or an occupation that begins or ends (GOVERNMENT 5, GOVERNMENT 6). `withStandingBack` leaves the Occupiers' row on the roster; its caller takes it off afterwards.
- `standingGovernmentOf` under an occupation is the government the town goes back to; `rulerTitleOf` keeps the title under a crisis unless the crisis's government has one (a regent).

## RED AND WHY
- none

## NOT FOUND / NOT BUILT / CHOICES NOT BUILT
- none

## FOR STRIKING
- none

## SIGNED BY THE SEAT (tests re-aimed)
- none

## RESUME PLAN
1. Read the seat page, the plan (sections 1, 3 ONE 3, 11, 14, 5) and the maps' tables of the files owned.
2. B, ONE 3: `src/domain/seat/foldSeat.js`, `src/domain/openSettlement.js`, the doors; test `tests/domain/seat/foldSeat.test.js` and `savedTownKeepsItsFigures.test.js`.
3. C, ONE 11. 4. D, ONE 14, the guard. 5. E, the one lane. 6. F, three towns for the owner.
