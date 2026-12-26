# STATE of FRAME (lane/pdf-frame-2026-12-26)

## FOR THE FIRST CHAIR

Two whole files to look at, forged for this alone, nobody's saved settlement: `look/town-a4-vellum.pdf` (A4, vellum) and `look/town-letter-plain.pdf`
(US Letter, plain), in commit 619c5c397. The tree holds them no more since the commit before the last; `git show 619c5c397:<path>` gives them.

## THE CLOSE: ENDED

The three lanes of the print are closed in this one. What the first chair still has to do: the recorded surfaces and the joining, both told below.

**Done**
1. CHOICES (3e0f56bbf8) and SECTIONS (f7c86e10ca) are merged whole. The one clash, `tests/domain/tonightSheetCast.test.js`, keeps FRAME's form.
2. Every state of the order printed on the merged tree and looked at as pictures (the long ones small, ten sheets to a picture; after the last three cures
   only the sheets they touch were opened again, the rest was measured): six sizes of place; peace, a siege, a famine, two and three crises; war and
   faith; narrated with and without the page Guidance; a maker's own house with its star and key line; a very long name; both sheets, both papers; Draft Brief,
   Canon Dossier, Timeline Packet and Campaign State. No players' variant exists. What was seen is cured (below).
3. Six readers who saw only pictures: two for the brand (both: one brand), two as game masters, two for faults alone. Faults are cured, then all was
   printed and looked at once more.
4. The words: every line the start commit prints was looked for in the new file, sentence by sentence, for eleven settlements. Nothing is gone. In other
   words now: the pointer to History at each tension, the note on a siege, "in their entry under NPCs" for "on their card". Three heads went: "Notes for
   tonight" (now "Notes"), "Others with influence" and "Everyone else" (the people stand under their powers).
5. Every page number in Contents and in the quick reference was held against its sheet in thirteen files: none is wrong.
6. Build, boot and real exports in a browser: "Measured" below.

**Cured in the close**
- A hyphen before a colon or a middle dot: the renderer ends a line between two pieces that touch, and between two spaces, and sets a hyphen there.
  `primitives/PrintText.jsx` gives the mark to the name before it, `theme.js` hands on each space alone. Test: `tests/pdf/nameAndItsMark.test.jsx`.
- A head alone at a foot: "Supply chains", "What they say", "Supporting capabilities", a power's name over its first person.
- What runs on says its name again, in one form (`Continued` in `PageChrome.jsx`): Tonight's people, hooks and crises, tensions, past events, chains, powers, the
  groups of every register. A power that moved whole, or whose last row fitted, is not said to run on.
- Sheets that stayed half empty: the trade lists and the people ask for the room they take, no more. A long power already ran on (SECTIONS).
- The years of the time bar stand under their strokes. The words of Systems health begin at one edge. A list's last hairline no longer lies on the next rule.
- The star of a maker's own content is red wherever a list prints it. Sentences of war and faith, and of what a person wants, end with a stop.
- `starred` (Dense), `typedByMaker` (Register) and `Continued` are the forms to use for the next page.

**Left, and why**
- "The powers (7)" over eight names: a bloc stands under the power it leans on and is not counted beside it, as on the page.
- Words of the pools (a comma between two sentences, one line for two ties, "Religion have"): the forge's, not the print's.
- Taste that two readers named and the settled look decides: the site's black ink blot is not in print, brown labels inside an entry, dotted lines on free room.
- Services name no seller beside a service; Institutions does. New content, so not built.

**Measured**, on the built site in Chromium, from the press on "Export PDF" to the file, first export then second, the start commit's build beside it

