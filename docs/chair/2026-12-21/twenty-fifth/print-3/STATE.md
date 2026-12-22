# PRINT 3: the Foundry module and the campaign's three books (sheet 12, rows 1583 to 1627)

Lane `lane/print-3-2026-12-21`, cut from fac3d07657. Every row of the list is built. Built 45, not built 0, elsewhere 3 lines, held 2.

## THE ROWS

| rows | commit |
| --- | --- |
| 1583, 1584, 1585, 1586, 1587 (the module), 1590 to 1598 | ea6cc21342, and the types in 2ee75c023e |
| 1587 (the books), 1599 to 1627 | a4c751ac39 |
| 1588, 1589 | fb9f5b3964 (HELD), its re-aim bdd3667084 (HELD) |

Already so on the ground: 1593's "Defence" over a group of institutions.
Of 1593, "Government: Arcane Council" with "The seat: Mages" is GOVERNMENT 6's own (its lane has both lines); not built twice here.

## HELD, FOR READER 5

- fb9f5b3964, rows 1588 and 1589: the page Rumours in {name} after History, each rumour with what is so; Defence, Power ("For the DM only")
  and Outlook as the book prints them. The guarantee: the journal and every page of the module are closed to every player's account
  until the DM opens that page by their own hand. Cases: tests/foundry/moduleDmPagesClosed.test.js; a plant (a page left to take its
  journal's ownership) turned three of the four red, and is out.
- To read beside it, though its row is not held: row 1604 in a4c751ac39. The player book's last chapter now names each neighbour of the
  campaign and the tie, read from the players' record at rest.

## STOP, WAITING FOR THE CHAIR

- tests/security/dmEditDefenseCopies.test.jsx line 53 and tests/security/dmEditDefenseCopyByName.test.jsx line 57 find the module's page
  by its old name, "Defense & Security" (row 1590). Proposed: the name looked up becomes "Defence", nothing else. Sent; not touched.

## ELSEWHERE (not mine to write)

- src/pdf/lib/headlines.js, npcsHeadline (row 1587): the printed dossier's line over the people reads the stored calling. The module
  hands that line the callings as printed; the book's section must do the same.
- src/pdf/sections/WhoRunsThisTown.jsx: its place and rank words are not exported, so the module repeats five of them.
- src/pdf/sections/IdentityDailyLife.jsx, dailyLifeLinesOf: not exported; the module reads the same domain function, slot by slot.

## AT THE JOIN

- src/foundry/journalPages.js meets NEW WORDS 6, 7, 8 and 15 and GOVERNMENT 6. My rows' words stand; keep from theirs what mine do not
  name: the names' printers (terrain, crisis, tension, event kinds, food word), statusCase on Safety and the posture, "Outlook" for
  "Viability", "Arrival scene", "Usual in a {size}, missing here", "Early trial", "How it survived", "Past events", the Guidance page's
  own headings, the Government, The seat and Ruler rows of Power, openSettlement and foldSeat in generateFoundryModule.js (keep my
  dmView: true beside them).
- src/lib/relationshipGraph.js: "Defensibility" is "Defence" (row 1600); the Library's cards and the panel of neighbours follow.

## FOR STRIKING

- Rows 1588, 1589: a page of the module stated no ownership (it took its journal's); now each states "none". Opening the journal to the
  players opens no page; the DM opens each page they want read.
- Row 1596: "first of" a power the record's roster does not hold is not named.
- Row 1598: the state "Partial" and "Failed this year" as the page says them.
- Row 1624: the frame round the drawing of ties left with the boxes; the cover's gold border stands.
- Rows 1609, 1614, 1615 keep their capitals as the sheet has them; "CULTURES", "NAME" and "LEGEND" beside them are as they were.

## TESTS RE-AIMED (the owner's signing of 19:28:49 UTC on 2026-12-20)

- The module's page and part names, old to new, one for one (row 1590, 1593): the files under tests/ in ea6cc21342.
- npcCardStanding, npcCardStandingServed: "First of:" to the one line "Standing:" (row 1596); "no Influence" to "no influence band"
  (row 1593 prints the figure under that word).
- resourceChainsLikeTheTab, tailDisplayCivic3V2, journalPrintsTheTabsLeaf: the table's cells to the entry's lines (row 1598).
- pdfParityFixes: "Prominent relationship" to "NPC relationships" and its one line (row 1583). restoredSubsections, leftPdfReadsTheTabs,
  foundryManifest, houseNamesJournalBatch: a person's page by the name alone (row 1591).
- realmExportFaithSeam: two headings lose their capitals (row 1624). renderedFontEmbedding: the made campaign's settlements are tied, so
  that its book holds the page of ties (row 1599); the count asked for is the same. wordsBuildC: row F6's sentence is row 1605's.
- houseDescReader.walker: a row for the module's page Defence, the owner's audience twice (bdd3667084).

## STORED PAGES, FOR THE CHAIR (left alone)

- tests/ui/safetyReaderBytes.test.jsx is red on this lane (3300 lines). Of the module's lines there mine moved: every page
  name, Defence, Power, Outlook, Services, Daily life, Resources and Relationships moved.

## RED, NOT SORTED

- tests/foundry/foundryWorldModule.test.js, still renders the public settlement. tests/foundry/journalMarksCrisisRows.test.js, two
  income shares and two KEEP rows (the figures). tests/foundry/journalPrintsTheTabsLeaf.test.js, KEEP r2r-city-16.
- tests/pdf: journalForceNoProvenance (KEEP), quartersNotPrinted (the PDF's chapter name), tailExportsPdf3Batch3 (08499, twice: the PDF's
  chapter name), chainStateThreeSurfaces, pdfCureChainVenture, restoredSubsections (X-40), tradeListsThreeSurfaces.
- tests/components: bar3ServicesRows (REWORDED), officeOneWord127 (two), tailCrisisK26 (r2s-occupied-city-33), tonightSeatSecret (134).
- tests/copy: sectionLabelsBritish (the PDF), voiceMechanics (E2). tests/data/w2FixData12Rows (#116).
- tests/domain/display/goodNamesPrinted (e). tests/lint: institutionLabelSeam.census, chainPrintSites (two; the module's pages
  read a chain's name on 4 lines where the row allows 3; 5 before my change), finalLinesPrintGate (ARM 3b). tests/security/playerFilesAtRest (f), src/domain/briefs/composers.js.

## SEEN

- A trade partner's line on the drawing of ties is green (src/domain/display/relationshipColors.js, one palette for the whole site).
- In the world book a long line of State of the Realm is not wrapped.

## PICTURES (the new pages alone), in `pictures/`

module-services.png, module-relationships.png (1280, the made page's own markup in a plain browser); campaign-pages-4-5.png and
campaign-pages-6-7.png (two spreads of the campaign's PDF).

## RESUME PLAN

1. The chair's word on the two cases under tests/security; then one commit, HELD, two names.
2. Nothing else is open.
