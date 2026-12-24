# VERSIONS: STATE (lane/versions-2026-12-24, from fae59bbebc)

The page "Versions": its choices, its bookmark, a version's preview, Restore, Undo, Redo.

## BUILT

- A. The maker's own dossier drawn from ONE state: `src/components/dossier/PastDossier.jsx`. Commit "PAST PAGE STANDS:".
- B. The page and its bookmark: `src/components/settlement/VersionsTab.jsx`, `versionsView.js`, `src/lib/settlementVersions.js` (TABLES' table and two functions), `src/copy/versions.js`,
  `src/styles/organicVersions.css`. The dossier asks for the list each time the page is opened; a row's copy is read at "Preview" alone.
- C. The preview at `/settlements/:id/version`: `versionPreview.js`, `VersionPreview.jsx`, `src/components/settlementDetail/useVersionPage.js`. A reload or a typed address opens the page
  Versions.
- F (in part). The Guide's words on versions, Undo and the way back.
- D. Restore, Undo, Redo: `src/domain/versions/{layVersion,wholeState}.js` (one laying: the preview draws it, Restore writes it), `src/store/wholeStateWrite.js` (the one road),
  `src/lib/saveRestoreState.js`, `src/store/{lastChange,lineAfter}.js`, `src/components/lastChange/takeBack.js`.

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
- tests/ui/hideGoesFirstRoads.test.jsx (a version restored closes the row first, and the preview tells a refusal once), tests/ui/noFoldOnASettlementsPage.test.jsx (its anchor),
  tests/lint/snapshotPromotion.census.walker.test.js (the new writer has its row; one word and one door more, none less).
- tests/lint/oneList.register.json: two ordered sentences ending in a later act have their rows ("trying again at once fails"); eleven cured lines left it, and its ceiling falls 44 to 35.
- New: tests/domain/versions/layVersion.test.js, tests/store/wholeStateWrite.test.js, tests/components/versionPreview.test.jsx, tests/lint/pastPageLiveReads.walker.test.js.

## PROVED ON TABLES' FUNCTIONS (265 and 266, the hosted chain, not committed here: `AT-THE-JOIN.md` says where they go)

- Take a snapshot, name it, list it, read its copy, restore it, Undo, Redo: the record, the own words and the narration letter for letter; the time read is the time sent.
- What readers see after a restore: nothing that was closed is open. A card that comes back closed stays closed.

## RULE (a point the order leaves open, and how it was read)

- The hides a state calls for are written and awaited BEFORE the state is sent (`shareVeilFirst.js`, as for every other change); refused, nothing is restored. What fails afterwards leaves
  more closed, never less.
- A narration being written for the open settlement refuses "Restore" and "Take a snapshot" like any change on its way.
- A library on this device alone keeps no versions: the empty list and no "Take a snapshot". The flag `versionHistory` still closes the page.
- A preview never says who changed it since: the names of the maker's other settlements are today's.
- The narration of a state is drawn where its maker read it then (`narrativeMode` narrated). The preview has no switch between the two texts.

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

- Not run here, because they read every file under `tests/`: tests/lint/{chainPrintSites, contractTestAntiVacuity, deadCodeDisposition, densityCreateBoundary, goldenFreeze,
  moduleScopeCwdRatchet, netCurrentExtractorAnchor, proseDrawnAnchors, proseWiringCensus, pulseKernelLineAddress, seedLoopTotality, sovereigntyLightingContract, testRatchet,
  vitestShardMerge, worldGenerationClockSeam, pgliteHookTimeoutRatchet}.

## RESUME PLAN

1. Read the order (five messages of the chair's session of 2026-12-24) and this page.
2. Units: B the page and its bookmark, C the preview and its address, D Restore, Undo, Redo, E what goes, F Guide and words, G proof in the browser and on the hosted chain.
