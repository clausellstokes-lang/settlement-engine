# DOORS 8 — the draw, continued (STATE)

Seat: DOORS 8, a builder of the sixteenth chair. Branch: `lane/doors-draw-2026-12-06`.
Parent HEAD: `7a0b0c124a3c6d2158d3011affd8c96cce2d1d93` (DOORS 4's tip 7a0b0c124a, CONFIRMED held). Opened: 2026-12-06 22:25 UTC.
Plants: C-5 onward. Sites table: `tests/helpers/doorSites/customContent.js`.

## Progress (written 2026-12-06 22:29 UTC)

### PART 1 — ROW 17 AND PATH E'S REST: BUILT
- Already there (DOORS 4): `EventComposerDeityField` withheld while closed; `canStageDeityEvent` stages no assign (removal still stages); the store's `setPrimaryDeityImpl` / `imposeCultImpl` give no deity.
- Added: `EventComposer.jsx` asks `customContentMayDraw()`: while closed the library is not read for the institution catalog, the faction compendium, the stressor picker or a staged event's deity resolution. The town's own entities (the remove/impair/resolve targets) are untouched. `EventComposerTargetField.jsx` asks the helper: while closed the faction empty state's second sentence, the stressor hint's "(incl. custom)" and the stressor picker's Custom filter are not rendered.
- Test `tests/components/customContentDrawComposer.test.jsx` (4: three closed arms, one opened arm by the shared helper). Plants C-5 (the composer ignores the door: 1 red) and C-6 (the field ignores the door: 1 red), each restored, sha256 equal (CONFIRMED).

### PART 2 — WizardCloseout: BUILT (measured shape differs from the brief)
- Measured: `WizardCloseout.jsx` renders no picker; it NAMES the stored patron in its summary ("Placed in … · patron <name>"). Cure: while closed the summary is built from a copy of the config without the patron (no patron named; a summary steered only by it reads "Fully procedural"); the stored config is neither written nor cleared; a chosen campaign is still named.
- Test `tests/components/customContentDrawCloseout.test.jsx` (3: two closed, one opened). Plant C-7 (the close-out ignores the door): 2 red, restored sha256 equal (CONFIRMED). The four existing close-out test files green with it (18).

### PART 3 — THE RE-CASTS: BUILT (written 2026-12-06 22:40 UTC)
Each opens the door by the shared helper (a hoisted switch over `tests/helpers/openDoors.js`), every assertion held:
- whole file opened (`custom-content`; the place card also `realm`): `tests/components/placeInRegionCard.test.jsx`, `deityAssignmentPanel.test.jsx`, `deityClearCultsControl.test.jsx`, `deityPanelManifestParity.test.jsx`, `deityRestoreFromWorldPanel.test.jsx`.
- per arm: `tests/components/launchLock.upsells.test.jsx` (ONLY its four arms on this lane's rows: PlaceInRegionCard teaser, DeityAssignmentPanel free upsell and lapsed renew, EventComposerDeityField upsells); `tests/components/eventComposerApplyFlow.test.jsx` (its Compendium-faction describe, two arms).
- The 24 reds these seven files showed at the tip before the re-cast are green after (38 + 15, CONFIRMED).
- Closed arms added beside the re-casts for DOORS 4's rows, each with its opened arm in the same file: place card (rows 9, 10, 11: 2 closed, 1 opened), deity panel (rows 15/16: 3 closed, 1 opened), the composer's deity field (rows 13/14, in `customContentDrawComposer.test.jsx`). Plants C-10 (patron picker ignores the door: 1 red), C-10b (teaser ignores the doors: 1 red), C-11 (deity panel ignores the door: 3 red), C-12 (deity field ignores the door: 1 red), each restored sha256 equal (CONFIRMED).
- NOT made: a closed arm for row 12 (`ConfigurationPanel.jsx`'s switch); no existing test renders that switch.

### PART 4 — THE TABLE: BUILT
`tests/helpers/doorSites/customContent.js`: 11 rows (5 withheld, 6 draw); `DRAW_SITES` is now the table's draw rows less the helper itself. Checked by hand against the walker's two rules: every row's file calls `doorClosed(` or `customContentMayDraw(` (the chair's ruling that asking the helper is asking the registry); every file under `src/` this lane changed to ask is a row (grep of `customContentMayDraw(` and `doorClosed(DOOR.CUSTOM_CONTENT)` over `src/`: the same 11 files, the helper included).

### PART 5 — THE READERS' WALKER: BUILT
`tests/store/customContentReaders.test.js` (5): every reader of the stored library under `src/` classed DRAW 6, DISPLAY 9, CLOSED 16, MEASURED 9 (40). Fails on an unknown reader, a stale row, a DRAW reader that does not ask, a draw site that does not ask the helper. Plants C-8 (a new reader in a file it does not know: 1 red) and C-9 (a DRAW reader stops asking: 1 red), restored sha256 equal (CONFIRMED). Its basename avoids the mutation manifest's name pattern: the manifest row a walker-named file owes is in `scripts/mutation-coverage-manifest.json`, not this lane's file (the chair may rename it and add the row).

### Noted, not this lane's
`tests/components/phoneChromeFloor.census.test.js` reds with the SAME seven drift rows at the parent 7a0b0c124a and at the tip (CONFIRMED both): the base's own; not re-recorded.

### PART 6 — THE GATES: IN PART (written 2026-12-06 23:07 UTC; code tip 28a86f5feb)
| gate | tip | parent 7a0b0c124a |
|---|---|---|
| this lane's tests + re-cast files (10 files) | 73/73 green (CONFIRMED) | — |
| `tests/components` whole (run on the tip before the re-cast commit) | 6 files red, 8 tests: `phoneChromeFloor.census` 1, `dossierPhoneFloorAllViews` 2, `pdfCureIncomeMixServed` 2, `silentFamilyRenders` 1 (all four red the same at the parent: the base's own); `eventComposerApplyFlow` 1 and `placeInRegionCard` 1 (this lane's, re-cast since: green in the row above) | the same 6 base reds (CONFIRMED by name) |
| the push hook (typecheck ratchet, domain strict, lint) | green at 28a86f5f (CONFIRMED) | — |
| `tests/store` whole | 1 red of 1693 (this lane's: `powerRenameGuard.test.jsx` (e) quotes the composer's faction line; re-cast to the cured line `library?.factions`, the same guarantee held; 6/6 green after) | — |
| `tests/ui`, `tests/lint`, `tests/security`, the two pin files, the build with its size readers | NOT READ: queued sequentially at this hour; this seat stops at its context line before they end | — |

### PART 7 — THE MEASURES: NOT RUN (context line).

### LEFT
1. Read the queued gates (`tests/store`, `tests/ui`, `tests/lint`, `tests/security`; `tests/build/engineServiceStoreParity.test.js` + `engineGenerateBodyCap.test.js` at tip and parent — PLAUSIBLY the two pin files DOORS 4 meant, it did not name them; `npm run build` then the size readers) and name any first-paint movement.
2. A closed arm for row 12 (`ConfigurationPanel.jsx`'s switch).
3. The walker's manifest row (a file this lane does not hold) if the chair renames the walker.
4. Measures B, C, D.

# DOORS 13 — row 12, the walker's name, the gates (STATE)

Seat: DOORS 13, a builder of the sixteenth chair. Branch: `lane/doors-draw-2026-12-06`.
HEAD at seating: `fc882cc6c24d20af993a8e2bc5efcf109037614d` (DOORS 8's tip fc882cc6c2, CONFIRMED held). Opened: 2026-12-06 23:15 UTC.
Plants: C-13 onward. Sites table: `tests/helpers/doorSites/customContent.js`.

## Progress (written 2026-12-06 23:17 UTC)

### PART 1 — ROW 12, THE SWITCH: ARMS BUILT (the cure was already built by DOORS 4; nothing in src/ changed)
- Measured: `ConfigurationPanel.jsx` withholds the switch on `!doorClosed(DOOR.CUSTOM_CONTENT)`; the census's note (an unset value reads as on) is met by path A (`settlementContentRuntime.js`: while closed nothing is drawn whatever the stored value), as DOORS 4 built it.
- Test `tests/components/customContentDrawConfigSwitch.test.jsx` (2): CLOSED — for a member who may use custom content and holds 3 items, the switch, its label and its count line are not rendered with the stored value unset, on or off; the stored config is the same object and the same JSON after rendering. OPENED (`openDoors(actual, ['custom-content'])`) — the switch returns, an unset value reads checked, unticking writes `useCustomContent: false`.
- Plants, each restored byte for byte (sha256 bd21ea7c…2e87 before and after, CONFIRMED): C-13 the switch ignores the door (the door test removed): the closed arm red, 1 of 2. C-14 the switch asks the Realm door instead: the opened arm red, 1 of 2.

### PART 2 — THE WALKER'S NAME AND ITS MANIFEST ROW: BUILT (written 2026-12-06 23:22 UTC)
- `git mv tests/store/customContentReaders.test.js tests/store/customContentReaders.walker.test.js`, no other change (sha256 ffec9749…fe30 both names, CONFIRMED). Its header's sentence "Its basename avoids the mutation manifest's name pattern" is now stale; left as ordered (no other change), the chair's to strike.
- `tests/lint/mutationCoverageManifest.test.js` (it asks every walker-named file for a row of kind mutation, rationale (a written reason of 40 characters or more) or uncovered, and the uncovered count may not grow): RED on the renamed file before the row, 1 of 10 ("TOTALITY", naming only `tests/store/customContentReaders.walker.test.js`); GREEN after, 10 of 10 (CONFIRMED). The row, beside the doors' mounts walker's: kind `rationale`, the same reason as that row (the door is removed by deleting its name; a standing sweep plant needs `scripts/mutation-sweep.sh`, not this lane's file). `uncoveredBaseline` unmoved.
- Plants under the new name, each restored byte for byte (sha256 of both planted files equal before and after, CONFIRMED): C-8 a reader of the stored library added to `ConfigurationPanel.jsx`, a file the walker does not know: 1 red of 5 ("every reader under src/ is classed"). C-9 `WizardCloseout.jsx`, a DRAW reader, stops asking (`mayDraw` set true): 1 red of 5 ("every DRAW reader asks"). The exact C-8/C-9 edits of DOORS 8 are not recorded; these reproduce the same two faults.
- No other file names the old path.

### PAUSED (written 2026-12-06 23:32 UTC) — the owner's order, relayed by the chair: pause now
Code tip at the pause: `065994a467` (Parts 1 and 2 built and pushed). Part 3 (the gates) STOPPED in its first minutes; the run was killed, nothing left running, tree clean.

PART 3 — read before the pause (tip 065994a467; CONFIRMED):
| gate | tip | parent 7a0b0c124a |
|---|---|---|
| this lane's tests + re-cast files + doors' mounts walker + manifest test (21 files) | 218/218 green | — |
| the four pins (`tests/build/engineServiceStoreParity.test.js`, its 4 tests) + `engineGenerateBodyCap.test.js` (5) | the 4 pins RED (the bundle's records differ from the local core's: two seeds, two record strings); BodyCap 5/5 green | NOT RUN (the pause) — whether the 4 reds are the base's own (DOORS 4 read 7 red of 11 at 1cdf6128 and at its tip) is NOT yet shown here |

LEFT, in order (nothing else of the brief is open):
1. Part 3 whole, tip then parent: the pins; `tests/store`, `tests/components`, `tests/ui`, `tests/lint`, `tests/security` (each `sh scripts/gate-tail.sh -n 60 npx vitest run tests/<dir>`, each to its own file); `npm run typecheck:ratchet`, `npm run typecheck:domain:strict`, `npm run lint`; `npm run build` then `VERIFY_DIST=1 npx vitest run tests/build`; the three first-paint figures (raw, gzip, Brotli of the entry's static closure, as `tests/build/vendorPdfLazy.test.js` measures them) at tip and parent, movement named, nothing re-recorded.
2. To resume: `git worktree add --detach ../doors-parent 7a0b0c124a`, link `node_modules` into it (package files equal at both), run each gate above in both trees sequentially, one summary line per gate.
3. At the pause push the remote branch held three commits this seat did not make (1fd15ed3f, DOORS 8's: `tests/store` read, one red re-cast in `tests/store/powerRenameGuard.test.jsx` to the cured line; and two merges). Merged by `git merge` (no conflict), nothing forced. Its `tests/store` reading is at 1fd15ed3f, not at this tip.
