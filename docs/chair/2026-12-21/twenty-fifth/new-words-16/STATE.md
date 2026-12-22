# NEW WORDS 16 - STATE

Cut from: cb1d721e76 (lane/links-2026-12-21). Lane: lane/new-words-16-2026-12-21. Chair: session_01FbPLbfh7dQQL1Kuspv9seL.
Rows: sheet-10.json (record branch), 1154-1181, 1200-1206, 1208-1212, 1214-1222, 1225-1242.

## Built (row, commit)

| rows | commit |
|---|---|
| 1154, 1155 | 98337803f3 |
| 1156 to 1181 | f84329c77a, c2389d40f2 (phone walk figures, that file alone) |

## Held
(none yet)

## Not built
(none yet)

## Elsewhere
- 1159: src/components/organic/samples/look/LookNotes.jsx:18 keeps the old placeholder (a design sample, no page of the site).

## Red on the base before any change (cb1d721e76)
- tests/components/dossierPhoneFloorAllViews.test.jsx: 3 cases.
- tests/components/versionsTab.test.jsx: the flag-off notice case.
- tests/components/versionDiffView.test.jsx: "refuses rather than half-renders".
- tests/lint/presumptionClasses.walker.test.js: 2 cases.
- tests/lint/observedShapeReaders.walker.test.js: 6 cases.

## For striking
- 1167: "Restored" stands where "Restore this snapshot" stood, for 1.8 seconds, as "Saved" does on the notes.
- 1172, 1156: a snapshot stored as "Manual snapshot" keeps that name; a copy taken before restoring it reads "Before restoring a snapshot".
- 1154: the unsaved notes are kept in a small lazy store of their own (src/store/notesDraft.js), not in the main store.
- 1155: the question is asked on the site's navigation and the browser's Back; closing the tab or reloading asks nothing, as the editing pages do not.

## Tests re-aimed
- tests/components/versionsTab.test.js(x), tests/ui/versionsLookMount.test.jsx, tests/components/versionDiffView.test.jsx, tests/components/lookPanelsEditStack.test.jsx, tests/build/versionDiffLazy.test.js, tests/components/onePassFailureLines.test.jsx: old sentences to the rows' (1156, 1162 to 1181).
- tests/components/versionsTab.test.jsx: "Compare" waits for two snapshots (1166); the legacy-entry case takes a second readable snapshot.
- tests/components/viabilityTabAdjudication.test.jsx: the receipt is on neither page (1175).
- tests/components/notesTabLook.test.jsx, tests/edgeFunctions/contracts.test.js, tests/lint/presumptionClasses.register.json (one row): the new placeholder (1159).
- tests/components/dossierPhoneFloorAllViews.test.jsx: views 20 to 19, Notes/Chronicle gone, Notes/Versions 2 to 1, Notes/AI notes renamed (1157, 1158, 1169).
- tests/components/notesTabLook.test.jsx: each case now starts with no kept words (row 1155 keeps them past an unmount).

## Stored records of pages whose lines moved
(none yet)

## Resume plan
1. Read the seat page, COMMON-TWENTY-FIFTH and this file.
2. Take the rows not in the table above, in order.
