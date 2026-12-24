# CHRONICLE 2: STATE (seat CHRONICLE 2, lane/chronicle-2-2026-12-24, from fae59bbebc)

## THE SHAPE OF IT (the seat's own notes; where each thing stands)
- src/domain/changeLog/compareReadings.js: two readings of the dossier in, the things that differ out. Pure. Case: tests/domain/changeLog/compareReadings
- src/domain/changeLog/changeLog.js: what an entry is, and its reader (no cap drops a line)
- src/components/changeLog/: readPages.jsx draws the dossier unseen, page by page (dossier/PastDossier.jsx of VERSIONS, `bare`; which pages a state has is that one's word), pageRead.js reads a page off, dossierPages.js the pages' names and order; changeFacts.js the sentence's facts and the maker's own lines; changeLogWords.js the sentences; changeLogWriter.js the entry at once, fillEntry.js the filling in; createdLines.js the choices of Create; readerActs.js eyes and switches; chronicleText.js the data file's plain text; ChangeLogTab.jsx, useChronicle.js, changeLogView.js the page; ChronicleKeeper.jsx (in App) hands the writer the reader and takes up what an earlier visit left; pagesReader.js is where the reader, and the naming of hooks from the maker's page, are handed over
- src/lib/settlementChanges.js: the one client of the table; src/lib/changesWaiting.js: what waits in this browser, each list under its account's key
- src/store/campaignLines.js, narrationLine.js, narrationFollows.js: the campaign's and the narration's lines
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
- closed lists: economyReadModelCoverage (keptCards out, changeFacts in), institutionLabelSeam (6 to 5), factLayers.register (two rows of this lane's own files fell; none rose)

## RED, AND RED AT fae59bbebc TOO (not this lane's)
- tests/lint/factLayers.walker: six rows of other files
- tests/lint/mutationCoverageManifest, the total: tests/data/crisisServices, tests/data/goodsTable, tests/generators/people/crisisWants, tests/generators/pricesStored, tests/lint/priceLines.walker have no row
- of 373 test files that name what this lane changed, red there with the same cases: tests/build/engineChunkLazy (2), tests/domain/composeStateProse (1), tests/lint/observedShapeReaders.walker (6), tests/lint/sovereigntyLightingContract.walker (2), tests/property/dossierProseManifest (3), tests/security/servedFormerNames.pglite (1), tests/store/pairSave (1)
- in observedShapeReaders this lane's own new files add rows that wait for the chair's re-freeze, as the first part's did

## RED BY THIS LANE, LEFT RED ON PURPOSE
- tests/security/editPageSharing (3 cases): they count every call to the server after a press of "Share" or "Update shared page"; the Chronicle's own line is now one more. The file is on a guarded path and names nothing of the first part's storage, so it was not written. See FOR THE CHAIR

## FOR THE CHAIR
- tests/security/editPageSharing: in the three red cases, count the calls whose name is not `add_settlement_change`. The promise held stays whole: the press opens nothing
- supabase/functions/_shared/engineBundle.js is older than the function that imports it (four names missing), so e2e/support/engineServer.mjs does not start and no browser case that forges through it runs until the bundle is built again

## FOR VERSIONS
- src/lib/saves.js, two uses of carryChangeLog (the import and the one call): please take them out; src/domain/changeLog/carryChangeLog.js answers with nothing until then and goes with them
- src/lib/saves.js, a deletion without a server: the key `sf_settlement_changes:<id>` of this browser goes with the settlement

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
- next: the proof over every door (tests/store/chronicleEveryDoor.*), the browser's (e2e/chronicle.spec.js), time and size, the look at three widths, the REPORT
