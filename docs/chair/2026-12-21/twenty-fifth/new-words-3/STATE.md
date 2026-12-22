# STATE: NEW WORDS 3 (sheet 2, rows 91 to 194)

Cut from 7d322e6ac9b0323df414b41bdc564c7ddb589a20 (lane/words-base-2026-12-21). Lane: lane/new-words-3-2026-12-21.

## BUILT (row, commit)

| row | commit |
|---|---|
| 91 | be6ffe21fe |
| 92 | be6ffe21fe |
| 93 | be6ffe21fe |
| 95 | be6ffe21fe |
| 96 | be6ffe21fe |
| 97 | be6ffe21fe |
| 98 | be6ffe21fe |
| 99 | be6ffe21fe |
| 100 | be6ffe21fe |
| 101 | be6ffe21fe |
| 102 | be6ffe21fe |
| 103 | be6ffe21fe |
| 104 | be6ffe21fe |
| 105 | be6ffe21fe |
| 106 | be6ffe21fe |
| 107 | be6ffe21fe |
| 108 | 8a14e4f2c5 |
| 109 | be6ffe21fe |
| 110 | be6ffe21fe |
| 111 | be6ffe21fe |
| 112 | b886fa4c9b |
| 113 | be6ffe21fe |
| 114 | be6ffe21fe |
| 115 | b3de4967dd |
| 116 | b3de4967dd |
| 117 | b3de4967dd |
| 118 | b3de4967dd |
| 119 | b3de4967dd |
| 120 | b3de4967dd |
| 121 | be6ffe21fe |
| 122 | b3de4967dd |
| 123 | b3de4967dd |
| 124 | b3de4967dd |
| 125 | b3de4967dd |
| 126 | b3de4967dd |
| 127 | b3de4967dd |
| 128 | b3de4967dd |
| 129 | b3de4967dd |
| 130 | b3de4967dd |
| 131 | b3de4967dd |
| 132 | a1eef15166 |
| 135 | b3de4967dd |
| 136 | b3de4967dd |
| 137 | b3de4967dd |
| 138 | b3de4967dd |
| 139 | b3de4967dd |
| 140 | b3de4967dd |
| 141 | b3de4967dd |
| 142 | b3de4967dd |
| 143 | 8a14e4f2c5 |
| 144 | b3de4967dd |
| 145 | b3de4967dd |
| 146 | be6ffe21fe |
| 148 | be6ffe21fe |
| 149 | be6ffe21fe |
| 150 | b3de4967dd |
| 151 | b3de4967dd |
| 152 | b3de4967dd |

Rows with no commit: 94, 133, 134, 147, 153, 154, 155, 156, 157, 158, 159, 160, 161, 162, 163, 164, 165, 166, 167, 168, 169, 170, 171, 172, 173, 174, 175, 176, 177, 178, 179, 180, 181, 182, 183, 184, 185, 186, 187, 188, 189, 190, 191, 192, 193, 194.

## HELD (a second reader reads them)

- 8a14e4f2c5 HELD rows 108, 143 (sign-in): the thumb on a card and Report at a private link open the sign-in
- a1eef15166 HELD row 132 (share): the line under a shared settlement's title, one maker for the page's head and the crawler's

## NOT BUILT

