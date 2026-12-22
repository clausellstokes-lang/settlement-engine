# NEW WORDS 5: state (sheet 5, rows 369 to 451)

Cut from `lane/words-base-2026-12-21` at 7d322e6ac9.

## Built

| rows | commit |
|---|---|
| 369 to 399, 402 to 422, 425, 426, 428 to 431, 433, 436 to 445, 449 to 451 | 9a19e65108, 90b6242158 |
| 446 to 448 (HELD) | e6aeacb99c |
| 432 (HELD) | f7d1581087 |
| 427 (HELD) | 344fb7b0dc |
| 434, 435 (HELD) | c20cae952b |
| earlier house names (HELD) | e9d78195c1 |
| 392, the security pin (HELD) | b3a42cb74b |
| 450, two pins | ab0e3b7093 |
| cures the pins found: 376, 388 to 393, 399, 415, 422 (HELD) | 7a194387fd |
| 376, one count | e4d7c0861a |
| pins of the words | a04d57eafd |
| 376, "Labor hire" (HELD) | 821b02471a |

## HELD (a second reader)
- e6aeacb99c rows 446 to 448
- f7d1581087 row 432
- 344fb7b0dc row 427
- c20cae952b rows 434, 435
- e9d78195c1, b3a42cb74b, 7a194387fd, 821b02471a

## NOT BUILT
- 401, 423, 424: order and layout of the adding pages, left to their builder (the chair, 02:37 UTC).
- 400, the adding page only: the same. Built on the Compendium and the page that forges.

