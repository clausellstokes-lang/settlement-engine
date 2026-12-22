# ACCENTS 1: STATE

Lane `lane/accents-2026-12-22`, cut from `65a2563e34`. The towns for the owner: `TOWNS.json`, letters as escapes. Four printed pages: `pages/`.

## BUILT

- (a) THE LISTS, a commit a people: 6135abc9ac Norse, 455c1f102b German, 6aa04c5e73 Gaelic and Welsh, a187eb479c South Slavic, def84d4411
  Arabic, 3aa5cabe9d Japanese, 44b97edad5 Mongol, dd000d13dc Turkic (the refused towns in step), ebb580c0f4 South Asian, f75349cd8d
  Yoruba. Chinese: no word of its map stands in the lists. Every list keeps its length and its order.
- The chair's six words of 09:22 UTC: 1102147c04, with the later words below. `second-pass/ACCENTS.json` on this lane holds them all.
- (b) FOUND BY PLAIN LETTERS: 28a1160e0b (the one table, c9b22aa757's file and its test letter for letter), 57096988ca, c6c33c4d5b. The finders:
  the dossier's search, the adding pages, Create, the Library, the command palette, the Compendium and custom content, the people's roll,
  the pickers of a house and of an entity, the map's palette, the Herald and the chronicle. The order A to Z. The renames of a person, a
  power and a town.
- FILES AND ADDRESSES in plain letters (c6c33c4d5b): the share card, the printed dossier, the campaign and world books, the realm map, the
  town's scene, a plan, the timelapse, the Foundry module. One town of each people is the case.
- (c) THE TYPEFACES: every letter of the maps stands in the eight files of Lora and Nunito and in the set of the books;
  `fontCoverage.js` reads the files themselves and needed no change. The four pages were looked at: no empty box.
- (d) SHAPE: a declared word is read marked and plain (`nameParts.js`), so a stored name reads as before. All wired bynames, the Turkic
  tribes, the names of honour and the titles were already declared: counted, none missing. The Norse possessive, "-iyya", the own-name
  check, the tie's key, the keyed mark, an event's name held against a name. A one-word name printed as "StiG" with its marks: cured
  (c3a1d48ea0). Comments that called a list plain are put right.
- (e) `TOWNS.json`: 33 settlements.

## THE PROOF

- 60 settlements of the twelve peoples, before and after, marks taken off: 51 the same in every field. Nine differ, all in the wording of
  ties alone: a German, Yoruba, South Slavic, Arabic or South Asian name whose plain spelling was other letters, not a mark less
  (Buerger, Isola, Bozhidar, Waheed, Meera). The tie's sentence is picked by a key made of the two names. No name, house or figure moves.
- 60 settlements with no culture chosen: institutions the same in 60 of 60; Latin, Greek and Mesoamerican byte for byte.

## WORDS MARKED BY THIS SEAT (the chair's word of 09:22 UTC)

- Norse: dottir, Asrid. South Asian: the ending "-devi" (the map marks it inside whole names). Arabic: Malik among the men, by the ruling.
- Gaelic: the six, and 123 given names. The map held the culture's lists and had missed most of the maker's own Gaelic lists: 10 of the
  men's and 17 of the women's names had a mark. The chair read them all on 2026-12-22 (10:08 UTC): they stand, and
  four more are marked by that word (Noisiu, Maighdlin, Fineamhain, Meibhin). They are the words this lane adds under `gaelic`.
- LEFT PLAIN, NOT SURE: Cuan (also the word for a harbour among the towns), Rigan, Rioghan, Seafra, Siothrun, Comhdhan, Crochan,
  Maolruadhain, Cilline, Ciar, Mairenn, Muadnat, Murainn, Sabha, Eistir, Finiuin, Michealin,
  Eile, Rionann, Riobhca, Naoimi, Seacailin, Steise, Luigsech, Odarnat, Ailidh, Murdag. The English forms with O' stay plain (O'Healy).

## FOR STRIKING

- A sharp s is found by "ss" in a search; a German name is not found by the old "ue" spelling ("Buerger").
- In a rename, five names whose plain letters are an English word (Bard, Grim, Half, Mar, Pall) are found only as printed, so that "Half the
  town" is not rewritten when Half with its mark is renamed.
- The Foundry module's id is made of plain letters too: a town of an older birth with a mark in its name ("Gruen" with its mark) gets a new
  id at its next export and would install beside the old module.
- Niraj and Neeraj, Kapur and Kapoor, Samir and Sameer, Yasmin and Yasmeen are one word a pair with their marks; both places stay in the
  list, so no draw moves.

## SEEN, NOT BUILT

- The Gallery's search on the server does not fold: it compares by `ilike` alone (file 148 for the maps; no file of this lane folds letters).
  Nothing changed there.
- `supabase/functions/generate-narrative/entityRefWrapper.ts` links a name as it is written; not read further, a guarded path.
- `src/domain/worldPulse/successorNpc.js` keeps a list of 27 first names of its own, of no people, plain.
- The printed plot hooks: on a page of many hooks the last row runs over the foot (pages/arabic.png, pages/yoruba.png). Not of this lane.
- TOWNS.md kept no seeds, so its 27 very towns cannot be forged a second time. TOWNS.json holds 27 of the same people and size, in its
  order, each with its seed, and the six more.
