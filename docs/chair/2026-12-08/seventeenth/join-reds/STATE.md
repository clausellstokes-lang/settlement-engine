# JOIN-REDS 1 STATE

HEAD at seating: `be48e037e3faa304a1d468331358c342d1ddeec4` (lane/fourth-join-2026-12-06 tip, "JOINER 12 CLOSED 8b1a832543"). Branch `lane/join-reds-2026-12-08`. Seated 21:39Z 2026-12-08.

Method: each test run ALONE by name (`npx vitest run <file>`, full output kept; `sh scripts/gate-tail.sh` for the gate reading). Placements run in detached scratch worktrees outside the tree (node_modules linked from this checkout's `npm ci`). The clone was unshallowed for history.

## (1) `tests/lint/observedShapeReaders.walker.test.js`

Guards (header): "THE READER-WITH-NO-WRITER RATCHET": no reader asks a record for a key no writer produces; the frozen inventory only shrinks.

(a) ALONE on be48e037e3 (21:41Z): 2 failed | 45 passed (47).
- `SHRINK-ONLY` (L843): `{ violations: 1, stale: 0 }` against `{ violations: 0, stale: 0 }`. The one violation, read from the walker's own `compare` (a scratch copy of the test printing `violations`, deleted after): `src/store/settlementContentRuntime.js`, `OVER useCustomContent on config: 2 read(s); frozen ceiling is 1`.
- `A1/A7` (L1673): `reads 2198` against the register's `2197` (identities 1552, files 446, bankedReads 85, taggedRows 58 unchanged). The same one read.

(b) PLACED, CONFIRMED: `7a0b0c124a` "DOORS STOP Part 2 (context): the draw closed while custom content is closed; path A, stored patron, deity entries", lane `lane/doors-draw-2026-12-06`, joined at `009560097` "merge(fourth join D-draw): lane/doors-draw-2026-12-06 at 87863c1aab". It added `src/store/settlementContentRuntime.js:39` (`!customContentMayDraw() && state.config?.useCustomContent !== false`), a second read of the identity whose one frozen read is L65 (`const enabled = state.config?.useCustomContent !== false`). `git log -S` on that line names this commit alone. Run alone: at `7a0b0c124a` the same 2 red (2 failed | 45 passed); at its parent `68f5c4e8a9` GREEN, 47 passed (47).

(c) LAID: A FIGURE. The guarantee holds for the new read: `config.useCustomContent` HAS a writer, `src/components/ConfigurationPanel.jsx:305` (`updateConfig({useCustomContent:e.target.checked})`, the "Use my custom content" checkbox), admitted by `src/store/configSlice.js:88`; the heuristic sees no writer because the generated corpus never carries a user's switch, which is why the identity was already banked at L65. No dead arm: the new read is the switch's existing rule (off draws nothing) kept while the draw is closed. Only the frozen count moved.

| row | old (frozen) | new (measured) |
|---|---|---|
| inventory `src/store/settlementContentRuntime.js` / `useCustomContent on config` | 1 | 2 |
| register `reads` (A1/A7) | 2197 | 2198 |

RE-RECORDED: nothing (the governed `--write` refuses a raise by its own rule). Seen, not built: reading the switch once into a local before L39 and using it at both sites returns the figure to 1 with no change of behaviour; that is a code edit in `src/store`, not mine to make under a FIGURE.

(d) THE CHAIR'S RULING (22:00Z): build the cure seen. BUILT at `eff06c6fc`: in `src/store/settlementContentRuntime.js` the switch is read once into `const enabled` before the draw-closed arm, and both answers use it (3 lines in, 2 out). The frozen ceiling and the register are untouched; the live figures return to them.
- Red arm, the walker alone: 2 failed | 45 passed (47) at be48e037e3; 47 passed (47) after the cure.
- Plant: the second read put back at the draw-closed arm reds it, 2 failed | 45 passed, the same two assertions (`violations: 1`; `reads: 2198`); the file restored byte for byte (`cmp`).
- No behaviour changes, by the doors' tests that read this switch, alone by name, before and after alike: `tests/store/customContentDrawRuntime.test.js` 4/4, `tests/store/customContentDrawRemote.test.js` 4/4, `tests/store/customContentTunablesRuntime.test.js` 5/5, `tests/lib/engineRemoteTransport.test.js` 20/20, `tests/components/customContentDrawConfigSwitch.test.jsx` 2/2 (35 of 35 both times).
- Every other test that reads the file, after: `customRegistryLazy` 11/11, `generationWorkerLazy` 11/11, `customContentReaders.walker` 5/5, `engineRemoteStorePreflight` 7/7, `institutionDescChurchTwins` 4/4, `chainNeedCultureWord` 2/2, `troubleLawWeights` 18/18, `headlinesStanding.walker` 24/24. Red alike at HEAD 5bd822d0c without the cure (scratch worktree), the same titles, so not this cure's: `tests/build/engineBundleReplay.test.js` 3 of 7 and `tests/build/engineServiceStoreParity.test.js` 4 of 4 (the committed edge bundle against the join's engine; no bundle rebuilt).
- `eslint` on the file: exit 0.
WITH THIS CURE NO FIGURE GOES TO THE OWNER FOR THIS RED.

