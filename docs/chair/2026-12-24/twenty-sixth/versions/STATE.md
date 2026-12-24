# VERSIONS: STATE (lane/versions-2026-12-24, from fae59bbebc)

The page "Versions": its choices, its bookmark, a version's preview, Restore, Undo, Redo.

## BUILT

- A. The maker's own dossier drawn from ONE state: `src/components/dossier/PastDossier.jsx`. Commit "PAST PAGE STANDS:".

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

## RULE (a point the order leaves open, and how it was read)

- The narration of a state is drawn where its maker read it then (`narrativeMode` narrated). The preview has no switch between the two texts.

## RED BEFORE THIS LANE, compared file by file with the untouched tree (same cases, same number)

- tests/domain/{generalStateProseDesk,titleKeyDoor127}, tests/property/dossierProseManifest, tests/design/{organicHousesTowns,organicPeopleTowns}, tests/docs/docCounts,
  tests/lint/{proseNumerics (EconomicsTab's rows),sourceCitationIntegrity.walker,observedShapeReaders.walker,writerReach.walker,finalLinesPrintGate.walker},
  tests/pdf/{pdf2ReadsTheTabs,chainStateThreeSurfaces}, tests/ui/{defenseTabFlow (one case),supplyLineWordSurfaces},
  tests/components/{dossierPhoneFloorAllViews,sectionSearch,bar7EconTab,bar3LabelWords2,handlerNotCrossed,economicsChainOutputsBorneOut,leftChainCards,
  bar3LabelWords3,createAdvancedCensus,displayEconCrisisMarks,economicsFoodSentenceTrue,goalNotCrossed,governmentNameTwinPage127,magicAudience,magicMeasuresApart,magicRoleFoodProvision,
  pageCensus.walker}, tests/ui/{compendiumInstitutionsPage,dossierWordsHold,safetyReaderBytes}, tests/domain/viabilityRenderedPage

## SLIPS, TOLD OPENLY

- One wide run of tests, stopped after some minutes, held a few walkers that themselves read every file under `tests/`, the nine closed files among them. Nothing of their content was
  printed and nothing here rests on them.

## FOR THE CHAIR

- Not run here, because they read every file under `tests/`: tests/lint/{chainPrintSites, contractTestAntiVacuity, deadCodeDisposition, densityCreateBoundary, goldenFreeze,
  moduleScopeCwdRatchet, netCurrentExtractorAnchor, proseDrawnAnchors, proseWiringCensus, pulseKernelLineAddress, seedLoopTotality, sovereigntyLightingContract, testRatchet,
  vitestShardMerge, worldGenerationClockSeam, pgliteHookTimeoutRatchet}.

## RESUME PLAN

1. Read the order (five messages of the chair's session of 2026-12-24) and this page.
2. Units: B the page and its bookmark, C the preview and its address, D Restore, Undo, Redo, E what goes, F Guide and words, G proof in the browser and on the hosted chain.
