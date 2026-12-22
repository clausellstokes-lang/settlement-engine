# NEW WORDS 6: STATE

NEW WORDS 17 CARRIES IT ON, from 347269f478 (over cb1d721e76, with LISTS 1's base 8e4bf23790 merged in: the no-folds lane at 95644cd9a0).

## NEW WORDS 17: BUILT

| Rows | Commit |
| --- | --- |
| 452, 461, 479 | 25a893c853; 479's margin 4898e32412 |
| 475 | 86bd1b111c, 4898e32412 |
| 476 | bc1700bd1a |
| 477, 478 | 372ec6bb1e |
| 486, the rest | 55e008200a |
| 526, the verb read with its words | 1218b7fe7b |
| 468, 471, 472, 480, 534 | e8b5f6a58d |
| 518, 546, 547, the register's ten rows (named) | 82c102772f; 527's cured row a93a198bf2 |
| The no-folds lane, by LISTS 1's base 8e4bf23790 | the merge before 819b0cb895 |

## NEW WORDS 17: HELD, for the second reader

| Row | Commit |
| --- | --- |
| 462 | c57c462b40 |
| 463 | 48c7d7739d |
| 464 | 01bda37fa2 |
| 461, the named line | 819b0cb895 |
| 494, the named line | 535c1be317 |
| 486, the two named lines | 27102912da |
| 476, the named line, and the phone's file | e8ff176c85, bc1700bd1a |
| 455 and 456, the drawn case | b442afbc5c |
| 457, its case | eb4da58bd7 |
| 517, the Power page's case | 2bb1bd656a |
| 468, 471, 534, withheld names | 31c430b131 |

## NEW WORDS 17: NOT BUILT, with the words proposed

- 526: "It answers to no one in particular" after the town's leading notables: "They answer to no one in particular".
- 538, 539, 540, other notes in the catalogue: "Builds/repairs buildings and tools." to "Builds and repairs buildings and tools."; "Religious
  community. May operate hospital/school." to "A religious community. It may keep a hospital or a school."; "Specialized adventuring gear.
  Warded weapons, silver weapons, etc." to "Gear for adventurers: warded weapons, silver weapons and the like."; "Large facility for sick poor.
  50-100 beds." to "A large house for the sick poor, with 50 to 100 beds."; "Care for sick poor. Usually religious-run." to "Care for the sick
  poor. Usually kept by the faith."; "Housing for guards or small garrison." to "Housing for the guards or a small garrison."; "Multi-story
  buildings. Tenements for poor." to "Buildings of several storeys, let by the room to the poor."; "Ancient wyrm living in city." to "An ancient
  wyrm that lives in the city."; "High-level spellcaster residence. Multiple towers possible." to "The home of a great spellcaster. A city may
  have several."; "Charter required. Major economic driver." to "It needs a charter, and much of the town's trade depends on it."
- 480 and 468 in the print and in the module: the printing helper stands on the site's pages alone. Proposed: the same helper in the print's
  own text part, a unit of its own.
- 535: its fourth name is NEW WORDS 5's (row 392). 510 and 533 have nothing left.

## NEW WORDS 17: ELSEWHERE

- PowerTab.jsx (the governments' builder): its sentences with names (the mentions' printer) and the owner's panel still print the straight
  mark: hand their text to townPrinted, as HistoryTab.jsx does; then PowerTab goes back into tests/ui/curlyMark.test.jsx.
- "Named by you" on the maker's Power page (powerSupport.js) beside "Chosen by you" on Institutions.

## NEW WORDS 17: FOR STRIKING

- 461: "Changed" names a measure only where its mark moved, and "Daily life" where that text changed; escalation clocks, districts and
  the past's headings are not listed, for no page names them. The notice's hover note left with its old words.
- 462: a lock lost is "Changed: name"; an inside number of the record has no line. The hover note left too.
- 452: the parts' names: "Defence" for safety and crime, "Relationships" for the conflicts, "The note on each page".
- 463: not offered while a narration is being written; the old editor's own line reads the same and asks in place, its pop-up gone.
- 472, 480: "Harbour Master", "Travelling Merchant" and "Travelling performers" turn wherever they stand.
- A maker's words are known by the record (custom things, people they added, fields they edited, the name they gave). A shared page whose
  served record does not mark them prints them curly.

## NEW WORDS 17: TESTS RE-AIMED

- The marks of who added a house (528, 529, 531) 5b4dac245d; the houses' names (533, 535) 4e0a05dfc6; the line of ordinary times (536, 537,
  546) a21a899f5a; names of a crisis, a food mark, an event's kind, a heading (487, 494, 496, 504, 510) dfb61558d1; hand edits (459) 54f275bd41;
  the printed file's slip (453) 74b0267785.
