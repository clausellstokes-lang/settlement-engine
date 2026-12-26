# STATE of PLAYERS (lane/pdf-players-2026-12-26, cut from lane/pdf-frame-2026-12-26 at 4fea7c78)

STOPPED 12:4x UTC, by the first chair

Done
- The cut, its one list OMITTED and its proof over the twelve settlements (ea18bef9).
- The founding line in both files, and the sheets (ea18bef9; the last commit measures the third of a sheet rightly and pins it, tests/pdf/playersSheets.test.jsx 4 of 4).
- The two samples beside this file are new, drawn from the code of the last commit and looked at.

Open
- The one list of src/domain/display/gmOnly.js (lane/gm-only-2026-12-26) in place of the patterns of src/utils/playersPages.js.
- Four cases red here and green on the start commit, all of the walkers that name each reader of a record; not looked into yet: "every .desc read in the print layers is in
  the inventory", "every importer of buildViewModel / SettlementPDF outside src/pdf is named and gates", "each printRecordOf( caller ... states the audience", and "ROUTES 2: the
  leading export's homes read the printed first export". Of the 37 files compared one half ran out of its time on both trees, so there may be more.
- Not run on the last commit: the whole of tests/pdf (run on ea18bef9: three old reds) and the build (run before the cut).
- The two samples leave the tree at the end; then the commit "PLAYERS END:".

The next command
    npx vitest run tests/lint/houseDescReader.walker.test.js tests/lint/finalLinesPrintGate.walker.test.js tests/architecture/printedTradeListsRoute.test.js tests/domain/facts/finalRecordCensus.test.js

## THE CALL, for the page

Two functions of one module, `src/utils/generateSettlementPDF.js`, reached late: `await import('./generateSettlementPDF.js')`.

**For the players**

    const opened = await fetchPartyLinkDossier(null, { answer: row });   // src/lib/gallery.js, as the preview of the private link opens it
    await generatePlayersPDF(opened, { now, creationDate, fileName });

- `row`: what `enhancement_players_copy(<id>)` answers (the first row where it answers a list), in the shape of `preview_shared_page(..., 'link')`.
- `opened`: hand it on whole and as it is. Never the kept copy, never a settlement of the store, never a clone.
- `now`: the date in words, printed on the cover (`printedDay(day)`); `creationDate`: the same day as a Date; `fileName`: the whole name of the file with
  ".pdf". Nothing else is taken. Size and paper come from the device, as for every export.
- It resolves, with nothing, once the browser has been handed the file.
- It throws an Error with `name` "NotAReadersCopyError" before a picture is asked for or a word is read, where `opened` is not a reader's copy (null
  too: that is what `fetchPartyLinkDossier` answers when it cannot open one). Any other error is a failed print. Both: "the PDF was not made".

**The full one**: `generateSettlementPDF(copy.data, options)` as `src/utils/enhancementPdf.js` of the page's lane calls it today. Its new option `fileName`
stands here too, letter for letter as that lane wrote it, so the two merge.

## What stands
- The reader's face: `generatePlayersPDF`, the variant `players` (outside the map the panel offers), and a document of its own, `src/pdf/PlayersPDF.jsx`. It
  is handed the lines it prints (`src/utils/playersPages.js`), chapter by chapter, and no record: what is not written there cannot be printed.
- THE RULE of 2026-12-26: a reader learns what a stranger could see, or be told by anybody in the street; the rest is what only the GM sees. The one list
  of what the page has and the file has not is `OMITTED` in `src/utils/playersPages.js`, each row with its reason. A power's text is cut the other way
  round: only the clauses known to say what a power is are printed (`WHAT_A_POWER_IS`); a new line in the pools prints nothing until it is added there.
  What the maker wrote themselves is printed whole.
- Its sheets: a chapter goes on where the last one ended unless less than a third is left; ruled lines only fill what a tab leaves; a tab of one chapter
  has no title sheet. The town is 16 sheets (it was 29), the village 13 (it was 26).
- The full one of an enhancement: every field a maker can write by hand, and a person's goals, secret, dealing and first hook, print the enhanced words.
  For that two things are printed now that no PDF printed: "Ties between the powers" (Power) and a person's constraint (NPCs). Every full PDF has them.
- In both files the line of past events begins "Founded 72 years ago", the record's own age.
- "Narrated" is "Enhanced" wherever print says it, and the file's default ending is `_enhanced`. Ids and stored keys stay.
- A person's `title` that was an object printed "[object Object]" in every full PDF; it no longer does.
- One line outside the lane's own files: `src/domain/display/printRecord.js`, an option `narrated` handed on to `withPeopleShown`, which had it already.

## The measure: pieces that stand on paper and not on the reader's page
Before (the Draft Brief handed the reader's record): village 176, town 306, metropolis 376. Now 0 on all twelve settlements, but for the cover, the contents,
the heads and the page numbers.

## What the tests hold
- `tests/pdf/playersPdf.<size>.test.jsx`: twelve settlements of the six sizes, six of them in a crisis, each untouched and with each of the eight kinds of
  hide, through the server's own answer. (1) Every piece of text in the file stands on the reader's page of the same answer. (2) Nothing hidden is in the
  file, on a sheet or beside the sheets. (3) No flaw, share, tie, threat, gauge or lasting effect is in it, by the words the record and the page have for
  them (`tests/helpers/onlyTheGm.js`). (4) What the page has and the file has not is in `OMITTED`.
- `tests/pdf/playersPdfEntry.test.jsx`: what the entry takes and refuses, the order of the powers, the maker's own words, and that the proof can fail.
- `tests/pdf/playersSheets.test.jsx`: the sheets, and the line of past events in both files.
- `tests/pdf/enhancedCopyPrinted.test.jsx`: every rewritten field of an enhanced copy, in the full file.

## Decided here by the rule, where the order had no word for it
- Daily life keeps the hours of the day, where people meet, what children are told, the road and the country. Its lines on food, on who decides, on what is
  resented, on what a stranger is not told and on what the past left are out.
- Two crises are not named, "Infiltrated" and "Indebted to outside power", and six tensions: scarcity, debt, the legacy of an occupation, legitimacy, an empty
  leadership, fear of infiltration. The place's own lines say that it does not speak of them to strangers.
- The saying on what the past made of the place, and the opening account of an enhanced copy, are out: both judge the place whole.
- An enhanced power's text is not known to say only what the power is, so the players' file of an enhancement has the powers by name alone.

## Red, and why
`tests/pdf` on ea18bef9 is green but for three cases that are red on the start commit too, with the same output: `goldenViewModel` (2), `recordBatteryReceiptOnly` (1).
The four new ones stand under "Open" above. Before the cut the build passed; the generation worker is over its ceiling on the start commit too, byte for byte the same
file, so no birth has moved.
Of the neighbouring tests a part was run (35 of 39 lots, on the commit before the rule), then stopped by the chair's word: the run on GitHub shows them.
