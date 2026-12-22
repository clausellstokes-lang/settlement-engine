# PRINT 1: STATE

Cut from fac3d07657 (lane/lists-3-2026-12-22). Lane: lane/print-1-2026-12-21. Rows 1450 to 1501 and 1508 to 1531 of sheet 12.

## ROWS AND COMMITS

| row | commit |
| --- | --- |
| 1450, 1451, 1453, 1454, 1455, 1463, 1464, 1485, 1486, 1487, 1496, 1497 | fc5fc8beff |
| 1452 | f5d2b188d5 (the page, the print), fc5fc8beff (the module) |
| 1456, 1457, 1461 | 2015dd0d03 (the print), fc5fc8beff (the module); 1461 in the books f5d2b188d5 |
| 1458 HELD | 5d7ad411f2 (the print), e921dcc1c3 (the module) |
| 1459 | 67d6b07b96 (the dossier), f5d2b188d5 (the books) |
| 1460 | 2015dd0d03 (the cover), f5d2b188d5 (the books) |
| 1462 | 67d6b07b96 (the print), fc5fc8beff (the module) |
| 1465 | already so (LISTS 3) |
| 1466, 1467, 1470, 1475 | 2015dd0d03; each chapter's share in 044b2f4a1f and f5d2b188d5 |
| 1468, 1469, 1472, 1473, 1474 | 67d6b07b96 (the shared parts); the shares in 044b2f4a1f, f5d2b188d5, fc5fc8beff |
| 1471 | 67d6b07b96, 0ff4fdb377 (Overview), 044b2f4a1f, f5d2b188d5, 18cf9c156b |
| 1476 | 2015dd0d03, f5d2b188d5 |
| 1477, 1478, 1498 | 67d6b07b96 |
| 1479 to 1484, 1489 to 1495, 1499, 1500 | 2015dd0d03 (1483 also e8d7a5bef4) |
| 1488 HELD | 5f82867a05 (the print), e921dcc1c3 (the module) |
| 1501 | f5d2b188d5 (the print), fc5fc8beff (the module) |
| 1508 HELD | 70afe2a1b9 |
| 1509 to 1512 | f5d2b188d5 (1511's line becomes a label over the entries in 70afe2a1b9) |
| 1513 to 1518, 1520 to 1531 | 044b2f4a1f (1529 in the module fc5fc8beff) |
| 1519 | 044b2f4a1f, its form alone: see NOT BUILT |

## HELD, for READER 5

- 5d7ad411f2 and e921dcc1c3 (1458): only a narrated copy prints the passages; a reader's record holds none, so its print holds none.
- 5f82867a05 and e921dcc1c3 (1488): a record without the scene prints neither the scene nor its heading.
- 70afe2a1b9 (1508): a copy whose crime is hidden prints no structure, kind, house or power of it.
- The module has no players' part of its own. One particular went to the chair by message.

## NOT BUILT

- 1519, the words "Diversified: income from many sources": they stand on lane/new-words-7 (`labelBands.js`). Answer: they come with that lane at the join; the place for them is built.
- 1516, "Jewellers' guild": the house's printed name stands on the same lane (`printedNames.js`). Answer: the same.
- 1471, `PlotHooks.jsx`: a heading alone at a page's foot, and the last card squeezed over the foot's line. Answer, for the file's holder: `wrap={false}` on each row of `HookGrid`, and `minPresenceAhead` on each group's head with the head a child of the page itself. Tried: it cures both.
- 1468, 1471, 1472 to 1474 inside the files left to PRINT 2 and PRINT 3: the shared parts reach them; their own boxes and typed capitals (DAILY LIFE, IDENTITY, SECRETS and the like) are theirs.

## FOR STRIKING

- 1453: the row gives three wordings; the other stored reasons take the plural by number alone (`crisisPage.js :: STAKE_REASONS_MANY`).
- 1450: the rule of the article reaches the realm's lines on powers (`factionCompetition.js`), so news written from now on reads "the Grain Holders are".
- 1497: with one crisis the first line keeps the crisis's own capitals ("Under Siege."); the row gives the form for two.
- 1515: the figures "Surplus", "% of need" and "imports cover" left with the old block; the page's account has none.
- 1522: a chain's EXPORT mark is gone; the page has none.
- "Active military status" keeps its word with one capital; the page says "Military status".

## AT THE JOIN

- The head line (number, name, slanted words) of PowerStructure, NotableNPCs, NPCQuickRef, Institutions, Relationships, PlotHooks, IdentityDailyLife, HistoryFounding, ViabilityAssessment, AIAppendix, FaithWar; the violet of History, Outlook and Relationships; one line of NotableNPCs (1456); NPCQuickRef's line naming a chapter. By the chair's word of 06:06. Nothing else there.
- A chapter takes `chapter={chapter}` in place of its fixed number; a new chapter goes into the one list in `SettlementPDF.jsx`.
- `terrainPrinted.js` is the file of lane new-words-6, unchanged. Lane new-words-8 has the same function in `printedNames.js`.
- `foodSentenceOf` moved from `economicsView.js` to `src/domain/display/foodAccountShown.js`; lane new-words-7 changed it in its old place.
- `Overview.jsx`, `Cover.jsx`, `StateProse.jsx`, `DefenseSecurity.jsx`, `EconomicsTrade.jsx`, `Services.jsx`, `ResourcesProduction.jsx`, `SupplyChainFlow.jsx`, `journalPages.js`: lines of new-words 6, 7, 8 and 15 meet mine; my rows' words stand. Keep theirs in Overview: `crisisNamePrinted`, `tensionNameOf`, "against" for "vs", "tension" after an intensity.
- `powerSentenceName.js`: the governments' lane changed `pluralPowerName` there; same name and shape here.

## STORED

- None. No stored town and no stored string was changed.

## ELSEWHERE

- "Monster response (charter)": `DefenseTab.jsx`. "Unnamed settlement": `src/store/accountImportBody.js`, `src/lib/importReconciliationAdmission.js`.
- "Complexity": `IdentityDailyLife.jsx`, `journalPages.js`. "Commodities available": `ResourcesTab.jsx`.
- "Needs reevaluation": `customSupplyChainPresentation.js`. "No recorded imports.": `tradeListDisplay.js`. "No significant exports.": `economicsCrisisMarks.js`.
- "thorp" in print: `institutionalCatalog.js`, `heraldRegister.js`, `settlementLifecycleFirstClass.js`, `registryProse.js`.

## SEEN

- `src/pdf/lib/headlines.js :: powerHeadline` reads only the plain names as plural ("The Merchant Guilds holds the seat"); `pluralPowerName` cures it.
- "Safety: Desperate, Active Siege + Famine Conditions" inside the row Internal security, on the page and in the print.

## THE CHAIR'S RECORDINGS: LINES MOVED

- goldenViewModel: `overview.safetyBand`, `overview.arrivalScene`, the terrain's name, `exploitationEntries`, `necessityImports`, `safetyLine`, `crimeKinds`, the criminal houses' names. `defense.scoreAvg` 39 to 40 is not mine.
- safetyReaderBytes: the print's Defence, the lists of criminal houses on the page.
- dossierWordsHold: the powers' names with their article, "thorpe", the three headings of Tonight, the module's marks, the criminal houses' names.

## TESTS RE-AIMED (the owner's signing of 19:28:49 UTC on 2026-12-20)

- With their rows' commits: each pin of an old word to the row's word; the commit's own diff lists them.
- Alone: ffb27837c7 (the printed day, the marks), 351cce1987 (what a maker's words reach: a house's raw kind, row 1500), 81ac454cae (colour budget 840 to 803, drawn runs 17 to 14, numerals 158 to 155, a good's print sites), 61a834120d (the Overview's old lines).
- Floors lowered, by what a row took away: `pdf2ReadsTheTabs` 6 to 3 (each chain prints once, 1530); `chartProportionCensus` 19 to 14 and 12 to 7 (1489, 1501, 1515).

## RED, NOT SORTED

No run was made on the base. These do not read a line I changed, by their own messages:

- tests/pdf: chainStateThreeSurfaces ("Magically Sustained"), legitimacyChips ("Defence"), liveWorld ("Faith & War"), journalForceNoProvenance, restoredSubsections (the Backs line of "Coaching inn"), pdfCureChainVenture (Inverworth), tailExportsPdf2Batch2 (E17/income).
- tests/foundry: foundryWorldModule ("The River Guild"), journalMarksCrisisRows (4 income rows), journalPrintsTheTabsLeaf (Tao Hau).
- tests/domain: crisisHooks (a lever who is a healer), summary/inlandScopePhrases.
- tests/components: overviewIdentityRow (a rule of the style sheet).
- tests/lint: proseNumerics (rows of OutputContainer, Devices, TownAddingPage, TownPersonPage), chainPrintSites (2).
- tests/architecture: layerBoundaries (4 cycles, none through a file of mine), factHomesLazy (2).
- goldenViewModel: the chair's.

The two chapter builders and the word builder ran wider lists and saw more reds, on files of other lanes and on a loaded machine (timeouts among them): the one full run sorts them. The word builder's wide run did not finish, so its rows (the powers' article and number, "thorpe") are the first to look at there: tests/domain/people, tests/domain/voices, tests/generators and tests/components that name a power or a thorp.

## RESUME PLAN

- The list is built. What is left is the join's: NOT BUILT, AT THE JOIN, the recordings, RED.
- Pictures of the new pages: `pictures/` beside this file (a town with two crises, a city): the cover with Contents, Overview, Defence, Economics.
