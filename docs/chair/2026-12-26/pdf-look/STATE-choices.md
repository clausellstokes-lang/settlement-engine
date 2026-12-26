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

Nothing of this lane's own: it is closed. On the merged tree the build and the boot are green, and so are the named tests below. FRAME is merged here as it stood with "the long word has its room" and with SECTIONS in it.

Looked at: the panel at 1440, 820 and 390 px by day and by night (44 px high at phone width; the size follows the browser's region); the two
sheets for a thorp, a village with a maker's own rites, a town, a metropolis, a siege, a town without magic, on both sizes and both papers.
A real export in a browser from the button to the file: 46 sheets on A4 and vellum, each picture in the file once, none fetched before the
press; 7.7 s the first time and 2.9 s the second on a dev server; Letter on plain paper holds no picture but the seal.

## What is red and why

- `tests/architecture/layerBoundaries.test.js`, the positive anchor: `sections/Relationships.jsx` no longer reads the tie colours (SECTIONS).
- `tests/lint/presumedThings.walker.test.js`, "no strip without its row": red at the start with nine rows; four more now, all in SECTIONS'
  files (below). The other reds of that file are the start's.
- Everything else run here is green or red at the start under the same name; the eight of `observedShapeReaders.walker` are the start's too.
- Not run here: `node scripts/check-observed-shape-readers.mjs` needs the whole history, and this checkout holds a part of it.
- The first page: 230 B more raw, about 90 B more gzip, 35 B less Brotli than the start commit: the two setters and two defaults. No picture, no
  address and nothing of `src/pdf` is in it. The four budget lines that are red in `vendorPdfLazy` with a build are red at the start as well.

## Decided here

- A language that names no region ("en", "de") prints on A4: only a region named as the United States, Canada or Mexico gives US Letter.
- The narrated export composes Magic and Traditions from the narrated copy, as the site shows them, where that copy is a whole settlement.
- A rite "set aside under an overlord" keeps that word beside its motif: today's print says it, the page says "Last held: set aside".
- The line "The traditions this settlement keeps, its founding rite included." stays over a lit town's register, as today, and over nothing else.
- `tests/pdf/fullPdf.smoke.test.js`: the worker is asked after the pictures, so the test of its deadline waits for that first.
- Three tests of the Traditions chapter compose its rows first: the chapter no longer reads the record.

## Asked of the others

Answered by FRAME: one page "Traditions" for every case, and the room of a long value in three columns.

**SECTIONS: `presumedThings.walker` counts four new reads in your files as a pool unwrapped before its draw.** `AIAppendix.jsx` with
`(compass.hooks || [])`, `(compass.redFlags || [])` and `a.identityMarkers.filter(...)`; `ResourcesProduction.jsx` with
`(r.priorityNotes || [])`. They are printed words and no pools, so another way of writing them is enough. And the anchor in
`layerBoundaries.test.js:373` looks for the tie colours in `Relationships.jsx`: it needs another true import to stand on.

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
