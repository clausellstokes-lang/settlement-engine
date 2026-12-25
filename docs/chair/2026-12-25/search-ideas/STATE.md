# SEARCH IDEAS: every search finds a thing by its name, by another word for it, and by an idea that belongs to it

Lane: lane/search-ideas-2026-12-25, cut from lane/site-search-2026-12-25 at 73d33cb0, with lane/search-words-2026-12-25 merged at b364d04b
(its newest commit when this lane ended). Not on master; nothing here is deployed; migration 269 is applied nowhere.

## THE AIM AND WHAT WAS REACHED
Asked of the 259 questions kept back unseen until the end, over all nine lists (1,041 answers owed). "Before" is the lane this one was cut from.

| of a hundred | before | now | the aim |
|---|---|---|---|
| a right answer in the first three | 23.2 | 75.1 | 95 |
| a right answer first | 20.2 | 65.1 | |
| nothing, though the thing is there | 67.3 | 10.2 | |
| a wrong answer first | 12.5 | 24.7 | 3 at most |
| the same, questions by an idea alone (650 owed): in the first three | 7.8 | 70.5 | |
| related rows a blind judge calls sensible (200 questions, 788 rows) | none shown | 82.1 | 90 |

NEITHER AIM IS MET. A wrong answer comes first more often than before because two questions in three found nothing at all before.
By list, right in the first three, kept back, before and now: /search 32.4 to 76.6; Compendium 10.2 to 78.0; Create's institutions 22.1 to 80.3,
its services 22.0 to 80.5, its exports 22.6 to 61.3; adding an institution 38.5 to 78.7, a good 32.5 to 66.3; Library 2.5 to 60.0; Gallery 9.3 to 67.3.
- The kept questions were asked once, after everything was frozen. ONE change came after: in the Library a size in a longer question no longer
  lists five settlements of that size. The table gives the figures after it; before it they were 75.3, 65.1, 9.9 and 25.0, and 81.2 for the
  related rows (80.1 on the kept questions alone, 81.6 after the change).
- The answer key was written by helpers who saw the lists and no code, before the first run, and its checksums were held to the end. They and the
  judges of "Related" disagree at times (river cities for "toll bridge": right to the key, senseless to a judge), so 95 and 90 pull apart: more
  rows under "Related" raise the first and lower the second. The setting stands where both were last good together.
- Three rounds of blind judges read 381 of the open questions on earlier settings: 44, then 61, then 70 of a hundred rows made sense. What raised it: every link of the
  table of themes was read again and a quarter struck (4,624 of 18,771); one word of a longer phrase opens no theme; a list with four answers or
  more offers nothing beside them; an everyday word is no slip of another.
- The Gallery's figures come from a stand-in for the database (tests/fixtures/searchIdeas/galleryAsDatabase.js) that a test holds to migration
  269 itself. Until 269 is applied the Gallery answers as today: it ignores the two new keys.
- The dossier's own proof (search-words/proof.sh --seed last-look --turn 7) is number for number as before: 33,687 right, 286 nothing, 329 wrong first.
- tests/property/espionageRiderDormancyFence.test.js: its number did not move.