- With their rows: RegenerationDeltaCard, regenerationDeltaCard, regenerationDeltaBrokenNames, lookPanelsRegenerationCard, advanceReportDecrees,
  bandPolaritySingleSourceScan, noFoldOnASettlementsPage, sessionNoticesOnPaper, narrativeAsideOnPaper (461, 452, 466, 479, 503);
  AiOverlayViolations (462); editModeVerbsInTheBox, dossierRailLive (463).
- The pins of old words under tests/ui: dailyLifeLookMount (504), dossierBarLive (459, 467, 494), dossierBarOneRow (459), dossierFrameSwitch (467,
  476), overviewHeadRows (482, 495), compendiumSafetyDefense and compendiumGrammar's one row (484), economicsTabFlow (545, 548),
  generalDeskTabFlow (494), servicesBillProves' sheet (558).
- ONE SET-UP LINE, named by the chair: tests/setup/storedWords.js.

## NEW WORDS 17: RED, NOT SORTED

- tests/lint: proseNumerics.walker's lines moved; presumptionClasses (two rows of crisisStoppedRow.js stale, two lines of rows 549 and 556
  new); oneSpelling's eight, none of this lane's.
- tests/security: dossierSearchWords (c) (a time-out), oldRosterShapeOnPlayersPage, playerBookFeedAtRest, playerFilesAtRest (f),
  townPagesConnectionsReaders (PC).
