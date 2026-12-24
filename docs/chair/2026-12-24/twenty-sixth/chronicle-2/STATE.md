# CHRONICLE 2: STATE (seat CHRONICLE 2, lane/chronicle-2-2026-12-24, from fae59bbebc)

## REPORT
1. Built whole: every change a maker makes to a settlement leaves one entry in its Chronicle, with everything it added, removed or changed on every page, old words and new, nothing cut, nothing that falls away with time.
2. How: the dossier is drawn unseen before and after a change and compared. The entry stands at once and is filled in a few seconds later; closed in between, or without a connection, it is whole at the next opening.
3. Proof over every door: a hamlet 35 cases, a town 36, a metropolis 35, an older record 34, all green. Every text that differs on the pages stands in the change's entry.
4. In the browser: five presses green (e2e/chronicle.spec.js), against the site's mocked account. Nothing was run against the hosted database; the table's half is proven on a scratch one.
5. Time, the machine slowed four times: a village 3.6 to 4.1 s, longest slot 64 ms; a metropolis 5.8 to 6.5 s, longest slot 199 ms, and on a siege two slots over 200 (245 and 221 ms).
6. Size of an entry with all beneath it: 7 to 37 thousand letters in a village, 17 to 119 thousand in a metropolis.
7. A loss found and cured near the end: a settlement saved, or changed, before the Chronicle's code had loaded and the site closed at once left no entry.
8. VERSIONS joined at its end, c0e30267d: a snapshot, its name, a restore, its Undo and its Redo leave one entry each.
9. Red by this lane, for the chair: 2 cases in two files on the guarded path tests/security (editPageSharing, 3 cases more, is cured in the chair's join), and rows in four registers that only the chair writes; each with its cure under FOR THE CHAIR. Every other red met stood at fae59bbebc too; the whole suite was not run.
10. For the chair to decide: the Privacy page's list of what the data file holds does not name the Chronicle.
11. The presses of the page are counted, tool `chronicle`, all seven acts: open, close, kind (with the kind's own code), dates, clear, older, go; tests/lint/usageCodes.walker is green.
12. Looked at 1440, 820 and 390 px. Before a deploy, migrations 265 and 266 must stand: without the table the page says that there are no entries, and new ones wait in the browser.

## THE SHAPE OF IT (the seat's own notes; where each thing stands)
- src/domain/changeLog/compareReadings.js: two readings of the dossier in, the things that differ out. Pure. Case: tests/domain/changeLog/compareReadings
- src/domain/changeLog/changeLog.js: what an entry is, and its reader (no cap drops a line)
- src/components/changeLog/: readPages.jsx draws the dossier unseen, page by page (dossier/PastDossier.jsx of VERSIONS, `bare`; which pages a state has is that one's word), pageRead.js reads a page off, dossierPages.js the pages' names and order; changeFacts.js the sentence's facts and the maker's own lines; changeLogWords.js the sentences; changeLogWriter.js the entry at once, fillEntry.js the filling in; createdLines.js the choices of Create; readerActs.js eyes and switches; chronicleText.js the data file's plain text; ChangeLogTab.jsx, useChronicle.js, changeLogView.js the page; ChronicleKeeper.jsx (in App) hands the writer the reader and takes up what an earlier visit left; pagesReader.js is where the reader, and the naming of hooks from the maker's page, are handed over
- src/lib/settlementChanges.js: the one client of the table; src/lib/changesWaiting.js: what waits in this browser, each list under its account's key
- src/store/campaignLines.js, narrationLine.js, narrationFollows.js: the campaign's and the narration's lines
- src/store/pressKept.js, pressIds.js: a press kept in the browser until the writer's file has come
- src/store/lineAfter.js: the doorway for every press that does not pass lastChange.js; src/store/stoodBefore.js: a door whose change holds no older side notes the row as it stood
- an entry's id for the creation is `created`, so a settlement has one

## DONE, BY SHA
- 9b7479faf: the two readings compared
- 03791130b: a drawn page read off
- 2ca40137d: the new storage, the page, the writer; the first part's storage taken out whole; a deleted neighbour by name, a destroyed settlement with its cause, a restore with everything it changed
- 4ab747daf: the table's own half of "the maker's alone" on the scratch database
- 313af6f13: the settlement workbench closed by a constant (src/components/dossier/settlementWorkbenchOpen.js), as the order says
- 25615325f: the data file
- 6bd3a4ca4: every other door: created, named, noted, narrated, shared, hidden, in a campaign, imported, waiting for a connection
- 190088334, 658a8a868: VERSIONS' past page and TABLES' 265 and 266 joined
- 9a561f062, 63bc1161c: a changed sentence told whole; the reading by VERSIONS' own drawing
- f3368ecfe: a heading that came or went is told before what stood under it; a reading that fails holds up no other
- d53489f47, 0667d0463: the proof over every door on a hamlet, a town, a metropolis and an older record (tests/store/chronicleEveryDoor.*, tests/helpers/everyDoor*); a version laid back, its Undo and its Redo among them
- 7cce37e87, 736e6413e, f6c51e19b: VERSIONS joined at 2308ab63f, 1c95ef0c8 and c0e30267d, its end
- 4ad54278e: the proof in the browser, five presses (e2e/chronicle.spec.js)
- 3dc843b2c: the reader waits for the campaigns' code, as every page of a settlement does
- 2e7bc137e: the hidden reading in small slots
- a90856e03, b527273e9: a press made before the writer's file had come, and the site closed or reloaded at once, was lost; it is kept now, and taken up at the next opening
- 29bf0f021: the keeper's own cases
- d8a2cadd8: a version laid back is told from the settlement as it stands afterwards
- b4905cd98, 9d29cfb79, be3720375: the cards' case by the reader's own form (it had been red since 63bc1161c, found by VERSIONS); this lane's rows in three closed lists
- 135ef521b: the presses counted. `clear` is the choice "All", the one button that takes a filter off; `dates` is counted once for each visit to a date field, however many changes the typing makes; a choice pressed again counts nothing; "Try again" counts nothing
- 135ef521b: what a page folds away: nothing is folded on a page as it is read (held by a case in tests/components/chroniclePages; looked at on every page of a town and a metropolis too), and the lists stand at "All"

## TIME AND SIZE (production build, the machine slowed four times; the reading before and the reading after together, the second alone, the longest slot; letters of the entry and of what stands beneath)
- village, smallest press: 3.6 s, 1.8 s, 57 ms; 376 and 6,466
- village, a siege: 4.1 s, 2.3 s, 64 ms; 591 and 36,069
- metropolis, smallest press: 5.8 s, 3.1 s, 199 ms; 381 and 16,249
- metropolis, a siege: 6.5 s, 3.7 s, 245 ms (two slots over 200: Power 245, Economics 221); 626 and 117,912
- it was 502 and 690 ms on the metropolis: the Economics page worked out the whole need list again for every supply chain's card

## SLIPS, TOLD OPENLY
- the first two commits were pushed from a second work tree that lacked the hook's folder, so the hook did not run at that push. The same three gates were run on 03791130b afterwards: each green. The folder stands there since, and every later push ran it.

## RE-AIMED (old, new; the cause of each: the order's part 5.6)
- tests/domain/changeLog/changeLog: the limits, the hour, two copies joined; no limit and no folding, a huge entry read back whole, what has not the form left out
- tests/lib/changeLogRow (gone with its file): one write, another device, another maker's row, a failure held; tests/lib/settlementChanges, tests/lib/changesWaiting, and the writer's cases
- tests/store/changeLogCarried: every writer of a row carries the log; no writer holds one, and each leaves the entry as it stood
- tests/store/changeLogWriter: the sentences in the order's words; the entries in the table; old and new words beneath; the same words twice are two entries
- tests/components/keptCards, now readCards: every card kept is the card its page prints; the same of the reader of the pages
- tests/ui/changeLogTab, tests/security/changeLogMakerAlone (the browser's half), tests/store/deleteScrub (one case), tests/lib/accountImport (one case), tests/hooks/libraryBulkExportImports (one case), tests/build/townEditSessionLazy (one case): the same questions of the new storage
- tests/security/changeLogMakerAlone.pglite: the shared pages' answers hold no word of the log in the row; the same, and none of the table's
- tests/components/npcAuthoringScope, npcLifecycleControls: the workbench's own cases open it by a module double, since a constant closes it on the site
- tests/store/changeLogWriter, a snapshot restored: the same by VERSIONS' road, its one line held again
- tests/components/phoneChromeFloor.census, the shell's row: 107 to 303 floored, for the frame reaches the dossier's pages through the reader; no new line of its own
- tests/architecture/printedTradeListsRoute: two named allowances for this lane's readers
- tests/components/readCards: reads the whole dossier once a town and takes the page from it; the letters as the site prints them
- closed lists, a row each for this lane's readers: goodNamesPrinted (createdLines), goalPrintSites and finalLinesPrintGate (changeFacts)
- closed lists: economyReadModelCoverage (keptCards out, changeFacts in), institutionLabelSeam (6 to 5), factLayers.register (two rows of this lane's own files fell; none rose)

## RED, AND RED AT fae59bbebc TOO (not this lane's)
- tests/lint/factLayers.walker: six rows of other files
- tests/lint/mutationCoverageManifest, the total: tests/data/crisisServices, tests/data/goodsTable, tests/generators/people/crisisWants, tests/generators/pricesStored, tests/lint/priceLines.walker have no row
- of 373 test files that name what this lane changed, red there with the same cases: tests/build/engineChunkLazy (2), tests/domain/composeStateProse (1), tests/lint/observedShapeReaders.walker (6), tests/lint/sovereigntyLightingContract.walker (2), tests/property/dossierProseManifest (3), tests/security/servedFormerNames.pglite (1), tests/store/pairSave (1)
- tests/architecture/factHomesLazy (2), tests/architecture/powerKindNameReads (2), tests/generators/bar2PayAndGrain (1)
- tests/components/dossierPhoneFloorAllViews (2), tests/ui/defenseTabFlow (1), tests/property/editCorpusRatchet (6), tests/property/dmLayerGoldenIsolation (1)
- of 404 files that walk the source, 78 cases in 35 files: tests/build/{domainGeneratorsBoundary,vendorPdfLazy}, tests/components/doorSites, tests/domain/{faultsDesks,governmentNameClassifiers127,powerKindKeepsOnRename,supplyStoryLaw,titleKeyDoor127,viabilityTruePage,worldFactRederive}, tests/joins/{labelJoins,supplyGoods}, tests/lint/{arcaneClassifierCensus,defenceFactReaders,editDeclarations,entropyRootCensus,governmentNeverAPower,heldKeyWriterCensus,partyPlacingLines,presumedThings,proseNumerics,proseWiringCensus,samenessHideable,styleLaw,tuningRegister,writerReach}, tests/ui/compendiumInstitutionsPage, and files named above. Read again by this lane's names: where it adds a row to one of them it stands under FOR THE CHAIR
- in observedShapeReaders this lane's own new files add rows that wait for the chair's re-freeze, as the first part's did

## RED BY THIS LANE, LEFT RED ON PURPOSE
- tests/security/editTabsNpcsSecretEye (1 case), tests/security/editTabsNpcsWordsOneWay (1 case): closed lists on the guarded path; the rows are under FOR THE CHAIR
- tests/lint/presumptionClasses.walker (1 case): its rule book and register are written by no seat
- tests/security/editPageSharing (3 cases): they count every call to the server after a press of "Share" or "Update shared page"; the Chronicle's own line is now one more. The file is on a guarded path and names nothing of the first part's storage, so it was not written. See FOR THE CHAIR

## FOR THE CHAIR
- tests/security/editTabsNpcsSecretEye, PLACES: 'src/components/changeLog/changeFacts.js': the maker's own Chronicle, what they changed on a person; it reaches nobody else
- tests/security/editTabsNpcsWordsOneWay, PLACES: 'src/components/changeLog/changeFacts.js': 'helper' (it prints nothing of its own; it hands the words to the entry)
- tests/lint/presumptionClasses.shared.mjs, NOT_PAGE: src/components/changeLog/, the maker's record of their own presses, no line of the town's (two lines of createdLines.js). The same for tests/lint/presumedThings.walker, one line of readerActs.js, the name of an eye
- tests/lint/tuningRegister: src/domain/changeLog/compareReadings.js, six bare decimals and three named constants: how alike two sentences must be to stand as before and now. No dial of the town's making; for the next re-freeze
- tests/security/editPageSharing (cured in the chair's join): in the three red cases, count the calls whose name is not `add_settlement_change`. The promise held stays whole: the press opens nothing
- touched outside the seat's files, for the slots: src/domain/display/chainNeedShown.js asks tradeListDisplay.js for what trade brings in alone, not for the whole need list; the same words
- src/components/legal/PrivacyPage.jsx, "Exporting and deleting your data": its list of what the export holds does not name the Chronicle. The order gives no words for it, so none were written
- at 820 px the document is 76 px wider than the window on every page of a dossier (the header's arrow picture, src of the site's frame, not touched here); the Chronicle's page adds nothing to it
- lane/coherence-2026-12-24 has gone on to 231b55d3c since this lane began at fae59bbebc; it is not joined here
- supabase/functions/_shared/engineBundle.js is older than the function that imports it (four names missing), so e2e/support/engineServer.mjs does not start and no browser case that forges through it runs until the bundle is built again

## FOR VERSIONS
- nothing any more: the last uses of carryChangeLog left at c0e30267d

## FOR TABLES
- nothing yet

## RULE
- the narration is read where its maker reads it (`narrativeMode` narrated), as VERSIONS draws it
- a change that only waits for the connection is told when it is made; an "Undo" that only waits is laid back whole and has no line
- "Delete all" of the Account page: where some deletions fail, the settlements left keep their links as the record has them, so there is no lost link to tell

## SIGNED BY THE SEAT
- pages that print a thing again are named beside it, quiet, after its own page's telling
- a value in a sentence is shortened after 72 letters with its dots, and stands whole beneath
- a card's name stands over the maker's own lines only where the change touched several
- the date fields at rest filter nothing; "Created the settlement." with no entry of its own is printed only once the whole list is read
- a conflict stands under Powers, a tie under People, a neighbour's link and the resources under Settlement
- on Create, "Grounded", "Yes" to magic and sliders at rest are no choice made
- a campaign brought in tells each settlement in it; an import keeps the row's own day of its last change
- the single texts' eyes by name ("the founding", "the arrival scene"); a rumour shown or hidden is told with what people say; "Hide all secrets" as its maker sees it drawn; a hide that goes along with a new name has no sentence of its own
- "Update shared page" that changes nothing readers are sent leaves no line; a cover that leaves with an ended share is told beneath it, by a hash sign and never its address
- the Chronicles go in a file of their own (`-chronicles.json`) where the data file would grow past what an import takes
- the line where the data file's Chronicles do not load: "Your Chronicles did not load, so nothing was exported. Try again."
- patience with a page counts the page's own turns, so a machine that slept does not make a page unread
- under a crisis whose own government rules, a chosen government is told as the one beneath it, old and new

## RESUME PLAN
- the order came by message and is not on the record; a successor asks the chair for it
- nothing is left of the order; what waits for another hand stands under FOR THE CHAIR and FOR VERSIONS
