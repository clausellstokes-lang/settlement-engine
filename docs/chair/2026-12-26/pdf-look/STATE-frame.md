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
- `sections/Magic.jsx` and the composed half of `sections/Traditions.jsx` are a first, plain drawing of the shapes in caller.md, so that the
  document has something to call. They are yours: replace them. The document calls `<Magic settlement chapter narrativeMode page={magic} />` and
  `<Traditions ... page={traditions} voices customTraditions nameById />`.

## Next
The guide, the tests.

## Red, and why
Not run yet over the whole of `tests/pdf`; that is the next step.
