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
- TWO 3, by the chair's rule of about 04:43 UTC (RULE-OF-THE-SEAT): `src/domain/seat/seatContest.js`, called under law 3 alone. The seat
  adds nothing to a figure; `officePart` and `crisis.part` are 0.
- R-16: `STRONG_MAGIC.perPoint`, 0.45 in a village and a town. In places with an arcane house and magic 81 to 100 the Mages hold: at
  0.4, 2 of 154; at 0.5, 7 of 140; at 0.75, 5 of 30 towns and 6 of 39 villages; at 0, none. Under the new rule the step is below R-3's.
- `factionCorrelation.js` reads every power's own weight under law 3, the holder's too (`seatIsAPower`).
- TWO 7: `power/seatedRoster.js` (the roster under law 3), `power/seatDecision.js` (the decision), the pass
  `steps/powerEconomyReconcilePass.js`; the replay at the assembly lays what stands; the schism's pick is a stream of its own.
- TWO 6: War Council, Quarantine Council, Regency (a crown alone) in front of the standing government; the Occupiers' one government.
- TWO 8: `src/domain/seat/houseThatFits.js`, `fitTheHouse`; the economy worked out once more on its own streams.
- TWO 11, the rig: `scripts/audit/government-measure.mjs` (`--part N --of 4 --places 1440 --out F`, then `--read F...`).
- Merged: GOVERNMENT 1 (e23158df10), GOVERNMENT 6 (8f913cd283), SIEGE 1 (6652f9def7).
- Laws 1 and 2: 120 places each hash the same as on cb1d721e76, whole records.

## For the other seats
- GOVERNMENT 6: `why.seat` can be `old_order_over` (held before, another is stronger, no special trust): it needs its sentence; and a
  stored `near_equal` may stand beside a power that is STRONGER than the ruler, so "nearly as strong" is false there.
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
- `tests/generators/powerStructure.test.js`, "packs more statements": red on the base too (claimStanding.js, one line). The other case of
  the file, the module ceiling, was red on the base and is green here.
- `tests/lint/chooserRecordPathRegistry.walker.test.js`, A3: red on the base too.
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

## Mistake made and cured
- 4d70b25345 tracked a `node_modules` link; 44d42afa53 takes it out. No tip between the two may be checked out (0798aee470).
- d25acbb09b to f0452cd748 were committed where the commit check was not installed; the linter and the types passed on them at the push.

## SIGNED BY THE SEAT
- `tests/lint/generationForkRegistry.contract.test.js`: rows 78 to 82, mutates 22 to 26, pure 50 to 54, final same 28 to 31 and varies 14 to
  15, post-step same 14 to 15 and varies 21 to 24, disagreeing 14 to 16: exactly the four rows the last power pass adds.

## Tests re-aimed
- `tests/domain/seatLawWiring.test.js`: the versions [1, 2] to [1, 2, 3], the unshipped version 3 to 4 (law 3 is readable).
- `tests/domain/seat/seatContest.test.js`, `seatLawSavedTown.test.js`, `tests/generators/seatBandFold.test.js`: the same, 3 to 4.

## THE MEASURE (1,440 places, before R-16's step)
- No fault. The strongest power rules in 56.8 of 236 places on the form's defaults, 59.8 of 219 on random sliders, 74.5 of 381 with a crisis
  forced (the chair's rig: 60, 60, 78). 51 boxes no place reached, by size; the list with the 5,760.

## RESUME PLAN
1. The 5,760 places: `for p in 0 1 2 3; node scripts/audit/government-measure.mjs --part $p --of 4 --places 5760 --out F$p &`, then `--read`.
2. The named tests of the plan's appendix for BUILDER TWO, one file at a time. 3. `generationForkCensus.test.js` must confirm the four
   register rows (long). 4. The siege's lane again if it moves. 5. TWO 12 is the owner's.
