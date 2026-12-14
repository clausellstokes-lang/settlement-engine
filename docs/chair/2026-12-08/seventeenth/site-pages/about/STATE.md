# SITE-PAGE ABOUT: STATE

Seat: SITE-PAGE ABOUT, seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Branch `lane/site-page-about-2026-12-08`,
cut from the join `lane/fourth-join-2026-12-06` at `954738e697` (the base). Pages, in order: (1) About,
`/about/what-this-is` (view `about-what-this-is`); (2) the Roadmap, `/roadmap` (view `roadmap`).
Base build: `node docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build --tree ../base --work <scratch>/pb`
(a detached worktree of the base at `../base`, `node_modules` linked), served with
`npx vite preview --outDir <scratch>/pb/configured --port 4181 --strictPort`.
Part 0's measure: `node docs/chair/2026-12-08/seventeenth/site-pages/about/tools/pageMeasure.mjs --base http://localhost:4181 --route <route> --width <1440|390> [--json out]`
(committed; its header says what it counts). The gates this lane runs, by name: `tools/gates.txt` beside this file.

Note: the joined site-ground STATE has no "PART 3, THE LAYOUT: WHAT IS BUILT" section (its prose was not joined);
the worked example was read in code: commit `a9b4c56be` (`LegalPage.jsx`, `pageBackgrounds.js`, `siteGrammar.css`).

## PART 0: MEASURED FIRST (base `954738e697`, 2026-12-08, before any change to the product)

### (a) Each page today

