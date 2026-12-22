# LISTS 3: STATE (lane `lane/lists-3-2026-12-22`; base cb1d721e76 with 95644cd9a0 merged in, 7ddfcff6f7)

The order: `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-LISTS-3.txt` and the table `second-pass/LISTS.md`, both on the record branch.

## BUILT

- 7ddfcff6f7 the ground: four clashes settled. InstitutionLink keeps the ground's (the name opens a page, not a dialog); the adding
  page keeps both; two counts set to the measure of the merged tree (rgbaLiterals 104, raw colours 840).
- 8a784e6f99 part 20, rows 97, 98, 99, and row 126 of part 26 (one file). 4ffc338d21 part 21, rows 100, 101. 94f480cff2 part 23, row 110.
- c4ee39064d part 24, rows 111 to 113. 0eb95f32c0 part 25, rows 114, 116 to 121. c9f284c238 part 26, rows 122 to 125.
- e6fa9c47a5 part 27, rows 127 to 138, and row 195 of part 35 (the same box). b01e56e3c7 part 28, rows 139 to 150.
- 6683048c09 part 31, rows 164 to 173 and 211 to 217, with W1, W2, W3 (and W4 in the print). 50f12f13e7 part 32, rows 174, 175, 218.
- afc52aedbd HELD (account and price pages; order alone, no word) part 29, rows 151 to 154, 156 to 160. 037843aaee part 30, rows 161 to 163.
- 0bd168c3f0 part 37, rows 209, 210. be5128bef6 part 33, row 176. 53a29d4585 part 34, rows 177 to 181 and 183 to 193.
- 2e21d6c740 HELD (what is shared; order alone, no word) part 35, rows 194, 196 to 200. 8b67e3326d part 36, rows 201 to 208.
  448b24c8da part 38, row 219. 3c8c56e8ae the re-aim of the foot of the page (part 29).
- Pictures, old above new at 1280, in `lists-3/pictures/`: the Compendium's Magic and religion page; a Library shelf sorted by Name.

Every heading is sorted by what it prints, so a heading that a words lane renames finds its new place by itself.

## NOT BUILT, AND WHY

- Rows 109 and 115: they stand on lane/new-words-5; joined, `tests/ui/compendiumGrammar.test.jsx` "has an index by class" reads the eleven
  groups A to Z, and the Stress case reads the fifteen A to Z; `tests/design/compendiumSearchWords.test.jsx` reads the first of
  Adventuring.
- ROW 155, the security questions: both boxes are drawn in `src/components/auth/SecurityQuestionsFields.jsx`, a guarded path. The smallest
  answer: lines 28 and 35 read `orderByName(SECURITY_QUESTIONS, (q) => q.text)`. Asked of the chair at 04:2x UTC on 2026-12-22.
- ROW 198, one list of it: the channels of a shared campaign keep their stored order. `tests/security/campaignPanelPrintsNoSaveId.test.jsx`,
  the PLANTED case, pins that order (a STOP: green on the ground, red with the sort; the sort is taken out again). The smallest answer: the
  chair lets its line 206 read military protection, trade route, war front, and `channels` in CampaignStatePanel.jsx goes through
  `orderByName(channels, (c) => channelTitle(c, held))`. The sieges, the trade wars and the settlements of row 198 are sorted.
