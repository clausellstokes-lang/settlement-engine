# SITE-PAGE FOUNDERS: STATE

Seat: SITE-PAGE FOUNDERS of the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Branch
`lane/site-page-founders-2026-12-08`, cut from the join `lane/fourth-join-2026-12-06` at
`954738e6973345e8f8a95f5e4f519ba27f6027db`. Brief: the chair's `docs/chair/2026-12-08/seventeenth/prompts/START-SITE-PAGE.txt`
plus the seating prompt. Pages, in order: THE FIRST HUNDRED (`/first-hundred`), then THE FOUNDERS' HALL
(`/founders`, which waits for the chair's ruling on its form).

## UNIT 0: THE HALL'S PIN (DONE, CONFIRMED)

`tests/copy/hallWordsPin.test.jsx` was red at the base (line 5). Measured: the whole difference between
`tests/copy/pins/hall-words.txt` and what the Hall prints at the base is five lines, each a RULED-4 row
(PLEDGES section 5): L5 HC4, L7 HC1, L8 HC2, L9 HC3, L11 HC6. Nothing else differed. Re-recorded by
`PIN_WRITE=1` in commit `e6cb6e4a92` (old beside new in its message), then green without it. From that
commit to the close this pin stays unmoved and green.

## THE FIRST HUNDRED (`/first-hundred`, view `first-hundred`): PART 0, MEASURED AT THE BASE (CONFIRMED)

Base `954738e697`, built by the proof tool (`node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build
--tree <base> --work <dir>`), served from its e2e build on 4181. Measures by `tools/pageMeasures.mjs` (this folder; the ground
lane's `legalMeasures.mjs` with blocks chosen by selector, plus line length per paragraph, sizes and signs), the ground lane's
`scrollCost.mjs` and `printMeasure.mjs`, and the proof tool's `take`. Its painting today: none of its own in
`PAGE_BACKGROUNDS`, so the default (`create`), under the scrim of a clean view.

### (a) The page today

| | 1440 | 390 |
|---|---|---|
| Page words (proof tool / main's innerText) | 129 / 124 | 129 / 124 |
| Headings | h1 "The First Hundred" (28 px, Lora bold); no h2 | same |
| Screens | 1.1 | 1.3 |
| Body text sizes (px: blocks) | 15: 2, 13: 2, 12: 3, 11: 2, h1 28 | 15: 2, 14: 1, 13: 2, 12: 4, h1 28 |
| Lead line | Lora italic 15 px, body ink | same |
| Paragraphs of 3 lines or more (chars a line) | none (the two long ones run 2 lines at the page's 1200 px) ; lines overall median 64 | 2: 51.5 and 38.3 (median 51.5, largest 51.5); lines median 46 |
| Signs: stripes, gradients, corners, shadows, tinted | 0, 0, 0, 0, 1 (the empty roll's box: tinted ground, dashed edge); plus a 2 px gold rule over the dedication and a gold rule over the closing line | same |
| Worst contrast of text over what lies under it (min / 1st percentile) | 1.36 / 1.65 | 1.12 / 1.41 |
| Scrolling, 3 runs (frames, dropped) | 18, 1 / 18, 1 / 18, 0 | 33, 0 / 33, 0 / 33, 0 |
| Print (ground share, pages) | 1.0, 2 | 1.0, 2 |

### (b) The map: what a visitor sees, top to bottom, and the device it becomes

| What the visitor sees today | Device |
|---|---|
| Small gold capitals "THE FIRST HUNDRED" over the title (printed today, so kept) | 2, head: the kicker |
| The title "The First Hundred" | 2, head: h1 |
| The italic line "The earliest people to make a home here…" | 2, head: the deck |
| The dedication: a lead line in larger serif, two smaller sans paragraphs, the last with a gold link to the Hall; a gold rule above, a hairline below | 3, prose (16 px reading serif; the link in body ink, underlined); the two rules go |
| Empty roll (as it ships): a tinted box with a dashed edge, the italic line "This roll is still being written. The first 100 places are open." and the gold button "Forge your first settlement" | 13, the notice (one state, one way onward), the button as the page's one gold action in 7's action row, by the shared Button as it is; the box goes |
| Named roll (none ships; a constructed state): the count line "N of 100 named" in small capitals over a grid of cards (a name, a note, "Since …") | 12, the ruled list: the count line as its group head (`sg-roll-group`), one row a name (the note under the name; "Since …" as its one figure); the cards go |
| The closing line "A member is shown by the display name they chose… quietly counted: 100." under a gold rule | 3, prose under 4, the grammar's rule |

No row is a question; no row needs a rule of the page's own. Sections stand under the grammar's rule (the seating prompt's
point 9): the roll's section and the closing line's.

### (c) Ids and anchors

On the page: NO id. Links out: "the Founders’ Hall" to `/founders` (a click goes through `onNavigate('founders')`); the
button to Create (`onNavigate('generate')`). Links in from `src`: the Hall's return leg (`FoundersHallPage.jsx`,
`viewToPath('first-hundred')` = `/first-hundred`); the route table (`src/lib/routes.js:113`); the description
(`src/lib/seo.js:109`). No link lands on a section of the page. All resolve after.

### (d) The pins: every test that reads a file this page changes

| Test (by name) | Reads | Base | Moves? |
|---|---|---|---|
| `tests/design/firstHundredGrammar.test.jsx` (NEW) | the page | 10 red | green at tip |
| `tests/components/phoneChromeFloor.census.test.js` | the page's import closure | `/first-hundred` files 6, floored 4, ruled 1, bare 0 (red at base on 13 other rows) | LOWERED: files 6 -> 4, floored 4 -> 0 (the page leaves Page, PageHeader and the phone-scale helpers); ruled, bare unmoved |
| `tests/lint/presumedThings.walker.test.js` | the register row "Forge your first settlement" `b1b784fcdabf6b4f` | green | no (green at tip) |
| `tests/lint/observedShapeReaders.walker.test.js` | the baseline's rows on the page | 2 red at base (reads 2198 vs 2197: not this page) | no (same two reds) |
| `tests/lib/foundersHall.test.js` | the folder (the page is its named exclusion) | green | no |
| `tests/components/foundersHallPage.test.jsx` | the Hall's link to `/first-hundred` | green | no |
| `tests/config/viewGrounds.test.js`, `pageBackgrounds.test.js`, `tests/build/washOutlines.test.js`, `pageBackgroundsAssets.test.js`, `tests/components/washWrapper.test.jsx`, `tests/design/siteGrammarSheet.test.js`, `tests/lint/boundBookReport.test.js`, `tests/ui/landingRealmTwins.test.js` | `src/config/pageBackgrounds.js` (one name, one view added) | green | no |
| `tests/property/dossierProseManifest.test.js` | `pageBackgrounds.js` | 3 red at base (the dossier's mixed-pool arm) | no (same three) |
| `tests/lint/mutationCoverageManifest.test.js` | the manifest | TOTALITY red at base (`siteGrammarSheet.test.js`, the ground lane's) | one entry added for the new test; the same one red |
| `tests/lint/negativeAssertionAnchor.walker.test.js` (the anchor walker) | every test | 1 red at base (`washOutlines.test.js` lines 78, 79, the ground lane's) | no: the new test has no negative of that kind |
| `tests/lint/sovereigntyLightingContract.walker.test.js` (the sovereignty walker) | the estate's file count | red at base: 4165 against 3996 | 4166 with the new test file (+1); nothing re-recorded |
| `tests/copy/hallWordsPin.test.jsx` | the Hall | green from unit 0 | no |
| `tests/design/contrast.test.js`, `tests/lint/pageClashCensus.walker.test.js` | the tokens; the pages' clashes | green | no |

No door table (`tests/helpers/doorSites/*.js`) names a file this page changes. The words ceiling (`e2e/page-words.table.json`)
holds the page's words, which do not change.

### (e) Who else renders it

`FirstHundredPage.jsx` (with its `Honoree` row) is rendered by `src/AppViews.jsx` for the view `first-hundred` alone.
`FoundersRoll.jsx` is NOT on this page: it is mounted in About's manifesto (`AboutManifesto`), About's lane; left.
`src/config/pageBackgrounds.js` is shared: one name added to `WASH_NAMES`, one view to `VIEW_GROUNDS`;
`viewGrounds.test.js` holds every other view to its base ground.

## THE FIRST HUNDRED: PART 1, BUILT AND PROVEN (CONFIRMED)

Layout commit `2d19f7faa4`; pictures `5305a6d481` (sent to the chair). Outline name `first-hundred` (generated, `--check`
OK); view `first-hundred` listed `reading`. Phone position: none in `PHONE_POS`, so the centre top; looked at 390 and kept.
The shared Button is used as it is (its own small corner stays: it is the primitive's, not the page's).

| Proof | Base `954738e697` | Tip `2d19f7faa4` |
|---|---|---|
| `tests/design/firstHundredGrammar.test.jsx` | 10 of 10 red | 10 of 10 green; 6 plants each red its arm, restored sha256-equal (`tools/plants-first-hundred.sh`) |
| Text off the paper (`offPaper.mjs`) | (no `.sg`) | 0 at 1440 (23 boxes), 0 at 390 (26); plants bite: notice moved 560 px left at 1440, 6,384 px off; head lifted 150 px at 390, 7,637 px off |
| Body text | 15 px italic lead, 13/12/11 px sans | 16 px reading serif (6 blocks); deck 18 italic; h1 32 (28 phone); labels 14/13 |
| Line length, paragraphs of 3+ lines | 1440 none (2-line runs, 64 a line); 390 median 51.5, largest 51.5 | 1440 one, 69; 390 median 41, largest 41 |
| Signs (stripe, gradient, corner, shadow, tint) | 0, 0, 0, 0, 1 | 0, 0, 0, 0, 0 |
| Worst text contrast | 1.36 (1440), 1.12 (390) | 7.61 at both |
| Scrolling, dropped frames, 3 runs | 1440: 1, 1, 0; 390: 0, 0, 0 | 1440: 1, 0, 2; 390: 0, 0, 0 (worst 2 = twice today's 1, not past it) |
| Print (non-paper share inside main; PDF pages) | 100% (painting prints), 2 / 100%, 2 | 0.71%, 2 / 12.35%, 2: the gold button, two hairlines, the phone bar; NO painting (seen) |
| Proof tool, base beside tip (`proofPages.mjs compare`) | | first-hundred moved at 1440 and 390, text EQUAL, words 124 -> 124; founders, create, pricing, terms, compendium-entry, public-frame EQUAL TO THE PIXEL at both widths |
| Gates by name (step 7 + readers) | | viewGrounds, pageBackgrounds, washOutlines, washWrapper, siteGrammarSheet, pageBackgroundsAssets, boundBookReport, landingRealmTwins, foundersHall (lib), firstHundred (config), foundersHallPage, hallWordsPin, contrast, presumedThings.walker, pageClashCensus.walker: green. Red at base AND tip with identical lists (not this lane's): dossierProseManifest (3), observedShapeReaders (2), phoneChromeFloor (13 other rows), mutationCoverageManifest (siteGrammarSheet), negativeAssertionAnchor (washOutlines 78-79), sovereigntyLightingContract (file count 4165 -> 4166, +1 my test; pinned 3996) |

CEILINGS MOVED: `phoneChromeFloor.census` `/first-hundred` files 6 -> 4 (-2), floored 4 -> 0 (-4), at base / tip / difference.
FOR THE OWNER (the First Hundred): the words now stand on clear paper in one reading column with the painting round the
edges (on a phone across the head of the page); the dedication in the reading type at a comfortable size; a fine rule
before the roll and before the closing line; the roll's "still being written" line plain, the gold button under it (full
width on a phone). Nothing it says changed (124 words, text equal).
FOR THE OWNER'S SIGNING: nothing (no figure rises). Devices left out for want of a ruled word: none.

## THE FOUNDERS' HALL (`/founders`): PART 0, MEASURED; PROPOSAL SENT; NOT BUILT (waits for the chair's ruling)

### (f) The Hall today, in a visitor's words (base pictures `run-base/founders@1440.png`, `@390.png`; constructed states
rendered in jsdom with `fetchFounderChairs` mocked)

The painting (the default, `create`) shows above and below; on it, ONE DARK SLAB (FIELD_INK ground, square, 1392 px wide at
1440, edge to edge less 12 px at 390) holds every word: the red wax seal; "BY INVITATION, I–XXX" in small gold capitals;
the title "The Founders’ Hall" in cream; the italic line "Thirty chairs, given…"; a gold rule; "The Founders’ Covenant"
in gold with its three sentences (the third small and faint); a hairline; "Request a chair" in gold, "A letter may not be
answered with a chair.", and "Sign in to write a letter" (gold, underlined; signed in it is the gold button "Request a
chair", which opens the letter: its prompts, "Send the letter", "Not now"); last, the small faint line on the First
Hundred with "Read the roll". NOTHING stands on the painting itself.
THE THIRTY CHAIRS ARE NOT SHOWN AS THIRTY: by the owner's DISPLAY LAW (2026-08-02, `docs/DESIGN_FOUNDERS_HALL.md` §2;
held by `foundersHallPage.test.jsx` "ZERO UNFILLED CHAIRS reach the DOM" and `foundersHall.test.js` "never padded to
thirty") only HELD chairs render. With no server answer (the local build; the deployed site while the projection is absent)
the Hall prints no count and no empty line (HC4). With the answer and none held: "30 chairs stand ready" and "No chair has
been taken yet." With some held (constructed: I Ada, IV Brannoc a Developer, IX unnamed): "3 of 30 chairs held", then a
grid of plates (gold hairline, dark panel; "Seat I / Ada / Seated MMXXVI"; an unnamed one "This chair is held" in italic;
a staff ring as a band of its hue), then a fold "The roll, as a table" (caption, Chair / Founder / Seated). A plate is a
button: it opens THE DRAWER, a dark panel from the right with a gold left stripe: "Seat I", the name as its heading, the
bio or "This founder has not written a line for their plate. The chair speaks for itself.", "Nothing on this plate is shown
without its holder’s consent.", and a close "×". Signed in or out the plates and drawer are the same.

### (g) Worst contrast (the ground lane's measure, `tools/pageMeasures.mjs`)

No text box stands over the painting at either width (0 of 16 at 1440, 0 of 21 at 390): all stand on the slab. Worst text
over what lies under it: 5.19 at 1440 and 5.19 at 390 (the faint lines on the slab). Body sizes 16 (1), 15 (2), 13 (4),
12, 11 and 10 px; signs 0 stripes, 0 gradients, 0 corners, 0 shadows, 1 tinted (the slab); 111 words; 1.1 / 1.3 screens.

### (h) The counts and what a visitor can do

The thirty: `HALL_CHAIR_COUNT` = `FOUNDER_SEAT_CAP` = 30 (`src/lib/founderSeats.js:31`). The held: the public projection
`list_founder_chairs_public` (`fetchFounderChairs`, `src/lib/foundersHall.js:205`), null when unconfigured, on error or
on a non-array; `buildHallRoll` (held only, alphabetical, numeral-only after), `hallCount`. A visitor can: open a held
chair's plate (drawer; close); unfold the table; signed out, follow "Sign in to write a letter" (`/signin?next=/founders`);
signed in, write and send a letter (or read "already in hand" / "write again in N days"); at thirty held the letterbox is
absent and "The Hall is full: 30 chairs, 30 names." stands; follow "Read the roll". No purchase path
(`founderPurchasePathAbsent.test.jsx`); nothing proposed opens one.

### THE PROPOSAL (for the chair's ruling; nothing built)

(A) THE TERMS AS NUMBERED CLAUSES: the covenant's three sentences, the same words, as an ordered list of three clauses under
its heading, numbered by FIGURES (a list's own markers: not printed words, so the Hall's pin holds), in the prose device (a
rule of the page's own: `.sg .sg-prose ol` as the grammar's `ul`, decimal). GROUND: the slab goes (take out 1); the Hall
keeps its full painting and takes no wash, so the words sit on ONE READING SHEET OF FLAT PAPER OF ITS OWN (the grammar's
device 1 in its sheet form: page tone, square, no shadow), 666 px, centred over the full painting (painting on both sides at
1440; a 64 px band above at 390, paper edge to edge). Contrast: body ink on the paper, about 7.6 (the First Hundred's
measure). Replaces: the slab, the gold rule and the hairline round the covenant; the third sentence's small faint setting.
Stays: the seal, the head, the heading, the letterbox, the First Hundred line, the drawer. New words: none (the figures 1-3
are marks; the chair rules them). The alternative, if the gold-on-dark is the grandeur the law means: the same sheet in
the Hall's dark ground (it still counts as one tinted box).
(B) THE TALLY OF THIRTY AS A ROLL: THE CRUX: the roadmap's "thirty seats, those taken struck through" contradicts the
owner's DISPLAY LAW of 2026-08-02 (held chairs only; "three founders is a hall of three, never a hall of twenty-seven
vacancies"; scarcity in the counter, never in vacant pedestals), held by two tests. I do not build a vacancy against an
owner's order. RECOMMENDED: the grammar's ruled list of the HELD chairs only, under its group head, the counter line as it
prints ("3 of 30 chairs held" / "30 chairs stand ready"), each row the seat ("Seat I", as a figure column) and the name
("Ada" / "This chair is held", "Seated MMXXVI" as its fact), the row the button that opens the drawer as today; printed
only on the server's answer (HC4). Replaces: the grid of plates and the fold "The roll, as a table" (it repeats the list).
Stays: the drawer, the count's source and its condition. New words: none. IF THE OWNER OVERTURNS HIS DISPLAY LAW: thirty
rows I to XXX, a held seat's numeral struck through beside its name, an open seat its numeral alone; that needs a key in
words (e.g. what the stroke means), his word for an open seat if any, and the two ZERO-UNFILLED tests moved by his signing.
SKETCH (desk, words only): painting all round | on the paper: seal; BY INVITATION, I–XXX; The Founders’ Hall; italic
line | rule | 3 OF 30 CHAIRS HELD / Seat I · Ada · Seated MMXXVI / Seat IV · Brannoc · Developer · Seated MMXXVI / Seat IX ·
This chair is held | rule | The Founders’ Covenant / 1. The Hall has 30 chairs… / 2. A founder has… / 3. A founder is
shown… | rule | Request a chair / A letter may not… / Sign in to write a letter | The First Hundred line | painting.

## THE CHAIR'S RULING ON THE HALL (received 2026-12-08 ~20:53 UTC; recorded whole, NOT BUILT)

The First Hundred is ACCEPTED as built and proven (`2d19f7faa4`; the owner has its pictures).

(B) THE OWNER'S DISPLAY LAW STANDS: held chairs only, never a hall of vacancies. The roadmap's board of thirty seats is NOT
built, and neither ZERO-UNFILLED test moves (`tests/components/foundersHallPage.test.jsx`, `tests/lib/foundersHall.test.js`).
BUILD THE RECOMMENDED FORM: under the counter line as it prints, a ruled list of the HELD chairs, one row a chair, in the
words the plate prints today (the seat's numeral, the name, the seated line), each row opening the drawer exactly as its
plate does (the same control to the keyboard and to a screen reader: run `tests/lint/uiA11yContract.walker.test.js` by name
before and after); on the server's answer only; with no answer, no count and no list, as today. It replaces the plate grid
and the fold "The roll, as a table". THAT FOLD'S WORDS ARE A CUT: list them for the owner, old beside new, wave 4, with the
reason (the roll is now set as a ruled list): "The roll, as a table"; "Every held chair, in the order the Hall shows
them."; the heads "Chair", "Founder", "Seated"; the cell word "Held"; the empty-value dash. New: none.

(A) THE CLAUSES: accepted as proposed: the covenant's three sentences, the same words, an ordered list numbered by its own
markers (figures: the Hall's pin holds); the rule of the page's own (`.sg .sg-prose ol`, as the grammar's `ul`, decimal) in
a stylesheet of the page's own under `src/styles/`, with its arm in `tests/design/siteGrammarSheet.test.js`
(`breaches(css, '.sg')` equals `[]`), named here when built.
THE GROUND: THE FIRST FORM. The slab goes; the Hall keeps its FULL painting and takes NO wash (no `WASH_NAMES` entry, no
`VIEW_GROUNDS` entry for `founders`); the words stand on one reading sheet of flat paper over it (square, no shadow, the
grammar's measures: 666 px box, 552 px line). The Hall's grandeur is the full painting round the sheet. THE DARK
ALTERNATIVE IS NOT BUILT; for the owner's choosing by looking: ONE picture at 1440 of the same page with the sheet and its
text set in the Hall's dark ground by a mounted override NEVER committed to the product, beside the built one.

PICTURES, ONE COMMIT, ITS SHA TO THE CHAIR AT ONCE: the Hall at 1440 and at 390, base beside tip: as it opens today (no
chair held); and with a few chairs held by a fixture of the tests' own (the roll, and a row's drawer open); plus the one
dark alternative. At most fourteen files. (The proof tool's local build has no backend, so the Hall prints no count there:
the held-chairs pictures need the fixture mounted, e.g. the proof tool's configured build answering
`list_founder_chairs_public`, or a route stub of that call in the picture tool; say which.)

FOR THE OWNER, in STATE, two lines in a visitor's words: this page changes character more than any other rebuilt so far
(a dark slab becomes a paper sheet over the painting).

## RESUME PLAN FOR A SUCCESSOR (the Hall)

1. Read this STATE whole; the brief's start file and seating prompt (the chair's record branch); the files of the Hall:
   `FoundersHallPage.jsx`, `HallCovenant.jsx`, `ChairPlate.jsx`, `ChairDrawer.jsx`, `RequestChairLetter.jsx`,
   `hallRegister.js` (under `src/components/founders/`), and every test that reads them (search; at least
   `foundersHallPage.test.jsx`, `foundersHall.test.js`, `hallWordsPin.test.jsx`, `founderPurchasePathAbsent.test.jsx`,
   `phoneChromeFloor.census` row `/founders` (files 13, floored 8, ruled 1, bare 0), `uiA11yContract.walker`,
   `presumedThings.walker`, `observedShapeReaders.walker`, the door tables if one names a Hall file).
2. Red first: a new `tests/design/foundersHallGrammar.test.jsx` (pattern: `firstHundredGrammar.test.jsx`): the root `.sg`
   with one reading sheet; the head; the covenant an `ol` of three; held chairs as `ul.sg-roll` rows under the counter,
   each row a button opening the drawer; no count and no list without an answer; no style of the page's own outside the
   shared Button and the drawer. Plants as `tools/plants-first-hundred.sh`; a manifest entry (rationale, like the First
   Hundred's). The Hall's pin (`hallWordsPin`) must stay green UNMOVED except for the ruled cut of the fold's words if
   the pin's state prints them (it does not: the pin's state holds no chair, so the fold is absent; it stays unmoved).
3. Build; pictures (`tools/pictures.mjs` extends with a fixture; at most 14 files; sha to the chair at once); proofs as
   the First Hundred's (`offPaper.mjs` cannot read a page with no wash: say so and use `pageMeasures.mjs` contrast); the
   proof tool base beside tip on the Hall, the First Hundred and the fixed set.
4. Remove the Hall's pictures in the commit before the close; merge `lane/fourth-join-2026-12-06` (COMMON-REBUILD 11),
   step 9, gates again, close `SITE-PAGE FOUNDERS BUILT <sha>`, one report to the chair.

## NEXT STEP

STOPPED by this seat at its context line (the chair's instruction for that case): the Hall is ruled and NOT built. The join
is NOT yet merged into this lane (no Hall change exists to clash; a successor merges before its close). The First
Hundred's pictures are removed in the commit before this close (the owner has them).

SITE-PAGE FOUNDERS STOP <the Hall, ruled, not built>

## SITE-PAGE FOUNDERS 2

`git rev-parse HEAD` at the seat's start: `a3dc68a866782c755644c0cc9abd4f75d8108296` (the expected tip). Seat: SITE-PAGE
FOUNDERS 2 (successor; this lane's one writer from 2026-12-08T21:18:54Z). It builds the Hall from this STATE alone, by the RESUME PLAN above.

### QUESTIONS SENT TO THE CHAIR (21:10 UTC), WITH THE DEFAULTS BUILT (vetoable)

Q1 THE CLAUSES AS AN `<ol>`. Three `<li>` in the DOM red the display-law test ruled unmoved:
`foundersHallPage.test.jsx` "ZERO UNFILLED CHAIRS reach the DOM" asserts `queryAllByRole('listitem')` has length 0 on the
whole page (the covenant renders in that state), and the file's helper `renderHall` waits for listitems equal to the chairs
held. DEFAULT BUILT: the three sentences as three paragraphs in `.sg-prose.sg-clauses`, numbered 1 to 3 by a counter of the
page's own stylesheet (the same figures on screen, still not words: the pin holds; no list semantics). Veto: an `<ol>`, and
the display-law test moves by the owner's signing.
Q2 THE STAFF RING. The plate's ring is a 3 px band of its hue (the li's background); the three ROLE RINGS arms read the li's
style. DEFAULT BUILT: the band stays on a ringed row, the row's control on paper inside it; the role word printed as today.
Veto: the band goes, the role word alone carries the role; two arms move.
ALSO SAID: the fold's cut reds "the table rung of the ladder carries the same roll" (it counts 6 table rows); it moves in the
cut commit to hold the cut. The First Hundred has NO rule of its own for paper (it stands on the wash); the Hall's flat paper
is a rule of its own in `src/styles/foundersHall.css`, held by an arm in `siteGrammarSheet.test.js`.

### (a) THE GUARDS, RED FIRST

`tests/design/foundersHallGrammar.test.jsx` (new; manifest entry, rationale): 17 of 17 RED at a3dc68a866, each by an
assertion on the page as it renders (no `.sg`, no head, no clauses, no ruled roll), none by an error of the test.
Before (at a3dc68a866, by name, verbose logs): `foundersHallPage.test.jsx` 24/24 green, among them "ZERO UNFILLED CHAIRS
reach the DOM"; `tests/lib/foundersHall.test.js` 39/39 green, among them "ZERO UNFILLED CHAIRS: the roll is exactly the held
chairs, never padded to thirty"; `tests/lint/uiA11yContract.walker.test.js` 14/14 green; `hallWordsPin` 1/1;
`covenantNames.census` 2/2; `founderPurchasePathAbsent` 7/7; `bottomAnchoredChrome.walker` 13/13; `rawButtonBaseline` 2/2;
`siteGrammarSheet` 10 + 2 skipped; `firstHundredGrammar` 10/10; `presumedThings.walker` 43/43. Red at base, not this lane's:
`phoneChromeFloor.census` (1 arm, rows other than `/founders`), `observedShapeReaders.walker` (2).

### (b) THE HALL, COMPOSED (CONFIRMED by the tests named)

Layout `991ca76eeb` (every word the page printed still printed, the fold set in the grammar); cut `a38a16e6d` (the fold's
words, its own commit). Files: `FoundersHallPage.jsx`, `HallCovenant.jsx`, `ChairPlate.jsx` (now a row of the ruled roll),
`RequestChairLetter.jsx`; new `src/styles/foundersHall.css` (the Hall's rules of its own under `.sg.sg-hall`: the flat paper,
the seal's place, the clauses' figures, the row's parts, the letter's fields), its arm in `siteGrammarSheet.test.js` (laws
broken: none; every selector under `.sg.sg-hall`; the paper `background: var(--sem-page-bg)` and nothing else). UNCHANGED:
`ChairDrawer.jsx` (the dialog: its dark panel and gold left edge stay, outside the sheet), `hallRegister.js` (its
`HALL_CEREMONY_CSS`, the plates' rise, is no longer mounted: the rise went with the plates), no `pageBackgrounds.js` entry
(no wash, no view ground). The sign-in link is set as the grammar's gold button (`a.sg-btn.sg-btn--main`), the page's one
way onward signed out; signed in, the shared Button as it was.
Tests at `a38a16e6d`: `foundersHallGrammar` 17/17 green; `foundersHallPage` 24/24 (both display-law arms unmoved and green;
the ROLE RINGS arms unmoved; "the table rung" MOVED in the cut commit to hold the cut, said to the chair); `foundersHall`
(lib) 39/39 with "ZERO UNFILLED CHAIRS ... never padded to thirty"; `hallWordsPin` 1/1 UNMOVED; `uiA11yContract.walker` 14/14
after (14/14 before); `covenantNames.census` 2/2; `founderPurchasePathAbsent` 7/7; `bottomAnchoredChrome.walker` 13/13;
`rawButtonBaseline` 2/2; `presumedThings.walker` 43/43; `siteGrammarSheet` 12 + 2 skipped; `firstHundredGrammar` 10/10;
eslint on the changed files clean.
CEILING MOVED: `phoneChromeFloor.census` `/founders` floored 8 (base) -> 5 (tip), -3; files 13 -> 13. The census stays red
on its other rows, the same list as at the base plus none of this lane's.

### THE CHAIR'S ANSWER (received 21:27 UTC): both defaults ACCEPTED, and the two notes

Q1 the clauses as three paragraphs numbered by the Hall's own counter, no list semantics, the display-law test and its
helper unmoved. Q2 the ring's band stays on a ringed row with the role's word, the three arms unmoved. The table rung's test
moves in the cut's commit and holds the cut. The paper: a rule of the Hall's own, with its arm.

### (c) PICTURES

One more layout commit first, `bbca06466` (seen in the first pictures at 390: the seated line broke in two; now on one line,
and on a phone the seat stands over the name; the Hall's sheet only). Pictures commit `81236896b`: thirteen JPEGs and a README
(fourteen files, each under 140 KB) under `pictures/`: today / the roll with three held / Seat IV's drawer, at 1440 and 390,
base `a3dc68a866` beside tip `bbca06466`, and the one dark alternative at 1440. THE FIXTURE ROUTE: each tree's CONFIGURED
build (the proof tool's `build`: Supabase at the mock host) with a ROUTE STUB in `tools/hallPictures.mjs` answering
`list_founder_chairs_public` by the tests' three-chair fixture; "today" lets that call fail, as the live site answers now. The
dark alternative: an override stylesheet injected by the picture tool on the tip (FIELD_INK ground and inks, gold-500 for the
rubric voices), never in the product.
