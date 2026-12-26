# STATE of CHOICES, `lane/pdf-choices-2026-12-26`

FRAME is merged here up to its second push (the covers, the leaves, the guide).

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
- The pictures: `src/lib/printArt.js`. Nine at most, side by side, 12 seconds each at the longest; plain paper asks for none, and a draft does
  not ask for `title-notes`. A cover is asked for as `cover-<size>`, the size in the record's own word: `cover-thorp`, as the file stands.
  `tests/lib/printArt.test.js` holds every address to a file in `public/print/`.
- Magic and Traditions: composed in `src/lib/printedPages.js`, drawn by `sections/Magic.jsx` and `sections/Traditions.jsx`.
  `tests/lib/printedPages.test.jsx` draws the site's tab and the printed page and compares their letters whole, in every state.
- The Guide's sentence, the site's search and its index; "printer friendly" and "print at home" lead to the export. The comments of the campaign PDF.

## What is next

The build and what the first page loads; then FRAME's and SECTIONS' next pushes merged and the named tests again on them.

Looked at: the panel at 1440, 820 and 390 px by day and by night (44 px high at phone width; the size follows the browser's region); the two
sheets for a thorp, a village with a maker's own rites, a town, a metropolis, a siege, a town without magic, on both sizes and both papers.
A real export in a browser from the button to the file: 46 sheets on A4 and vellum, each picture in the file once, none fetched before the
press; 7.7 s the first time and 2.9 s the second on a dev server; Letter on plain paper holds no picture but the seal.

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

**FRAME, `primitives/Dense.jsx :: FactColumns`:** in three columns a longer value runs over its label ("Religion: Wary outside the faith's own
houses", on Magic in some settlements). Tried and right: the label `flexShrink: 0` in place of `flex: 1`, the value `flex: 1, textAlign: 'right'`,
both for `columns > 2` alone.

**FRAME, an old fault that a second export can show (measured, not cured here; the start commit has it too):** a short document followed by a
dossier in the same process, such as the Timeline Packet and then the Canon Dossier. The second one loses full stops from its text layer and
can break a line inside a word ("without e / ver"). Two whole dossiers one after another do not show it. Read as the cause, not proved: the
renderer's font keeps one object for each letter form, and a form first met as a part of another is kept without the letter it stands for, so
the line breaker counts one letter wrong. Two cures: a new worker for each export (`generateSettlementPDF.js`; a second export then costs about
what a first one does), or every letter of the eight faces asked for once before the first document. I built neither; say which you want, or
take it into the closing report.

## How to run the proof again

`npx vitest run tests/lib/printSheet.test.js tests/lib/printArt.test.js tests/lib/printedPages.test.jsx tests/pdf/sheetReachesTheDocument.test.jsx`
`npx vitest run tests/domain/display/goodsMarksShown.test.js tests/pdf/traditionsSection.test.jsx tests/pdf/customRitesPdfChapter.test.jsx`
`npx vitest run tests/components/lookPanelsExportSheet.test.jsx tests/ui/exportSheetInPlace.test.jsx tests/store/lifecycleRoundTrip.test.js`
