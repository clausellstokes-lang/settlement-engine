# STATE of CHOICES, `lane/pdf-choices-2026-12-26`

FRAME ONE is merged here.

## What the other two can take now

**SECTIONS: the marks on goods stand in `src/domain/display/goodsMarksShown.js`** (pure; `src/pdf` may read it).

- `isTransit(line)`: an export brought in and sold on (dagger, "Brought in and sold on").
- `isTerrainCritical(line, list)`: an import the land gives too little of. The list is
  `terrainCriticalsShown(settlement, trade)`, where `trade` is what `tradeListsAsPrinted` gave. `terrainCriticalsOf` alone, which the
  draft used, misses a raw good that is both won here and brought in.
- `isNecessity(line, settlement.economicState)`: "The settlement cannot do without it". On the site it stands only on a good without the
  land's mark.
- `shownCriticalsOf(list, imports)`: whether the key's line has a good to stand for.

**FRAME: `generateSettlementPDF.js` hands over `sheetSize`, `paper`, `art`, `magic`, `traditions`** by the names in ORDER.md.

## What stands

- The marks: `tests/domain/display/goodsMarksShown.test.js`. `economicsView.js` hands the three tests on; the site's readers did not move.
- The size by region and the sheet in force: `src/lib/printSheet.js`. The kept choice: `displayPrefs.printSize` (null: none made) and
  `printPaper`, with `setPrintSize` and `setPrintPaper`. The export reads the store itself, so no caller's bag got a key.
- The panel: "Size" and "Paper" after "Text", only for the PDF.
- The pictures: `src/lib/printArt.js`. Nine at most, side by side, 12 seconds each at the longest; plain paper asks for none. The covers are
  asked for as `cover-thorpe`, `cover-hamlet`, `cover-village`, `cover-town`, `cover-city`, `cover-metropolis`.
- Magic and Traditions: composed in `src/lib/printedPages.js`, drawn by `sections/Magic.jsx` and `sections/Traditions.jsx`.
  `tests/lib/printedPages.test.jsx` draws the site's tab and the printed page and compares their letters whole, in every state.
- The Guide's sentence, the site's search and its index; "printer friendly" and "print at home" lead to the export. The comments of the campaign PDF.

## What is next

Looking at the panel at three widths by day and by night; printing the two sheets in every state; the build and what the first page loads.

## What is red and why

Nothing known of this lane's own.

## Decided here

- A language that names no region ("en", "de") prints on A4: only a region named as the United States, Canada or Mexico gives US Letter.
- The narrated export composes Magic and Traditions from the narrated copy, as the site shows them, where that copy is a whole settlement.
- A rite "set aside under an overlord" keeps that word beside its motif: today's print says it, the page says "Last held: set aside".
- The line "The traditions this settlement keeps, its founding rite included." stays over a lit town's register, as today, and over nothing else.
- `tests/pdf/fullPdf.smoke.test.js`: the worker is asked after the pictures, so the test of its deadline waits for that first.
- Three tests of the Traditions chapter compose its rows first: the chapter no longer reads the record.

## Asked of the others

**FRAME, `SettlementPDF.jsx` and `variants.js` (ruling 7, one page "Traditions" for every case):**

1. `sections/Traditions.jsx` now draws `page` alone, and nothing without it. A town of the live world whose page could not be composed would
   today have a row in Contents and no page: `const showTraditions = Array.isArray(traditions) && (inc('traditions') || dmRitesOnly);`
   An empty list prints "No traditions recorded.", as the site does.
2. `draft_brief` and `canon_dossier` get `traditions: true`: with `false` and `'if-canon'` a draft's founding preview is never printed.
3. Where only the maker's own rites may print (the Timeline Packet, which says so in its description), the page is
   `inc('traditions') ? traditions : traditions.filter((rite) => rite.own)`.
4. The props `customTraditions` and `nameById` of `<Traditions>` can go; `voices` stays: a row carries `card`, the key of its quote.

## How to run the proof again

`npx vitest run tests/lib/printSheet.test.js tests/lib/printArt.test.js tests/lib/printedPages.test.jsx tests/pdf/sheetReachesTheDocument.test.jsx`
`npx vitest run tests/domain/display/goodsMarksShown.test.js tests/pdf/traditionsSection.test.jsx tests/pdf/customRitesPdfChapter.test.jsx`
`npx vitest run tests/components/lookPanelsExportSheet.test.jsx tests/ui/exportSheetInPlace.test.jsx tests/store/lifecycleRoundTrip.test.js`
