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

PENDING.

## (3) `tests/components/silentFamilyRenders.test.jsx`

PENDING.