- An earlier word of the owner (05:54 UTC on 2026-12-21, as two comments of the lists had it) asked for names with no accent. The word of
  07:29 UTC on 2026-12-22 is the later one and is what is built.

## SIGNED BY THE SEAT (the owner's word of 19:28:49 UTC on 2026-12-20; no test deleted, skipped or loosened)

- a0789e88c6, 1a51603921, 2d733fda16 and the last test commit: a plain name moved to the marked one, the same line. namesWired, namesOwnLanguage, culturesAfrican,
  nameRowsArabic, nameRowsCeltic, nameRowsCelticPeoples, nameRowsNorse, nameRowsSlavic, nameRowsSouthAsian, nameRowsSteppe, noOwnParent,
  namingDecontamination, namingSignedSwaps, bar3People2Rows, bar4PeopleKinds,
  crisisStandInWords, powerSeatRender (one row). Where a line held a list to plain English letters it holds
  it to its people's own letters, and that no word of the map is left plain. The wired rows are read through the map
  (`tests/fixtures/peoplesAccents.json`), so a list is held letter for letter.
- 30401fab5f and 54d690ddc8: two reviewed closures of the Herald gain the same two leaves, `plainLetters.js` and `searchLetters.js`.
- 1e29dbedf9: `lookOrder.js` imported nothing; it imports the one table, and the case holds it to that line alone.

## RED, NOT SORTED (read by their logs alone; no run was made on the base)

- tests/components: dossierLabelCase 1, handlerNotCrossed 1, npcCardAllegianceHandler 1, officeOneWord127 2,
  phoneChromeFloor.census 3, powerSeatRender 3.
- tests/data: faceHonorificsHolder 2, tailHistoryBatch1 1, tailHistoryBatch2 2, tailHistoryBatch3 1, tailHistoryBatch6 1.
- tests/domain: bar3Defecon2Lines 2, bar4SafetyKinds 1, bar7OrderUnderTheLaw 3, crisisRenameCascade 3,
  factionRename 2, powerProseNameInSentences 2, powerRenameCascadeHomes 2, supplyLineWord 1, tailCrisisBatch3 2, titleKeyDoor127 2,
  traditionDescription 2.
- tests/domain/dossier: dossierSearchWords 1, storedHookShown 2.
- tests/domain/people: hallDecidesUnderOccupation 2, seatKeeper 1.
- tests/domain/voices: voicesRoots 1.
- tests/foundry: foundryWorldModule 1, journalMarksCrisisRows 4, journalPrintsTheTabsLeaf 1.
- tests: generation 1.
- tests/generators: bar2People2Trade 8, bar3PeopleTies 10, bar3PlacesRows 1, bar4HistoryOneTelling 1, bar8People 2,
  coherenceAgreeCures 2, conflictRulingIssue 1, headOfItsPowerRow 2, hookThemeDraws 1, hookTruthAtBirth 1, tailDefeconSafetyLines 2,
  tailTies2Batch1 3, tailTies3Batch1 2, tailTiesBatch2 1, tensionTemplateDeclaration 1.
- tests/generators/people: councilSeatsOfTheKind 3, handlerPoolAdmits 2, oneWordNameTaken 1, representatives 1, seatHolderCard 2.
- tests/generators/power: bar2PeoplePowers 4.
- tests/lint: finalLinesPrintGate.walker 1, institutionLabelSeam.census 1, lucideTotality 1, negativeAssertionAnchor.walker 3,
  observedShapeReaders.walker 6, poolDominance.walker 2 (pools of lines), presumedThings.walker 4, proseNumerics 3, seedLoopTotality.walker 2, slugifyIdiomBaseline 1.
- tests/pdf: restoredSubsections 1.
- tests/store: personRenameAiCopy 3, personRenameAiCopyBar 2, personRenameAiCopyHomes 24, personRenameAiCopyServerBar 2,
  personRenameGrid 4, personRenameGuard 5, personRenameGuardWide 25, personRenameHeldForms 20, townRenameReachesCampaign 2.
- tests/ui: peopleRollProves 3, safetyReaderBytes 1.
- The count is the red cases of the last run of each file. The towns behind them were born otherwise on earlier lanes (a power, a house or a
  person the case looks for is not born there); coherenceAgreeCures and representatives ran past their own time under load.

## NOT RUN

- The whole suite; tests/security; the browser cases; the dist checks (three small leaves join the first load); the stored reference towns.

## RESUME PLAN

1. All of (a) to (e) is built and pushed. Nothing is held.
2. The Gaelic names are read and stand. To strike a word: strike it in `second-pass/ACCENTS.json`, in `nameFormPoolsCeltic.js` and in the fixture.
3. At the join: take this lane's ACCENTS.json over the record's; the second chair's `plainLetters.js` is the same file.