- tests/ui: compendiumGrammar (2: the index's "Defence", the entry's count of characters), defenceRatingsNotMachinery, dossierWordsHold (the
  chair's record), institutionPageInPlace, institutionsRollProves (1), peopleRollProves (3), powerTabSwitch (3), servicesBillProves (1),
  evictedSaveRenewalOrder.
- tests/store/campaignRuntimeCallerCoverage; tests/components: displayEconShortWords, displayEconStoresFacetTimber, defenseUnderworldLine,
  cultureTrueGrid.owner, displayEconFlowsMagicFood, dailyLifeAutomatic, dailyLifePageEight, doorsCuresShownTraditions, bar2ServicesRows,
  bar3ServicesRows, bar3LabelWords and the inherited rest of the 24.
- Not run: the later parts of the named tests, by the chair's word of 05:00 UTC.

## NEW WORDS 17: AT THE JOIN

- The price of the account's own model is read in two ways on this lane and on NEW WORDS 13's (DossierRail.jsx, NextActionRail.jsx): MEND 2's
  way of reading the price stands, with row 455's sentence. In DossierSessionNotices.jsx MEND 2's line and this lane's sizes both stand.

## BUILT

| Rows | Commit |
| --- | --- |
| 453, 454, 458, 459, 460, 465, 466, 467, 469, 470, 473, 474, 475, 481, 482, 483, 484, 485, 487 to 491, 492, 493 to 509, 511 to 516, 518, 520, 525, 527 to 531, 536, 537, 541, 542, 545 to 558 | 356806d764 |
| in part (see NOT BUILT): 486, 510, 526, 533, 535, 538, 539, 540 | 356806d764 |

## HELD, for the second reader

| Row | Commit | Kind |
| --- | --- | --- |
| 517 | cb389c9a5e | share: Institutions in both shared faces, the search's results, and the Power page's line of the same meaning |
| 457 | 32eb9749fc | share: a phone's new settlement |
| 455, 456 | 4c94479994 | money |

## NOT BUILT

- 452, 461, 462, 463, 464, 472, 476, 477, 478, 479, 480: not begun; the lane's own context line came first. See RESUME PLAN.
- 468, 471, 534 (THE CURLY MARK): built and seen right on fourteen pages, then taken out of the lane, because some dozens of
  cases compare a page's words with the stored ones and must be re-aimed in its own commit. Kept under curly-mark/.
- 486: the heading is changed. The quill's spoken name ("Edit the settlement") and the kind's own heading are pinned by
  tests/security/editTabsOverview.test.jsx: a STOP. Proposed: "Edit the arrival scene", the two lines of the case re-aimed.
- 535: three of the four names. "Grove Circle", the form every culture prints for the Druid Circle, is pinned by
  tests/security/doorFormsWithheld.test.js: a STOP. Proposed: "Grove circle", the one line of the case re-aimed.
- 526: two verbs in the Arabic lines are put right. The next sentence of one still says "It answers to no one": the row gives no words.
- 533: the houses' names, "Draws on" and the notes on supply. The goods' names with a slash are NEW WORDS 7's page.
- 538, 539, 540: the line each row gives (539 with its twin of the same shape). Their files name other notes, for which no words are given.
- 510: the list is one (src/domain/dossier/tensionNames.js) and holds the new names of rows 673 and 682 too.
- 521 to 524, 544: that page goes and the name leads to the house's entry. 519, 532, 543: LINKS 1's.

## ELSEWHERE

- NEW WORDS 8: rows 673 and 682 are already met by the one list (historyView.js reads it). Row 653's "against" stands on Plot hooks,
  the print's Overview and the module; RelationshipsTab, the print's Relationships and relationshipsDeskRead are theirs.
- NEW WORDS 7: row 627's terrain is one helper, src/domain/display/terrainPrinted.js; the Overview and the print read it.
- "Named by you" stands in src/domain/dossier/powerSupport.js line 112 and src/domain/crisis/crisisPage.js line 52 (the maker's own pages).
- Row 494 on the Forge (ConfigurationPanel.jsx) is row 334's; src/domain/display/crisisNamePrinted.js is ready for it.
- The Forge's services panel prints a service's line and name as stored: src/domain/display/serviceLinePrinted.js is ready for it.

## STORED (the stored towns that read a changed table)

- Row 557: src/generators/services/serviceCategoryTables.js, three services in the group legal instead of employment.
- No other stored word moved: every other line is changed where it is printed.

## WORD RECORDS FOR THE CHAIR (dossierWordsHold, safetyReaderBytes and their kind)

- Every line above that a page prints. Not recorded here.

## RED ON THE BASE, BEFORE ANYTHING WAS TOUCHED

- factHomesLazy (2), layerBoundaries (1), engineChunkLazy (1), vendorPdfLazy (6), overviewIdentityRow (the sheet's dot),
  libraryDetailNoApplyRegenerate (1). The whole comparison is being run.

## TESTS RE-AIMED (each to the new words of the same line)

- magicMeasuresApart, magicAudience (485, 484); conditionWords (505); historyTab (495); foundationsLook, dossierDepthTabs (506: the small heading is gone);
  generalDeskTabFlow (482, 486, 512); guidanceLook, tabs.smoke (513 to 515); plotHooksLook (512); questionsInPlace (455);
  dossierRailLive (460: one more prop).
- STILL RED AND OWED: see RESUME PLAN 1.

## GENERATED FILES

- compendiumData.generated.js: made again by its generator after causalState.js changed (row 502).

## FOR STRIKING

- A settlement under a crisis and a lasting condition at once: two sentences, each in the row's words (505).
- The three mended names of services with "specialty" (547) follow the site's "speciality".
- The Power page prints no reason line to a reader where the reason is the maker's own choice (517).

## RESUME PLAN

1. The list is built. What is left waits for the chair's words: NOT BUILT, above; and the print (480, 468).
2. The pictures stand under pictures/, old beside new, at 1440 and 390; row 454 is the browser tab's title and has none.