## (2) `tests/components/dossierPhoneFloorAllViews.test.jsx`

Guards (header): "THE PHONE PROSE FLOOR, ACROSS THE WHOLE DOSSIER": every line a reader reads in every dossier view clears its floor at 375px (prose 14px, chrome 12px), with an exact per-view pin at both widths so a view that falls silent reds.

(a) ALONE on be48e037e3: 2 failed (2), 30.5 s.
- phone arm (L1009), MOBILE_BASELINE: `Systems/Power` prose 32 recorded, 33 measured; chrome 1, sub12 0, sub14 0 unchanged.
- desktop arm (L1025), DESKTOP_BASELINE: `Systems/Power` measured 33 recorded, 34 measured; sub14 32 unchanged.
No other row moved at either width.

(b) PLACED, CONFIRMED by `git bisect run` from `62aacc767` (the test file's last change, good) to `ea155aa2ad` (the join's base, bad), the criterion the Power row alone: `6761973cb9` "figures: a players' page says its shares are shares of the rows it lists", lane `lane/figures-2026-12-05`, joined at `41fc12c4b` "merge(fourth join 4 of 6): lane/figures-2026-12-05 at 1e1fcce499 (FIGURES BUILT)". Run alone: at `6761973cb9` 2 failed (2), the Power row prose 32 to 33 and measured 33 to 34; at its parent `aacdaf11cc` GREEN, 2 passed (2). The commit lengthens the players' Power section title (`src/components/new/tabs/power/PowerStrata.jsx`, "The Powers (N)" plus `PRINTED_FIGURE_WORDS.powersTitleTail` from `src/data/printedFigureWords.js`, the FIGURES ruling ARM P of 2026-12-05, on the owner's veto list), so the title now runs to the walk's line length and is measured: one new counted line.

(c) LAID: A FIGURE. The floor holds for the new line, measured: at the tip the phone walk gives `Systems/Power` sub12 0 and sub14 0 over all 33 prose lines and 1 chrome line, the new title among them; at desktop sub14 stays 32 with 34 measured, so the new line is not under 14px there either.

| row | old (recorded) | new (measured) |
|---|---|---|
| MOBILE_BASELINE `Systems/Power` prose | 32 | 33 |
| DESKTOP_BASELINE `Systems/Power` measured | 33 | 34 |

RE-RECORDED: nothing. For the owner at the final tree.

## (3) `tests/components/silentFamilyRenders.test.jsx`

Guards (header): "A PLAYERS' PAGE WHOSE INCOME OR POWERS ARE SILENT STILL RENDERS": where a players' page cannot compute a share it prints neither the rows nor the share, and every tab of such a page renders with no "NaN", no "undefined", no bare "%", no "0 percent".

(a) ALONE on be48e037e3: 1 failed (1). `income silent: expected [ ...(11) ] to deeply equal []` at the test's own premise check (`expect(silent, name).toEqual([])`): its plant adds 0.5 to every income row's `percentage`, and the players' page still prints 11 rows, with whole shares (28, 12, 9, 9, 8, 7, ...). The tabs' checks never ran.

(b) PLACED, CONFIRMED: `4f7e366395` "figures: a roster with a fractional figure still prints", lane `lane/figures-2026-12-05` (the AMEND of 2026-12-06), joined at `041edb4d0` "merge(fourth join step 9): lane/figures-2026-12-05 at dbc24f982f (FIGURES AMEND BUILT)". Run alone: at `4f7e366395` 1 failed (1), the same assertion; at its parent `acb416271` GREEN, 1 passed (1). The commit makes `src/domain/display/printedFigures.js :: sharesOfPrinted` take a non-whole figure by the same largest-remainder formula, so a fractional family is no longer silent.

