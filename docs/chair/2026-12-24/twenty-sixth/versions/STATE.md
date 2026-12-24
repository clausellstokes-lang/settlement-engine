# VERSIONS: STATE (lane/versions-2026-12-24, from fae59bbebc)

The page "Versions": its choices, its bookmark, a version's preview, Restore, Undo, Redo.

## REPORT

- Built, whole: the page Versions, its bookmark, the preview at its own address, Restore, Undo, Redo, the Guide's words, and the old snapshots gone (A to G of the order's part 5).
- TABLES' lane (`c3a65156dd`) and CHRONICLE's (`7cce37e874`) are merged here; a restore, its Undo and its Redo are each an entry of the Chronicle.
- One laying: the preview draws a state, Restore writes that same state in one write; Undo and Redo give back letter for letter.
- What the maker closed stays closed across all three, tested on every migration, but for the one finding named last.
- Counted: chosen, preview, preview_end, saved, restored and failed; `kept` is left out, because nothing is asked before a restore. The preview counts as the page `dossier_versions` alone.
- In the browser at 1440, 820 and 390 px: snapshot, name, change, preview (17 pages), exit, restore, undo, redo. Pictures beside this page.
- Both type checks and the lint are green. Of 752 neighbouring test files, none is red that was green before this lane.
- Red until the chair lays `AT-THE-JOIN.patch`: 16 cases in two files under tests/security that press the old action. With the patch the sixteen are green.
- Two landed rows of the packets' manifest (EM-B3e) name old case titles: `AT-THE-JOIN-PACKETS.patch`, which waits on a row of another's packet (EM-P0) that was red before.
- Red on CHRONICLE's own head as well: tests/components/readCards.test.jsx, and the first page's count in tests/components/phoneChromeFloor.census.test.js.
- Not run: the walkers that read every file under `tests/` (named under FOR THE CHAIR). Two slips of that kind are told below.
- One finding on hides, older than this lane, is told in the seat's final answer alone.

## BUILT