| | Before | Now, vellum A4 | Now, plain US Letter |
|---|---|---|---|
| Village | 28 sheets, 0.20 MB, 1.8 s, 1.0 s | 34 sheets, 1.51 MB, 1.8 s, 1.7 s | 36 sheets, 0.26 MB, 1.8 s, 1.6 s |
| Town | 33 sheets, 0.24 MB, 2.4 s, 1.5 s | 39 sheets, 1.54 MB, 2.3 s, 2.1 s | 40 sheets, 0.30 MB, 2.4 s, 2.3 s |
| Metropolis | 56 sheets, 0.42 MB, 4.4 s, 3.4 s | 69 sheets, 1.77 MB, 4.4 s, 4.7 s | 70 sheets, 0.52 MB, 4.6 s, 4.4 s |

No page error, no picture asked for before the press, none for plain paper, each picture held once, the second export letter for letter the first.

**The guide**, `docs/BRAND_AND_STYLE.md`: this lane's paragraphs are the whole of "### The printed dossier" (section 9) and three single rows elsewhere: "The foot of the
printed cover" (the table of places where the name stands), `public/brand/seal.png` (the marks), and the two lines on red in print in the section on colour. Nothing else of the guide is this lane's.

**The tests**, on the end state
- `tests/pdf` whole: green but for three old names, goldenViewModel (2) and recordBatteryReceiptOnly (1).
- The named tests of the three lanes outside `tests/pdf`, 212 files. Red, and red on the start commit by the same names: proseNumerics (3, from rows outside
  `src/pdf`; the rows of `src/pdf` match the record), tuningRegister (8), groveCircleSixSurfaces (1), storedTitleHonorific127 (1), titleKeyDoor127 (1),
  cultureTrueGrid.owner (1), storedHookShown (3), finalRecordCensus (1), tailCrisisBatch2 (1). The last four are green on the joined copy, and green on a trial
  merge of this lane into it: that lane cured them.
- `presumedThings.walker`: 5 red as on the start commit; not one row of `src/pdf` is new or stale any more.
- `writerReach.walker`: its lit row is struck, as it was lit by the same row on the start commit. The file ran no test before; now it runs, and ten names are red. The
  same ten are red on the start commit with the same row struck. They are the recorded corpus: for the close.
- `safetyReaderBytes`: both commits hashed and compared. Nothing outside the print moved: six surfaces of the screen, the view model and the journal, none of 300.
  `pdf.cover`, `pdf.overview` and `pdf.defense` moved in all 300, on purpose. Left for the close:
  `SAFETY_READER_BYTES_RECORD=1 npx vitest run tests/ui/safetyReaderBytes.test.jsx`.
- espionageRiderDormancyFence: green, its number untouched. Types, strict types and lint: green in the push hook. Build and boot: green at c20a7e811.

**Joining this lane with lane/join-7-2026-12-25** (tried, not pushed): six files clash. `docs/content/wiring-census.json`: either side, then the three commands.
`SummaryTab.jsx` and `PowerStrata.jsx`: that side, with `seenThrough` from this one. The three of the print: this side, and into it
- `DefenseSecurity.jsx`: `const crisesHere = crisesNamed(vm.defense.stress)`; the heading "Active crisis" becomes `{crisesHere.word}`, and `crisesHere.names ||` goes before
  `crisisNamePrinted(` in the line under it.
- `EconomicsTrade.jsx`: in the two `GoodsList` the `word` gets `exportTail(settlement, item)` behind an export, and `TOO_FEW_TAIL` behind an import that
  `importsTooFew(settlement, trade.imports)` holds.
- `Institutions.jsx`: nothing; its `CARD_ROW` is gone here, a kind keeps its first house by itself.
With that the four files above, the frame's tests and the print's nearest are green, and a city with two crises prints as it should.
## STOPPED 2026-12-26 07:22 UTC (before the close; the part above goes on from here)

All work was stopped by order, before the close. Nothing is half written in the code: the tree is clean and what is here passed types, strict
types and lint in the push hook. The task is ORDER.md beside this file; its last chapter, "The end", is what is left.

