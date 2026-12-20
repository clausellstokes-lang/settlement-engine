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
| 3 | the pass of (L1): first the pure pass alone (`src/domain/factions/legitimacyPlace.js`), then its call in the making with the red list | RULED 15:14 UTC; the pass pushed alone; the call next |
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

## RESUME PLAN

1. Fetch the lane and the record; read COMMON (twentieth, with the twenty-first to twenty-fourth beside it), the start
   file, the seating message (filed under `seats/` on the record), then the chair's file's entries newer than
   14:24 UTC 2026-12-20 that name POWER LAW or this lane.
2. Units 1 and 2 are pushed, and M-LAW is sent. WAIT for the chair's ruling (on the record, or by message) on the
   table, the breakdown key, the STOP of the shared copy (by message) and the STOP of "Town Mayor". Then build unit 3
   (the pass after `generateSettlementPipeline.js:206`) and unit 4. Unit 5 waits for TOWN SECOND 5's reading sha. To
   re-run the corpus: `node scripts/power-law-corpus.mjs run --out <dir outside the tree> --natural 1000 --pairs 20
   --edits 3 --jobs 4`, then `report`.
