# NEW WORDS 16 - STATE

Cut from: cb1d721e76 (lane/links-2026-12-21). Lane: lane/new-words-16-2026-12-21. Chair: session_01FbPLbfh7dQQL1Kuspv9seL.
Rows: sheet-10.json (record branch), 1154-1181, 1200-1206, 1208-1212, 1214-1222, 1225-1242.

## Built (row, commit)

| rows | commit |
|---|---|
| 1154, 1155 | 98337803f3 |
| 1156 to 1181 | f84329c77a, c2389d40f2 (phone walk figures, that file alone) |
| 1200 to 1206 | 53517390a0, 359ddc3325 (colour count, that file alone) |
| 1208 to 1210, 1212, 1214, 1215, 1218 to 1222 | ac253c38f1 |

## Held
(none yet)

## Not built
- 1211, 1216, 1217: an existing case under tests/security goes red or stops guarding (sent to the chair). 1211: editTabsNpcs.test.jsx, editPageNameOnly.test.jsx. 1216: editTabsNpcs.test.jsx (the quill's name of an edited person). 1217: editKitSwitch.test.jsx. Smallest answer: name them, each row one commit.

## Elsewhere
- 1222: src/components/new/tabs/PowerTab.jsx:215 places a lone eye by its own layout ("between the two places"); the kit now keeps the quill's room after every lone eye, the line's own layout is not touched.
- 1159: src/components/organic/samples/look/LookNotes.jsx:18 keeps the old placeholder (a design sample, no page of the site).

## Red on the base before any change (cb1d721e76)
- tests/design/deepCraftKillList.test.js (rgbaLiterals), tests/build/vendorPdfLazy.test.js (6), tests/components/doorsCuresShownTraditions.test.jsx (2), tests/components/phoneChromeFloor.census.test.js (3), tests/lint/lucideTotality.test.js, tests/ui/powerTabSwitch.test.jsx (3), tests/copy/voiceMechanics.test.js, tests/components/libraryDetailNoApplyRegenerate.test.js, tests/ui/townPowersSaveFails.test.jsx.
- tests/security/editKitCarryFold.test.js and tests/security/printedFiguresOnPlayersPage.test.js: one case each, red on the base.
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
- tests/ui/exportSheetInPlace.test.jsx, lookPanelsExportSheet.test.jsx, doorsCuresExportPicker.test.jsx, editModeVerbsInTheBox.test.jsx: rows 1200 to 1206.
- tests/components/editKitHistory.test.jsx, editKitParts.test.jsx ("Edit the founding", row 1218), editKitPage.test.jsx (heading, row 1214).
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
2. Take the rows not in the table above, in order (1225 to 1242 are next, then the pictures of the look rows 1160, 1161, 1179 to 1181, 1206, 1215 and 1220 to 1222).
