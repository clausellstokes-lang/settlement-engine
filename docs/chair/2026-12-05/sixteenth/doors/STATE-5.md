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
- Tests (new): `tests/components/doorsWorksSurveyor.test.jsx` (11 since its two `each` calls became plain loops for the lighting walker's park ceiling; closed arms and the arms opened by the shared helper, one file). Sites table `tests/helpers/doorSites/works.js`.
- RED-FIRST PLANTS (planted, the file run, restored, sha256 equal — CONFIRMED):

| plant | fault | red |
|---|---|---|
| K-1 | the Content stage's door clause removed | 5 of 19 |
| K-2 | the Run stage's door clause removed | 4 of 19 |
| K-3 | the realm-scoped Build's door clause removed | 2 of 19 |
| K-4 | the Realm scope offered regardless of the registry | 1 of 19 |
| K-5 | the Run stage shut regardless of the registry (opened arms bite) | 2 of 19 |
| K-6 | the Realm scope withheld regardless of the registry (opened arm bites) | 1 of 19 |

Re-run on the 11-test form (same plants, restored, sha256 equal — CONFIRMED): K-1 4, K-2 3, K-3 2, K-4 1, K-5 2, K-6 1 of 11.

- Governing suites of the two changed files (16 files: the workshop's, the panel's, the one door's and its router guard, the doors' walker and doors test, the lazy-panel build test, the router pins, the engine-remote preview pin, the campaign runtime caller and route gates, three lint walkers, the AI surface source scan, the local engine callers): 226 passed, 2 skipped (not this seat's), exit 0 — CONFIRMED. eslint on the four touched files: exit 0.
- Re-cast tests: none needed for Part 1.


## PART 2, THE ROWS — BUILT (2026-12-06 22:09 UTC)
Each row WITHHELD while the realm door is closed; each asks the registry and nothing else; nothing stored is written.

| row | file | while closed | plant | red |
|---|---|---|---|---|
| 2, 3 | settlement/NextActionRail.jsx | neither Realm step offered; the next rung ("Apply your first event") is primary by the rail's order | K-8 | 1 of 16 |
| 2, 3 | settlementDetail/useNextActionRailHandlers.js | the rail is handed no way into the Realm | K-7 | 1 of 16 |
| 7 | CommandPalette.jsx | the eight lens commands not offered; the Realm page entry stays | K-9 | 1 of 16 |
| 8 | generate/nextSteps.js | the map step not offered (three steps) | K-10 | 1 of 16 |
| 18 | settlement/FaithSection.jsx | the upsell sentence and its control not rendered; its moment cannot fire from here | K-11 | 1 of 16 |
| 19 | settlementDetail/CharterRoadCard.jsx | the card renders nothing; its charter cannot run. NOT MINE: the "Charter a road" tab that hosts it is in `settlementDetail/SettlementDetailLinkNeighbourCard.jsx`; it still shows, over an empty body | K-12 | 1 of 16 |
| 23 | account/AccountPreferencesSection.jsx | the control not rendered; the stored value kept | K-13 | 1 of 16 |
| 28 | store/settlementRegenAction.js | the moment does not fire; the counter counts as before; nothing else changed | K-14 | 1 of 16 |

- Tests (new): `tests/components/doorsWorksRows.test.jsx` (16: each row's closed arm and its arm opened by the shared helper). Plants K-7..K-14 each planted, run, restored, sha256 equal — CONFIRMED.
- RE-CAST (opened with the shared helper for the realm door, every assertion held; 30 of 30 green — CONFIRMED): `tests/components/charterRoadCard.test.jsx`, `tests/ui/CommandPalette.test.jsx`, `tests/ui/accountPreferencesSection.test.jsx`, `tests/components/wizardNextSteps.test.js`.
- RE-CAST LEFT (each reds one test on this change; not done for context, the file not yet read whole): `tests/components/postGenCoach.test.jsx` ("renders each forward move (save/export/refine/place) as its own step"), `tests/components/launchLock.upsells.test.jsx` (the FaithSection "Awaken the pantheon" CTA). The cure is the same four-line helper double the other four carry.
- NAMED, NOT RE-RECORDED: `tests/lint/proseNumerics.test.js` (green on the base, red here): its line-keyed baseline's eight rows for `src/components/settlement/FaithSection.jsx` move by the one import line: 56→57, 56→57, 60→61, 60→61, 242→243, 246→247, 246→247, 256→257. The re-record is the chair's.
- NAMED (base red, measured on a worktree of 1cdf6128): `tests/lint/sovereigntyLightingContract.walker.test.js` — the estate's file count 4095 on the base, 4097 here (+2: this seat's two new test files); the each-family park figure 107 on the base (ceiling 106), unchanged by this seat after the loops. `tests/components/phoneChromeFloor.census.test.js`: base red, untouched.
- Governing suites of the eight files (43 files): before the re-casts 16 red, of which the three files above are base or named, and the re-casts and the two left account for the rest.
- END-TO-END: a search of `e2e/` for every withheld control's words and ids finds no spec that clicks one (nothing under `e2e/` changed).


## PART 3, TWO WORDS — BUILT (2026-12-06 22:15 UTC, its own commit)
- `src/copy/en.js` `refusals.engineUnsupported`: rubric 'Not in this build yet' → 'Not in this build'; body 'cannot yet make' → 'cannot make'. Nothing else. The copy file (2066 lines) was NOT read whole: only its `engineUnsupported` block, by the chair's scope of two strings.
- Pins moved to the new words and to nothing else: `tests/components/refusalNotice.test.jsx` (its three verbatim sentences). No test pinned the rubric.
- `tests/components/refusalNotice.test.jsx` + `tests/copy`: 197 of 198; the one red, `tests/copy/landingProseGrounding.test.js` ("the realm body narrates the advance timeline the fixture carries"), is red on the base worktree too — not this seat's.

## GATES READ
- The push hook's `typecheck:ratchet`, `typecheck:domain:strict` and `lint` ran green on each push (5ca736f3, fc2cd77b) — CONFIRMED; eslint on every touched file exit 0 — CONFIRMED.
- This seat's tests: doorsWorksSurveyor 11/11, doorsWorksRows 16/16 — CONFIRMED.

## LEFT (this seat stopped at its context line)
1. The two re-casts named under Part 2 (`postGenCoach.test.jsx`, `launchLock.upsells.test.jsx`): the same four-line helper double, after a whole read of each.
2. THE PICTURES: none taken (the workshop's Content and Run stages, the Build scope row, a canon town's rail; 1440x900 and 390x844). The door's fit in the workshop's panel (about 330 px inside) is NOT pictured: UNVERIFIED.
3. THE GATES NOT RUN WHOLE: `tests/components`, `tests/store`, `tests/lint`, `tests/security`, the build with its size gate (first-paint figures unread). The governing files of every changed module were run (Parts 1 and 2 above).