- A. The maker's own dossier drawn from ONE state: `src/components/dossier/PastDossier.jsx`. `4499307aa1`.
- B. The page and its bookmark: `src/components/settlement/VersionsTab.jsx`, `versionsView.js`, `src/lib/settlementVersions.js` (TABLES' table and two functions), `src/copy/versions.js`,
  `src/styles/organicVersions.css`. The dossier asks for the list each time the page is opened; a row's copy is read at "Preview" alone.
- C. The preview at `/settlements/:id/version`: `versionPreview.js`, `VersionPreview.jsx`, `src/components/settlementDetail/useVersionPage.js`. A reload or a typed address opens the page
  Versions.
- F. The Guide's words on versions, Undo and the way back; with E the line about earlier versions under "Load data file".
- D. Restore, Undo, Redo: `src/domain/versions/{layVersion,wholeState}.js` (one laying: the preview draws it, Restore writes it), `src/store/wholeStateWrite.js` (the one road),
  `src/lib/saveRestoreState.js`, `src/store/{lastChange,lineAfter}.js`, `src/components/lastChange/takeBack.js`.
  What readers see of a version laid back is settled by the server in the same act (266): the page writes no hide before it, sends what the server said was hidden (`closed`, `closings`,
  `eyes`) with the state, and keeps the server's words of both sides for "Undo" and "Redo". `src/domain/display/veilRestore.js` is gone.
- E. What the old snapshots leave: the store takes none, holds none, prints none and goes back to none (`src/store/settlementVersionHistoryActions.js` is gone, and with it the
  automatic snapshot before each commit). A file of the account carries none out, and one that holds some comes in without them, with the notice that is there today. The search inside a
  settlement stands behind the door of the page's own pages, so nothing can be queued from it.
- By commit: B, C, D and the Guide: `2308ab63fd`. E: `1c95ef0c88`. TABLES joined: `3085faa20b`. CHRONICLE 2 joined: `42547a1b17`.

## THE FACE OF PastDossier (for CHRONICLE)

- `<PastDossier state={state} page="power" bare onPage={(page, pages) => ...} />`; `state = { settlement, dossierEdits, aiData, name, tier, hookNames }`.
- `settlement` is the record OPENED (`domain/openSettlement.js`). Hand the SAME object while the state is the same.
- `bare`: one page alone, a computer's form at every width, nothing focused, nothing counted. `onPage` is told once the page is drawn, with every page the state has; `null` for the
  page where the state has no such page or it could not be drawn.
- No page of Notes, Chronicle, Versions or Sharing. The names of the maker's other settlements stay today's.
- `src/components/editKit/keptKit.js :: keptKitOf(record, edits)` draws a record with its own words; `changeLog/keptCards.jsx` may import it in place of its own copy.

## TESTS RE-AIMED (the promise is held as before)

- The container's reader switch now reads `readOnly && !saveId && !past`: tests/ui/{defenseTabFlow,economicsTabFlow,generalDeskTabFlow}.test.js, tests/ui/dossierBarLive.test.jsx: the
  exact line. tests/architecture/playerViewMount.test.js: the line, and three arms more: only PastDossier.jsx provides the past page, and its mount never carries `playerView`.
- tests/lint/.prose-numerics-baseline.json: one row's line moved (OutputContainer.jsx 942 -> 936), no row more.

- B to D: tests/components/{versionsTab,onePassVersionsStamp}.test.*, tests/components/versionsTabPitchHonesty.test.js, tests/ui/{versionsLookMount,undoLine}.test.jsx: the new page's lines,
  its three states and its levers. The list's order and names: `versionsView.js` (the old `buildVersionTimeline`). "Going back is never destructive": Undo and Redo of a restore, letter for
  letter, in tests/store/wholeStateWrite.test.js.
- tests/ui/hideGoesFirstRoads.test.jsx (a version restored is one act, no row closed before it, and the preview tells a refusal once), tests/ui/noFoldOnASettlementsPage.test.jsx (its anchor),
  tests/lint/snapshotPromotion.census.walker.test.js (the new writer has its row; one word and one door more, none less).
- tests/lint/oneList.register.json: two ordered sentences ending in a later act have their rows ("trying again at once fails"); eleven cured lines left it, and its ceiling falls 44 to 35.
- New: tests/domain/versions/layVersion.test.js, tests/store/wholeStateWrite.test.js, tests/components/versionPreview.test.jsx, tests/lint/pastPageLiveReads.walker.test.js.

- E, each file rewritten to the new form, and what holds its promise now:
  - tests/store/versionHistory.test.js (going back brings the whole settlement, what is reckoned from it reckoned again, and can itself be undone): by the new road's own rows.
  - tests/store/{draftTimelineTransfer,importedSnapshotSeeds,importPlantedSeedWalk,accountImportSlice}.test.js, tests/lib/{accountImport,editTravel,exportCarriesNoSeed}.test.js (no seed, no
    edit state and no foreign name travels inside a snapshot): no snapshot travels at all, in or out; the other carriers are asked as before.
  - tests/lib/{saves.smoke,saves.metaProjection}.test.js: a row is written and listed without the old column's content; a row kept on this device from before lists none either.
  - tests/store/{actionEnvelope,operations,settlementSlice,wizardSaveBinding,editProseQueueSpine,factionRenameConvergence,lifecycleRoundTrip,advanceEpochForkSemantics,
    aiDataOutboxConvergence}.test.js, tests/store/changeLogWriter.test.jsx (one case), tests/joins/userRouteProvenance.test.js: the same questions without the snapshot a commit took;
    the way back is the restore of a version and "Undo".
  - tests/store/advertisedUndoArming.walker.test.js: no operation names a snapshot as its way back; the arm for that kind now holds that no writer of it is left.
  - tests/lint/snapshotPromotion.census.walker.test.js: the row of the old writer is out; a new arm: the one writer left is the new road's.
  - tests/domain/townMapEdits.test.js: a version laid back carries the map's own edits. tests/build/versionDiffLazy.test.js: the preview and the write stay out of the first page.
  - tests/components/{settlementWorkbench,settlementWorkbenchMount,pendingEditSingleRevert,receiptPrintsNoSeed,workbenchProseEditor,onePassFailureLines,settlementsPanelLibraryLoad}: a
    batch tells its results and offers no undo of its own; the one "Undo" is the bookmark's (tests/ui/undoLine.test.jsx).
  - tests/components/dossierPhoneFloorAllViews.test.jsx (the page Versions prints two lines more), tests/components/phoneChromeFloor.census.test.js (three counts fall by two),
    tests/ui/compendiumGrammar.test.jsx (two operations fewer, so eight counts of its search).
  - e2e/{phone-reads,phone-reads-pages}.spec.js: "Restore" stands among the words that a phone does not offer.
  - New: a case in tests/ui/townPagesPersonQuill.test.jsx, that nothing is queued from the search's results.
- docs/implementation/PACKET_MANIFEST.json: two landed rows of EM-B3e name old case titles and are red until the join: the commit hook checks the whole manifest, and one row that was red
  before (EM-P0, `src/generators/power/conflicts.js`) stops every commit that touches it. The rows' `retiredBy` stands in `AT-THE-JOIN-PACKETS.patch`.

## PROVED ON TABLES' FUNCTIONS (tests/store/versionsOnTheServer.pglite.test.jsx, tests/store/hidesAcrossARestore.pglite.test.jsx, on every migration)

- Take a snapshot, name it, list it, read its copy, restore it, Undo, Redo: the record, the own words and the narration letter for letter; the time read is the time sent.
- What readers see after a restore: nothing that was closed is open. A card that comes back closed stays closed.

## RULE (a point the order leaves open, and how it was read)

- The hides a state calls for are written and awaited BEFORE the state is sent (`shareVeilFirst.js`, as for every other change); refused, nothing is restored. What fails afterwards leaves
  more closed, never less.
- A narration being written for the open settlement refuses "Restore" and "Take a snapshot" like any change on its way.
- A library on this device alone keeps no versions: the empty list and no "Take a snapshot". The flag `versionHistory` still closes the page.
- A preview never says who changed it since: the names of the maker's other settlements are today's.
- The narration of a state is drawn where its maker read it then (`narrativeMode` narrated). The preview has no switch between the two texts.

- `commitPendingEdits` advertises no way back of its own: the snapshot it named is no longer taken.
- New rows are still made with an empty `versionHistory`, and the checks of an admitted row still know the old column: both go with the column itself.
- A file's earlier versions are left out whole, with the notice of today; the settlement itself comes in as before.

## IN THE BROWSER (own page server, own stand-in for the server; 1440, 820 and 390 px wide; pictures beside this page)

- 1440 and 820: a snapshot taken and named, a text and an institution changed, the preview opened, all 17 of its pages walked, left again, the version restored, "Undo", "Redo": after each press
  the row is what it should be, letter for letter. In the preview no eye, no quill, no adding word, no window.
- 390: the list, "Preview" and "Exit preview" alone; the same 17 pages; no page wider than the screen.
- The address of a preview typed by hand opens the page Versions. Back and forward keep the preview's own pages.
- Seen, and there before this lane: at 820 px the picture in the site's head makes every page 76 px wider than the screen; the page Economics nests one paragraph in another.

## COUNTED (the chair's addition of 08:35; seen in the browser at 1440 and 390 px in what the page sends)

- `usageCodes.js`, tool `versions`: chosen, preview (was `previewed`), preview_end, saved, restored, failed, each sent where its press lands. No name, date or ID of a version is in any of them.
- While the preview stands the open page is `dossier_versions`, its seconds run on, and none of its 17 pages is counted. Opened from the page Versions it is the same page, so no second view is sent.
- RULE: `kept` has no place, for "Restore" asks nothing, and the walker refuses a code that nobody sends.
- RULE: `failed` covers the preview, the snapshot and the restore. No reason is sent: no action of the registry fits one, and "Undo and Redo" sends none either.
- RULE: a press on the line that is chosen already, and writing in the field for a name, are no choice. A "Restore" where the settlement stands so already is `preview_end`, for nothing was
  written. Leaving by the browser's Back is no press and sends no act.
- "Try again", where the list could not be read, has no code in the order and is not counted.

## JOINED HERE

- TABLES' lane to `c3a65156dd` and CHRONICLE's to `7cce37e874`. Conflicts: `SettlementsPanel.jsx` (CHRONICLE's line kept), `settlementVersionHistoryActions.js` (stays deleted),
  tests/store/changeLogWriter.test.jsx (CHRONICLE's file; its one case of a restore takes the new road).
- `src/lib/saves.js`: the two uses of `carryChangeLog` are out, and the empty file with them, as CHRONICLE asked.
- What stays for the chair's hand: `AT-THE-JOIN.md`, `AT-THE-JOIN.patch`, `AT-THE-JOIN-PACKETS.patch`.

## FOR CHRONICLE

- Your lane went on to `b527273e99` after the join here. Merged now it conflicts in tests/helpers/everyDoorCases.jsx and tests/store/changeLogWriter.test.jsx, where both lanes re-aimed one case.
  Take your side. That merge is not tested here.

- Red on your head `7cce37e874`, and on `c66c99a9a6` before it: tests/components/readCards.test.jsx (six cases), tests/components/phoneChromeFloor.census.test.js (the first page's count,
  107 to 305: the first page now reaches the drawing of the dossier).
- tests/helpers/everyDoorCases.jsx: its case of an earlier state restored takes the new road; green over all four sizes.
- A restore that puts back a text's own words is told on its page ("Overview"), but the entry does not stand under "Texts".

## RED BY THIS LANE UNTIL `AT-THE-JOIN.patch` IS LAID

- tests/security/hideGoesFirstRoads.pglite.test.jsx (the cases "H3", a snapshot restored) and tests/security/showingKeepsToItsOwn.pglite.test.jsx (the cases "a snapshot restored"): they press
  the action that is gone. The files are on a guarded path and were not written. Ten and six cases; with the patch the sixteen are green. Two more cases of the second file ("the last write waits for the
  record") are red on the untouched tree too.

## RED BEFORE THIS LANE, compared file by file with the untouched tree (same cases, same number)

- tests/domain/{generalStateProseDesk,titleKeyDoor127}, tests/property/dossierProseManifest, tests/design/{organicHousesTowns,organicPeopleTowns}, tests/docs/docCounts,
  tests/lint/{proseNumerics (EconomicsTab's rows),sourceCitationIntegrity.walker,observedShapeReaders.walker,writerReach.walker,finalLinesPrintGate.walker},
  tests/pdf/{pdf2ReadsTheTabs,chainStateThreeSurfaces}, tests/ui/{defenseTabFlow (one case),supplyLineWordSurfaces},
  tests/components/{dossierPhoneFloorAllViews,sectionSearch,bar7EconTab,bar3LabelWords2,handlerNotCrossed,economicsChainOutputsBorneOut,leftChainCards,
  bar3LabelWords3,createAdvancedCensus,displayEconCrisisMarks,economicsFoodSentenceTrue,goalNotCrossed,governmentNameTwinPage127,magicAudience,magicMeasuresApart,magicRoleFoodProvision,
  pageCensus.walker}, tests/ui/{compendiumInstitutionsPage,dossierWordsHold,safetyReaderBytes}, tests/domain/viabilityRenderedPage
- With units B to D, 733 neighbouring files run and compared in the same way, red before too: tests/build/{vendorPdfLazy,engineChunkLazy,domainGeneratorsBoundary,engineBundleReplay,
  engineGenerateBodyCap,engineServiceStoreParity,engineServiceCore,landingFixtureFreshness,landingChronicleTagCategory}, tests/lint/{tuningRegister,samenessHideable,entropyRootCensus,
  heldKeyWriterCensus,domainAnyCastBaseline,arcaneClassifierCensus,presumedThings,editDeclarations,generationForkRegistry,serviceCategoryRegistration,factLayers,siteCoherenceRatchet,
  governmentNeverAPower,mutationCoverageManifest (five files of others),defenceFactReaders,partyPlacingLines,styleLaw,noLegacyFactionReaders,poolDominance,pageClashCensus,oneSpelling},
  tests/design/organicSamples, tests/ui/{homeLanding,townPowersFreshRow,townPowersCanonElsewhere}, tests/store/pairSave, tests/lib/savesColumnParity, tests/docs/architectureFreshness,
  tests/pdf/recordBatteryReceiptOnly.

## SLIPS, TOLD OPENLY

- One wide run of tests, stopped after some minutes, held a few walkers that themselves read every file under `tests/`, the nine closed files among them. Nothing of their content was
  printed and nothing here rests on them.
- One search for a removed copy key ran over the whole of `tests/`, the nine closed files among them. It listed file names alone; none of the nine was among them. Every search since leaves
  the nine out by name.

## FOR THE CHAIR

- The two patches of `AT-THE-JOIN.md`, and the row of EM-P0 in the packets' manifest, which stops every commit that touches that file.
- One message of this seat to the chair was refused by the session's own controls and was not sent again; it is in the seat's final answer.
- Not run here, because they read every file under `tests/`: tests/lint/{chainPrintSites, contractTestAntiVacuity, deadCodeDisposition, densityCreateBoundary, goldenFreeze,
  moduleScopeCwdRatchet, netCurrentExtractorAnchor, proseDrawnAnchors, proseWiringCensus, pulseKernelLineAddress, seedLoopTotality, sovereigntyLightingContract, testRatchet,
  vitestShardMerge, worldGenerationClockSeam, pgliteHookTimeoutRatchet}; tests/docs/enforcedByExists; tests/lint/sourceCitationIntegrity.walker (after the join).

## NOT BUILT

- Nothing of the order. The old column of the table itself goes with a migration of its own.

## RESUME PLAN

1. Nothing is open in this lane. A successor lays `AT-THE-JOIN.patch` where the chair says so.