| | About 1440 | About 390 | Roadmap 1440 | Roadmap 390 |
|---|---|---|---|---|
| Printed words (main, innerText) | 1,621 | 1,621 | 294 | 294 |
| Headings | h1 1, h2 6, h3 9 | same | h1 1, h2 7 | same |
| Screens | 4.42 | 7.23 | 1.37 | 2.31 |
| Body text sizes (p and li: size x count) | 13 px x14, 12 px x16, 15 px x1 | same | 16 px x7, 12 px x8, 15 px x1 | same |
| Line length, paragraphs of 3+ lines (chars/line) | 16 paras; median 113.3, largest 140.7 | 26; median 52, largest 59.6 | none of 3+ lines | 7; median 48, largest 53.7 |
| Left stripes | 4 | 4 | 0 | 0 |
| Gradients | 0 | 0 | 0 | 0 |
| Rounded corners | 1 (the demo's button) | 1 | 8 (7 status chips, the button) | 8 |
| Shadows | 0 | 0 | 0 | 0 |
| Tinted boxes (controls apart) | 4 (the AI box, the demo, the two comparisons) | 4 | 12 (7 item cards, 5 chips) | 12 |

The roadmap's entry counted 2,896 words, 17 headings and 13 stripes on an older About; the words lane and the
promises ruling have since cut it (the covenant band is gone). Its headings above are the page's whole outline.
About's headings: h1 "A settlement that remembers what your players did to it."; h2 The premise; A canvas to build on
and a world to explore; One tick, in dependency order (h3 x9: The inputs ... Every change carries a why-trace);
Where the AI fits; Examine it thoroughly; How SettlementForge compares.

THE LOOP DIAGRAM AND THE TICK DIAGRAM (SVG, viewBox 720 wide, scaled to their box). Today at 1440: 764 and 780 px wide
(scale 1.06 and 1.08; the 14 px station labels draw at 14.9 and 15.2 px, the 11 px notes at 11.7). At 390: 318 and 334 px
(scale 0.44 and 0.46; labels 6.2 and 6.5 px, notes 4.9 and 5.1). IN THE READING COLUMN, as a plate (552 px, its ring
1 px and 4 px of padding: a drawing 542 px wide): at 1440 scale 0.75, labels 10.5 px, notes 8.3 px; at 390 (sheet
padding 20 a side, 340 px) scale 0.47, labels 6.6 px, as today or a little larger. The drawing holds at both widths
and nothing in it is cut; at 1440 its labels fall from 15 px to 10.5 px. A QUESTION for the chair (sent): keep it
in the reading column (built so), or let the plate stand wider than the line at desk width.

### (b) The map (what a visitor sees, top to bottom, and the device it becomes)

ABOUT

| # | The element today | Becomes |
|---|---|---|
| 1 | Small capitals line "WHAT THIS IS" over the title | 2 head: `sg-kicker` (printed today: kept) |
| 2 | Title, h1 | 2 head: `h1` |
| 3 | The line under it, "A deterministic world simulator, and how it works." | 2 head: `sg-deck` (italic serif) |
| 4 | The maker's seal (HouseColophon, 56 px) | kept as it is, in place, at the head of the first section (a mark, not a box) |
| 5 | The opening paragraph | 3 prose |
| 6 | The loop diagram with its caption | 10 plate (`figure.sg-plate`, the caption its `figcaption`); nothing inside redrawn |
| 7 | Five sections, each an h2 with prose (premise, canvas, one tick, the AI, examine it) | 4 rule and section head, 3 prose |
| 8 | The tick diagram with its caption | 10 plate |
| 9 | Nine h3 points under "One tick" (heading and paragraph) | 3 prose with the grammar's `h3` |
| 10 | The AI box (slate left stripe, tinted ground, three bold verbs) | 3 prose: one paragraph in place; the stripe and the tint go |
| 11 | "See it for yourself" box (gold stripe, parchment ground) with "Forge this exact town" | its words in place: "See it for yourself" as the grammar's `h3`, the line as prose, the product's own Button as it is drawn (a second action, not gold); its refusal notice under it as today |
| 12 | The founders' roll (dormant: renders nothing until a founder opts in) | not touched (the founders' seat's) |
| 13 | "How SettlementForge compares" (h2) with two gold-striped boxes, each a capitals label and a paragraph | 4 rule and section head; each box's label as the grammar's `h3` (it is the box's heading), its paragraph as prose |
| 14 | No blockquote printed today; no group of three alike things | nothing |

ROADMAP

| # | The element today | Becomes |
|---|---|---|
| 1 | Small capitals line "ROADMAP" over the title | 2 head: `sg-kicker` (printed today: kept) |
| 2 | Title, h1; the line under it | 2 head: `h1`, `sg-deck` |
| 3 | "What ships, ships when it is ready." in a band ruled gold above, hairline below | 3 prose, its rules gone |
| 4 | Seven items, each a card (title h2, status chip, a paragraph of 1 to 3 sentences), in state order | three groups (available now 2, building 3, exploring 2), each under the grammar's rule; each item its h2 with its chip beside it as drawn today and its paragraph as prose (each is more than a name and one fact) |
| 5 | The gold button "Forge a settlement" with the line "The best way to see where this is going is to forge one." | 7 action row: the page's one gold action (the product's Button, primary, as drawn), the line beside it in body type |

A QUESTION (sent): the three states as sections need a heading each, and the page prints none today (the state's
word stands only on each item's chip). Built: each group under the rule with no heading of its own (no word added);
a heading is the chair's word to give.

### (c) Ids and anchors

About (all on `section` elements, each carrying `scrollMarginTop: ANCHOR_OFFSET` inline, held by `aboutSplit`):
`#what-this-is` (the opening), `#the-premise`, `#for-everyone-at-the-table`, `#how-it-works`, `#where-the-ai-fits`,
`#examine-it`, `#how-we-compare`. Inbound: the header's "About" -> `/about/what-this-is`; `/how-to` and `/how-to?tab=<t>`
-> `/about/what-this-is` or its anchor (`src/lib/routes.js` destinationForLegacySearch); `/compare`, `/compare/chatgpt`,
`/compare/worldographer`, `/compare/kanka` -> `/about/what-this-is#how-we-compare` (routes.js, seo.js);
`useAboutHashScroll` lands the fragment after paint. Roadmap: no id; inbound the footer's ribbon (`footer.roadmap`)
-> `/roadmap`.

### (d) The pins (every test that reads a file this lane changes; run on the base, figures below)

Files to change: `src/components/about/AboutWhatThisIs.jsx`, `src/components/about/CompareSection.jsx`,
`src/components/howto/AboutManifesto.jsx`, `src/components/howto/ForgeExactDemo.jsx`,
`src/components/howto/RoadmapPage.jsx`, `src/config/pageBackgrounds.js`, the generated `src/styles/wash/wash-about.css`
and `wash-roadmap.css`; new: `tests/design/aboutGrammar.test.jsx`, `tests/design/roadmapGrammar.test.jsx`, their
manifest entries and plants (`scripts/mutation-coverage-manifest.json`, `scripts/mutation-sweep.sh`).
The tests: `tools/gates.txt`. Base result: see GATES AT THE BASE below.

WOULD MOVE: `tests/components/aboutSplit.test.jsx` pin 3 ("every page family consumes primitives/PageHeader"; the
liveness anchor `<PageHeader\b` for AboutWhatThisIs): the ruling (prompt point 4) takes About off PageHeader as the
legal frame went. The arm is re-aimed, not weakened: About is held to the grammar's head (`sg-head`, one `<h1`), the
other four families stay on PageHeader. Listed FOR THE CHAIR below.
The kill list's `tintedCallouts` (exact): RoadmapPage's chip colours (`GOLD_BG`, `GREEN_BG`) stay with the chip, so it
does not move; checked at the tip.

### (e) Who else renders it

AboutWhatThisIs, AboutManifesto, CompareSection, ForgeExactDemo, aboutSchematics, HouseColophon, FoundersRoll: About
alone (`src/AppViews.jsx` 187; each imported only by the next up). RoadmapPage: `/roadmap` alone. `useAboutHashScroll`:
About and the Guide (not changed). `Page.jsx`, `PageHeader.jsx`, `Button.jsx`, `RefusalNotice.jsx`,
`UnderDevelopmentMark.jsx`: shared, not changed (About and the Roadmap cease to use Page and PageHeader).
`pageBackgrounds.js`: read by App.jsx for every view; only the two listed views move (viewGrounds holds the rest).

### GATES AT THE BASE (`tools/gates.txt`, 32 files by name, 2026-12-08 ~20:09 UTC): 28 files green, 4 red, 505 passed, 7 failed

The base's reds, NONE of this lane's files (named, left): `tests/lint/mutationCoverageManifest.test.js` totality (asks
an entry for `tests/design/siteGrammarSheet.test.js`, the ground lane's; and for this lane's new test, whose entry this
lane adds); `tests/lint/negativeAssertionAnchor.walker.test.js` (`tests/build/washOutlines.test.js` lines 78, 79: two
un-anchored negatives, the ground lane's); `tests/lint/observedShapeReaders.walker.test.js` two arms (violations 0 -> 1;
reads 2,197 -> 2,198); `tests/property/dossierProseManifest.test.js` three arms (the drift corpus). Each is compared
at the tip by its detail: this lane must leave each exactly as at the base.

RED FIRST, About (`tests/design/aboutGrammar.test.jsx`, five arms) AT THE BASE: (a) root, (b) own sizes/stripes/fills,
(c) rules and plates, (e) the wash listing RED; (d) the anchors GREEN (it holds a promise kept today, that they stay).

## PAGE 1, ABOUT: BUILT (layout `8bda96a8b`; pictures `161593efc`)

FOR THE OWNER (what he would see changed): About stands on clear paper over its painting, as Terms and Privacy do
(the painting shows at the sides on a desk and as a band at the head on a phone). The text is the reading serif at
16 px (it was 12 and 13 px) in one column of about 70 characters (it ran 113 at the median on a desk), so the page is
longer: 4.4 screens become about 6.5 on a desk. Each section stands under a thin rule with its heading. The loop and
tick diagrams stand as framed plates with their captions under them, smaller on a desk (labels 15 px -> 10.5 px).
The four striped boxes are gone: the AI's three stages are a paragraph; "See it for yourself" is a heading with its
line and its button; the two comparisons keep their capitals labels as heads over their paragraphs. No word changed.

RED FIRST (`tests/design/aboutGrammar.test.jsx`): at the base (a) (b) (c) (e) RED, (d) GREEN; at the tip 5 of 5 GREEN.
Plants (`tools/plants.sh about`), each reds its own arm alone, sha256 restored equal: (a) the sheet loses
`sg-sheet--reading`; (b) an h3 point's paragraph takes `fontSize: 13`; (c) the rule before each band dropped; (d) the
scroll margin dropped; (e) the VIEW_GROUNDS row dropped. CONFIRMED (executed). Manifest entry and sweep plant 169
(`site-page-about every section of About stands under the grammar rule`); `AboutManifesto.jsx` joins MUTATED_FILES.

PROOFS (tip build of `8bda96a8b`, served on 4182; base on 4181). CONFIRMED (executed):
- Text off the paper: 0 at 1440 (210 boxes), 0 at 390 (292 boxes). Plants bite: 1440 a plate moved 420 px left,
  134,858 px off; 390 the head moved 230 px up, 9,829 px off.
- Scroll cost (3 runs; dropped frames over 25 ms): base 1440 2/6/4 (an earlier pass 3), tip 1440 6/3/8 (an earlier
  pass 6); base 390 0, tip 390 4. Today's worst 6, twice 12: tip's worst 8 does not pass it. The tip page is longer
  (504 frames against 312 at 1440).
- Print: ground share 0.241 -> 0.023 at 1440, 0.186 -> 0.040 at 390; pages 3 -> 4 and 5 -> 6. The residue is inferred
  to be the two plates' ring tone (about 2 x 552 x 180 px), not the painting: UNVERIFIED by picture.
- The proof tool (`rebuild-guard/tools/proofPages.mjs`, base run against tip run): create, compendium-entry,
  public-frame, pricing, terms (the fixed set), the Guide and the Roadmap: EQUAL to the pixel and in text at 1440 and
  390. About: pixels moved (80.5% at 1440, 98.0% at 390; height 3,982 -> 5,882 and 6,099 -> 7,808); words 1,609 ->
  1,609 at both widths; text: three empty lines fewer (block boundaries of the removed boxes), no character of a word.
- Gates (`tools/gates.txt` with the new test, 33 files): 29 green, the same 4 red files and 7 red arms as the base,
  each with its base detail unchanged (totality now asks only `siteGrammarSheet.test.js`). The kill list exact: no
  ceiling moved (About's boxes used no pattern it counts). The door table `guide.js` (it names AboutManifesto):
  `doorsGuideAboutManifesto`, `doorsGuideSites`, `doorSites.walker` green before and after.

CEILINGS MOVED: none.

FOR THE CHAIR (not a figure; a ruled consequence): `tests/components/aboutSplit.test.jsx` pin 3, "every page family
consumes primitives/PageHeader": About is taken out of that list (the ruling: About ceases to use PageHeader) and held
by a new arm to the grammar's head (`sg-head`, `sg-kicker`, exactly one `<h1>`, no PageHeader beside it); its
liveness anchor reads `className="sg-head"`; the no-hand-rolled-h1 scan keeps the other three files.

FOR THE OWNER'S SIGNING: nothing.

LEFT OUT / LISTED: the founders' roll (`FoundersRoll.jsx`, rendered at About's foot, dormant) is not touched: the
founders' seat's. The maker's seal stays as drawn. Question 1 (the plate's width) sent to the chair.

## PAGE 2, THE ROADMAP: BUILT, HELD AT STEP 8 (layout `65574dfc3`; pictures `4bacfec21`)

FOR THE OWNER (what he would see changed): the Roadmap stands on clear paper over its painting, in About's reading
column. The seven items are no longer boxed cards: each is its title with its status tag beside it (drawn as before)
and its line under it in the reading serif at 16 px (it was 12 px). A thin rule parts what is available now, what is
being built and what is being explored; no heading was added for them. The gold band round "What ships, ships when it
is ready." is gone: the line is a paragraph. The gold "Forge a settlement" button stays under a rule, its line beside
it in the reading serif. The page is longer: 1.4 screens become about 2.3 on a desk. No word changed.

RED FIRST (`tests/design/roadmapGrammar.test.jsx`, four arms): at the base 4 of 4 RED; at the tip 4 of 4 GREEN. Plants
(`tools/plants.sh roadmap`, from `tools/plants-roadmap.inc`), each reds its own arm alone, sha256 restored equal:
(a) the sheet loses `sg-sheet--reading`; (b) an item's line takes `fontSize: 13`; (c) the rule before each state's
section dropped; (d) the VIEW_GROUNDS row dropped. CONFIRMED. Manifest entry and sweep plant 170; `RoadmapPage.jsx`
joins MUTATED_FILES. `tests/data/roadmapLedger.test.js` (claims parity: `orderedRoadmap()`, `entries.map(`, no title
in the source) green.

PROOFS (tip build of `65574dfc3` on 4182). CONFIRMED (executed):
- Text off the paper: 0 at 1440 (40 boxes) and 390 (58). Plants bite: 1440 the action row 420 px left, 25,463 px;
  390 the head 110 px up into the band, 15,078 px.
- Print: ground share 0.857 -> 0.008 at 1440, 0.779 -> 0.071 at 390; 2 pages each, before and after.
- The proof tool, base run against tip run (pages about, guide, roadmap and the fixed set): every page but About and
  the Roadmap EQUAL to the pixel and in text at both widths. Roadmap: pixels moved (95.3% at 1440, height 1,231 ->
  2,090; 97.1% at 390, 1,948 -> 2,614); TEXT EQUAL; words 294 -> 294. About as in page 1.
- Gates (`tools/gates.txt`, 34 files): 30 green; the base's 4 red files and 7 red arms, each detail unchanged. With
  the tree's own `dist/` built, `prerenderRoutes` and `sitemap` ran their dist arms too (skipped 7 -> 5): green.
- SCROLL COST, THE STOP: /roadmap at 1440, base dropped frames 0,1,0 and 0,0,0,0,0 over 39 frames (the page barely
  scrolls); tip 4,2,2 and 1,6,4,2,2 over 123 frames. Today's worst 1, twice 2: the tip passes it by the rule's letter.
  At 390 both 0,0,0. For scale on the same machine: /terms (on the wash) 1,2,2 over 369; /pricing (no wash) 6,3,7 over
  279; About base 2,6,4 / tip 6,3,8. SENT TO THE CHAIR for a ruling; nothing more changed on the Roadmap.

CEILINGS MOVED: none (the chip keeps its `GOLD_BG`/`GREEN_BG` and its corner; the kill list exact and green).
FOR THE OWNER'S SIGNING: nothing.
NOT BUILT (T-41): the dated list of what shipped. LEFT OUT for want of a ruled word: a heading for each of the three
states (question 2 to the chair).

## THE CHAIR'S RULINGS (2026-12-08, by message) AND WHAT WAS BUILT ON THEM

1. THE PLATES. At desk width a drawing spans the reading SHEET, not its line: a rule of the page's own,
   `src/styles/aboutPage.css` (`.sg .sg-plate.sg-plate--sheet`, at 601 px and over: the sheet's 56 px side padding taken
   back; the class is raised above `.sg .sg-plate` and `.sg .sg-block` because the grammar ships in a chunk shared with
   the legal pages, whose sheet can load after the page's own). Held by a new arm in `siteGrammarSheet.test.js` (the
   rule under `.sg`, no breach; plant: a 4 px corner, red, sha256 equal) and by About's arm (c) (each plate carries the
   class; plant: the class dropped, red). MEASURED at 1440 (tip build of `9846e6c36`): the loop 656 px wide, station
   labels 12.8 px, notes 10.0 px (was 10.5 and 8.3 in the column; 14.9 and 11.7 before the rebuild); the tick 654 px,
   its labels 11.8 px (its station words are drawn at 13, so the sheet's width brings them to 11.8, under 12; built at
   the sheet's width all the same, as ruled). Text off the paper with the plates so: 0 at 1440, 0 at 390. At 390
   nothing changed: 340 px, labels 6.6 px.
   FOR THE OWNER, A DEBT NAMED AND NOT BUILT: on a phone the two diagrams' labels are about 6 px, today and after. A
   drawing made for the phone is new work on the subject's own material, not layout.
2. THE ROADMAP'S THREE STATES: as built (three groups parted by a rule, no heading, the chip says the state).
3. THE HEADER ARM, RE-CAST in the ruled form (`tests/components/aboutSplit.test.jsx`, pin 3): the arm "What this Is
   writes its one h1 in the grammar's head" (my earlier source scan) is now "What this Is: its head is the grammar's
   (one h1, in .sg-head, no other) and it renders no shared page header" (rendered: `.sg-head` holds exactly one h1,
   the page renders no other; source: no PageHeader import or element). WHAT THE ARMS HELD BEFORE THIS LANE: "every
   page family consumes primitives/PageHeader" held About to PageHeader (About is out of that list; the other four
   families stay); the liveness anchor for AboutWhatThisIs was `<PageHeader\b` (now `className="sg-head"`); "the About
   pages roll NO lookalike header markup" scanned AboutWhatThisIs for no `<h1` (About is out of that scan; the
   re-cast arm holds its one h1). Plant: a PageHeader import added, the re-cast arm red alone, sha256 equal.
