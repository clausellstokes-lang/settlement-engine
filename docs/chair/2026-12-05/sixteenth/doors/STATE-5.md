# DOORS 5 — the works (STATE)

Seat: DOORS 5, builder of the sixteenth chair. Branch: `lane/doors-works-2026-12-06`, cut from the doors lane at `1cdf61283be4` (HEAD at start: `1cdf61283be4c006ddfda19b86e7abfecc80a4c4`). Opened: 2026-12-06 21:47 UTC.

Plants numbered K-1 on. Sites table: `tests/helpers/doorSites/works.js`.

## PART 1, THE SURVEYOR'S WORKSHOP — BUILT (2026-12-06 21:55 UTC)
Each stage and scope whose feature is closed takes its door; the registry is the only thing asked.

| stage | while its door is closed |
|---|---|
| Content | custom-content door: the tab stays, the door stands in the body's place, the body's chunk is not fetched |
| Build | Settlement scope unchanged; the Realm scope is not offered (the scope switch is not shown); Build routed to the realm scope lands on the realm door |
| Apply | unchanged (measured: see the final message) |
| Run | realm door: the tab stays, the door stands in the body's place, the body's chunk is not fetched |
| Corpus | unchanged (measured: see the final message) |

- Routes: a prompt routed to a closed stage or scope lands on that stage's door (the workshop's first stage is itself a door, so its fallback for an unknown id lands on a door). The router and the one door are unchanged; judgment on the cue rows in the final message.
- Tests (new): `tests/components/doorsWorksSurveyor.test.jsx` (19: closed arms and the arms opened by the shared helper, one file). Sites table `tests/helpers/doorSites/works.js`.
- RED-FIRST PLANTS (planted, the file run, restored, sha256 equal — CONFIRMED):

| plant | fault | red |
|---|---|---|
| K-1 | the Content stage's door clause removed | 5 of 19 |
| K-2 | the Run stage's door clause removed | 4 of 19 |
| K-3 | the realm-scoped Build's door clause removed | 2 of 19 |
| K-4 | the Realm scope offered regardless of the registry | 1 of 19 |
| K-5 | the Run stage shut regardless of the registry (opened arms bite) | 2 of 19 |
| K-6 | the Realm scope withheld regardless of the registry (opened arm bites) | 1 of 19 |

- Governing suites of the two changed files (16 files: the workshop's, the panel's, the one door's and its router guard, the doors' walker and doors test, the lazy-panel build test, the router pins, the engine-remote preview pin, the campaign runtime caller and route gates, three lint walkers, the AI surface source scan, the local engine callers): 226 passed, 2 skipped (not this seat's), exit 0 — CONFIRMED. eslint on the four touched files: exit 0.
- Re-cast tests: none needed for Part 1.

NEXT: Part 2.
