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

RE-RECORDED: nothing (the governed `--write` refuses a raise by its own rule). For the owner at the final tree. Seen, not built: reading the switch once into a local before L39 and using it at both sites returns the figure to 1 with no change of behaviour; that is a code edit in `src/store`, not mine to make under a FIGURE.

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

## THE TABLE

| test | what it guards (its header) | red since | laid |
|---|---|---|---|
| `tests/lint/observedShapeReaders.walker.test.js` (2 of 47) | THE READER-WITH-NO-WRITER RATCHET: no read of a key no writer produces; the frozen inventory only shrinks | `7a0b0c124a` DOORS STOP Part 2, lane/doors-draw-2026-12-06, joined at `009560097`: CONFIRMED (parent `68f5c4e8a9` green 47 of 47) | FIGURE: `useCustomContent on config` in `src/store/settlementContentRuntime.js` 1 beside 2; register reads 2197 beside 2198 (the key has a writer, `ConfigurationPanel.jsx:305`) |
| `tests/components/dossierPhoneFloorAllViews.test.jsx` (2 of 2) | THE PHONE PROSE FLOOR, ACROSS THE WHOLE DOSSIER: every read line clears 14px prose / 12px chrome at 375px, each view pinned at both widths | `6761973cb9` figures: the words beside a players' page's shares, lane/figures-2026-12-05, joined at `41fc12c4b`: CONFIRMED by bisect and by run (parent `aacdaf11cc` green 2 of 2) | FIGURE: `Systems/Power` phone prose 32 beside 33, desktop measured 33 beside 34; the new line at the floor (sub12 0, sub14 0) |
| `tests/components/silentFamilyRenders.test.jsx` (1 of 1) | A PLAYERS' PAGE WHOSE INCOME OR POWERS ARE SILENT STILL RENDERS, with no NaN, undefined, bare % or "0 percent" | `4f7e366395` figures: a roster with a fractional figure still prints (the AMEND), lane/figures-2026-12-05, joined at `041edb4d0`: CONFIRMED (parent `acb416271` green 1 of 1) | THE TEST'S OWN FAULT: its +0.5 plant no longer silences a family under the ruled AMEND; the guarantee holds under a NaN plant (scratch, 1 of 1 green); re-casting the plants waits on the chair's ruling |

No cure was written; no test, count, register or product file was changed. Three FIGURE rows go to the owner at the final tree; one test's plant goes to the chair.

JOIN-REDS 1 READ be48e037e3
