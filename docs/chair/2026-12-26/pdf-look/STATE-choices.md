# STATE of CHOICES, `lane/pdf-choices-2026-12-26`

## STOPPED 07:21 UTC, 2026-12-26

All work was ordered stopped. This section is for somebody who knows nothing of the session that wrote the lane.

**The ruling this lane was last building.** Every export of a settlement's PDF runs in a worker of its own. The worker is ended after its file,
after a cancel and after a failure; none ever draws a second document. The next worker may be started when the export panel opens, never more
than one idle, none left when the panel goes. The test: a Timeline Packet, then the Canon Dossier; the second file's text is letter for letter
that of the same dossier drawn first.

**How far it is built: whole, in this commit.**
- `src/utils/generateSettlementPDF.js`: line 96 the one idle worker, 122 `startPdfWorker`, 154 `readyPdfWorker`, 163 `dropIdlePdfWorker`,
  175 `renderPdfBlobInWorker`, which takes a fresh worker and ends it with the file, the failure or the deadline.
- `src/utils/pdfRender.worker.js`: no longer names its answers by an id; it answers once.
- `src/components/settlement/ExportSheet.jsx`, about line 91: readies the worker while the panel would make a PDF, drops it when it goes.
- `tests/pdf/oneWorkerOneDocument.test.js` (red on the code before, green on this) and `tests/components/exportSheetReadiesOneWorker.test.jsx`.
- The site has no way to cancel an export that is running, before or now, so nothing had to be ended there.

**Proved on this tree:** the named tests below, the build, the boot, and a real browser on the built site. The hook of this push ran types,
strict types and lint; the four checks were not run once more after it.

**What comes next.**
1. FRAME's lane does not hold this yet: it merges this lane from here.
2. Not begun: ten settlements nobody has looked at yet, printed through the real button (three sizes, a siege, a maker's own rites, US Letter,
   plain paper, one narrated copy), every sheet looked at; faults of this lane's files cured, those of others written under "Asked of the others".
3. What the others were asked stands under that name below.

**What is red and why:** under "What is red and why" below. One more line there is needed with a build present: `generationWorkerLazy.test.js`
holds the generation worker to a size that the start commit exceeds by the same bytes (3,810,773 B on both).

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
- One worker, one document (`generateSettlementPDF.js`): an old fault, the start commit has it. The renderer's fonts keep what a document
  drew; after a Timeline Packet the next dossier lost full stops from its text and broke lines inside a word. Each export now takes a worker
  that has drawn nothing and ends it with its file, its failure or its deadline. While the panel is open one worker stands ready, and goes
  with the panel. `tests/pdf/oneWorkerOneDocument.test.js` runs the real worker file in real threads: red on the code before, green on this.
  In a browser on the built site: the dossier after a packet is letter for letter the one printed alone; a town takes 3.1 s the first time and
  2.9 s the second (1.9 s with the kept worker); never more than one idle worker, none after an export or a cancelled panel.
  An export that is running cannot be cancelled on the site, before or now. Where no worker can be had at all, the page draws the document
  itself, and there a second document still meets the old fault: a page cannot be made new.
  The campaign PDF and the World Book have another engine and no worker; a sample settlement goes the settlements' own way.
- Magic and Traditions: composed in `src/lib/printedPages.js`, drawn by `sections/Magic.jsx` and `sections/Traditions.jsx`.
  `tests/lib/printedPages.test.jsx` draws the site's tab and the printed page and compares their letters whole, in every state.
- The Guide's sentence, the site's search and its index; "printer friendly" and "print at home" lead to the export. The comments of the campaign PDF.

## What is next

See STOPPED, above. On the merged tree the build and the boot are green, and so are the named tests below. FRAME is merged here as it stood with "the long word has its room" and with SECTIONS in it.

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

## How to run the proof again

`npx vitest run tests/lib/printSheet.test.js tests/lib/printArt.test.js tests/lib/printedPages.test.jsx tests/pdf/sheetReachesTheDocument.test.jsx`
`npx vitest run tests/pdf/oneWorkerOneDocument.test.js tests/components/exportSheetReadiesOneWorker.test.jsx tests/pdf/fullPdf.smoke.test.js`
`npx vitest run tests/domain/display/goodsMarksShown.test.js tests/pdf/traditionsSection.test.jsx tests/pdf/customRitesPdfChapter.test.jsx`
`npx vitest run tests/components/lookPanelsExportSheet.test.jsx tests/ui/exportSheetInPlace.test.jsx tests/store/lifecycleRoundTrip.test.js`
