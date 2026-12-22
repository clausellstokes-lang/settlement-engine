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
| 1225, 1226, 1227 to 1236, 1238 to 1242 | a1542c5d9d |
| 1215 (the off tools unboxed) | f36042d40d |
| 1237 (HELD) | 1611b34f91 |
| 1211, 1217 (HELD) | 1d50abd336 |

## Held
- 1611b34f91 (plans): row 1237.
- 1d50abd336 (share, FOR READER 4): rows 1211, 1217, with the three tests/security cases the chair named.

## Not built
- 1216: tests/security/editTabsNpcs.test.jsx (the case "a part's marks never leave with its words") finds the quill of an edited person by "Edit Alda Reeve"; the row turns that name to "Edit Alda Reeve. Edited by you.". Not among the lines the chair named. Smallest answer: name that line.

## Elsewhere
- 1237: src/components/settlement/eventComposer/EventComposerDeityField.jsx:103 and :144 still say "Upgrade to premium" and "Assign a patron god to drive the religion layer." (not named by the row).
- 1236, 1237: supabase/functions/_shared/engineBundle.js holds the old manifest sentences; no bundle is rebuilt on a lane.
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
- 1181: at a phone's width no restore is offered (today's rule), so the 390 picture shows the lists alone.
- 1167: "Restored" stands where "Restore this snapshot" stood, for 1.8 seconds, as "Saved" does on the notes.
- 1172, 1156: a snapshot stored as "Manual snapshot" keeps that name; a copy taken before restoring it reads "Before restoring a snapshot".
- 1154: the unsaved notes are kept in a small lazy store of their own (src/store/notesDraft.js), not in the main store.
- 1155: the question is asked on the site's navigation and the browser's Back; closing the tab or reloading asks nothing, as the editing pages do not.

## Tests re-aimed
- Closed doors (rows 1225 to 1242): deityAssignmentPanel, deityEffectPreview (the domain case now says no line is drawn), pantheonActivationStrip, faithSection, chronicleLookMount, destroyConfirmGate, launchLock.upsells (row 1237).
- Rows 1211, 1217: tests/security/editTabsNpcs, editPageNameOnly (KIT_WORDS holds both), editKitSwitch; tests/components/editKitHistory.
- tests/ui/exportSheetInPlace.test.jsx, lookPanelsExportSheet.test.jsx, doorsCuresExportPicker.test.jsx, editModeVerbsInTheBox.test.jsx: rows 1200 to 1206.
- tests/components/editKitHistory.test.jsx, editKitParts.test.jsx ("Edit the founding", row 1218), editKitPage.test.jsx (heading, row 1214).
- tests/components/versionsTab.test.js(x), tests/ui/versionsLookMount.test.jsx, tests/components/versionDiffView.test.jsx, tests/components/lookPanelsEditStack.test.jsx, tests/build/versionDiffLazy.test.js, tests/components/onePassFailureLines.test.jsx: old sentences to the rows' (1156, 1162 to 1181).
- tests/components/versionsTab.test.jsx: "Compare" waits for two snapshots (1166); the legacy-entry case takes a second readable snapshot.
- tests/components/viabilityTabAdjudication.test.jsx: the receipt is on neither page (1175).
- tests/components/notesTabLook.test.jsx, tests/edgeFunctions/contracts.test.js, tests/lint/presumptionClasses.register.json (one row): the new placeholder (1159).
- tests/components/dossierPhoneFloorAllViews.test.jsx: views 20 to 19, Notes/Chronicle gone, Notes/Versions 2 to 1, Notes/AI notes renamed (1157, 1158, 1169).
- tests/components/notesTabLook.test.jsx: each case now starts with no kept words (row 1155 keeps them past an unmount).

## Stored records of pages whose lines moved
- tests/ui/dossierWordsHold.test.jsx is red on the base already; this lane moves lines on Notes, Versions, the tab strip and the Edit marks. Left for the chair's one recording.

## Resume plan
1. Read the seat page, COMMON-TWENTY-FIFTH and this file.
2. Every row but 1216 is built and the look rows are pictured (looks/, old beside new at 1440 and 390). If the chair names editTabsNpcs's quill-name line, build 1216: the quill name in PartMarks.jsx gains ". Edited by you." where the part is edited.
