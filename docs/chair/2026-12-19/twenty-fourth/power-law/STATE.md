# POWER LAW 1: STATE

Seat: POWER LAW 1, a builder of the twenty-fourth chair (session_01ACmDYWor3EuP2bx3xG75fL). Lane
`lane/power-law-2026-12-20`, made at `1fd415e073a80ff941e3089d3186f7af121e3dc7` (the town editor's tip). Start file:
`docs/chair/2026-12-19/twenty-fourth/prompts/START-POWER-LAW-1.txt` on the chair's record at
`8b0681ac655a943a40e339d0c95ba7e8978a32fd` (sha256 matched at seating). The seating message's point 5 (N1 to N5)
is newer than the start file and binds beside it.

## UNITS

| Unit | What | State |
|---|---|---|
| 1 | THE PLACE LEAF and THE STATE LEAF, pure, read by nothing yet | built, pushed (sha in the chair's message) |
| 2 | the corpus tool and THE MEASURE M-LAW (a) to (h), one message, then the turn ends | next |
| 3 | the pass of (L1) in the making, with the law's case | after the chair's ruling on unit 2 |
| 4 | the base leaf with its tables and cases | after the ruling |
| 5 | the one call in `houseBacksOf`, after TOWN SECOND 5's reading unit is merged | after the chair names its sha |
| 6 | the re-record | only after the owner signs |

### Unit 1, as built

- `src/domain/factions/rulerPlace.js`: `rulerPlaceOf(settlement)` (the ruler is `governingFactionOf`; place 1 is
  first; null where no governing row), `legitimacyCutForPlace(place)`, the named constants `RULER_PLACE_NEAR_TIE` (3)
  and `RULER_PLACE_CUTS` ([0, 3, 6, 10, 15, 21], a place past the end takes the last row). A power is left out of the
  count when hidden (`hidden === true`) or of the criminal kind (`factionArchetype`).
- `src/domain/institutions/houseState.js`: `houseStateFactor(inst)` (1 working, `REMNANT_HOUSE_WEIGHT` 0.1 for status
  'remnant', 0 otherwise), reading `isLiveInstitution`; the one literal it spells is 'remnant', which the roster file
  does not export.
- Cases: `tests/domain/rulerPlace.test.js` (6), `tests/domain/houseState.test.js` (5). Red on the base (both files
  fail to import with the leaves absent); one plant per case, eleven plants, each reds its own case; both leaves
  restored and shown equal by sha256.

## CHOICES MADE, FOR STRIKING

- The leaves' paths: `src/domain/factions/rulerPlace.js` and `src/domain/institutions/houseState.js`.
- The ruler the place leaf reads is the governing row (`governingFactionOf`), not the holder under the seat law. Under
  the seat law a holder apart from the form is not read yet; the measure names how many towns it touches.
- A power exactly at the near tie (3 points above) keeps the ruler's place; 4 points above takes it.

## CHOICES NOT BUILT

(none yet)

## FOR THE OWNER'S SIGNING

(none yet)

## SIGNED BY THE SEAT (N-96)

(none yet)

## FOR THE MERGER

Unit 1 adds four new files and touches no existing one.

## RESUME PLAN

1. Fetch the lane and the record; read COMMON (twentieth, with the twenty-first to twenty-fourth beside it), the start
   file, the seating message (filed under `seats/` on the record), then the chair's file's entries newer than
   14:24 UTC 2026-12-20 that name POWER LAW or this lane.
2. Unit 1 is pushed. Next is unit 2: build the corpus tool (a script under `scripts/`, rows written outside the tree,
   tables printed), run it over 1,000 natural towns a size and the fifteen crises' same-seed pairs, and send the measure
   M-LAW (a) to (h) to the chair in one message; end the turn. Nothing of the making changes before the chair's ruling.
