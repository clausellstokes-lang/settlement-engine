# STATE of PLAYERS (lane/pdf-players-2026-12-26, cut from lane/pdf-frame-2026-12-26 at 4fea7c78)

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
- The reader's face: `generatePlayersPDF`, the variant `players` (outside the map the panel offers), the pages it is handed (`src/utils/playersPages.js`,
  by the functions the reader's page asks), and the document's own look on them: vellum or plain, A4 or US Letter, "For the players" on the cover.
- The full one of an enhancement: every field a maker can write by hand, and a person's goals, secret, dealing and first hook, print the enhanced words.
  For that two things are printed now that no PDF printed: "Ties between the powers" (Power) and a person's constraint (NPCs). Every full PDF has them.
- "Narrated" is "Enhanced" wherever print says it, and the file's default ending is `_enhanced`. Ids and stored keys stay.
- A quarrel's or a person's `title` that was an object printed "[object Object]" in every full PDF; it no longer does.
- One line outside the lane's own files: `src/domain/display/printRecord.js`, an option `narrated` handed on to `withPeopleShown`, which had it already.

## The measure: pieces that stand on paper and not on the reader's page

"Before" is the Draft Brief of today handed the reader's record; "now" is the players' PDF. The date, the heads and the page numbers are not counted.

| chapter | village pl-2 | town pl-1 | metropolis pl-16 | now, all three |
|---|---|---|---|---|
| Cover and contents | 7 | 7 | 7 | 0 |
| Overview | 4 | 1 | 6 | 0 |
| Tonight | 5 | 5 | 9 | not printed |
| Foundations | 3 | 3 | 3 | 0 |
| Plot hooks | 2 | 2 | 2 | not printed |
| Institutions, Services | 3 | 4 | 6 | 0 |
| Economics, Resources | 7 | 8 | 10 | 0 |
| Power | 80 | 184 | 183 | 0 |
| Defence, Outlook | 8 | 13 | 17 | 0 |
| NPC quick reference | 7 | 11 | 25 | not printed |
| NPCs | 18 | 21 | 34 | 0 |
| Daily life, Traditions, History | 9 | 12 | 16 | 0 |
| Rumours | 23 | 35 | 58 | 0 |

## What the tests hold
- `tests/pdf/playersPdf.<size>.test.jsx`, twelve settlements of the six sizes, six of them in a crisis, each untouched and with each of the eight kinds of
  hide laid one after another (person, house, power, tie, quarrel, hook, single text, face of the seat), through the server's own answer: every piece of
  text in the file is held against the reader's page of the same answer, sheets, title, bookmarks, links and all. Extra are the cover, the contents, the
  heads and the page numbers. What the page has and the file has not must be on the closed list below.
- `tests/pdf/playersPdfEntry.test.jsx`: what the entry takes and refuses, that the two entries stay apart, and that the proof itself can fail.
- `tests/pdf/enhancedCopyPrinted.test.jsx`: every rewritten field of an enhanced copy, in the full file.

## What the reader's page has and the file leaves out
(`OMITTED` in `tests/pdf/playersPdf.shared.jsx`, each with its reason there.)
- Ways about the page: filters, counts, "go to", the heads of an empty page.
- Power: the houses behind each power, who could contend, who is rising in each power, and what is told of a quarrel there (its row on Overview stays).
  The printed dossier has no such parts.
- Economics: the food stores and the table of the settlement (the figures and the one sentence are printed), the trades that are no chain of goods.
- Institutions, Services: the marks beside a service in its house, and the sentence on a house in trouble (the marks are printed on Services).
- Overview, Defence: a note beside the word on magic, the walls' one sentence, the note on money for one threat, what a crisis does if nothing is done.
- Said once instead of twice: a pair's two trades, a price's reading, the crises in one line, the culture on Daily life.

