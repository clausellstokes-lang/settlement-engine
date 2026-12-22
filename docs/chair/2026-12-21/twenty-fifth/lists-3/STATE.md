# LISTS 3: STATE (lane `lane/lists-3-2026-12-22`; base cb1d721e76 with 95644cd9a0 merged in, 7ddfcff6f7)

The order: `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-LISTS-3.txt` and the table `second-pass/LISTS.md`, both on the record branch.

## BUILT

- 7ddfcff6f7 the ground: four clashes settled. InstitutionLink keeps the ground's (the name opens a page, not a dialog); the adding
  page keeps both; two counts set to the measure of the merged tree (rgbaLiterals 104, raw colours 840).
- 8a784e6f99 part 20, rows 97, 98, 99, and row 126 of part 26 (one file). 4ffc338d21 part 21, rows 100, 101. 94f480cff2 part 23, row 110.
- c4ee39064d part 24, rows 111 to 113. 0eb95f32c0 part 25, rows 114, 116 to 121. c9f284c238 part 26, rows 122 to 125.
- e6fa9c47a5 part 27, rows 127 to 138, and row 195 of part 35 (the same box). b01e56e3c7 part 28, rows 139 to 150.

Every heading is sorted by what it prints, so a heading that a words lane renames finds its new place by itself.

## NOT BUILT, AND WHY

- Rows 109 and 115: they stand on lane/new-words-5; joined, `tests/ui/compendiumGrammar.test.jsx` "has an index by class" reads the eleven
  groups A to Z, and the Stress case reads the fifteen A to Z; `tests/design/compendiumSearchWords.test.jsx` reads the first of
  Adventuring.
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
servicesBillProves (h) 119 for 121, compendiumGrammar "has an index by class" (Defence).
Red from the meeting of the two lanes on the adding page, in LISTS 1's file, left to LISTS 1: townPagesYesNo "presses made faster" and
townLeaveInPlace Q22 (the pop-up that asked and the button "Add" are both gone), noFoldOnASettlementsPage (a house's card is a page now).

## FOR STRIKING

1. Row 114: the heading "Reading a settlement" (U19-r044) is gone with the sort: over one run of parts it has nothing to head.
2. Row 97: "How it works" holds one tile on the open site, so it now stands alone in the first row, and "A to Z" alone in the last.

## RE-AIMED (order alone, the same assertion)

- tests/ui/compendiumGrammar.test.jsx: every order of parts 20, 21, 23 to 26; the size page's sha (length 2,135 stood on the ground, red);
  the A to Z's counts under a search 24, 42, 6, 109 to 26, 36, 7, 117 (a letter is kept whole, and "The" is no letter any more).
- tests/ui/compendiumPanel.smoke.test.jsx: the tiles' order. tests/design/compendiumSearchWords.test.jsx: the first entry, "Ale house".

- Part 27: doorsCuresGalleryFilters, galleryFilterNames.census, readersSay (its third pick by its name). New: tests/ui/listsGalleryOrder, tests/ui/listsLibraryOrder.

## AT THE JOIN

- Part 27 meets lane/new-words-3 and part 28 lane/new-words-10: their words, this lane's order. In GallerySidebar.jsx the row "With a cover image"
  sorts itself. In LibraryToolbar.jsx new-words-10 drops "Pending edits" and "In crisis"; what is left stands At war, Has deity, Has neighbours,
  Needs attention. In AccountDataPrivacySection.jsx its `namedSkips` takes the place of `customContentSkipped` inside the one sorted list.

## RESUME PLAN

1. Next: 31, 32 with W1 to W3 at the print; 29, 30, 37, 33; then 34, 35, 36, 38.
2. Two pictures for the owner, old above new at 1280: one catalogue page of the Compendium, one shelf of the Library.
3. One line to the chair with the tip when the list is done.
