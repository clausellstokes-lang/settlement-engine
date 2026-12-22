# GOVERNMENT 1: STATE

Lane `lane/government-1-2026-12-22`, base cb1d721e76 (THE GROUND). Order: `seats/SEAT-GOVERNMENT-1.txt` on the record branch.

## BUILT
- A, ONE 1: `src/domain/seat/governmentRecord.js`, `tests/domain/seat/governmentRecord.test.js` (26 cases green; the chair's word of 04:17 UTC, a holder that is not first, has cases of its own).
- B, ONE 3: `src/domain/seat/foldSeat.js`, `src/domain/openSettlement.js`, `src/lib/settlementDoor.js` (the door's handle for what first paint reaches), every door of the plan; `holderOf` reads the stored seat first; `weighedRecord` in the leaf is asked by causalState, deriveSystemState, capacityModel, districtProfile, rulerPlace, rulingPowerCoup, importFit, cartographyMorphology. Tests: `foldSeat.test.js`, `savedTownKeepsItsFigures.test.js` and `.large` (66 stored places and 240 forged: no figure moves, none is owed to the chair by name).

## FOR THE OTHER FIVE SEATS (what the leaf does beyond the signature in the plan)
- `layGovernment`: a marked row that is not `decision.power`, on a structure with no `seat`, is the old council: its figure joins the power's and it goes. With no such row the row's figure is the power's OWN weight and the whole is own / (1 less the parts). A power with no weight of its own (`officePart: 1`) must be handed in as a row with the office's points on it.
- It makes ties and quarrels name the power, drops one of a power with itself, keeps one tie a pair (the power's own), and sets every power's word again from its share.
- `legitimacyCrisis` and `crisisNote` stay on the marked row and move with the mark.
- `seat.born` stands only on a folded record: the rows the fold took off, as they were born. Never served to a reader, printed by no page (GOVERNMENT 3: it is not in the closed list of keys, and a served copy drops it).
- `weighedRecord(s)`: a whole settlement as it was weighed at its birth, for a reader of figures that takes a settlement; `seat.holder` names the holder there. A reader of the page never asks it.
- `foldSeat(s, { audience, twin })`: 'reader' for a served page; `twin` is a folded copy of the same place (a narrated copy, a list an undo brings back, a town worked out again).
- A folded seat's `title` is null: no box was rolled, and the ruler's own card says what they are called (GOVERNMENT 4: print the person's post there).
- A War Council or a Quarantine Council that stood on an old list is the crisis's government (`seat.crisis`), an Occupation Authority makes The Occupiers the seat with the town's own beneath (`seat.standing`). An office that held itself keeps its row (Elders, Officials) under an occupation.
- Hides (GOVERNMENT 3): the fold puts the old council's name into the row's `formerNames` and closes the merged row where either was `hidden`; carrying a share's hides on the council's card to the power and to `card:government:seat` belongs in `openSave` (`domain/openSettlement.js`), which holds the whole entry.
- For GOVERNMENT 2, who holds `vite.config.js` and `settlement.schema.js`: `/src/domain/seat/foldSeat.js` and `/src/domain/openSettlement.js` belong with `/src/domain/factionRename.js` in FIRSTPAINT2_LAZY_DOMAIN; the shape of `powerStructure.seat` is `SeatRecord` of the leaf.
- The Realm's saved keys (`fac.*`, faction states, pair ledgers) and `authorityTransferEpochFor`, keyed by a row's place, are not touched by the fold (GOVERNMENT 5, ONE 12).
- Beside the plan's names it exports `decisionOf(ps)`, `withCrisis(ps, crisis)`, `withoutCrisis(ps)`, `withStandingBack(ps)`: a crisis or an occupation that begins or ends (GOVERNMENT 5, GOVERNMENT 6). `withStandingBack` leaves the Occupiers' row on the roster; its caller takes it off afterwards.
- `standingGovernmentOf` under an occupation is the government the town goes back to; `rulerTitleOf` keeps the title under a crisis unless the crisis's government has one (a regent).

## RED AND WHY
- none

## NOT FOUND / NOT BUILT / CHOICES NOT BUILT
- none

## FOR STRIKING
- An old town besieged or occupied opens with the crisis's government in the government's place (War Council; Occupation Authority under The Occupiers) and its own beneath; old: the council it was born with, and the crisis's as a power on the list. The plan names only the birth.
- A criminal government that no power holds folds into Organized Crime, not into the Officials (the plan names no case; the veil stays closed).

## SIGNED BY THE SEAT (tests re-aimed)
- none

## RESUME PLAN
1. Read the seat page, the plan (sections 1, 3 ONE 3, 11, 14, 5) and the maps' tables of the files owned.
2. The tests that name what ONE 3 touched: read, re-aim (list below). 3. C, ONE 11. 4. D, ONE 14, the guard.
5. E, the one lane. 6. F, three towns for the owner.