- ROW 182, the Realm's economics: Inbound and Outbound stand A to Z already; when row 583's words land they read Exports, Imports.
- ROW 185, the map's lens commands in the palette: they are drawn only after typing, and row 152's order sorts them already.
- PART 22, THE POWERS PAGE, left to the builders of the governments (the seat's point 3 C). Its rows as they stand
  (src/components/compendium/CatalogTabs.jsx, PowerTab_ and POWER_LISTS; tests in tests/ui/compendiumGrammar.test.jsx "the Powers section"):
  - 102: the parts and "Jump to" A to Z: Archetypes, Crime and the hall, How corruption moves, Kinds of power, Priorities, Public
    legitimacy, Stability, When priorities combine; last what wears "Under development" (How power changes hands). One sorted list for
    the index and the page, orderByName by heading.
  - 103: the row of category buttons leaves by U18-r038; if it stays: All, then A to Z.
  - 104: the archetypes under each category (30): two lists, each A to Z by name, orderByName(rows, name).
  - 105: Kinds of power A to Z, Other last. 106: Governance stability A to Z by the word printed.
  - 107: How power changes hands A to Z: Appointment, Conquest, Coup, Election, Succession.
  - 108: How corruption moves A to Z: Fear, Forbidden patron, Greed, Hunger for status.

## RED, AND WHY

Red on cb1d721e76 already: institutionLabelSeam.census (TownPersonPage), dossierWordsHold, institutionPageInPlace (the Power tab's guild),
servicesBillProves (h) 119 for 121, compendiumGrammar "has an index by class" (Defence). In the print and beside it: chainStateThreeSurfaces "chip words", quartersNotPrinted "the walk",
goldenViewModel, liveWorld, legitimacyChips, pdfCureChainVenture, recordBatteryReceiptOnly, restoredSubsections (Backs), tailExportsPdf2Batch2,
tailExportsPdf3Batch3, tradeListsThreeSurfaces, foundryWorldModule, journalMarksCrisisRows, journalPrintsTheTabsLeaf, pricingPageBands "tier-row",
campaignFolderAdvanceInterval, lucideTotality, createFirstScreen.guards (idle; a refusal raised), dossierLabelCase,
launchLock.upsells, layeredConfigurationPanel, placeInRegionCard, chooserTotality, SteadingsSection, libraryLivingSurface, neighbourMirrorLine, engineAbsentContentSample (the launch teaser, twice); under tests/security veilMarksPerProducer C1 (the producer census) and playerFilesAtRest "(f)" (it names src/domain/briefs/composers.js).
Red from the meeting of the two lanes on the adding page, in LISTS 1's file, left to LISTS 1: townPagesYesNo "presses made faster" and
townLeaveInPlace Q22 (the pop-up that asked and the button "Add" are both gone), noFoldOnASettlementsPage (a house's card is a page now).

## FOR STRIKING

1. Row 114: the heading "Reading a settlement" (U19-r044) is gone with the sort: over one run of parts it has nothing to head.
2. Row 97: "How it works" holds one tile on the open site, so it now stands alone in the first row, and "A to Z" alone in the last.
3. W1: "Transportation" to "Transport", "Healing" to "Healing and faith", "Legal & Financial" to "Civic and financial", "Food & Drink",
   "Goods & Crafts", "Magical Services", "Criminal Services" with "and" and small letters, wherever servicesDisplay.js is printed; the module
   says the same words (it said "Equipment", "Legal"). The stored words of the maker's own services do not move (row 205, at the print).
4. Row 167: the drawn flow of the chains stands by need A to Z, no longer the worst need first, as the Economics page.
5. Row 175: "By size" shows the same five sizes as before, now from Thorpe up.
6. Row 202: the read-only list of the maker's content is one run A to Z with no heading over each kind (a heading would be a new word).
7. Row 204: the list of samples is no longer cut at 60, so that no name is missing from its place.
8. Row 205: the chooser prints "Food and drink", "Raw materials", "Processed food"; the stored words do not move, and the tag on a saved
   item still prints the stored word.
9. Row 206: a field that is a scale keeps its steps; every other field has its neutral choice first, then A to Z.

## RE-AIMED (order alone, the same assertion)

- tests/ui/compendiumGrammar.test.jsx: every order of parts 20, 21, 23 to 26; the size page's sha (length 2,135 stood on the ground, red);
  the A to Z's counts under a search 24, 42, 6, 109 to 26, 36, 7, 117 (a letter is kept whole, and "The" is no letter any more).
- tests/ui/compendiumPanel.smoke.test.jsx: the tiles' order. tests/design/compendiumSearchWords.test.jsx: the first entry, "Ale house".

- Part 27: doorsCuresGalleryFilters, galleryFilterNames.census, readersSay (its third pick by its name). New: tests/ui/listsGalleryOrder, tests/ui/listsLibraryOrder.
- Part 31: labelLadderParity (the retired word is "Transportation" now), resourceChainsLikeTheTab, seamPdfReadsTheTabs, sections.smoke,
  threatAssessmentTwoSurfaces (rows found by the printed threat), economicsTabFlow, servicesTabHeader, serviceCategoryIcons, and the helper
  pageLaws/law8.mjs (the words of W1). supplyChainFlowCollation: its two cases read A to Z where one read the worst first.
- Part 32: chainStateThreeSurfaces, tradePillWordEverySurface, journalChainNames, journalChainStateIsTheCards, journalForcesNoProvenance.
- Part 29: accountSecuritySection (Google by its name). navFlowArrows (the foot of the page).
  New: tests/pdf/listsPrintOrder, tests/ui/listsAccountOrder.
- Part 37: RegenerationDeltaCard, regenerationDeltaBrokenNames. New: tests/ui/listsChangeCardOrder. Parts 34 to 36, new: tests/ui/listsClosedDoorsOrder.
- Part 35: accountShareTakeDown (its exact imports, with lookOrder.js), galleryTabsSwitch (Settlements, Campaigns, Maps). Part 36:
  customContentEditorManifest (the drawn order, and the contract's values still whole), contentSampleReceipt ("affects, severity").

## AT THE JOIN

- Part 31 meets lanes new-words-5, 6, 7, 8, 12, 15 line by line. The words of W1 and W2 here stand over 5's and 6's ("and" for "&"); where 7 prints
  a need through `printedName`, `printedGroupingOf` stands. Sort by what the joined line prints.

- Part 27 meets lane/new-words-3 and part 28 lane/new-words-10: their words, this lane's order. In GallerySidebar.jsx the row "With a cover image"
  sorts itself. In LibraryToolbar.jsx new-words-10 drops "Pending edits" and "In crisis"; what is left stands At war, Has deity, Has neighbours,
  Needs attention. In AccountDataPrivacySection.jsx its `namedSkips` takes the place of `customContentSkipped` inside the one sorted list.

## RESUME PLAN

1. The list is done: parts 20 to 38 with W1, W2, W3, but for part 22 and rows 109, 115, 155, 182 (NOT BUILT, above).
2. Two wait on the chair's word: row 155 (a guarded path) and the channels of row 198 (a case under tests/security). Parts 29 and 35 are HELD for the chair and a second reader.
