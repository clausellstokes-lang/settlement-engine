# NEW WORDS 18: STATE (lane `lane/new-words-18-2026-12-21`; cut from fac3d07657, the tip of `lane/lists-3-2026-12-22`)

The order: `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-NEW-WORDS-18.txt` and rows 1243 to 1294, 1296 to 1315 and 1354 of
`second-pass/sheet-11.json`, both on the record branch.

## BUILT, by row

| Rows | Commit |
|---|---|
| 1271 to 1276, 1285 to 1288, 1289 (but two of its lines, below), 1292 to 1294: the scales, their names, lines and levels | 98422147c5 |
| 1300, 1305, 1307 to 1310, 1312 to 1315: the institutions' own lines, six houses' names, twenty-six services' names; 1306's words | a3be0182a9 |
| 1243: either apostrophe, in the twelve searches the row names (the Compendium's own two in 1a3e442201); 1277, 1281, 1282 on a settlement's pages | ffa06f2d78 |
| 1244 to 1261, 1263 to 1270, 1272 to 1274 (their marks), 1277 to 1283, 1290, 1291, 1296 to 1299, 1301 to 1304, 1306, 1311, 1354 | 1a3e442201 |
| 1289, "Secure" and "Deficit", in the words the chair gave at 07:14 UTC on 2026-12-22 (the sheet's own were not true on this ground) | dc560c3aa2 |
| The pins that followed | 2614592b25, f37d56f2ea |
| 1262 (The Great Calamity under G) | already so: c9f284c238 |
| 1284 (the heading "Reading a settlement" gone) | already so: 0eb95f32c0 |

- 1261: the A to Z reads the Living world's own list, so NEW WORDS 19's names stand there as soon as the lanes meet.
- 1290's text stands in `src/domain/compendium/sectionLists.js`, with every other list the pages print and no registry holds.
- Pictures (the new page alone) in this folder: 1248 and 1296 at 1280 and 390; 1258 at 390; 1263 and 1264 at 1280; 1354 at 1280.

## NOT BUILT

- 1243, the Gallery's search: it runs on the server (`supabase/`, guarded). The chair, 07:14 UTC on 2026-12-22: on the list for after the opening.

## ELSEWHERE (the same words on a page that is not mine)

- `src/components/HowToUse.jsx:317` "Stress and stability" and its line (the Guide; its new text has "Crises and safety" already).
- `src/domain/stressorPicker.js:99` and `src/domain/townEdit/crisisChoices.js` hand the crises' sentences of 1277, 1281 and 1282 to the
  Realm's picker and to the page that adds a crisis: each wants `crisisLinePrinted` (`src/domain/display/crisisLinePrinted.js`).
- `src/components/ServicesTogglePanel.jsx` (Forge, Services) prints the stored names here; on `lane/new-words-12-2026-12-21` it prints
  them through `institutionDisplayName`, so 1315 stands there when the lanes meet.
- 1254's ", e.g.": `src/components/searchTempText.js:10`, `src/components/map/HeraldStrip.jsx:22`, `src/components/map/SettlementPalette.jsx:116`.
- `src/components/settlement/CoherencePanel.jsx:36` "Coherence checks" (1288 took the word out of the Compendium).
- The Powers page's row of links hands `SectionIndex` a `label` it no longer reads (1246); the page is GOVERNMENT 6's, so the word
  was left in its file.

## AT THE JOIN

- GOVERNMENT 6's part "Governments" on Powers: `src/domain/compendium/searchIndex.js`, under "Powers", wants one line:
  `...CD.governments.rows.map((r) => entry('power', `government-${slug(r.id)}`, r.label, SECTION_LABELS.power, CD.governments.note, { part: 'class-governments' })),`
  `tests/ui/compendiumOneList.test.jsx` is red until it stands. Its rolls need nothing: `RollRow` draws them in two columns.
- NEW WORDS 19: the lists it words in `CatalogTabs.jsx` (trade routes, threats, the five magic entries, the four of Neighbours, a
  size's line) stand now in `src/domain/compendium/sectionLists.js`; its words go there, once, and the search follows.
- NEW WORDS 5: rows 109 and 115 of LISTS. The crises stand A to Z here already.
- NEW WORDS 12: `linePrinted` in `src/components/generate/formNames.js` wants `descPrintedBritish`, which prints the plain lines of 1300
  and 1307 to 1314; `foldNameMarks` stands here in a leaf of its own, `src/domain/display/nameMarks.js` (its scan of the seam's callers asks it), and there in
  `institutionDisplayName.js`: keep the leaf. Its `nameMarkPrinted` belongs round `term` in
  `institutionSearchEntries.js`.
- NEW WORDS 13 marked four names "not offered": they are out of the list here, so its mark falls away.
- LINKS 1: `printedNames` on an institution's entry (`entityLinks.js`): its three forms and the earlier names of the six houses, together.
- `compendiumData.generated.js` is made again: `npm run gen:compendium-data`. So are `docs/glossary.md` and `public/sitemap.xml`.

## STORED (the towns that hold the old words)

None is recorded again. Every stored line and name stays; the page prints the new one. A new settlement's stored sentences that name one
of the six houses of 1305 (a goal, an Outlook warning) are written with the new name, because the forge reads the same table.

## HELD

None: no row of this list is held.

## FOR STRIKING (each the smallest thing that closed a gap)

- The word beside a name in the search, where the row gave none: the section's own name (a land: "Size and region"; a culture: "Magic
  and religion"; a kind of power: "Powers"), by the rule of 1257.
- 1299, "the one that makes it likelier": asked of the rule that reads the priorities; where two lift a house alike, the one of its own
  group is named (a thieves' guild: Crime, not Economy).
- 1258 on a phone: the two single tiles stand after the full group, for the groups are A to Z since LISTS 97 and no longer meet.
- 1301: under a search the count, the sizes and the line that says nothing was found stay in view; the page's filter hid all three.
- The A to Z's own search leaves the names that match, and no longer whole letters.

## TESTS RE-AIMED (the owner's signing of 19:28:49 UTC on 2026-12-20)

- The words and names of the rows above, each to the new words, in the commit of its row: `tests/ui/compendium*.test.jsx` (Grammar,
  BandLadders, FoodSecurity, Power, SafetyDefense, HubNavigation, Hubs, InstitutionsPage, SizeFilter, MapCalamity, OneOrder, Panel.smoke,
  StressRows, SearchExamples), `catalogTabsRestore`, `metropolisOpenBand`, `tests/design/` (compendiumFoldMark, SearchWords, TierWord),
  `tests/domain/` (compendiumSearch, compendiumSearchDrift, priorityBands), `tests/components/doorsCuresCompendiumCount`,
  `tests/copy/compendiumWordsBritish`.
- By the same rows: `tests/copy/houseNamesBritish`, `tests/domain/institutionDisplayName`, `tests/domain/display/houseNameRowsFive`,
  `tests/components/bar3ServicesRows` (the Institutions tab prints the plain line), `tests/data/w2FixData6Rows`,
  `tests/generators/resolveCrisisCast`, `tests/domain/crisisHooks`, `tests/domain/crisisStandInWords` (row 1281).
- Inventories: `tests/lint/.prose-numerics-baseline.json` one row out (a multiplier gone from Calamity, row 1265);
  `finalLinesPrintGate` (the crises are read in `sectionLists.js` once, no longer three times in the page);
  `heraldContaminationFence` (`nameMarks.js`, a leaf that imports nothing); `institutionLabelSeam.census` (one lookup key).
- `tests/ui/compendiumEntryCensus.test.jsx`: every entry of the base is still reached by its address, but eleven named there with why.
- New: `tests/ui/compendiumOneList.test.jsx`, `tests/ui/compendiumSecondPass.test.jsx`,
  `tests/domain/display/institutionDescPlain.test.js`.

## STOP (tests/security), ANSWERED

- `houseDescReadCensus`: the row `CatalogTabs.jsx BARE` 3 to 2 and the pinned total 21 to 20, named by the chair at 07:14 UTC on
  2026-12-22: 59dd29ff8c. The file is green.

## RED BY THIS LANE, THE CHAIR'S TO RULE

- `tests/lint/presumedThings.walker.test.js` (left out of the first STATE by mistake; found at the last run). Its register asks a row for
  every printed line that names a thing. By this lane 107 lines have none (institutionDescPlain.js 82, sectionLists.js 12, bandLadders.js 4,
  its generated twin 4, institutionDisplayName.js 4, CatalogTabs.jsx 1) and 33 rows fit no line any more (CatalogTabs.jsx 12,
  searchIndex.js 11, bandLadders.js 5, the generated twin 5). Most are the catalogue's own lines and the pages' own words, moved to a new file or put in plain
  words. The register only shrinks, and a new line enters it by the chair's word alone, so nothing was banked. The other rows it reds on
  are other lanes' files. Proposed answer: bank the 107 by hand under one reason of their own, and let `--shrink` drop the 33.
- `tests/lint/proseNumerics.test.js`: beside the rows of other files, `InstitutionalGrid.jsx` stands three lines higher (972 to 969).

## RED, NOT SORTED

Run once by name, some 280 files. None of these reads what this lane changed, as far as its own line says; most look for a person, a
place or a count the ground no longer gives.

- tests/ui: compendiumGrammar "has an index by class" (it looks for "Defense", the page prints "Defence"); institutionsRollProves "each
  house's address" (72 houses for 73); peopleRollProves, three cases (62 people for 63); safetyReaderBytes
  "every reader surface hashes" (its pinned hashes do not match on this ground; this lane's plain lines print on some of those surfaces,
  so it may have moved them as well: not told apart here).
- tests/components: generatorPresentationTranslation "pairs every priority setting" (a line "Medium" by itself); layeredConfigurationPanel
  "the fork address ceiling"; libraryDetailNoApplyRegenerate "the other verbs stay"; officeOneWord127, the two of dp-village-126;
  forcedHouseNotes "THE PICKER"; institutionsFabricGroup "lists houses only"; kindClaimNotFlat "the fixtures"; bar3ServicesRows
  "REWORDED"; crisisStoppedRows S5 and S8; defenseForceCardNoProvenance "every force card"; phoneChromeFloor.census, three;
  primitives/editorHalo A2a and A2b.
- tests/domain: townEdit/weightSeamOtherKinds "a new person added"; townEdit/houseAdd "a town that took an added person first";
  tailCrisisBatch3, two; dossier/dossierSearchWords "the scrivener's house"; titleKeyDoor127, two; display/goodNamesPrinted (e);
  crisisHooks and crisisStandInWords, the towns r2s-plague_onset-thorp-0, r2r-city-19 and r2r-thorp-5 (their people have other names).
- tests/generators: bar3PlacesRows, one row; upkeepVocation "RED-FIRST, the page". tests/data: w2FixData6Rows CENSUS-2 b;
  tailHistoryBatch1 Y1. tests/pdf: restoredSubsections "every backed house prints its powers" (Coaching inn).
- tests/store: personRenameGuardWide, 25 (Fang Sun is not in the town). tests/copy: voiceMechanics (veilHeldHouseFormerLines.js).
- tests/build: vendorPdfLazy, six (validationOnPage.js and veilHeldHouseLines.js in the first paint).
- tests/lint: proseNumerics (rows of files that are not mine moved or joined); wiringCensusDeclared; finalLinesPrintGate ARM 3b;
  institutionLabelSeam.census (TownPersonPage.jsx); lucideTotality (npcComponents.jsx, a row to bank); negativeAssertionAnchor;
  partyPlacingLines; samenessHideable.
- tests/security (28 files that read what this lane changed, run by name): printedFiguresOnPlayersPage "one writer and one category" (a line
  of rumorLift.js, not touched here, that the case does not list); playerBookFeedAtRest "real campaigns" (6 lines dropped for 5, all six by
  the stored name "Black market", not touched here); traditionDescriptionSharedPage "born towns the pool found repeating" (the two towns
  have other names). houseDescReadCensus was this lane's own: see STOP.

## SEEN

- `src/generators/economy/prosperity.js :: computeBaseProsperity`: the bonus a food surplus should give is rounded to nothing (the row's note).
- The front page at 1280: "How it works" stands alone in its row above "The world" since the groups went A to Z.
