# The printed dossier in the site's own look

The PDF of a settlement and the site look like two brands today. A draft of the new look stands beside this file as
`draft.patch`; its pictures lie in `public/print/`. It was drawn over one town, by node alone. This is the order for building it
into the real export: every state, both paper sizes, the site's own road to the file, the tests, the guide.

Read before you open anything else: this file whole, then the five maps beside it.

| File | What it says |
|---|---|
| `states.md` | what the draft lost, what it still prints in the old look, what can be missing in a record |
| `tests.md` | every test the change touches: KEEP it, let it FOLLOW, or RECORD it anew |
| `caller.md` | the road from the button to the document: pictures, Magic and Traditions, the marks on goods |
| `choices.md` | the panel "Export dossier", its callers, where a choice is remembered |
| `books.md` | the other printed books, the guide's chapter, registering pictures, metadata, fonts |
| `leaves.py`, `art.mjs` | how the four leaves and the composed pictures were made |

The maps were read from the code before anything was built. Where a map and the code differ, the code is right.

## Three builders, three lanes

All three start from the same commit and work side by side. A file has one owner. Whoever needs a change in another's file asks
for it in their own STATE under "Asked of the others" and goes on.

**FRAME, `lane/pdf-frame-2026-12-26`.** Owns `src/pdf/SettlementPDF.jsx`, `theme.js`, `variants.js`, `src/pdf/primitives/`,
`src/pdf/lib/`, `sections/Cover.jsx`, `sections/TableOfContents.jsx`, `public/print/` with the scripts that make it and its
registers and notices, `docs/BRAND_AND_STYLE.md`. FRAME joins the other two lanes at the end, prints every state and closes the work.

**CHOICES, `lane/pdf-choices-2026-12-26`.** Owns `src/utils/generateSettlementPDF.js`, `ExportSheet.jsx` and the callers, the
remembered choice, the leaf that decides the size, the leaf that fetches the pictures, the composed pages Magic and Traditions
(the data in `src/lib`, and their two sheets `sections/Magic.jsx`, `sections/Traditions.jsx`), the leaf with the marks on goods in
`src/domain/display`, the Guide's sentence, the comments of the campaign PDF and the World Book.

**SECTIONS, `lane/pdf-sections-2026-12-26`.** Owns every other file of `src/pdf/sections/`: the parts that still wear the old look,
and the content the draft dropped.

Each owns the tests that hold its files. Order of the first hour: FRAME pushes the draft as code (below) within 40 minutes; CHOICES
starts at once on what does not need it; SECTIONS starts from FRAME's first push and merges FRAME again after each of its pushes.

## What the document is handed

FRAME writes these into the head comment of `SettlementPDF.jsx`; CHOICES hands them over by the same names.

- `sheetSize`: `'A4'` or `'LETTER'`; without it `'A4'`.
- `paper`: `'vellum'` or `'plain'`; without it `'vellum'`.
- `art`: `{ leaves: { hair1, hair2, flesh1, flesh2 }, cover, titles: { Summary, Systems, World, Notes } }`, each a string
  `data:image/jpeg;base64,...` or null; without it null. A missing picture gives a sheet in the page's own tone, never a failed
  export.
- `magic`, `traditions`: the composed pages, or null. The draft's `extraPages` goes.

Everything is plain and can be cloned to the worker.

## FRAME, first push: the draft as code

