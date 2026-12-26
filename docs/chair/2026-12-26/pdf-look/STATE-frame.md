# STATE of FRAME (lane/pdf-frame-2026-12-26)

SECTIONS can start: from commit 5d38def9 ("FRAME ONE:").

## What stands
- The draft is code. No React context and no hook under `src/pdf`; no map lives in a module; no path to a picture is left there.
- `chapter` is the one thing a page is handed. Its shape stands at the head of `src/pdf/SettlementPDF.jsx` and does not change any more.
- `SettlementPDF.jsx` holds one list of pages (`pages`): tab, key, title, what draws it. Contents, title sheets, tabs and numbers are read from it.
- `sheetSize`, `paper`, `art`, `magic`, `traditions` are props of the document as ORDER.md names them.
- `theme.js`: `pageOf(size)`, `bodyWidth(size)`, `groundOf(paper)`, `sheetStyle(size, paper)`; the sizes of letters under names in `SIZE`.
- US Letter has its own margins on every sheet; "plain" is white without leaves, painting or map.
- The cover says again what today's says (ruling 1), with the field `cover.campaign`. Its picture grows from the foot where the words need room.
- Ruling 4, half: a narrated copy with an empty appendix prints no "Guidance" and no title sheet "Notes" (`appendixHolds`).
- Ruling 6: `ViabilityAssessment` is told `magicPrinted` and leaves the sentence on relying on magic to the page Magic.
- Ruling 7: `variants.js` has the row `magic`.

- Pictures, all in `public/print/`: `cover-<tier>.jpg` for `thorp`, `hamlet`, `village`, `town`, `city`, `metropolis`; `title-summary.jpg`, `title-systems.jpg`,
  `title-world.jpg`, `title-notes.jpg`; `leaf-hair-1.jpg`, `leaf-hair-2.jpg`, `leaf-flesh-1.jpg`, `leaf-flesh-2.jpg`. Makers: `scripts/compose-print-art.mjs`
  (needs Chromium; `CHROMIUM=<path>`), `scripts/gen-print-leaves.py` (leaves.py itself, since it makes the settled pictures again byte for byte). Rows,
  counts and notices are written; the tests of the register are green.
- Bookmarks (four tabs, their pages under them) and the language en-GB. The head cuts a very long name; Contents always stands on one sheet.

## For SECTIONS
- `chapter={chapter}` goes whole to `PageChrome` and `ChapterBand`. A list that runs on: `<Again stood={chapter?.stood} of="..." k={i}>` or
  `movedOn(chapter?.stood, of, k, pageNumber)`. A person's sheet: `chapter?.personPage`. The width of a page's words: `bodyWidth(chapter?.size)`.
- `Ledger` rows take `note` (a line of its own under the value) and `field` (a field to type in) beside `value`, `after`, `of`.
- Dead code of the old look was taken out so that lint has no unused name; the start commit holds it.
- Still standing and yours: the import of `economicsView.js` in `EconomicsTrade.jsx` (CHOICES makes the leaf), the two heads for notes on "Tonight",
  the grounds and bars states.md names, the lost lines of ruling 1 that stand in your files.

## For CHOICES
- All four things you asked are in: one page "Traditions" for every case, `traditions: true` for the brief and the canon dossier, only the maker's own
  rites where the variant prints no page, the two old props gone.
- The thorpe's cover is `cover-thorp.jpg`, by the record's own key, as its painting is; `src/lib/printArt.js` asks for `cover-thorpe`.

## For SECTIONS
- The three things you asked are in: the empty sheet with nothing but notes, the room before a ruler, "Narrated" in the red of every label.
- Cured in your `Register.jsx` (take it with the merge): a kind whose second row opened a sheet had no name in the margin; the first row did not tell
  where it stood.
- Seen on a metropolis: (1) a supply chain that opens a sheet does not say its group again. (2) Each power is one unbreakable block, so four sheets
  in a row stay a quarter empty; above some length its lines may run on, its name said again. (3) On Tonight "Sides: " is glued to the sides, so a
  phrase the site rewords (`linesResaid.js`) is not reworded there; in History it is, since the label is a Text of its own.

## The tests, by the lists of tests.md
- Set to the new truth and green (the frame's own): printPaletteContract, coverFootApart, exportDateSeam, printNarratedAndScene, fullPdf.render,
  brandDerivatives, organicLogo, freeFieldGlyphNotice, rawColorLiteral (721), aiMediaProvenance, brandAndStyle. New: `tests/pdf/bookFrame.test.jsx`.
- Old, red on the start commit by the same names: goldenViewModel (2), recordBatteryReceiptOnly (1), oneSpelling (2), presumedThings (5), proseNumerics (3),
  seedLoopTotality (2), seedNeverRendered (1), sourceCitationIntegrity (1), styleLaw (1), contractTestAntiVacuity (1), writerReach (the file).
- The rest of list 2 and the 1c rows on Economics, Overview and the people belong to SECTIONS' files.
- To record at the end: safetyReaderBytes (cover, overview, defence), proseNumerics' rows that left, chartProportionCensus.

## What was compared
Eight settlements (a thorpe to a metropolis, a siege, two crises, a famine), the start commit's own export against this one, word by word: no word of
today's print is gone but the chapter numbers. What is printed less often: the settlement's name and "Settlement dossier" in the heads, "and" between two
people, a tie's kind (once for its group), the three heads over the people.

## What was measured
On the built site in Chromium, from the press on "Export PDF" to the file (first export, then a second one), the start commit's build beside it:

| | Before | Vellum, A4 | Plain or no picture |
|---|---|---|---|
| Village | 2.2 s, 1.1 s | 2.3 s, 1.3 s | |
| Town | 2.9 s, 1.7 s | 3.0 s, 1.9 s | 2.9 s, 1.9 s (every picture a 404) |
| Metropolis | 5.5 s, 4.2 s | 6.1 s, 5.1 s | 6.2 s, 4.9 s (plain, US Letter) |

Sixteen prints (six sizes of place, siege, two crises, famine, nobody, war and faith, narrated with and without an appendix, a maker's own house,
Campaign State, Timeline Packet, plain, US Letter) read by `pdftotext -bbox` and `pdfimages`: no word off the sheet or in the foot, no word over another,
no heading alone at a foot, each picture held once.

## Next
Every state printed and looked at on the three lanes together; the time of an export in a browser; the gates.

## Decided here
- `leaves.py` stays Python: it makes the settled pictures byte for byte, a port would make others.
- The cover's painting is never stretched. It stands on the foot of the sheet; US Letter shows less sky, and a cover with more to say shows a larger
  piece of the painting's paper.
- A name too long for the cover's 46 points is set in 34, then 22. In the head of a sheet it is cut at a word.
- NOTES on free room stays drawn (ruling 8): a text there would have to know the room before the page is laid out.

## How to run the proof again
`npx vitest run tests/pdf/bookFrame.test.jsx tests/pdf/coverFootApart.test.js tests/pdf/printPaletteContract.test.js tests/docs/brandAndStyle.test.js`
`npx vitest run tests/build/aiMediaProvenance.test.js tests/build/brandDerivatives.test.js tests/build/thirdPartyNoticesPage.test.js`