**The three lanes**
- CHOICES is closed ("CHOICES END:", 005847b6d4) and merged here whole.
- SECTIONS has NOT ended. Merged here up to 1f7c83a746. Its branch stood at af156b1c9d, two commits of work further (23529417a4, 57971175b0).
  The merge was tried without writing it: ONE conflict, `tests/domain/tonightSheetCast.test.js`. Both lanes cured the same thing (the walk has to
  go into components); take the SECTIONS side.

**Finished and proved**
- The draft as code, one `chapter` for every page: 5d38def96b. Covers, title sheets, leaves, their makers, credits, register, notices, the guide,
  bookmarks, language, the frame's tests: 38b479de2e. One page Traditions, no sheet with nothing but notes: 51ac372cac. A long value beside its
  label, a kind named again on the next sheet: 645a21fedd.
- Looked at by eye, every sheet: a town under siege (A4, vellum), a metropolis (A4, vellum), a village (US Letter, plain). Some sheets only: two crises and
  a famine on US Letter, war and faith, narrated with the page Guidance, nobody, Timeline Packet, a maker's own house, founder, free, a very long name.
  Printed and read by the measuring script alone, not by eye: thorpe, village, town, city, two crises and famine on A4, narrated without an appendix, Campaign State.
  Most of this was on the tree before a8f104c999; nothing was printed after the last two merges. The words were compared with the start commit's
  export: section "What was compared" below.
- Timed in a browser on a built site: section "What was measured" below.

**Not done, in this order**
1. Finish SECTIONS (its STATE-sections.md says what it still owes), then merge it as said above.
2. Print again and look at every sheet of all states named above, and of these, never printed: every variant in both phases side by side; a very long name together with
   two crises over a whole document on US Letter and plain; a maker's own house with its star and key line (one was printed, its mark was not found on
   the sheet that was looked at).
3. The gates on the merged tree: types, strict types, lint, the build, `node scripts/boot-smoke.mjs --dist dist` (NEVER RUN HERE), the named tests of the
   three lanes (their STATE files, "How to run the proof again"). The last build here was of 4603825245 and was green; two merges came after it.
4. To settle at the end: `chartProportionCensus.walker` (two rows of the old print are drawn no more; `flex: k === row.length - 1 ? 1 : undefined` in
   Overview reads as a chart), `characterDrift` (count of reads in Overview), `rawColorLiteral` (BUDGET is exact, 721 here; count again after the
   merge), `proseNumerics` (rows that left), `layerBoundaries` line 373 (its anchor needs another true import than the tie colours).
5. The last commit "FRAME END:", then the closing word with sheets, weight and seconds for a village, a town and a metropolis.

**One whole PDF from the command line:** `PRINT-BY-HAND.md` beside this file holds the scripts and the commands.

**Red, and why:** nothing of the frame's own is known to be red. Old reds, by the same names on the start commit, stand under "The tests" below; to them
belong also safetyReaderBytes (all 3300 rows, so it was NOT recorded anew), storedHookShown (3), finalRecordCensus (1), cultureTrueGrid.owner (1) and
`validate:packets`. Not run since the merges: the whole of `tests/pdf`; its first run is listed in tests.md's terms below, and SECTIONS has cured most.

**Open questions, with advice**
- A short document and then a full dossier in the same worker can lose full stops from the text layer or break a line inside a word. Old, measured by
  CHOICES (STATE-choices.md, "Asked of the others"), the start commit has it. Advice: a new worker for each export; a second export then takes about
  one second longer. Not built.
- On a metropolis each power is one unbreakable block, so four sheets stay a quarter empty. Advice: let a long one run on, its name said again.
- Tonight's notes take a sheet of their own when no room is left. Advice: leave it, the field to type in must stand somewhere.
- The renderer writes a harmless warning about a canvas without height where a page has no room left. Advice: leave it.
- 4603825245 reached GitHub without its push hook having passed (a push was refused, then the commit was found there). Types, strict types and lint were
  run on it by hand afterwards and were green.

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
