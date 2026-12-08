# DOORS 19 (the doors' cures): STATE

STATE: base `git rev-parse HEAD` = 42626583b7535db1098c9b16f2c7da27aa54f4ef (the tip of `lane/doors-debts-2026-12-08`,
as the seating prompt gives). Branch `lane/doors-cures-2026-12-08`. Start file:
`docs/chair/2026-12-08/seventeenth/prompts/START-DOORS-19.txt` on `lane/chair-2026-11-08`. No pull request.

The steps of what the reader found are by message only and are not in this file. This file says what is guaranteed.

ORDER OF UNITS (seating prompt): UNIT 2, UNIT 1, UNIT 3, UNIT 5, UNIT 4's measure. One commit a unit.

| unit | status | commit |
|---|---|---|
| 2 (no stage of the workshop starts or prices the compile while custom content is closed) | BUILT, CONFIRMED | this commit |
| 1 (the share pages ask for nothing of the share while a share door is closed) | STOP, sent to the chair by message; awaits the ruling | |
| 3 (an account import makes no custom content while it is closed) | NEXT | |
| 5 (census rows D10, D11, D12, the DM Screen's empty line, SB3) | not started | |
| 4 (measure: the signed-in load's reads) | not started | |

## UNIT 2: BUILT

GUARANTEE: while custom content is closed, the workshop's Corpus stage (whose draft compiles custom content) keeps its
tab and shows the custom content door in its body's place, as the Content stage does: no draft control, no price, no
request to the compile's function. The workshop still opens on its first open stage (Build). With the door opened by
the helper, the stage mounts its body as before, and its draft asks the compile's function.

- CURE: `src/components/surveyor/SurveyorWorkshop.jsx` `stageDoor`: one row (`corpus` asks `doorClosed(DOOR.CUSTOM_CONTENT)`),
  and the header's sentence on which stage takes which door. W-145's "left" for this stage is withdrawn (T-35).
- RED FIRST (CONFIRMED): `tests/components/doorsCuresCorpusCompile.test.jsx`, the real Corpus body, a recording double for
  the client's function transport and for every fetch. At the base: 2 failed, 2 passed of 4 (the two closed arms red: no
  door; the door-open arm green: the draft asks `custom-content`). At the tip: 4 of 4.
- PLANT (CONFIRMED): the new `stageDoor` row deleted: 2 failed of 4; restored, sha256 equal (f22b517d393cdbe4).
- RE-CAST, to the ruling (T-35 withdraws W-145's "left"): `tests/components/doorsWorksSurveyor.test.jsx`, the closed
  arm that read "Build in its settlement scope, Apply and Corpus mount their bodies as before" now holds Build and Apply
  mounting and Corpus showing the custom content door with its body never imported. Nothing dropped; it asserts more.
- TABLE ROW: `tests/helpers/doorSites/works.js`, the workshop row's `what` names the Corpus stage.
- GATES (CONFIRMED): the doors' tests and walkers and every test reading the changed file, 53 files by name
  (`grep -rl underDevelopment tests` plus `surveyorDoor`, `bottomAnchoredChrome.walker`, `surveyorPanelsLazy`,
  `campaignRuntimeRouteGate`, `doorRouter`): 53 of 53 files, 453 passed, 2 skipped.
- WALKERS for the added test file: `tests/lint/negativeAssertionAnchor.walker.test.js` green at base and tip (the file has
  no `not.toContain`, `not.toMatch` or `not.toHaveProperty`). `tests/lint/sovereigntyLightingContract.walker.test.js`:
  ITS CENSUS IS RED ON THE BASE, not this lane's: the estate's file count is 4159 at the base against its recorded 3996;
  4160 at the tip (+1, this file). Nothing re-recorded; named for the chair.
- `tests/lint/presumedThings.walker.test.js` with `tests/lint/styleLaw.walker.test.js`, by name: 63 of 63 at the base
  (exit 0) and 63 of 63 at this unit's tip (exit 0). (The base's commit subject names the presumed walker alone 43 of
  43; not re-run alone.)
- WORDS: none changed in this unit.

## UNIT 1: STOP

The page cannot know, before it asks the server, that an address under `/gallery/<slug>` or `/gallery?slug=` is a
campaign's or a map's share: the open settlement party link and the two closed shares use the same address forms and
slugs of one shape, made by one server function. As the start file says, no address form and no server call is
invented; the ways seen, each with its cost, went to the chair by message. Nothing of this unit is built.

## NEXT STEP

UNIT 3: `src/**/accountImportBody.js` (custom content written by an account import). Red first by executing the import
on a fixture that holds custom content; the sentence is the start file's. Then UNIT 5, then UNIT 4's measure. UNIT 1
waits for the chair's ruling on the ways sent.

## TOOLS

None yet beyond the tests named above (`npx vitest run <file>`).
