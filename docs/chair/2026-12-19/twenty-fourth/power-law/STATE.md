# POWER LAW 1: STATE

Seat: POWER LAW 1, a builder of the twenty-fourth chair (session_01ACmDYWor3EuP2bx3xG75fL). Lane
`lane/power-law-2026-12-20`, made at `1fd415e073a80ff941e3089d3186f7af121e3dc7` (the town editor's tip). Start file:
`docs/chair/2026-12-19/twenty-fourth/prompts/START-POWER-LAW-1.txt` on the chair's record at
`8b0681ac655a943a40e339d0c95ba7e8978a32fd` (sha256 matched at seating). The seating message's point 5 (N1 to N5)
is newer than the start file and binds beside it.

## UNITS

| Unit | What | State |
|---|---|---|
| 1 | THE PLACE LEAF and THE STATE LEAF, pure, read by nothing yet | pushed, `0b8f7b1d46105d06aeef1d012c28db5373818a4e` |
| 2 | the corpus tool and THE MEASURE M-LAW (a) to (j), one message, then the turn ends | pushed, `695a5f3fd`; tables in `M-LAW-TABLES.txt`; sent; WAITING ON THE CHAIR'S RULING |
| 3 | the pass of (L1): the pure pass alone, then its call in the making | the pass pushed (`c5fcbb980`), read whole and standing (15:34 UTC); THE CALL IS NOT PUSHED: see RESUME PLAN |
| 4 | the base leaf with its tables and cases | after the ruling |
| 5 | the one call in `houseBacksOf`, after TOWN SECOND 5's reading unit is merged | after the chair names its sha |
| 6 | the re-record | only after the owner signs |

### Unit 1, as built

- `src/domain/factions/rulerPlace.js`: `rulerPlaceOf(settlement)` (the ruler is `governingFactionOf`; place 1 is
  first; null where no governing row), `legitimacyCutForPlace(place)`, the named constants `RULER_PLACE_NEAR_TIE` (3)
  and `RULER_PLACE_CUTS` ([0, 3, 6, 10, 15, 21], a place past the end takes the last row). A power is left out of the
  count when hidden (`hidden === true`) or of the criminal kind (`factionArchetype`).
- `src/domain/institutions/houseState.js`, AS THE CHAIR CORRECTED IT (14:29 UTC on 2026-12-20: the seating
  message's (N2) and (N3) withdrawn; no tenth): `houseStateFactor(inst, town)` is nought where `isLiveInstitution`
  is false, else `workingOf(name, conditionsOf(town), WEIGHT_SETTINGS).working` (1, a half, or nought). It imports
  all four and re-spells none; nothing under `src/domain/townEdit/` is changed. The first push (`7d7bde9ff`) carried
  the withdrawn leaf (a tenth for a remnant); the second commit replaces it.
- Cases: `tests/domain/rulerPlace.test.js` (6), `tests/domain/houseState.test.js` (5, the last over five made towns:
  the leaf equals `workingOf` for every live house). The place leaf: red on the base (absent), one plant per case,
  six plants, each reds its own case. The state leaf: red against the pushed withdrawn leaf (3 cases), one plant per
  case, five plants, each reds its own case. Both leaves restored and shown equal by sha256.

### Unit 2, the measure M-LAW (the figures are in `M-LAW-TABLES.txt` beside this file)

- The tool: `scripts/power-law-corpus.mjs` (a second reader, INCOME SHARES 1, may run it and read its rows: one JSON
  line a job in `rows-<shard>.jsonl` under `--out`) (`run` writes rows OUTSIDE the tree, refusing an `--out` inside it;
  `report` prints the tables). The corpus: 6,000 natural towns (1,000 a size, seeds `c24-<size>-<n>`) and 1,740
  same-seed pairs (20 a size for each crisis a size can hold), 54 of them per crisis lifted and added by the edit
  mode. 0 failed.
- (a) The making's order: legitimacy is written at `power/rulingStructure.js:726` and its multipliers at `:733`. The
  power step is replayed at `steps/powerEconomyReconcilePass.js:34` and at `steps/assembleSettlement.js:267`. The
  shares are then written again with no new legitimacy at `assembleSettlement.js:304` (the density law, and the fold
  of the ruler's kin at `rulerKin.js:108`), at `:339` (conserveSeatPower), and last at
  `generateSettlementPipeline.js:206` (`weighFinalRecord`; under fortune law 2, `settleMeritsTail` re-bands before
  it at `assembleSettlement.js:526`). The income lines are LAST written in the same pass (`weightPass.js:73`, called
  at `generateSettlementPipeline.js:206`). The pass of (L1) must stand after line 206. No step after it reads the shares
  back into legitimacy, so there is no loop. A finding beside it, which is not built: `weighFinalRecord` can raise
  prosperity after legitimacy was read, and the breakdown keeps the older prosperity.
- (b), (i) and (j): who stands openly, and what a reader is sent: measured, by message.
- (c) and (f): see the tables. Holder apart from the form: 0 of 6,000. The governing name "Town Mayor" (576 towns)
  is placed by none of the three families: a STOP, sent.
- (e) Golden master: 85 of 525 rows have a ruler below first; their score moves on 73 rows and their word on 13,
  under any of the three tables. Fifty test files generate a town and read legitimacy; which of them go red is
  counted when unit 3 is built, and none is re-recorded.
- (f) Edit mode: lifting a crisis returns the shares to the town made without it (mean distance 0.0 to 0.3 points),
  and adding one moves them to the town made with it. So (N5) stands: a crisis moves influence once, by the
  simulator, and the base's crisis layer is a reading alone.
- (h) Houses in a state that is not working at a town's making: 0 of 293,115 (all live). By the working factor:
  2,702 at a half and 1,586 at nought. The making reckons the powers from the raw roster
  (`rulingStructure.js:47`, `:67`, `:73`; `rulerKin.js:45`, `:91`; `stressFactions.js:218`, `:306`, `:310`). It does
  not use the live filter. Named only; nothing is changed there.

### Unit 3, the pass (the chair's ruling of 15:14 UTC: the table, the 3-point tie, criminal kind out, `place` as the last key, "Town Mayor" is rule by representation)

- `withRulerPlaceCut(settlement)`: pure, idempotent; the score is the fares less the cut (never under nought); the
  cut taken is the breakdown's last key `place` (negative), written only where it is not nought; the band tuple is
  read again; the shares are not touched. `legitimacyBandAt(score)` is the band tuple.
- Cases: `tests/domain/legitimacyPlace.test.js` (6). Red on the base (absent); seven plants, each reds its case;
  restored equal by sha256.

## CHOICES MADE, FOR STRIKING

- The leaves' paths: `src/domain/factions/rulerPlace.js` and `src/domain/institutions/houseState.js`.
- The ruler the place leaf reads is the governing row (`governingFactionOf`), not the holder under the seat law. Under
  the seat law a holder apart from the form is not read yet; the measure names how many towns it touches.
- A power exactly at the near tie (3 points above) keeps the ruler's place; 4 points above takes it.
- The band tuple is spelled in the domain pass (`legitimacyBandAt`) beside `factionDynamics.js :: legitimacyBandFor`,
  because a domain file may not import a generator (the boundary ratchet) and `factionDynamics.js` is keyed by line
  by a census, so it is not made to delegate. A case pins the two equal at every score from 0 to 100.
- Where the cut is larger than the score, the `place` row carries the cut TAKEN (the score down to nought), so the
  pass can give it back exactly.

## CHOICES NOT BUILT

- `rulingPowerCoup.js` multiplies the incumbent's stored share by `govMultiplier`, which the share already holds (a second count, before this lane). Named, not built: not this lane's file.
- `weighFinalRecord` raises prosperity after legitimacy was read (the breakdown is stale). Named, not built.

## FOR THE OWNER'S SIGNING

(none yet)

## SIGNED BY THE SEAT (N-96)

(none yet)

## FOR THE MERGER

Unit 1 adds four new files and touches no existing one. The state leaf imports `src/domain/townEdit/weightWorking.js` and `townWeight.js` (TOWN SECOND 5's files), reading only.

## NOT BUILT, NAMED (the chair's ruling of 15:34 UTC, point 7)

- The play-time passes (the world pulse, an applied event, a coup) move the score and the shares and do not lay the
  cut. The owner ordered the law for a town's making and for the edit page.
- On the list to fix afterwards (15:14 UTC, point 8), each the owner's to order: the second count in
  `rulingPowerCoup.js`; the breakdown left stale where the rule of weight raises prosperity; the making's reading of
  the raw roster.

## THE CALL IN THE MAKING: WHAT WAS TRIED (not pushed)

- `unit3-call.patch.txt` beside this file: the import and the one call, laid after `withConflictRelations` (line 213
  then). The chair's ruling of 15:34 UTC, point 4 (d), moves it: AFTER the last write of a share and BEFORE
  `withConflictRelations`. `rulerPlaceLaw.test.js.txt` beside this file is the law's case (three tests: the score is
  the fares less the cut; the making is a fixed point of the pass; the call's order by source). Its third test names
  `withConflictRelations(` among the steps BEFORE the call and must be changed to the new order. Both reds were proved
  with that placement: no call reds all three; a call laid before the rule of weight reds the order test.
- THE RED LIST with that call laid, over 95 test files named by `grep` (every test that makes a town and reads
  legitimacy, plus the golden master and the known pins; `tests/security/` left out): 16 files red, 37 tests. NOT YET
  SORTED against the base, so none of them is classified. Two of them may be red only because the call moved line
  numbers of `generateSettlementPipeline.js` (the two prose walkers), and some may be red on the base:
  `tests/build/vendorPdfLazy.test.js`, `tests/lint/proseWiringCensus.walker.test.js` (9),
  `tests/lint/proseComposed.walker.test.js`, `tests/property/espionageDormancyFence.test.js`,
  `tests/property/generatorGoldenMaster.test.js` (expected: the owner signs), `tests/domain/voices/voicePlan.test.js`
  (2), `tests/domain/townCartographyCalibration.test.js` (2), `tests/generators/tailNarrativeRows.test.js`,
  `tests/generators/powerEconomyFreshness.test.js` (3), `tests/generators/fortuneLawMerits.test.js` (4),
  `tests/generators/fortuneLawSafety.test.js` (3), `tests/generators/fortuneLawStanding.test.js`,
  `tests/generators/people/npcConstraintPools.test.js`, `tests/property/editCorpusRatchet.test.js` (4; the sum
  invariant, point 2 of the 15:34 ruling), `tests/generators/legitimacyDefenseReconcile.test.js` (2),
  `tests/generators/powerWordBandOfStoredShare.test.js`.
- `THREE-TOWNS.txt` beside this file: the three towns of point 7 of the 15:14 ruling, old beside new, figured from the
  corpus. The Power tab pictures at 1440 by 900 are NOT made.

## RESUME PLAN

The seat closed at its context line at the lane tip that carries this STATE (pushed after `c5fcbb980`). A successor on
another account starts here alone.

1. Fetch the lane and the record. Read COMMON (the twentieth, with the twenty-first to twenty-fourth beside it), the
   start file, the seating message (filed under `seats/` on the record), and the chair's file's entries since
   14:24 UTC 2026-12-20 that name POWER LAW or this lane. The chair's messages of 14:29, 14:48, 15:14 and 15:34 UTC on
   2026-12-20 bind and are summarised in the chair's own file. Ask the chair for any of them that is not entered there.
2. `npm ci`. Run `tests/domain/rulerPlace.test.js`, `tests/domain/houseState.test.js` and
   `tests/domain/legitimacyPlace.test.js` by name: all green at this tip.
3. THE NEXT WORK, in the chair's order of 15:34 UTC: measure points 2 (a), 3 (a) and 4 (a) and (c) on the corpus
   (re-run the corpus tool; it writes outside the tree), then run the 16 red files above by name on THIS tip (no
   call) to sort base reds from the call's. Send the measures and the sorted red list in ONE message. Then build, one
   commit each: the invariant (2 (b)); the merits' eligibility (3 (b)); the call placed per 4 (d), with the law's
   case from `rulerPlaceLaw.test.js.txt`; the tail re-running the draw-free, idempotent word-writers through seams
   (4 (b)); the precondition case (5); the printed row's label "Ruler's rank" (6). Pictures and goldens are listed for
   the owner, never re-recorded.
4. Then unit 4 (the base leaf: every governing name placed, "Town Mayor" by representation; a walker over the
   making's names), then unit 5 after TOWN SECOND 5's reading sha.
5. To re-run the corpus: `node scripts/power-law-corpus.mjs run --out <dir outside the tree> --natural 1000 --pairs
   20 --edits 3 --jobs 4`, then `report --out <dir>`.