(c) LAID: THE TEST'S OWN FAULT.
1. The test makes its silent family by adding 0.5 to each figure, relying on the pre-AMEND rule that a non-whole figure cannot be read.
2. The AMEND of 2026-12-06, ruled, made a non-whole figure readable, so the plant no longer makes a family silent and the premise check reds before any tab is read.
3. The guarantee still holds, measured: a scratch copy of the test (not committed, deleted after) whose plant writes `NaN` to every non-criminal income row and to every power row passed, 1 of 1, with both families `[]` and all 18 tabs clean.
4. Why only non-criminal income rows: a criminal income row leaves the players' page before the shares are taken (`galleryVeil.js` L361), so a plant on such a row silences nothing.
5. What it would take: re-cast the two plants to a figure the amended rule cannot read (not a finite number at least 0); the guarantee, the tabs and the four checks stay as they are. No edit made; for the chair's ruling.

(d) THE CHAIR'S RULING (22:00Z): re-cast the two plants. BUILT at `530c7d3f0` (`tests/components/silentFamilyRenders.test.jsx`, for a reader seat):

| | plant before | plant after |
|---|---|---|
| income | every income row: `r.percentage += 0.5` | every income row the players' page prints (`r.isCriminal !== true`): `r.percentage = Number.NaN` |
| powers | every power: `f.power += 0.5` | every power: `f.power = Number.NaN` |

The guarantee, the premise check (`expect(silent, name).toEqual([])`), the 18 tabs and the four checks (NaN, undefined, a bare %, 0 percent, and the aria labels) are word for word as they were; a three-line comment above the plants says what they write and which rows.
- Red at be48e037e3 (1 failed); after, alone: 1 passed (1).
- The criminal row, measured (a scratch copy, deleted): the fixture town has 1 criminal income row of 12; a NaN plant on that row alone leaves 11 rows printed (`expected [ ...(11) ] to deeply equal []`). It leaves the players' page before the shares are taken (`src/domain/display/galleryVeil.js` L361), so a plant there silences nothing.
- Plant, the test live: `printedFigures.js :: rowsWithShares` made to return an unreadable family's rows instead of `[]` reds it (1 failed, `income silent: expected [ ...(11) ] to deeply equal []`); restored byte for byte (`cmp`).
- No test reads the file by name. `tests/lint/negativeAssertionAnchor.walker.test.js` after: 1 failed | 8 passed (9), the same six files JOINER 12 named (`washOutlines`, `accountMenuRows`, `accountSeatTransferPanelSilent`, `copy`, `phantomQuota`, `rootCardProduction`); this file not among them.

## THE TABLE (after the chair's rulings of 22:00Z)

| test | what it guards (its header) | red since | laid |
|---|---|---|---|
| `tests/lint/observedShapeReaders.walker.test.js` (2 of 47) | THE READER-WITH-NO-WRITER RATCHET: no read of a key no writer produces; the frozen inventory only shrinks | `7a0b0c124a` DOORS STOP Part 2, lane/doors-draw-2026-12-06, joined at `009560097`: CONFIRMED (parent `68f5c4e8a9` green 47 of 47) | Read as a FIGURE (1 beside 2; 2197 beside 2198); by the chair's ruling CURED at `eff06c6fc` (the switch read once): 47 of 47. NO FIGURE GOES TO THE OWNER |
| `tests/components/dossierPhoneFloorAllViews.test.jsx` (2 of 2) | THE PHONE PROSE FLOOR, ACROSS THE WHOLE DOSSIER: every read line clears 14px prose / 12px chrome at 375px, each view pinned at both widths | `6761973cb9` figures: the words beside a players' page's shares, lane/figures-2026-12-05, joined at `41fc12c4b`: CONFIRMED by bisect and by run (parent `aacdaf11cc` green 2 of 2) | FIGURE, for the owner at the final tree: `Systems/Power` phone prose 32 beside 33, desktop measured 33 beside 34; the new line at the floor (sub12 0, sub14 0). Nothing built |
| `tests/components/silentFamilyRenders.test.jsx` (1 of 1) | A PLAYERS' PAGE WHOSE INCOME OR POWERS ARE SILENT STILL RENDERS, with no NaN, undefined, bare % or "0 percent" | `4f7e366395` figures: a roster with a fractional figure still prints (the AMEND), lane/figures-2026-12-05, joined at `041edb4d0`: CONFIRMED (parent `acb416271` green 1 of 1) | THE TEST'S OWN FAULT; by the chair's ruling the plants RE-CAST at `530c7d3f0` (NaN, on the rows the page prints): 1 of 1; guarantee word for word |

One FIGURE goes to the owner at the final tree (the phone floor's two rows). Two commits built: `eff06c6fc` (the cure, `src/store`), `530c7d3f0` (the plants, the test).

JOIN-REDS 1 BUILT 530c7d3f0