4. THE ROADMAP'S SCROLL COST: ACCEPTED. The rule as amended: where the base's page is shorter than two screens, the
   tip is held against the site's own noise in the same run (`/terms` on the wash, `/pricing` off it), and passes if
   its worst run drops no more frames than the worse of the two. The three rows (1440, 3 or 5 runs, dropped frames):
   /roadmap tip 4,2,2 and 1,6,4,2,2 over 123 frames (worst 6); /terms 1,2,2 over 369 (worst 2); /pricing 6,3,7 over
   279 (worst 7). 6 <= 7: it passes.

## THE CLOSE

JOIN MERGED: `lane/fourth-join-2026-12-06` at `692d26669e` (no conflict; `WASH_NAMES` and `VIEW_GROUNDS` carry
terms, refunds, privacy, about-what-this-is, roadmap; the generator's `--check` OK on the merge).
GATES ON THE MERGE (`tools/gates.txt`, 34 files, plus `tests/lint/moduleScopeCwdRatchet.test.js`): 30 green; the
base's four red files with the same seven arms and details; and the join's `moduleScopeCwdRatchet` (tests/build: 31
against 29; the chair named 30; this lane changes no file under tests/build or tests/lint). None is this lane's.
PICTURES: removed in the commit before the close (they are in `161593efc` and `4bacfec21`).
## (HISTORY) SITE-PAGE ABOUT STOP (Roadmap, step 8: scroll cost), LIFTED BY RULING 4 ABOVE

RESUME PLAN (a successor starts here, from this STATE alone):
1. Read the chair's ruling on the Roadmap's scroll cost, and on questions 1 (the plate's width) and 2 (state headings).
   If a heading word is given, it goes in a WORDING commit of its own (old beside new in STATE). If the plate is to
   stand wider, it is a page stylesheet under `.sg` (recipe step 6) with an arm in `siteGrammarSheet.test.js`.
2. Set up as COMMON-FOURTEENTH point 4; base worktree `../base` at `954738e697` with `node_modules` linked; build both
   with `proofPages.mjs build` (header of `rebuild-guard/tools/proofPages.mjs`); serve each `configured/` with
   `npx vite preview --outDir <dir> --port 4181|4182 --strictPort`.
3. Merge the join: `git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD`; keep every lane's
   entries in `WASH_NAMES` and `VIEW_GROUNDS`; `node scripts/generate-wash-outlines.mjs && node
   scripts/generate-wash-outlines.mjs --check`; the manifest and sweep entries (169, 170) and MUTATED_FILES rows kept
   beside other lanes'. Rerun `npx vitest run $(cat docs/chair/2026-12-08/seventeenth/site-pages/about/tools/gates.txt)`
   through `sh scripts/gate-tail.sh`, and both plant scripts.
4. Remove `pictures/` in its own commit; close `SITE-PAGE ABOUT BUILT <sha>`; one report to the chair.
FINAL PROOF (the proof tool, base `954738e697` against the tip build of `9846e6c36`, the plates at the sheet's width):
create, compendium-entry, public-frame, pricing, terms, the Guide: EQUAL to the pixel and in text at 1440 and 390.
About: pixels moved (80.8% at 1440, height 3,982 -> 5,949; at 390 exactly as at `8bda96a8b`, 98.0%, 6,099 -> 7,808);
words 1,609 -> 1,609; text: three empty lines fewer. Roadmap: pixels moved (95.3% and 97.1%); text EQUAL; words
294 -> 294. CONFIRMED (executed).

## SITE-PAGE ABOUT BUILT (the sha is the closing commit's, named in its subject's report to the chair)
