# DOORS 9 — works seat, state

## DOORS 9 OPENED — seat DOORS 9 (sixteenth chair), branch `lane/doors-works-2026-12-06`, HEAD at opening 745a704cd5, 2026-12-06T22:25Z

Takes over from DOORS 5 (`STATE-5.md`). Plants number on from K-14.

## PART 1, THE WORKSHOP'S OPENING STAGE — BUILT (2026-12-06T22:29Z)
MEASURED (every entry to the workshop): the workshop is mounted from one place only, the one door's chat (`SurveyorDoor.jsx :: openPanel`), which always hands it a named stage the router chose (`content`, `construct` or `autonomy`; a recap goes to the chat's own proposal, an interview to its own panel). The cue rows are that same path. No stored last stage exists (the stage is component state; nothing in `src/components/surveyor/` reads storage). No link or query parameter opens it. The two remaining entries were the prop default (`initialStage = 'content'`) and the unknown-id fallback (`STAGES[0]`): both landed on the custom-content door while it is closed, and an unknown id also left no tab selected.

| entry | before | now |
|---|---|---|
| a prompt or cue naming Content / Run / Build-realm (closed) | that stage's door | that stage's door (unchanged) |
| a prompt naming Build (settlement), Apply, Corpus | that stage | that stage (unchanged) |
| no stage asked | Content's door | the first open stage: Build, its tab selected |
| an unknown stage id | Content's door, no tab selected | the first open stage: Build, its tab selected |
| either of the last two, every door open | Content (unknown id: no tab selected) | Content, its tab selected |

- Cure: `SurveyorWorkshop.jsx :: openingStage` (asks `stageDoor`, which asks the registry and nothing else); the prop's default removed.
- Tests: `tests/components/doorsWorksSurveyor.test.jsx` 12/12 — CONFIRMED. The predecessor's arm that pinned the overruled fallback ("an unknown stage id falls back to the first stage, which is its door") is REPLACED by the ruled closed arm; an opened arm added in the same file.
- RED FIRST: both new arms red on the base (closed: lands on the door; opened: unknown id leaves Content's tab unselected) — CONFIRMED.

| plant | fault | red |
|---|---|---|
| K-15 | the fallback is the first stage regardless of its door | 1 of 12 |
| K-16 | the fallback skips the first stage regardless of its door (opened arm bites) | 1 of 12 |
| K-17 | a named closed stage is redirected to an open one | 3 of 12 |

Each planted, run, restored, sha256 equal — CONFIRMED.
- Governing tests of the changed file (7 files: the workshop's, the door's, the router's, the lazy-panel build test, the route gate, the bottom-chrome walker, the sites table): 105 passed, 2 skipped — CONFIRMED. eslint on both files exit 0.
- NOT MINE, NAMED: comments in `src/domain/intent/doorRouter.js` and `tests/domain/doorRouter.test.js` still say the workshop falls back to `STAGES[0]`; true with every door open, not while one is closed. No assertion depends on it.