1. `git apply docs/chair/2026-12-26/pdf-look/draft.patch`, then delete the patch (the draft's own files go on from here).
2. The React context goes. Tab, page name, tabs, size, paper, leaves and the two maps of page numbers come to a chapter in its
   `chapter` prop, and each section hands `chapter` on to `PageChrome` and `ChapterBand`. No hook stands under `src/pdf`: most print
   tests walk the tree by hand and would throw (tests.md, fact A).
3. The two module maps (`STOOD`, `PERSON_PAGE`) are made anew for each document and travel in `chapter`: the worker lives on
   between two exports (states.md 1.1).
4. The pictures come from `art`. No path is left in `src/pdf`.
5. Lint is green: the sizes of letters stand in `theme.js` under names, none below 8 pt; no raw colour (the budget of 723 is exact);
   no unused name; imports at the head of their file.
6. Types, strict types, lint; push. Say in STATE "SECTIONS can start" with the commit.

## The look, kept exactly

The town's own record book, kept by a clerk and filed by a modern office: file tabs, page numbers, ruled registers with column heads,
"continued", ruled lines left for notes. No handwriting face, no cards, no boxes, no bar beside a text, no dots, no green, no gold
figures, no bullets.

- Every page of the dossier begins a new sheet. Every tab has a title sheet: the drawn map above and below, the name in the middle,
  its pages with their numbers, each a link.
- The head of a sheet: the settlement's name, on a page's second sheet "name . page, continued" as the draft sets it, and at the right
  the file tabs. The open one has no ground; the rule stands under all but it.
- Labels small, in Nunito, in the site's red. Words in Lora. Black rules between the parts of a page, hairlines `#B09C70` inside them.
- A register says its column heads again on every following sheet. Labels of people stand in a column of their own. Ties are sorted by
  what binds them, the kind in the left margin.
- Marks on goods with their key lines under the list, printed only where a mark stands.
- Free room at the end of a page: a black rule, "NOTES" in red, dotted lines; nothing where fewer than four lines fit.
- The foot: seal, SettlementForge, "Page 3 of 46".
- The cover: the painting of the settlement's own size, the name, then ruled fields (Governed by, Prosperity, Safety, Printed, Campaign),
  at the foot the seal with the name and the motto.
- The paper: vellum. Opening = floor(sheet / 2). Odd openings show the hair side, even ones the flesh side; left-hand sheets are
  mirrored; leaf 1 and leaf 2 take turns with every second opening. Nothing flat is laid over the vellum. "Plain" is a white sheet
  without leaves, without the cover's painting and the title sheets' map; rules and words are the same.

## Rulings

1. **Nothing today's PDF says is lost.** What states.md section 2 lists as dropped is printed again in the new look: on the cover the
   crisis sentence, the safety line, "Founder edition", "Narrated", "Free preview. Forge your own at settlementforge.com", the leading
   people, "N more inside.", a custom crisis in its words, the settlement's own small seal; at the head of a narrated sheet "Narrated";
   in Institutions the custom mark, the counts, the chain, "Notable:", the pressures; in NPCs a personality kept as one string, the
   power beside the name; on Overview the pointer to History for every tension. The two fields a reader can type in (`cover.campaign`,
   `tonight.scratch`) stay fields.
2. People are read from the record with a fallback to the view model; a person without a match is never left out in silence. An entry
   longer than a sheet wraps.
3. Two crises never run into the cover's seal.
4. On "Tonight" one of the two heads for notes goes. A narrated export with an empty appendix prints no title sheet "Notes".
5. In print the star means a maker's own content, on every page, as today; where one stands the page says once "Custom content", the site's
   own words. The draft gave the star a second meaning on Imports ("The land gives too little of it"). There the section sign takes its
   place, so the four marks are star, dagger, double dagger and section sign, and two can stand on one good.
6. A page that would print for itself what another says has one home: the sentence on relying on magic stands on Magic where Magic
   prints, else on Outlook.
7. `variants.js` gets a row `magic`: draft_brief and canon_dossier yes, timeline_packet and campaign_state no. One page "Traditions" for
   every case, a founding preview printed as the site shows it; a missing keeper or outcome leaves its line out.
8. The document says its language (en-GB) and has bookmarks: the four tabs, their pages under them. The word NOTES on free room can be
   read by a machine if that costs nothing; else it stays drawn.
9. The panel "Export dossier" gets two groups after "Text", only for the PDF: "Size" with A4 and US Letter, "Paper" with Vellum and
   Plain. Words side by side in the form the panel has, no `title` on the new buttons, no name that begins with "Export ". The choice is
   kept on the device with the other display choices. Where nothing is kept, the size follows the region in the browser's language: US
   Letter for the United States, Canada and Mexico, A4 for all others; one small pure function with a test. `onExport(variant, useAi)`
   keeps its two arguments. The page after a single purchase keeps `{ isAnonymous: false }`: the defaults are read inside
   `generateSettlementPDF.js`.
10. US Letter has its own margins (`page.letter`) everywhere, and the two fixed widths of 487 follow the sheet.
11. The pictures are fetched on the caller's side before the worker is asked, each with its own short time limit, `ok` and the first two
    bytes checked; a failure gives null and is asked for again at the next export; successes are kept. No fetch and no late import in the
    worker. "Plain" asks for none; the cover asks for the one of the settlement's size.
12. The covers of all six sizes are composed from `public/backgrounds/evolution-1` to `-6`, the title sheets from `settlements.jpg`. Never
    from a painting whose origin is not on record (books.md, section 3, lists the 23). The composed ones carry their painting's credit and
    a row in the register, the leaves are ours and are named so in the notices. Two makers under `scripts/`: one that only makes, one that
    re-encodes and keeps the credit.
13. The two slips of today's print go with the old look: lines in History without their full stop, and "Each tension is described in
    History." standing over conflicts as well.
14. The campaign PDF and the World Book keep their look; only the comments that call them like the dossier change.
15. No players' variant is built. No new content, no new setting beyond rulings 7 to 9.

Taste is settled by the draft and by `docs/BRAND_AND_STYLE.md`. A question that none of these answers goes into STATE with the answer you
chose.

## What the renderer does (@react-pdf/render 4.5.1)

- A `fixed` View with `render={({ pageNumber }) => ...}` may draw a picture; `transform: 'scale(-1, 1)'` mirrors it. The same string is
  embedded once however often it is drawn; a Blob or Buffer once for every draw.
- A picture over the whole sheet lies `position: 'absolute'` at the full height plus 1 inside one View of the height minus 1, or the words
  are pushed to a second sheet.
- JPEG, PNG and SVG only. A fixed Text carries no line height. A `render` function is asked again for each sheet.
- A heading and its first row in one unbreakable piece printed letters off the page: use `GroupHead`.
- A `render` text is not seen by tests that walk `children`: what a test must find stands in `children`.
- Nunito 700 and 800 have no italic.

## The tests

No test is deleted, skipped or weakened. KEEP: bend the draft. FOLLOW: set to the new truth, the reason in one line, never to less than
it held. RECORD: by its own door. A red you find is compared with the starting commit by name before it is called old. New cases, small:
the size and paper reach every sheet; a second export in the same worker does not show the first one's page numbers; no picture gives a
plain sheet and no error; every page of the site's dossier stands in the PDF; nothing of today's text is missing (a list of words from
before and after, in every state).

## The end

FRAME merges both lanes, then prints: a thorpe, a village, a town, a city, a metropolis; no people; one crisis, two crises; war and faith;
narrated with and without an appendix; draft and canon; founder; free; every variant; A4 and US Letter; vellum and plain. Every sheet is
looked at. Measured on every print: no word off the sheet, no heading alone at a foot, no sheet pushed by its own ground, each picture
embedded once, every link with a target, the file's weight, the time of an export in a real browser from the button to the file. The
guide's chapter "The printed dossier" and its lines at 94, 108, 142 and 510 say what the print does now. Then types, strict types, lint,
the build, `node scripts/boot-smoke.mjs --dist dist`, the named tests of all three lanes.

STATE files: `docs/chair/2026-12-26/pdf-look/STATE-frame.md`, `STATE-choices.md`, `STATE-sections.md`, true from the first push on: what
stands, what is next, what is red and why, what was decided, how to run the proof again.
