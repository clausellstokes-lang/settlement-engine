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
- TWO 3, wired under law 3 with the plan's first rule: `src/domain/seat/seatContest.js`. ITS RULE WAITS FOR THE CHAIR'S PAGE (04:17 UTC);
  the office's weight in the contest and in the printed figure are two values (`OFFICE_WEIGHT`, `OFFICE_PRINTED`).

- TWO 7: `power/seatedRoster.js` (the roster under law 3), `power/seatDecision.js` (the decision), the pass
  `steps/powerEconomyReconcilePass.js`; the replay at the assembly lays what stands; the schism's pick is a stream of its own.
- TWO 6: War Council, Quarantine Council, Regency (a crown alone) in front of the standing government; the Occupiers' one government.
- TWO 8: `src/domain/seat/houseThatFits.js`, `fitTheHouse`; the economy worked out once more on its own streams.
- TWO 11, the rig: `scripts/audit/government-measure.mjs` (`--part N --of 4 --places 1440 --out F`, then `--read F...`).
- Merged: GOVERNMENT 1 (e23158df10), GOVERNMENT 6 (8f913cd283).
- Laws 1 and 2: 120 places each hash the same as on cb1d721e76, whole records.

## For the other seats
- GOVERNMENT 5: hand `seatPower: powerStructure.governingName` and `govFaction: governmentNameOf(s)` to `genSuccessionNarr`
  (`narrativeGenerator.js`), else a government is set against its own power there. "The Officials", "the Organized Crime" wait for
  the articles and numbers of ONE 2.
- GOVERNMENT 1: `steps/assembleSettlement.js` has one line of mine: `generateConflicts(..., settlement.powerStructure?.seat ?? null)`.
- The reasons the printed shares deny are struck in `power/factionStanding.js :: settleSeatHolderToRecord` (the pipeline's tail).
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
- What the power in the seat is, on its own card, new for a place born under law 3 (`HOLDER_LINES`, `power/seatedRoster.js`):
  Nobility "Hereditary landowners; the land, the rents and the last word are all theirs."; Military "Those who bear arms for the
  place also decide for it; what its defence needs comes first."; Mages "Magic is what everyone here needs and few can do; those
  few now decide the rest as well."; Artisans "Those who make things here also set the rules; prices, standards and
  apprenticeships come before other business."; Organized Crime "The same people who run the black market decide what is allowed
  outside it."; Elders and Officials "Ordinary residents trusted with the common business; they rule for no lord, guild or
  temple."; Occupiers "An outside force that took the place and keeps it." Merchants and Religion keep their old lines.
- Under law 3 "Holds the title, but the decisions that matter are made elsewhere." is no longer said of the holder.
- The crowns, blocs and creditors of a crisis that were named by "Royal Authority" are the plain ones under law 3 (the crown is
  rolled after the crisis is reckoned).

## Tests re-aimed
- `tests/domain/seatLawWiring.test.js`: the versions [1, 2] to [1, 2, 3], the unshipped version 3 to 4 (law 3 is readable).
- `tests/domain/seat/seatContest.test.js`, `seatLawSavedTown.test.js`, `tests/generators/seatBandFold.test.js`: the same, 3 to 4.

## RESUME PLAN
1. The chair's page on who keeps the seat, into `seatOf` (and `OFFICE_PRINTED`, `makeupOf`). 2. R-16 (`STRONG_MAGIC.perPoint`; a village's
   Mages need a weight in `rulingStructure.js`). 3. The measure, 1,440 in four parts, then 5,760. 4. The named tests of the
   plan's appendix for BUILDER TWO, re-aimed where law 3 moves them. 5. The siege's lane merged on the chair's word, D again.