- 94: the function that feeds the full list cannot be asked for the featured ones: `list_gallery_dossiers` honours `curatedOnly` and
  has no featured filter, and its rows carry no featured mark. The server would have to take `featuredOnly` in `filters` (or
  `list_featured_dossiers` return the full list's columns). Smallest answer: `featuredOnly` in the next database change; the page then
  reads one list.
- 147: left as it stands. AB-15 point 1 leaves the row on another company's name until the owner says; it names it 144, but 144 is the
  line under "This settlement is unavailable" (built) and 147 is the name. Smallest answer: the chair says which was meant.

## ELSEWHERE (the same words on a page that is not mine)

- 104: "pop." is printed on the Compendium's sizes, src/components/compendium/CatalogTabs.jsx:60.
- 151: "Link URL" is the spoken name of the link field on the settlement's editing page, src/components/editKit/EditingPage.jsx:263.
- 99: src/components/ShareToGallery.jsx:75 keeps an older maker of tags; nothing in src mounts that file.

## STORED

- 99, 100, 109: the tags of listings already shared stay as they were stored until their maker presses "Update shared page"; the card and
  the Description print the old ones by today's words (src/components/gallery/listingWords.js), the search reads them as stored.
- 131: the phrase is printed from src/data/galleryReactionVocab.js by its key; nothing stored holds the words.

## CHOICES MADE WHERE THE ROW LEFT ROOM (FOR STRIKING)

- 92, 93: with two of the three ticks on, the one the list really shows is named (private links, then Featured, then Only yours).
- 98: five tags at most, as before; a tag of the maker's own that repeats nothing still stands after the culture.
- 101: the line left the guidance registry with its "Dismiss" (it is no whisper once nothing puts it away).
- 110: a like of one's own is told by the gold mark and the rule under its figure, no longer by a bold figure (one weight for all).
- 119: a comment posted, deleted or pinned whose list cannot be read again says "Comments did not load. Reload the page.", never that the
  press failed.
- 122: the refusals that keep their words are the plan's, the full Library's, the save limit's, "not available to import" and the sign-in's.
- 132: a size that is not known is "a settlement of 141 people"; one maker of the line for the page and the crawler
  (src/lib/sharedDossierLine.js).
- 139: the line stands upright, no longer in italics.

## TESTS RE-AIMED (the file, the row that moved it)

- Pins of sentences, each in its row's commit: doorsCuresGalleryFilters, galleryListErrorSurface, galleryPage, galleryHubPage,
  galleryCardCountWord, galleryCardVote, galleryCountWords, galleryListGuards, galleryListingForm, gallery (lib), galleryDescriptionEditor,
  galleryReportDialogLine, shareSettingsPanel, galleryReactionVocab, readersSay, galleryCommentThreads, galleryCommentsTombstone,
  galleryFixedRefusalLines, galleryDetailRestore, galleryGoneRoads, galleryReportUnfoldsInPlace, galleryVisitorGuarantee,
  makerDescriptionPaper, reportInPlace, seo, injectGalleryMeta, terrainReaderRouting.
- Counts moved by exactly what a row took out: sitemap 14 to 13, galleryHubs 14 to 13 (and 14 with the Realm open), galleryHubForm and
  galleryHubPage links 13 to 12 (145); BARE_LOADING_PIN 29 to 28 (114); guidance registry floor 11 to 10 (101); tintedCallouts 125 to 119
  (140).
- guidancePageOrigin and guidanceRegistry walk other whispers, since the Gallery's left (101).
- terrainReadSingleSource: the two heads print no terrain now, held at none (132).

## RED ON THE BASE BEFORE ANYTHING WAS TOUCHED (51 cases, unchanged by this lane unless named)

vendorPdfLazy, createFirstScreen.guards, dossierPhoneFloorAllViews, launchLock.upsells, officeOneWord127, phoneChromeFloor.census,
editorHalo, voiceMechanics, deepCraftKillList (boxShadow, rgba), docCounts, composeStateProse, terrainReaderRouting (GalleryDetail),
economyReadModelCoverage, loadingNarrationRatchet, lucideTotality, negativeAssertionAnchor, sourceCitationIntegrity, styleLaw,
terrainReadSingleSource (GalleryDetail), dossierProseManifest, playerFilesAtRest, veilMarksPerProducer, partyLinkView, powerTabSwitch.

## RESUME PLAN

1. Rows with no commit, in order: 153 to 194 (the closed doors), HELD ones in commits of their own.
2. Pictures of the looks (109 to 114, 138 to 141, 194), old beside new, under pictures/.
3. The words of each row are in second-pass/sheet-2.json on the record branch.