## FOR STRIKING (old beside new)
- 385: "Always appears at its size." / "Stands in almost every settlement of its size." (the chair's words).
- 374: with one person the line ends "1 NPC" (the row writes "NPCs").
- 375 with 381: where an institution asks a number of its own the line reads "For a town: 300 people or more."
- 380: the line shows when the typed words are a held name, or its first four letters or more; "Nothing found" is not shown with it.
- 408: the goods left off are listed in `src/domain/townEdit/goodsListed.js` (62). Left ON though nothing works them from the
  land: Honey and beeswax, Foraged goods, Broadsheets, Illuminated manuscripts, Contraband goods, Forged documents.
- 439: the person page's choices take the serif face of the other pages, their ground standing out to the left.

## ELSEWHERE (the Rumours page, `lane/rumours-edit-2026-12-21`, not on this base)
- `TownRumoursPage.jsx` (its ConfirmDialog) asks "Leave this edit?" in a pop-up (row 450's form elsewhere): ask it in the bookmark.
- Rows 369, 370: the shared lines carry by themselves when joined.
- `TownRumoursPage.jsx` also prints "Nothing found." (row 384 names institutions and trade goods only).

## STORED
- words typed earlier under Presentation stay in the record (`presentation.impression`), and no page shows them now, the
  edit page included (row 434)

## NOT ADDED (asked at 03:38 UTC, then overtaken by the close order)
- a case: an offered line typed letter for letter is taken as the choice (the code does so, no case pins it)
- a case: the heading Tie leaves when there is none (built, no case pins it)

## Tests re-aimed (the owner's signing of 19:28:49 UTC on 2026-12-20)
- tests/security/renameOntoHiddenName.test.js:44: "Another power in Orderby already has this name." / "A power in Orderby
  already has this name. Choose another." (row 432; named by the chair)
- tests/security/townPagesPersonOneDoor.test.jsx:244: "This has a character that cannot be used." / "This has a character
  that does not show. Type it again." (row 427; named by the chair)
- the same file :104: 'Presentation' / 'How they deal' (row 434; named by the chair)
- the same file :186: 'Presentation' / 'How they deal', and 'Standing' leaves (rows 434, 435; named by the chair)
- tests/domain/townEdit/personTyped.test.js:41: `presentation.impression` / `presentation.behaviour` (row 434; named)
- tests/ui/townPowersLateHide, townPowersHides: the hide's words (rows 446 to 448)
- tests/ui/townPowersPage: the power's line (row 432)

## More pins re-aimed
- tests/security/doorFormsWithheld.test.js:45: 'Grove Circle' / 'Grove circle' (row 392; named by the chair)
- the word pins of a04d57eafd and e4d7c0861a, by file in those commits (rows 369 to 451's words; `goodNamesPrinted` takes
  three print sites into its list of importers; `houseNameCellsWhole` accepts a cell declared with the house's own label;
  `townFitGoods` pins the cap's line empty)

## RED, NOT SORTED (the chair sorts these at the full run; several read what I changed and are likely mine)
- seen on the base too: tests/domain/supplyStoryLaw (BR8), tests/domain/dossier/dossierSearchWords (the scrivener),
  tests/components/forcedHouseNotes (the picker's note), tests/ui/townBacksProjection (the town and the city),
  tests/property/generatorGoldenMaster (2 cases, the same output as the base)
- tests/lint/sourceCitationIntegrity (3 cases)
- not run: the part of the last list after its first eight files (stopped on the chair's word)
- tests/components/bar3ServicesRows.test.jsx: REWORDED: the old words print nowhere in these towns, the new words print; KEEP_WORDS stil
- tests/components/crisisStoppedRows.test.jsx: S5, the keep pairs: a row whose house the input reaches prints unmarked, and a town with n | S8, the houses added: each takes its crisis's mark in a census town under that crisis
- tests/components/defenseForceCardNoProvenance.test.jsx: every force card still prints its force by name
- tests/components/groveCircleSixSurfaces.test.jsx: the South-Asian-inspired town: each of the six prints "Grove Circle" and never "Druid Circ | the control, the same town read as a European one: each of the six prints "Druid Circle" a | changed people, institutions and powers fold into their pages' labels; an added thing keep
- tests/components/institutionsFabricGroup.test.jsx: lists houses only in the houses' stack, and the fabric in its own group headed "The fabric
- tests/components/phoneChromeFloor.census.test.js: the walk is live: it derived routes, parsed their trees, and found sub-floor sizes to judg | every route the router declares carries a registry row, by path | each surface matches its registry row, and an owned surface may only shrink
- tests/components/servicesImpairedHouseLine.test.jsx: it is OUTSIDE every control ? nothing lengthens a button's accessible name
- tests/design/deepCraftKillList.test.js: boxShadow: count <= 47 (grew = new SaaS structure; shrank = lower this ceiling) | rgbaLiterals: count <= 110 (grew = new SaaS structure; shrank = lower this ceiling)
- tests/design/organicHousesTowns.test.jsx: each tab and twin prints from each frozen state what it prints from a fresh birth of the s | field by field, for every field the stored players' state keeps
- tests/domain/supplyStoryLaw.test.js: BR8 ? the seed enters the supply rule at one place: no file of src but the birth's writer 
- tests/generators/upkeepVocation.test.jsx: RED-FIRST, the page: on the Services tab, every house shows each own service the roster of
- tests/lint/economyReadModelCoverage.walker.test.js: EXACT SET: every economy reader is classified, and no classification is stale
- tests/lint/institutionLabelSeam.census.test.js: no surface prints a raw institution name outside the reasoned rows
- tests/lint/lucideTotality.test.js: honesty: every frozen offender still exists and still offends
- tests/lint/proseNumerics.test.js: path + line + category + snippet debt exactly matches the committed baseline | the reviewed post-sweep total and per-category ceilings can only move down | a regenerated exact baseline cannot make an executed +1 leak green
- tests/lint/proseWiringCensus.walker.test.js: one table, and the join between them is total | the tiers name the block, the field, the reading function and the COUNT | ? NOT ONE RELATION ROW JOINS TWO FIELDS A DESK READS, and that is the car's finding | the draft over the SHIPPED endpoints and read paths, with its evidence and its debt | and 6 more
- tests/lint/rawColorLiteral.test.js: raw-color literals match the committed budget exactly
- tests/lint/styleShorthandLonghand.walker.test.js: the walk is live: it parsed the tree and found co-occurrences to judge
- tests/security/dossierSearchWords.test.js: (c) on a town that holds them, for every common word and every reader, what the row adds h
- tests/security/playerBookFeedAtRest.test.js: real campaigns: the lines a players' book drops are the accepted ones
- tests/ui/dossierWordsHold.test.jsx: each (town, tab, audience) prints the characters it printed at the record
- tests/ui/institutionPageInPlace.test.jsx: the Power tab: a guild opens its page; Back returns to the tab
- tests/ui/servicesBillProves.test.jsx: each service's address on its own entry, the link landing there once, its category opened 
- tests/ui/townPowersSaveFails.test.jsx: a saved town that differs while a write of this device has not landed is not called change
- tests/ui/townPagesChanged: the changed and added names (row 395 prints "Power: War Council": mine)
- tests/components/silentFamilyRenders: powers silent, every tab renders
- SECURITY, both read what I changed: tests/security/dossierSearchWords (c) and tests/security/playerBookFeedAtRest

## NOT DONE
- the pictures of the look rows 402, 429, 439, 445
- the one build at the end (lint, typecheck and domain-strict passed at each push)

## RESUME PLAN
1. Closed on the chair's word. A successor starts from RED, NOT SORTED, then NOT DONE.
