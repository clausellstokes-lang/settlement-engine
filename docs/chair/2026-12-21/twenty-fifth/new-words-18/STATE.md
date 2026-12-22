# NEW WORDS 18: STATE (lane `lane/new-words-18-2026-12-21`; cut from fac3d07657, the tip of `lane/lists-3-2026-12-22`)

The order: `docs/chair/2026-12-21/twenty-fifth/seats/SEAT-NEW-WORDS-18.txt` and rows 1243 to 1294, 1296 to 1315 and 1354 of
`second-pass/sheet-11.json`, both on the record branch.

## BUILT, by row

| Rows | Commit |
|---|---|
| 1271 to 1276, 1285 to 1288, 1289 (but two of its lines), 1292 to 1294: the scales, their names, lines and levels | 98422147c5 |
| 1300, 1305, 1307 to 1310, 1312 to 1315: the institutions' own lines, six houses' names, twenty-six services' names; 1306's words | a3be0182a9 |
| 1243: either apostrophe, in the twelve searches the row names (the Compendium's own two in 1a3e442201); 1277, 1281, 1282 on a settlement's pages | ffa06f2d78 |
| 1244 to 1261, 1263 to 1270, 1272 to 1274 (their marks), 1277 to 1283, 1290, 1291, 1296 to 1299, 1301 to 1304, 1306, 1311, 1354 | 1a3e442201 |
| 1262 (The Great Calamity under G) | already so: c9f284c238 |
| 1284 (the heading "Reading a settlement" gone) | already so: 0eb95f32c0 |

- 1261: the A to Z reads the Living world's own list, so NEW WORDS 19's names stand there as soon as the lanes meet.
- 1290's text stands in `src/domain/compendium/sectionLists.js`, with every other list the pages print and no registry holds.
- Pictures (the new page alone) in this folder: 1248 and 1296 at 1280 and 390; 1258 at 390; 1263 and 1264 at 1280; 1354 at 1280.

## NOT BUILT

- 1289, the line "Secure" ("It has the food it needs, or within 5% of it, grown here or brought in."). Not true on this ground: a
  settlement with any food missing prints "Pressured" (`src/domain/facts/foodBandShown.js`); of 901 forged, 602 print "Secure" and
  none of them is short. The smallest answer: "It has the food it needs, grown here or brought in." The old line stands meanwhile.
- 1289, the line "Deficit" ("More than 40% of its food is missing. It cannot feed its people."). True of 18 of the 22 that print
  the word; the other 4 are short by 20% to 40%, and nothing can be brought in. The smallest answer: "More than 40% of its food is
  missing, or more than 15% where nothing can be brought in. It cannot feed its people." The old line stands meanwhile.
- 1243, the Gallery's search: it runs on the server (`supabase/`, guarded).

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
- `tests/ui/compendiumEntryCensus.test.jsx`: every entry of the base is still reached by its address, but eleven named there with why.
- New: `tests/ui/compendiumOneList.test.jsx`, `tests/ui/compendiumSecondPass.test.jsx`,
  `tests/domain/display/institutionDescPlain.test.js`.

## RED, NOT SORTED

The first of the parts run by name; none reads what this lane changed, as far as its own line says:

- tests/ui/compendiumGrammar.test.jsx, "has an index by class": it looks for "Defense", the page prints "Defence".
- tests/components/generatorPresentationTranslation.test.jsx, "pairs every priority setting": it looks for a line "Medium" by itself.
- tests/components/layeredConfigurationPanel.test.jsx, "the fork address ceiling".
- tests/components/libraryDetailNoApplyRegenerate.test.js, "the other verbs stay".
- tests/components/officeOneWord127.test.jsx, the two cases of dp-village-126.
- tests/pdf/restoredSubsections.test.js, "every backed house prints its powers" (Coaching inn).
- tests/ui/institutionsRollProves.test.jsx, "each house's address on its own entry" (72 houses for 73).
- tests/domain/townEdit/weightSeamOtherKinds.test.js, "a new person added".

## SEEN

- `src/generators/economy/prosperity.js :: computeBaseProsperity`: the bonus a food surplus should give is rounded to nothing (the row's note).
- The front page at 1280: "How it works" stands alone in its row above "The world" since the groups went A to Z.