## WHAT STANDS
- One list search for every search but the dossier's own: src/domain/search/searchList.js. It asks the dossier's matcher and table (searchTable.js
  holds the table's readers, moved whole out of dossierSearch.js), the words for what only lists hold (searchListWords.js), the slips
  (searchSlips.js) and the themes (searchIdeas.js, searchThemes.js, themes/: 2,367 rows). No table is copied; COMPENDIUM_WORDS is gone; SITE_WORDS
  stays in siteWords.js and grew.
- THE ORDER: the very name; a whole word of it; another word, or the beginning of a word still being typed; a word of its text; and apart, under
  "Related", at most five that only belong to the words. On /search the best group stands first and Enter opens the first line.
- Asked by: /search; the Compendium's front field, each section's own field and the A to Z; Create's three lists; the adding pages; the Library
  (names, sizes, trade route, people, powers, and now the crisis); the Gallery (searchGalleryWords.js, lib/gallerySearchWords.js, migration 269).
- NOTHING TYPED LEAVES THE BROWSER but in the Gallery: its request holds the typed words and at most twelve plain words of at most 40 characters,
  inside `filters`. Held in the browser by e2e/search-ideas.spec.js and e2e/site-search.spec.js, which read every request.
- HELD ROWS are found by their name as typed and by nothing else, and their name leads to nothing else. What a switch hides is found by no word.
- The table of themes is a file of its own (480 KB, some 160 KB sent), fetched when a search is first used; nothing of it is in first paint.

## DECISIONS THAT CAN BE VETOED
1. "Related" rows are not counted as matches in Create, and "Force shown", "Clear shown" and "Exclude shown" do not touch them.
2. A part of Create that holds only related rows says "Related" where it says "3 matches" else. In the Compendium's Institutions no "0 results" is said over them.
3. With four direct answers or more nothing is offered under "Related".
4. One letter asks nothing in any search; in Create it filtered before. A settlement called by one letter or sign is still found in the Library.
5. A word nothing knows is left out of a longer question instead of emptying the list.
6. In the Library, under "Recent", the best match stands first while words are typed; an order a reader chose stays as chosen. A power more than a
   third of the shelf has ("Religion") is found by its own word alone, or "church" would list the whole shelf.
7. The Gallery's list of maps is left as it is (its tab is hidden today). A trade route is found there through a tag only: a card holds none.
8. The search of the Compendium by strings (2026-11-10) is overtaken; one line says so where the old rule stood.

## WHAT IS STILL WRONG, AND KNOWN
1. The two aims above.
2. The Library's related rows are the weakest: 58 of a hundred sensible on the kept questions, against 85 for every other list.
3. The Compendium's Institutions page takes about 0.3 s for the first filtering of its 282 open rows, as before this lane (measured on both builds); the later
   letters take 5 to 60 ms. /search and the Compendium's front take 9 to 14 ms a key (median), 27 at the 95th of a hundred, and once about 0.15 s
   when the table of themes arrives. The aim was 100 ms at the first letter and 50 after. Create and the Library were timed outside a browser alone.
4. In the Gallery "o'brien" typed with a straight mark does not find a name written with a curled one.
5. "change money" puts Pricing before the Money changers on /search.
6. /search lists a reader's off-stage settlement (a phantom) by its name, which the Library hides; older than this lane. The cure is one line in
   siteIndex.js :: settlementPlaces (`isPhantomSave`), but tests/domain/phantoms.test.js (A12) and tests/store/phantomPromotion.test.js (C7) name
   the only files that may read it, so a fifth reader is the chair's to grant.
7. The adding pages have unit tests and no browser case of their own.
8. No finding of the second reader on /search came while this lane was open; none is taken in.

## RED, AND WHY
Mine: `node scripts/check-migration-head.mjs` says the numbering has gaps at 267 and 268. Those numbers belong to other lanes; it is green once they are joined.
Red at the start commit too, by the same names (run there in a second worktree), and not touched:
- tests/components: sectionSearch (3: its pin says 874 services and 265 menus, the catalogue holds 875 and 266), settlementsPanelLibraryLoad,
  silentRefusalSurfaces (3), bar3ServicesRows, crisisStoppedRows, doorSites.walker, foundingWorlds, freshSaveSharingPage
- tests/ui: homeLanding, newCampaignSwitch, pressesCountedDossier, safetyReaderBytes, suggestionTallyTownPages, dossier.smoke, dossierWordsHold
- tests/lint: economyReadModelCoverage, houseDescReader, institutionLabelSeam, nameListColumns, governmentNeverAPower, oneList, ruinFilterRoster,
  observedShapeReaders, writerReach
- tests/copy/wordsBuildC.pins (V7), tests/data/sampleSettlements, tests/design/organicHousesTowns, tests/domain/titleKeyDoor127, bar6PowersCards,
  display/houseNameCallers.scan, tests/security/houseDescEyeClosed and houseDescReadCensus, tests/store/generateStrayConfigSeed and sampleForkPriorities
- tests/build: the engine files (the committed engine bundle is older than src), generationWorkerLazy (the worker is byte for byte the start
  commit's), landingChronicleTagCategory, landingFixtureFreshness
The whole suite was not run, by the order; more than 400 files were, by name.

## TESTS SET TO THE NEW TRUTH (the reason stands in each)
sectionSearch, compendiumGrammar, compendiumInstitutionSearch, compendiumSecondPass, compendiumPanel.smoke, compendiumSearchOffersWhatStands,
compendiumSearchExamples, compendiumOneList, siteSearchProof, siteSearchIndex, siteSearchMatch, searchLetters, nameMarkPrinted, goodNamesPrinted,
galleryListGuards, worldPulseFateTotality, layeredConfigurationPanel and silentRefusalSurfaces (their stand-ins), e2e/create-search-echo, e2e/site-search.

## EVERY NEW WORD A READER SEES
One word, `Related` (src/copy/searchPage.js :: RELATED_WORD). It stands:
1. on /search, over the related lines of a group
2. in the Compendium, in the list under the front page's field
3. in the Compendium, at the end of a section's page and of the A to Z, while words are typed
4. in Create's Builder mode, in a part of "Institutions, services and trade", over its related rows
5. in Create's Builder mode, at the right of such a part's own line, where it holds related rows alone (a screen reader hears it with the counts)
6. on the pages that add an institution, a service or a good, over the related rows
7. in the Library, over the related settlements
8. in the Gallery, over the related settlements (once migration 269 is applied)

## HOW TO RUN IT AGAIN
- The proof with its floors: `SEARCH_PROOF_OUT=/tmp/sums.json npx vitest run tests/lib/searchIdeasProof.test.js` (the file then holds the figures; the 775
  questions stand in tests/fixtures/searchIdeas/questions.json, `kept` marks those kept back).
- The unit tests: tests/domain/search, tests/components/createSearchIdeas and librarySearchIdeas, tests/lib/siteSearch*, tests/security/gallerySearchIdeas.pglite.
- The browser: e2e/search-ideas.spec.js, e2e/site-search.spec.js, e2e/create-search-echo.spec.js.
- The dossier's: `sh docs/chair/2026-12-25/search-words/proof.sh --seed last-look --turn 7`.
