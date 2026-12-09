SITE-PAGE GUIDE 4 BUILT bcde714036332ac5676731fe2d8d6e7b60f818fc (the lane built and closed, 2026-12-08 22:15 UTC; started at b751bc6e8eea3dcab6fc5b54498608bb7e3a7e36; the join 741fe2e3c merged at 36a4c7d82; the close at the foot of this file).

# SITE-PAGE GUIDE: STATE

SITE-PAGE GUIDE STOP (Guide, part 1: the Living world part not yet composed). The seat reached its context line
(its own estimate, 120k) at 2026-12-08 ~21:05 UTC with this STATE current and the lane pushed; a successor starts at
the RESUME PLAN below. Three questions to the chair are open (below).

Seat: SITE-PAGE GUIDE, seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Start file
`docs/chair/2026-12-08/seventeenth/prompts/START-SITE-PAGE.txt` on `lane/chair-2026-11-08` (read at 423b49a977).
Branch `lane/site-page-guide-2026-12-08`, cut from the join `lane/fourth-join-2026-12-06` at
`954738e6973345e8f8a95f5e4f519ba27f6027db` (2026-12-08 ~19:50 UTC). One page: the Guide, `/about/guide` (view
`about-guide`). Outline name `guide`. CONFIRMED = executed in this seat's container; UNVERIFIED otherwise.

Tools (committed, `tools/` beside this file): `guideMeasure.mjs` (part 0 (a) and (c): words, text sha, headings, body
sizes, characters a line, signs, ids, in-page links; `--json`, `--text`); `gates.txt` (the 43 test files this seat runs
by name: every test that reads a file it would change, plus the recipe's step 7, the doors' tests, the census walkers).
The ground lane's tools are used as they are: `../../site-ground/tools/{scrollCost,printMeasure,offPaper}.mjs`.
Base build served: `npm run build`, `dist` copied to scratch, `npx vite preview --outDir <copy> --port 4181 --strictPort`.

## PART 0: MEASURED FIRST (base 954738e697, before any change to the product)

### (a) The page today (CONFIRMED, `guideMeasure.mjs` on the base build; scrollCost/printMeasure 3 runs)

| | 1440 | 390 |
|---|---|---|
| printed words (main's innerText, letters) | 2,190 | 2,190 |
| text sha256 (16) | 181efdf44485244c | 181efdf44485244c |
| headings (h1 to h4) | 25 | 25 |
| screens (document / viewport) | 5.35 | 11.93 |
| body text sizes (p, li, td, dd): count at each size | 12.5 px x31, 12 px x21, 15 px x1 | same (the inline sizes do not change on a phone) |
| characters a line, blocks of 3 lines or more: blocks / median / largest | 28 / 51.2 / 81.3 | 40 / 45.7 / 54 |
| left stripes | 13 | 13 |
| gradients | 2 | 2 |
| rounded corners (any radius > 0) | 28 | 28 |
| shadows | 0 | 0 |
| tinted boxes (own background with text) | 34 | 34 |
| scroll: frames dropped of 396 / 945 (3 runs) | 18, 23, 11 (worst 23) | 2, 5, 10 (worst 10) |
| print: share of main neither white nor page tone; PDF pages | 32.0%; 4 | 20.1%; 7 |

The roadmap's 2,543 words was the study's count before the words waves; 2,190 is today's. Stripes 13 as the roadmap's.
The gradients are the two dark cards (the concept essay, the living world's thesis). The corners are the 20 numbered
gold circles, the dot before the Quick start aside, the six premium chips, the FAQ's folds and the closed-door marks.

Headings today (level, size px, section id, text): 1 28 - Guide | 2 22 quick-start Quick start | 3 15 Your first
settlement | 3 15 Why it works this way | 2 22 power-user Power user | 3 13 Sliders, stresses and institutions | 3 13
Linking settlements as neighbours | 3 13 Managing Saved Settlements & Campaigns | 2 22 the-living-world The living
world | 2 18 Forge a settlement, then run its region for years. | 3 13 The faiths of Highmoor, contested | 2 15
Accounts and tiers | 3 13 No account | 3 13 Free account | 3 15 Cartographer | 2 22 reference Reference | 3 13 Look it up
in the Compendium | 3 13 Navigation | 3 13 Dossier tabs: Summary / Systems / World / Notes (four) | 3 13 In the Library
| 3 13 The Realm's map | 2 22 faq Frequently asked questions.

### (b) THE MAP, by section (what the visitor sees, top to bottom, beside the grammar's device)

| # | On the page today | Becomes |
|---|---|---|
| H1 | Title "Guide" (PageHeader, 28 px) | the head: `.sg-head h1` (32 / 28 px). Page and PageHeader no longer used |
| H2 | Line under it: "The Keeper's Handbook: ... in the Compendium." with a gold link | `.sg-deck` (italic 18 px), the link in the body's ink, underlined. No kicker (none printed today) |
| I | Section menu: five boxes, each a gold left stripe, the part's name and its one line | "In this guide" (RULED, N6; its own commit) over the grammar's ruled list (device 12, `.sg-roll`): each row the part's name as a link to its anchor, then its one line. Boxes and stripes go; the five lines stay (the printed text may move by the three words only) |
| S | Each of the five parts (section with id, h2 22 px) | `hr.sg-rule` + `section.sg-prose` with its id and its h2; the id stays on the section with today's scroll margin |
| Q1 | Quick start: "Your first settlement", steps 1 to 6 in numbered gold circles, an italic aside after step 3 behind a gold dot | h3; an ordered list in the prose (`ol`), its numbers the list's own; the aside a second paragraph of step 3, italic as today |
| Q2 | A tip in a tinted box with a gold left stripe | a paragraph of the prose: box, fill and stripe go |
| Q3 | Two columns at desk width (steps left, "Why it works this way" right) | one reading column, in today's DOM order |
| Q4 | "Why it works this way": the essay on a dark gradient card, a gold title line, five paragraphs with gold bold lead-ins (`VoicedConceptIntro`, the flag on) | h3 kept; the card's fill goes; the title line a paragraph in bold; the lead-ins bold in the body's ink |
| P1 | Power user: three parts in newspaper columns, each an h3, a paragraph, numbered circles, a tip box | one column; h3, paragraph, `ol`, tip as a paragraph |
| P2 | Two closed-door marks (`UnderDevelopmentMark`, realm) in "Managing saved" (its paragraph and step 6) | kept exactly where printed |
| L1 | The living world: a block closed-door mark, then the canon sentence with a gold link | kept; link in body ink |
| L2 | The thesis: a dark gradient card, an h2 "Forge a settlement, then run its region for years.", a block closed-door mark on the dark ground, a paragraph | the card's fill goes; h2 kept (level unchanged); the mark kept in place. A QUESTION: the mark is drawn with `ground="dark"` (its light-on-dark face); on paper it would be the light face. Changing the prop is a change to how the mark is drawn: I propose `ground` default (paper), its words and place unchanged |
| L3 | The painted diagram of progression, framed by a 1 px border, up to 1000 px wide | the plate (`figure.sg-plate` + `.sg-plate-ring`), nothing in it redrawn; it takes the reading line's width (552 px) |
| L4 | "Sample pantheon" in capitals, a premium chip (a pill), on a slate left stripe; h3; a paragraph; three rows of a deity and its facts; two lines with red bold labels | the stripe becomes a rubric head over a hairline: "SAMPLE PANTHEON" (capitals as today) with the chip's word as plain capitals beside it; h3, paragraph; the three rows a ruled table with no column heads (row heads the names, one cell of facts); the two lines paragraphs, their labels bold (the red kept: it is meaning) |
| L5 | "Accounts and tiers" (an h2) and three rungs side by side, each under a 3 px coloured top rule, an h3, a paragraph, a ghost button (the Cartographer rung's button withheld by its door, its mark after its text) | one column: h2 kept; each rung h3, paragraph, the product's own Button as it is; the coloured top rules go |
| L6 | The systems' lead paragraph, then the system cards in columns, each a slate left stripe, a bold title, a premium pill, a claim, an italic line | each card: the title as a rubric head over a hairline, the chip's word as plain capitals beside it (A RULE OF THE PAGE'S OWN: `.sg .guide-rubric` = Lora 16 bold in --oc-rubric, a hairline under it); the claim and the italic line as paragraphs |
| R1 | Reference: "Look it up in the Compendium", a paragraph with a gold link, eight rows of a gold link and its line over hairlines, a paragraph with the closed custom-content words and their mark | h3, paragraph; the eight rows the grammar's ruled list (device 12) as the index rows are; the last paragraph and its mark kept |
| R2 | Seven reference groups (Navigation, four Dossier tabs groups, In the Library, The Realm's map with its block mark): an h3 and rows of a bold label and its line over hairlines, in columns | each an h3 and a ruled table with no column heads: the label the row's head, its line the cell. In the reading column the label column takes about 10 to 12 rem; a cell under 12 characters a line at 1440 would be A QUESTION (measured when built, part 1) |
| F1 | FAQ: a paragraph, then `AccountFAQ` (shared with Account: nine folds drawn by `Disclosure`, their own box, caret and 12 px type; a closing italic line) | the paragraph in the prose. `AccountFAQ` sits in the sheet AS IT IS (not changed: shared). A QUESTION: on the paper its folds keep their own box, sizes and corners (the only boxes left on the page). For the grammar it would need its folds drawn as the grammar's folded list (native `details` over hairlines, the question in Lora 16, the answer in the prose): that is a change to Account's page too, so either a variant prop owned by the Account lane or a fold of the Guide's own over the same copy keys |
| X | The flag-off branch (`conceptIntro`, the plain header strings) | NOT recomposed, NOT deleted: `handbookVoice` ships ON (`flagRegistry.js:117`), so the branch prints to no visitor. It keeps its inline dark card; my arm renders the page as a visitor gets it (the flag at its shipped default) |

Not built (T-41): a date under the title; a search over the Guide; "Was this helpful?". No word added for any.
Step numbers: today they are printed text in the circles ("1" to "6" and "1" to "6" again). As the list's own numbers
they are drawn by the list (`::marker`) and leave the element's innerText. The visitor still reads each number; the
proof's printed text will differ by those digits and by "In this guide"; my proof says both, exactly.

### (c) Ids and anchors (CONFIRMED in the built base page and by search under `src`)

- In main: `quick-start`, `power-user`, `the-living-world`, `reference`, `faq` (each a `section`'s id, from
  `src/lib/aboutMapping.js`, scroll margin `ANCHOR_OFFSET`). In-page links: the five boxes (`#quick-start` ...
  `#faq`, all resolve); the skip link `#main-content` (outside main).
- Into the page: the footer's Guide link (`footer.guide`, view `about-guide`, `/about/guide`); the route table
  (`/about/guide`); the legacy addresses `/how-to?tab=quick|power|living|ref|faq` redirect to `/about/guide#<anchor>`
  (`destinationForLegacyTab`), landed by `useAboutHashScroll` (not changed). `/how-to?tab=compare` and a bare `/how-to`
  go to About, not here. No other link under `src` names a Guide anchor.

### (d) The pins (CONFIRMED: `tools/gates.txt`, 43 files, base run 2026-12-08 20:04 UTC: 36 green, 7 red by 10 tests)

RED ON THE BASE, NOT MINE (named and left): `mutationCoverageManifest` (totality: the ground lane's
`siteGrammarSheet` entry), `negativeAssertionAnchor.walker`, `observedShapeReaders.walker` (2), `proseNumerics` (exact
identity), `sourceCitationIntegrity.walker` (arm 2), `sovereigntyLightingContract.walker`, `dossierProseManifest` (3).

Would move with this change (each read whole before it is changed; figures said in part 1):
- `tests/components/aboutSplit.test.jsx` pin 3 ("ONE header writer"): HowToUse must import and render `PageHeader` and
  must not hand-roll an `<h1>`; its liveness anchor for HowToUse is `<PageHeader`. THE PAGE CEASES TO USE PageHeader
  (decided for this page), so these three arms red. A QUESTION for the chair: I propose the successor guard for
  HowToUse alone (its head is the grammar's: `className="sg-head"` with one `<h1>`; the liveness anchor becomes
  `className="sg-head"`), the four other families unchanged. The file is shared with the About lane.
- `aboutSplit` scroll-margin arms (512, 554, 568): each anchor's inline `scrollMarginTop` = `ANCHOR_OFFSET`: KEPT.
- `handbookVoice`, `howToInversion`, `aboutCurrent`, `howToUseLivingWorld`, `doorsGuideHowToUse`,
  `doorsGuideLivingWorld`, `doorsGuideSites` + `tests/helpers/doorSites/guide.js` (12 rows), `doorSites.walker`,
  `anonPreGenLocked`, `handbookClaimsParity`, `tierFacts.contract`: behaviour and words; expected unmoved (run after).
  `doorsGuideLivingWorld:62-63` holds the thesis mark's block display and gold colour (the dark face).
- Line-keyed registers: `proseNumerics` baseline holds four `LivingWorldTab.jsx` rows by line; `observedShapeReaders`
  holds rows for the three files; `sourceCitationIntegrity` holds citations by line (e.g. `handbookVoice.test.jsx:114`
  cites `HowToUse.jsx:73-81`). All three are red on the base already; part 1 reports whether my change adds to their
  diff (a row moved by a line shift would be a re-pin: FOR THE OWNER'S SIGNING, never re-recorded here).
- Ceilings that may only fall: `deepCraftKillList` (the four), `rawColorLiteral`, `forkedColorBaseline`: their figures
  at base and tip in part 1. `contrast`, `pageClashCensus.walker`: green on base.

### (e) Who else renders it

- `HowToUse.jsx`: the Guide alone (`AppViews.jsx:188`). `HandbookVoiced.jsx`, `LivingWorldTab.jsx`: imported by
  HowToUse alone. `ForgeExactDemo.jsx`: NOT on the Guide (rendered by `AboutManifesto.jsx`, About's lane): not mine,
  not changed. `AccountFAQ.jsx`: the Guide and `AccountSupportSection.jsx` (Account): not changed (question at F1).
  `UnderDevelopmentMark`, `Button`, `Disclosure`: shared primitives, used as they are. `Page`, `PageHeader`: no longer
  used by the Guide, not changed. `useAboutHashScroll.js`, `aboutMapping.js`: shared with About, not changed.
- `src/config/pageBackgrounds.js`: shared lines `WASH_NAMES`, `VIEW_GROUNDS` (one entry each added).

## PART 1: BUILT SO FAR (2026-12-08 ~20:55 UTC)

Commits on the lane after part 0 (f2fd340e04): 4bd3a979d (layout: head, index, Quick start, Power user, Reference,
FAQ; wash listing; `guidePage.css`; the red-first test; the manifest entry), 8b894185c (WORDS N6: "In this guide",
its own commit), the index-row link fix (layout), 98702aef0 (first pictures). Files: `src/components/HowToUse.jsx`,
`src/components/howto/HandbookVoiced.jsx` (the voiced essay's dark card off, words kept), `src/config/pageBackgrounds.js`
(`WASH_NAMES` + `guide`; `VIEW_GROUNDS['about-guide'] = { wash: 'guide', width: 'reading' }`),
`src/styles/wash/wash-guide.css` (generated: seed 65244, sides 194/190, head 114, foot 205; `--check` OK, terms and
privacy unchanged), `src/styles/guidePage.css` (the page's own rules), `tests/components/guideGrammar.test.jsx` (new),
`tests/design/siteGrammarSheet.test.js` (one arm for guidePage.css), `scripts/mutation-coverage-manifest.json` (one
rationale entry for the new test).

- RED FIRST (CONFIRMED): `guideGrammar.test.jsx` on a scratch copy of the base (`git archive 954738e697`,
  node_modules linked): 3 of 3 red. At 8b894185c: arm 1 GREEN, arm 3 GREEN, arm 2 RED on the Living world only
  (`LivingWorldTab.jsx` not yet composed: its system cards' stripes, pills and 12/12.5/13 px). Plants NOT YET RUN (they
  need arm 2 green): (1) drop ` sg-sheet--reading` from HowToUse's sheet; (2) `Tip` back to `<p style={{ fontSize: 12 }}>`;
  (3) the index href `#${u.anchor}x`. Each: sha256 the file, apply, run the test (that arm red), restore from a copy,
  sha256 equal.
- GATES at the layout commit (CONFIRMED, 17 files by name): green but `guideGrammar` arm 2 (above) and
  `aboutSplit.test.jsx` pin 3, three arms (PageHeader: QUESTION 3 sent to the chair). `aboutSplit` §3 "every nav card
  renders its sentence rung" stays GREEN: the index row is the link, its children the name then the line. The door
  tables `doorsGuideHowToUse`, `doorsGuideSites`, `doorSites.walker` GREEN before (base run) and after.
- PICTURES 98702aef0 (top at 1440 and 390, base beside tip) seen by this seat: the head, "In this guide", the ruled
  index and the start of Quick start on paper over the washed painting.

## FOR THE OWNER (what he would see changed)

The Guide: the painting is washed pale with paper under the words; the reading type is 16 px (was 12 to 12.5); one
column; the title and its italic line set plain; "In this guide" over a ruled list of the five parts in place of five
gold-edged boxes; numbered gold circles become a plain numbered list; tips and the dark "why it works" card become
plain paragraphs; the Reference's rows a ruled list. Not yet: the Living world part (still today's cards).

## FOR THE OWNER'S SIGNING

Nothing yet (sizes, first paint and the line-keyed registers are measured at the close).

## OWNER'S LIST (words)

| id | page | old | new |
|---|---|---|---|
| N6 | Guide, head | (the five boxes, no heading) | "In this guide" over the list of the five parts (RULED-2 row N6; roadmap 4.I2 add 1) |

## THE CHAIR'S RULINGS ON THE THREE QUESTIONS (its message of 2026-12-08 20:17 UTC; map (b) accepted as stated, the ordered list's digits as markers included, the proof saying so)

1. THE LIVING WORLD'S MARK: YES, the mark's own default (paper) face, same place, same words; the primitive is used as
   drawn, not changed. `doorsGuideLivingWorld.test.jsx:62-63` (today: the thesis mark `display: block` and colour GOLD,
   the dark face) is RE-CAST by this ruling to hold: the mark stands at that place (the thesis h2's next sibling) with
   its words, in the face that fits its ground (the default face). STATE names the arm with what it held and holds.
   Run `tests/components/doorSites.walker.test.js` before and after (its count of sites said, unchanged) and
   `tests/design/contrast.test.js` on the mark's new ground.
2. THE NINE QUESTIONS: on the Guide they are set OPEN, in the grammar, by a form of the Guide's own over the same copy
   keys (`accountFaq.<key>.q` / `.a` with `ANSWER_VARS`, `Q_KEYS`, as `AccountFAQ.jsx` reads them): each question an h3
   (the section's next level), its answer prose under it (roadmap 4.I2 add 3). No fold, no box, no corner, no type under
   16 px. `AccountFAQ.jsx` NOT changed; the Account page equal to the pixel. Any address that lands on one of the nine
   today lands after (search first). STATE says how many words the nine answers print and the screens they add; if more
   than one screen at 1440, send the chair the figure and go on. NOTE: the answers are hidden in folds today, so the
   printed text RISES by their words: the proof must say so (the chair's ruling, not a wording of this seat). The
   closing line ("Customer Support is on your Account page.", italic) stays, as printed text.
3. THE SHARED TEST `aboutSplit.test.jsx` pin 3: YES, for HowToUse's arms ONLY, in ONE FORM the About seat is given too
   (the joiner's merge mechanical): for a page composed in the grammar, the arm holds that the page's head is the
   grammar's (`.sg-head` holds exactly one h1, and the page renders no other h1) and that the page does not render the
   shared page header. No other page's arms, no shared helper changed (a needed helper is added beside). STATE names
   each re-cast arm with what it held (today: "every page family consumes primitives/PageHeader", "the About pages roll
   NO lookalike header markup" and the readLive anchor `<PageHeader` for HowToUse, which reds "the retired accordion
   machinery is gone").

Then on as the start file orders: the page, the pictures commit and its sha to the chair at once, then the proofs.

## RESUME PLAN (a successor starts here)

Set up: `npm ci`; base build served on 4181 (`git archive 954738e697` or build at the base), tip on 4182 (see the top).
0. The rulings above: (3) the aboutSplit re-cast; (2) the Guide's own open form of the nine questions in `Faq()`
   (drop the `data-guide-shared` wrapper and the `AccountFAQ` import; keep the italic closing line).
1. `src/components/howto/LivingWorldTab.jsx` (the Guide alone renders it), by part 0's map L2 to L6: the thesis card's
   fill off (h2 kept, the mark its next sibling, as `doorsGuideLivingWorld:60-61` reads; its `ground` prop dropped, ruling 1); the
   diagram `<figure className="sg-plate"><div className="sg-plate-ring"><img ...></div></figure>` (img inline style off);
   the pantheon: `<div className="guide-rubric"><span className="guide-caps">Sample pantheon</span><span
   className="guide-caps" title=...>{chip}</span></div>`, h3, p, the deity rows as `.guide-rows` (two spans each), the two
   red-label lines as p (red kept: meaning); the ladder: h2 kept, each rung a `div.guide-group` with h3, p, the Button as
   it is (the 3 px top rules off); systems: lead p, each card `div.guide-group` with `div.guide-rubric` (title span +
   chip `span.guide-caps`), claim p, italic p (`guide-aside`). Remove COLS/NO_BREAK and every inline size/border/fill.
   Then `guideGrammar` must be 3 of 3 green; run the three plants above.
2. Gates by name: `tools/gates.txt` (43 files) + `guideGrammar`; compare with part 0 (d)'s base reds (7 files, 10
   tests). Check `proseNumerics`, `observedShapeReaders`, `sourceCitationIntegrity` for NEW rows from line shifts in the
   three files (FOR THE OWNER'S SIGNING if any; never re-recorded).
3. Pictures, full set (at most 12): the top and one middle screen (the Living world: `--scroll #the-living-world`) at
   1440 and 390, base beside tip; `tools/pictures.mjs`. Removed in the commit before the close.
4. Proofs: `guideMeasure.mjs` tip (words = base + 3; text equal but "In this guide" and the step digits now drawn by
   the list); `offPaper.mjs` 0 at both widths with its plant; `scrollCost.mjs` (STOP if dropped frames > 2x base
   worst: 46 at 1440, 20 at 390) and `printMeasure.mjs`; the proof tool (rebuild-guard `proofPages.mjs`) base beside tip
   on `guide` and the fixed set; `contrast`, `pageClashCensus.walker`, the door tables, by name.
5. Merge the join (`git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD`; keep every lane's
   `WASH_NAMES`/`VIEW_GROUNDS` entries; generator and `--check` again), gates again, close `SITE-PAGE GUIDE BUILT <sha>`.

---

# SITE-PAGE GUIDE 2 (successor seat, 2026-12-08 from ~22:00 UTC)

SITE-PAGE GUIDE 2 STOP (v): the seat reached its context line (its own estimate) after (i) to (iv), with this STATE
current and the lane pushed. Pushes: 0c07338c3 (layout, (i) to (iii)), 5166b9e90 (the full pictures), then this STATE.
A successor starts at "RESUME PLAN (SITE-PAGE GUIDE 2)" below, step (v).

Started at `git rev-parse HEAD` = 8df8ed29726334c1d8c6ecc40c485967bf540a0c (the lane's tip as the chair named it).
Seated by the chair's prompt (rulings 1 to 3 above, the order (i) to (v)). Base for every comparison: 954738e697.

## STEP (i) TO (iii): BUILT (CONFIRMED, this seat's container)

- (i) THE LIVING WORLD, `src/components/howto/LivingWorldTab.jsx`, by part 0's map L2 to L6: the thesis card's fill off
  (h2 kept, the mark its next sibling, `ground="dark"` dropped: ruling 1, the mark's paper face); the diagram the
  grammar's plate (`figure.sg-plate.guide-block` > `.sg-plate-ring` > img, its inline frame off; nothing redrawn); the
  sample pantheon a rubric head over a hairline ("SAMPLE PANTHEON" and the chip's word in plain capitals, the gloss
  `title=` kept), h3, paragraph, the three faiths a ruled list (`.guide-rows`, two spans each), the two red-label lines
  as paragraphs (the reds and the bands' colours kept: meaning); the ladder one column, each rung `div.guide-group`
  with h3, paragraph, the product's Button as it is (the coloured top rules off); the systems: the lead paragraph, each
  card a rubric head (title + the chip's word) and two paragraphs. COLS, NO_BREAK, useIsMobile, chromeFontSize and
  every inline size, border, corner and fill gone. `src/styles/guidePage.css`: one rule added (the space under the
  plate: the grammar's `.sg-plate` sets margin 0).
  RE-CAST, ruling 1: `tests/components/doorsGuideLivingWorld.test.jsx` row 47's arm. HELD: the thesis mark is the
  thesis h2's next sibling, `display: block`, colour GOLD_B (the dark face). HOLDS: the same place, its words
  "Under development", `display: block`, colour GOLD_TXT_PAINTED (the default, paper face). Door sites (the walker's
  rows across `tests/helpers/doorSites/*.js`): 46 before, 46 after; `doorSites.walker` 4/4 green before and after;
  `doorsGuideSites`, `doorsGuideHowToUse` green before and after. `tests/design/contrast.test.js` green (by name).
- (ii) THE QUESTIONS SET OPEN, ruling 2. THE PRODUCT HAS SIX, NOT NINE: `accountFaq` in `src/copy/en.js` has six keys
  and `AccountFAQ.jsx`'s Q_KEYS lists the same six. `HowToUse.jsx`'s `Faq()` now sets them open by a form of the
  Guide's own (exported `GUIDE_FAQ_KEYS`, `GUIDE_FAQ_VARS` = `{ seats: FOUNDER_SEATS }`, the same keys in the same
  order and the same slot): each question an h3, its answer a paragraph under it; the closing line "Customer Support
  is on your Account page." kept, italic, as printed text. The `AccountFAQ` import and the `data-guide-shared` wrapper
  are gone. `src/components/account/AccountFAQ.jsx` NOT touched. No address under `src` lands on one of the six (they
  had no ids; searched): nothing to keep. WHAT THE PAGE GAINS: the six answers print 216 words (215 with a letter, the
  proof's count; "30" in the Founder answer is the other); the FAQ part grows from 0.38 to 1.05 screens at 1440
  (+0.67, under the one-screen line: no message needed) and from 0.49 to 1.49 at 390 (+1.00).
- (iii) `tests/components/aboutSplit.test.jsx`, ruling 3, HowToUse's arms only, in the one form: HowToUse left
  `PAGE_FAMILIES` (HELD: "every page family consumes primitives/PageHeader": imports and renders it) and the
  lookalike list (HELD: "the About pages roll NO lookalike header markup": no `<h1>` in source); its readLive anchor
  HELD `<PageHeader`, HOLDS `className="sg-head"` (which keeps "the retired accordion machinery is gone" live for it).
  NEW in pin 3: `GRAMMAR_PAGES` (one entry a page: its source and its mount; HowToUse's only) and the arm "a page
  composed in the grammar: its head is the grammar's, and it renders no shared page header" (render: exactly one h1,
  `.sg-head` holds it, it is the head's own child; source: no PageHeader import, no `<PageHeader`). About's entries
  untouched.

### Red first and plants (CONFIRMED)

On a scratch copy of the base (`git archive 954738e697`, node_modules linked, this seat's three test files copied in):
`guideGrammar` 4 of 4 red (arm 4 at its first line: the base has no Guide form of the questions); `aboutSplit`'s new
grammar-head arm red, and "the retired accordion machinery" red (the re-cast liveness anchor finds no `.sg-head`);
`doorsGuideLivingWorld` row 47 red (the dark face). At the tip all green: `guideGrammar` 4/4, `aboutSplit` and
`doorsGuideLivingWorld` 42 tests green with it.
Plants, `tools/plants.sh` (committed; each sha256 equal after restore, CONFIRMED): the sheet's reading class dropped
(arm 1 red); `fontSize: 12` on a tip (arm 2); an index href `#...x` (arm 3); a question as h4 (arm 4); a
`borderRadius` on a system card's chip in LivingWorldTab (arm 2); `ground="dark"` back on the thesis mark (the re-cast
door arm); a PageHeader import (the grammar-head arm); a second h1 (the grammar-head arm, and pin 4's one-h1 arm).

### Gates (T-2, CONFIRMED; `tools/gates.txt`'s 43 files + `guideGrammar`, each by name through gate-tail)

36 of 44 green at the first run; red: the base's seven (`mutationCoverageManifest` totality, `negativeAssertionAnchor
.walker` (washOutlines.test.js, not mine), `observedShapeReaders.walker` (2, as base, no row of my files),
`proseNumerics`, `sourceCitationIntegrity.walker`, `sovereigntyLightingContract.walker`, `dossierProseManifest`) and
`deepCraftKillList`, which asked for its ceiling lowered (below) and is green after. `mutationCoverageManifest` had a
second red of this lane's own making: the predecessor's entry for `tests/components/guideGrammar.test.jsx` is outside
the manifest's enumeration rule (`tests/lint/mutationCoverage.shared.mjs`: enforcer directories or enforcer names;
`tests/components/guideGrammar` is neither), so "no stale entries" refused it. The entry is REMOVED; the manifest
back to the base's one red (the ground lane's `siteGrammarSheet` totality). The plants stay recorded here and in
`tools/plants.sh`.

### Counts

| ceiling | base 954738e697 | tip | difference |
|---|---|---|---|
| `deepCraftKillList` borderRadius | 82 | 77 | -5 (HowToUse's gold circle and aside dot, by the predecessor, left unlowered at 8b894185c; LivingWorldTab's three pills, mine) |
| the kill list's other three (boxShadow, rgba, tinted callouts) | unchanged (green) | | 0 |
| guide page signs (part 0 (a)): stripes / gradients / corners / shadows / tinted | 13 / 2 / 28 / 0 / 34 | 0 / 0 / 2 / 0 / 0 (the two corners: the product's Buttons, "Forge a settlement", "Create a free account") | |

### FOR THE OWNER'S SIGNING (never re-recorded here)

- `tests/lint/.prose-numerics-baseline.json`: four LivingWorldTab rows keyed by line move with the recomposition:
  `{d.share}` x2 and `{d.standing}` 188 -> 144; `` `${i > 0 ? ', ' : ''}${c.name} ${c.odds}%` `` 196 -> 153. The test is
  red on the base already (exact identity); these four rows are added to its diff by this lane.
- (CHECKED, NOT THIS LANE'S) `sourceCitationIntegrity.walker`: the citation `HowToUse.jsx:73-81` (GuideSection,
  `tests/components/handbookVoice.test.jsx:114`) finds GuideSection at 83 ON THE BASE too (the same red, 1 of 18, at
  954738e697 and at the tip): nothing for the owner from this lane. `observedShapeReaders.walker`: 2 of 47 red at base
  and tip, no row of this lane's files.

### Measured (CONFIRMED, `guideMeasure.mjs`, base 4181 beside tip 4182)

| | 1440 base | 1440 tip | 390 base | 390 tip |
|---|---|---|---|---|
| printed words | 2,190 | 2,408 | 2,190 | 2,408 |
| screens | 5.35 | 12.40 | 11.93 | 17.58 |
| headings | 25 | 31 | 25 | 31 |
| characters a line, median / largest | 51.2 / 81.3 | 58.8 / 70.7 | 45.7 / 54 | 39 / 44 |

THE PRINTED TEXT DIFFERS BY, exactly (word diff of main's text, base beside tip): "In this guide" (N6, 3 words,
ruled); the step digits 1 to 6, 1 to 3, 1 to 5, 1 to 6 (now the ordered lists' own markers, ruled at map (b)); the
six fold carets "▸" gone; the six questions in their sentence case (the folds set them in capitals by a class: no word
changed); and the six answers, which stood inside closed folds and now print (the chair's ruling 2, not a wording of
this seat): the same sentences, to the character, from the same keys (`guideGrammar` arm 4 holds each against what
`AccountFAQ` prints when opened). 2,190 + 3 + 215 = 2,408.

## RESUME PLAN (SITE-PAGE GUIDE 2)

Done: (i), (ii), (iii) at 0c07338c3; (iv) the full pictures at 5166b9e90 (fifteen files and a README; both shas sent to
the chair). LEFT, step (v), in this order:
1. Set up: `npm ci`; base build: `git archive 954738e697 | tar -x -C <scratch>/base`, link node_modules, `npm run build`
   there, copy `dist`; tip build likewise in the tree; serve `npx vite preview --outDir <copy> --port 4181|4182
   --strictPort`. `node tools/guideMeasure.mjs --base http://localhost:4182 --width 1440` must give 2,408 words.
2. Proofs: `../../site-ground/tools/offPaper.mjs` 0 at 1440 and 390 on the tip, with its plant; `scrollCost.mjs` base
   beside tip, 3 runs each (STOP if dropped frames pass 46 at 1440 or 20 at 390: twice part 0's worst; the page is
   now 12.4 screens at 1440, was 5.35) and `printMeasure.mjs` (a print shows no painting); the proof tool (REBUILD-GUARD's
   `proofPages.mjs`, on the join) base beside tip on the Guide and the fixed set (Create's first screen, Pricing,
   Terms, a Compendium entry, the public frame): the Guide differs and no other page does; its text differs exactly
   by what "Measured" above says (N6's three words, the step digits, the carets and the questions' case, the six
   answers: the same sentences to the character, from the same keys); `pageClashCensus.walker` by name.
3. Merge the join: `git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD` (say its sha); keep
   every lane's `WASH_NAMES` / `VIEW_GROUNDS` entries in `src/config/pageBackgrounds.js`; run the wash generator and
   `--check` again; gates again by name (`tools/gates.txt` + `guideGrammar`); the join's known reds (prompt point 5)
   named and left.
4. Remove the pictures (`git rm` the folder's fifteen JPEGs and README) in the commit before the close; close
   `SITE-PAGE GUIDE BUILT <sha>` at the head of the last commit's subject; report to the chair.

# SITE-PAGE GUIDE 3 (successor seat, 2026-12-08 from ~21:10 UTC)

Started at `git rev-parse HEAD` = a810b925ccd24cc465b17e1c9d3d1d9eb0f9866e (the lane's tip as the chair named it; the
container's checkout stood at 8df8ed297 and was fast-forwarded to the pushed tip, nothing local lost).

SITE-PAGE GUIDE 3 STOP (a): THE SCROLL PROOF FAILS BY THE LETTER OF THE CHAIR'S RULE at 1440 (the measure below). No
product file changed by this seat. (b) is measured and stated below; (c) the join's merge, (d) the pictures' removal
and (e) the close are NOT done and wait on the chair's ruling.

## STEP (v)(a), THE PROOFS (CONFIRMED, this seat's container, 2026-12-08 21:15 to 21:33 UTC)

Builds: the join's proof tool (`rebuild-guard/tools/proofPages.mjs` at the join abf124ea2, run from a `git archive` of
the join in scratch) `build` on a `git archive` of the base 954738e697 and on this tree at a810b925c; both `--mode e2e`
builds served by `vite preview`, base on 4181, tip on 4182. `guideMeasure.mjs` on the tip: 2,408 words (as GUIDE 2).

THE PROOF TOOL, base beside tip (`take --only guide,create,compendium-entry,public-frame,pricing,terms`, `compare`):
12 page-widths, 2 differ, both the Guide's.

| page @ width | pixels changed | text | page words base -> tip |
|---|---|---|---|
| create, compendium-entry, public-frame, pricing, terms @ 1440 and @ 390 (10) | 0 | equal | equal |
| guide @ 1440 | 89.3% (height 4,811 -> 11,495) | -51 +27 lines | 2,198 -> 2,416 |
| guide @ 390 | 99.5% (height 10,255 -> 15,063) | -51 +27 lines | 2,198 -> 2,416 |

The Guide's text differs by exactly the ruled differences and nothing else (read line by line, both widths): "In this
guide" added; 20 digit lines gone (the step digits 6 + 3 + 5 + 6, now the ordered lists' markers); the six carets "▸"
gone; the six questions from capitals (a class) to sentence case, no word changed; the six answers printed. +218
words by this tool's counter, as by `guideMeasure` (2,190 -> 2,408).

OFF THE PAPER (`site-ground/tools/offPaper.mjs`, tip): 0 at 1440 (503 boxes) and 0 at 390 (604 boxes). THE PLANT
`.sg h2{position:relative;left:420px}` at 1440: 8,531 pixels off in 2 boxes (it bites). At 390 the same kind of plant
(`left:180px`) counts 0: the paper spans the phone's width, so a block pushed sideways leaves the screen (601 of 604
boxes measured), not the paper. The base has no `.sg` (the tool refuses it): no base figure.

THE PRINT (`printMeasure.mjs`): share of main neither white nor the page tone, PDF pages: base 32.0%, 4 / tip 0.06%, 8
at 1440; base 20.1%, 7 / tip 0.56%, 11 at 390. The print shows no painting.

THE SCROLL (`scrollCost.mjs`, dropped frames of frames scrolled; nine runs each at 1440, in three interleaved sets of
three, base then tip; three at 390):

| | base 954738e697 | tip a810b925c |
|---|---|---|
| 1440, frames scrolled | 396 | 1,065 |
| 1440, dropped (9 runs) | 11 12 8 / 11 10 10 / 6 10 7: worst 12 | 10 25 19 / 26 18 27 / 22 19 31: worst 31 |
| 1440, worst as a share of frames | 3.0% | 2.9% |
| 1440, raster ms a frame (run 1) | 19.0 | 20.5 |
| 390, frames scrolled | 945 | 1,425 |
| 390, dropped (3 runs) | 1 4 2: worst 4 | 3 5 5: worst 5 |

In the same run, on the tip build: `/terms` 1440: 3 4 1 of 369; 390: 0 0 1 of 510. `/pricing` 1440: 4 3 3 of 273;
390: 1 3 2 of 510.

WHY THIS IS A STOP. The prompt's rule: the base's page (5.35 screens at 1440) is longer than two screens, so the base
is the baseline, and a tip over twice the base's worst is a STOP. Twice the base's worst in this run is 24; the tip's
worst is 31, and 6 of its 9 runs are 19 or more (4 of 9 over 24). At 390 the tip passes (5 against 8). By the line
GUIDE 2's resume plan wrote (twice PART 0's worst, 46 at 1440, 20 at 390) the tip passes at both widths: part 0's
worst (23) was taken on a plain build in another container; this run's base never passed 12 in nine runs.
WHAT THE MEASURE SAYS (inference, labelled): the cost a frame is the base's (3.0% against 2.9% dropped, raster ms a
frame 19.0 against 20.5); the count rises because the tip scrolls 2.7 times the frames: the page is 2.4 times
longer at 1440, mostly from the reading measure (552 px, 16 px serif) the grammar sets, and 0.67 screens from the six
answers set open. No wash or painting sits behind the Guide (`wash: null` in every run).
THE QUESTION FOR THE CHAIR, one line: does the scroll proof count dropped frames (tip 31 against 24: STOP) or dropped
frames as a share of frames scrolled (tip 2.9% against base 3.0%: pass) for a page the grammar lengthens?

## THE LENGTH (step (b), measured; CONFIRMED)

The Guide's whole length in screens (a screen: 900 px tall at 1440, 844 at 390):

| | base | tip |
|---|---|---|
| 1440, `guideMeasure` | 5.35 | 12.43 |
| 1440, the proof tool's page height | 4,811 px (5.35) | 11,495 px (12.77, the footer laid in place) |
| 390, `guideMeasure` | 11.93 | 17.58 (GUIDE 2's figure) |
| 390, the proof tool's page height | 10,255 px (12.15) | 15,063 px (17.85) |

Of the growth, the six answers set open are 0.67 screens at 1440 and 1.00 at 390 (GUIDE 2's measure); the rest is
the reading measure.

## NOT RUN

`headerProbe.cjs` (step 8's amendment) is neither on the join nor in this tree; not run. `pageClashCensus.walker` and
the gates by name are for after the join's merge, step (c).

## RESUME PLAN (SITE-PAGE GUIDE 3)

On the chair's ruling: if the share of frames rules, (a) passes as measured above; go on at (c): merge the join
(`git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD`, say its sha, keep both sides of
`WASH_NAMES` / `VIEW_GROUNDS`, the wash generator and `--check`), the lane's tests by name on the merge (`guideGrammar`,
`aboutSplit`, `doorsGuideLivingWorld`, `doorSites.walker`, then `tools/gates.txt`), the join's known reds named once;
(d) `git rm -r` the folder's `pictures/` (kept at 5166b9e90) in a commit of its own; (e) STATE's three owner sections
and the close. If the count rules, the Guide's length is the cause: the chair rules what changes.
Set-up to repeat the proofs: `node <join>/docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs build
--tree <tree> --work <dir>` (two builds, ~2 min each), `take --work <dir> --out <run> --only guide,create,
compendium-entry,public-frame,pricing,terms --chromium /opt/pw-browsers/chromium`, `compare <runA> <runB> --md <md>`;
serve `<dir>/e2e` by `npx vite preview --outDir <dir>/e2e --port 4181|4182 --strictPort`.

# SITE-PAGE GUIDE 4 (successor seat, 2026-12-08 from 21:53 UTC)

Started at `git rev-parse HEAD` = b751bc6e8eea3dcab6fc5b54498608bb7e3a7e36 (the container's checkout stood at
8df8ed297 and was fast-forwarded to the pushed tip, nothing local lost).

## THE SCROLL PROOF: THE CHAIR'S RULING AND ITS RESULT (the chair, 2026-12-08 21:55 UTC)

THE RULE (it replaces the count wherever the count is written, the start file and this STATE included): the scroll
proof is read as a SHARE, not a count. The measure is the share of frames dropped among the frames the run scrolled,
on the WORST of at least three runs, with the raster time a frame beside it where the tool gives it. A page PASSES
when its tip's worst share is no more than twice its base's worst share AND its raster time a frame is no more than a
quarter above the base's. Where the base's page is shorter than two screens the base is no baseline: the tip is held,
in shares, against /terms and /pricing measured in the same run, and passes when its worst share is no more than the
worse of those two. A count alone fails nothing: a page the grammar lengthens scrolls more frames.

THE RESULT: THE GUIDE PASSES, on GUIDE 3's measure as it stands (not measured again, by the chair's word). The base's
page is 5.35 screens at 1440 and 12.15 at 390, so the base is the baseline at both widths.

| width | base worst | tip worst | twice the base's share | raster ms a frame, base / tip (limit: base + 25%) | |
|---|---|---|---|---|---|
| 1440 (9 runs each) | 12 of 396 = 3.0% | 31 of 1,065 = 2.9% | 6.1% | 19.0 / 20.5 (limit 23.75) | PASS |
| 390 (3 runs each) | 4 of 945 = 0.42% | 5 of 1,425 = 0.35% | 0.85% | not taken at 390 | PASS |

GUIDE 3's STOP (a) is answered by this ruling and closed.

## (a) THE JOIN MERGED (CONFIRMED)

`git fetch origin lane/fourth-join-2026-12-06 && git merge --no-edit FETCH_HEAD`: the join's tip merged is
741fe2e3c0a8ba622a1b4dca9682f96effb62551 (131 commits past the base 954738e697); the merge's own sha is
36a4c7d82f272559f1386109bfa7f1ae93eaf00e. Two files conflicted; no word was judged in either:

- `src/config/pageBackgrounds.js`: the shared lists. Every lane's entries kept: `WASH_NAMES` = terms, privacy, about,
  roadmap, guide; `VIEW_GROUNDS` adds `about-what-this-is` (about), `roadmap` (roadmap) and `about-guide` (guide).
  The generator (`node scripts/generate-wash-outlines.mjs`) rewrote the five outlines unchanged; `--check` OK, 5
  outlines, exit 0 (through gate-tail).
- `tests/components/aboutSplit.test.jsx`: both lanes took a page out of the shared page header (What this Is by
  SITE-PAGE ABOUT, the Guide by this lane). Kept both: neither file is in `PAGE_FAMILIES`; both live anchors are
  `className="sg-head"`; the join's `GRAMMAR_HEAD_PAGES` arm (What this Is) and this lane's `GRAMMAR_PAGES` arm (the
  Guide) both stand; the no-hand-rolled-h1 scan keeps the two section files only.

Auto-merged without conflict: `HowToUse.jsx`, `deepCraftKillList.test.js` (this lane's borderRadius 82 -> 77 beside
the join's rgbaLiterals 158 -> 157), `siteGrammarSheet.test.js`. Before the commit: `aboutSplit`, `washOutlines`,
`washWrapper`, `viewPages`, `deepCraftKillList`, `guideGrammar` by name through gate-tail: 6 files, 350 tests, exit 0.

## (b) ON THE MERGED TREE (CONFIRMED, this seat's container, 2026-12-08 21:59 to 22:10 UTC, tree cdc3b918e)

THE GATES BY NAME: `tools/gates.txt`'s 43 files (the lane's guards and every pin part 0 (d) names; it holds the
ground's `washOutlines` and the wash wrapper test) + `guideGrammar` + `viewPages`: 45 files, each through
`sh scripts/gate-tail.sh npx vitest run <file>` to its own file. 38 green, 7 red. Each red was run again by name on a
`git archive` of the join's tip 741fe2e3c: the same 7 files red, the same 20 failing tests by name, the same counts.
THEY ARE THE JOIN'S, named here and not cured:

| file | merged tree | join's tip |
|---|---|---|
| `tests/lint/mutationCoverageManifest.test.js` | 1 failed, 9 passed | 1 failed, 9 passed |
| `tests/lint/negativeAssertionAnchor.walker.test.js` | 1 failed, 8 passed | 1 failed, 8 passed |
| `tests/lint/proseNumerics.test.js` | 1 failed, 28 passed | 1 failed, 28 passed |
| `tests/lint/sourceCitationIntegrity.walker.test.js` | 1 failed, 17 passed | 1 failed, 17 passed |
| `tests/lint/sovereigntyLightingContract.walker.test.js` | 1 failed, 33 passed | 1 failed, 33 passed |
| `tests/lint/observedShapeReaders.walker.test.js` | 2 failed, 45 passed | 2 failed, 45 passed |
| `tests/property/dossierProseManifest.test.js` | 3 failed, 17 passed | 3 failed, 17 passed |

No offender row of these seven names a file of this lane, except `sourceCitationIntegrity`'s stale line citations in
an eleventh-chair register (`docs/chair/2026-11-27/eleventh/...`) (11 cite `AppViews.jsx:46`, 1 cites `HowToUse.jsx:73-81`): the
same 12 rows on the join's tip, which carries three more (`HowToUse` cited at AppViews.jsx:46).

THE PROOF TOOL (`rebuild-guard/tools/proofPages.mjs`, `build` on `git archive`s of the join's tip 741fe2e3c and of
the merged tree cdc3b918e; `take --only guide,create,compendium-entry,public-frame,pricing,terms`; `compare` join
beside merge): 12 page-widths, 2 differ, both the Guide's.

| page @ width | pixels changed | text | page words join -> merge |
|---|---|---|---|
| create, compendium-entry, public-frame, pricing, terms @ 1440 and @ 390 (10) | 0 (equal to the pixel) | equal | equal |
| guide @ 1440 | 89.3% (height 4,801 -> 11,495) | -51 +27 lines | 2,194 -> 2,412 |
| guide @ 390 | 99.5% (height 10,255 -> 15,039) | -51 +27 lines | 2,194 -> 2,412 |

The Guide's text differs by the ruled differences alone, the same lines at both widths: "In this guide" added; the
20 digit lines gone (the step digits, now the ordered lists' markers); the six carets gone; the six questions from
capitals to sentence case, no word changed; the six answers printed; 19 blank lines out, 14 in. (The join itself
moved the Guide by -4 words against the base 954738e697, 2,198 -> 2,194, and 24 px at 390; the merge carries it.)

## (c) THE PICTURES LEFT THE LANE (CONFIRMED)

`git rm -r` of this folder's `pictures/` (its README and 15 pictures: 10 at 1440, 5 at 390, base beside tip) in a commit of its own,
bcde714036332ac5676731fe2d8d6e7b60f818fc. The owner has them; they stay in the lane's history at 5166b9e90 and b751bc6e8. Tools and tables stay
(`tools/`, every table in this STATE).

# FOR THE OWNER: THE GUIDE AT ITS CLOSE (SITE-PAGE GUIDE 4)

What he will see on `/about/guide`: the painting washed pale with paper under the words; one reading column at 16 px
(was 12 to 12.5 px); the title and its italic line set plain; "In this guide" over a ruled list of the five parts
(was five gold-edged boxes); the numbered gold circles a plain numbered list; tips and the dark "why it works" card
plain paragraphs; the Reference a ruled list; the Living world in the grammar (its cards, pills and coloured rules
gone; the diagram on the grammar's plate; the "Under development" mark in its paper face); the six questions at the
foot set open with their answers printed (were six closed folds in capitals). The page is longer (5.35 -> 12.4
screens at 1440). Every other page of the site is, to the pixel, what it was (the proof tool, both widths).

## EVERY VETO ROW, OLD BESIDE NEW, WITH ITS WAVE (all of the rebuild's wave 4, the seventeenth chair)

| row | old | new | ruled by |
|---|---|---|---|
| N6, the Guide's head (words) | the five boxes, no heading | "In this guide" over the list of the five parts | RULED-2 row N6; roadmap 4.I2 add 1 |
| the six questions (printed text) | six closed folds (the shared `AccountFAQ`), questions in capitals by a class, answers unprinted | each question an h3 in its sentence case, its answer printed under it, the same keys to the character; +215 words | the chair's ruling 2 (2026-12-08 20:17 UTC); roadmap 4.I2 add 3 |
| the step numbers | digits drawn in gold circles | the ordered lists' own markers (no digit in the printed text) | map (b), accepted by the chair 20:17 UTC |
| the Living world's "Under development" mark | the dark face (colour GOLD_B) on the thesis card | the paper face (GOLD_TXT_PAINTED), same place, same words | the chair's ruling 1 |
| `doorsGuideLivingWorld.test.jsx` row 47 (an arm re-cast) | holds the dark face | holds the paper face, same place and words | the chair's ruling 1 |
| `aboutSplit.test.jsx` pin 3 (arms re-cast) | the Guide renders and imports PageHeader; anchor `<PageHeader` | the Guide's head is the grammar's (one h1 in `.sg-head`), no PageHeader; anchor `className="sg-head"`; merged beside the About lane's same form | the chair's ruling 3 |
| `scripts/mutation-coverage-manifest.json` | an entry for `tests/components/guideGrammar.test.jsx` (outside the manifest's rule) | the entry removed; the manifest's one red the base's own | SITE-PAGE GUIDE 2 |
| the scroll proof | read as a count of dropped frames | read as a share of the frames scrolled | the chair, 2026-12-08 21:55 UTC |
| the Reference's eight rows ON HOVER (not at rest; added by SITE-PAGE GUIDE 6, the table never carried it) | today's page (25593112d): no ink changes on hover, the gold label and its brown line stay as they are | the label darkens (74,59,34 to 27,20,8, the grammar's link hover), the line keeps its ink; the pointer anywhere on the row does it (the row is the link) | the chair's ruling on the reader's row B-1 (2026-12-09) |

## EVERY FIGURE THAT MOVED, OLD BESIDE NEW

| figure | old (base 954738e697, or the join 741fe2e3c where said) | new (the merge, cdc3b918e) | held by |
|---|---|---|---|
| kill list `borderRadius` ceiling (lowered, a win locked) | 82 | 77 | `tests/design/deepCraftKillList.test.js` |
| the Guide's signs: stripes / gradients / corners / shadows / tinted | 13 / 2 / 28 / 0 / 34 | 0 / 0 / 2 / 0 / 0 (the two corners: the product's Buttons) | `guideMeasure.mjs` (part 0 (a)) |
| the Guide's printed words | 2,190 (base; the join 2,194 by the proof tool) | 2,408 (2,412 by the proof tool) | `guideGrammar` arm 4, the proof tool |
| the Guide's length, screens at 1440 / 390 | 5.35 / 11.93 | 12.40 / 17.58 | `guideMeasure.mjs` |
| the Guide's height in the proof tool, px at 1440 / 390 | 4,801 / 10,255 (the join) | 11,495 / 15,039 | `proofPages.mjs` |
| headings on the Guide | 25 | 31 | `guideMeasure.mjs` |
| body text size | 12.5 px x31, 12 px x21, 15 px x1 | 16 px | `guideGrammar` arm 2 |
| characters a line, median / largest, 1440; 390 | 51.2 / 81.3; 45.7 / 54 | 58.8 / 70.7; 39 / 44 | `guideMeasure.mjs` |
| the print: painted share of main, PDF pages, 1440 / 390 | 32.0%, 4 / 20.1%, 7 | 0.06%, 8 / 0.56%, 11 | `printMeasure.mjs` |
| the scroll: worst dropped share, 1440 / 390 | 3.0% / 0.42% | 2.9% / 0.35% (PASS by the chair's rule) | `scrollCost.mjs` |
| a size: the Guide's own stylesheet (a chunk loaded on the Guide alone) | none | 8,862 bytes (1,379 gzip) `HowToUse-*.css` | the build (no test holds it) |
| a size: the Guide's script chunk | 31,630 bytes (the join) | 26,677 bytes | the build (no test holds it) |
| a size: the first-paint stylesheet `index-*.css` | 19,742 bytes (the join) | 19,742 bytes (unmoved) | the build |
| the phone census (`noClampOnDossierText.walker`) | no row of this lane's files | no row moved | that walker |

## FOR THE OWNER'S SIGNING (listed, never re-recorded here)

- `tests/lint/.prose-numerics-baseline.json`: four LivingWorldTab rows keyed by line move with the recomposition:
  `{d.share}` x2 and `{d.standing}` 188 -> 144; `` `${i > 0 ? ', ' : ''}${c.name} ${c.odds}%` `` 196 -> 153. The test is
  red on the base and on the join already (exact identity); these four rows are added to its diff by this lane.
- Nothing else of this lane's waits on his hand: no token-table size, no first-paint figure, no exact pin re-pinned.

## THE JOIN'S REDS (not this lane's; named, not cured)

The seven files of (b), red alike on the join's tip by the same tests and counts.

## RESUME PLAN (SITE-PAGE GUIDE 4)

None: the lane is built and closed. The joiner takes the lane at its tip; the shared lines (`WASH_NAMES`,
`VIEW_GROUNDS`, `aboutSplit.test.jsx` pin 3) are already merged with the join at 741fe2e3c.

# SITE-PAGE GUIDE 5 (successor seat, 2026-12-09 from 00:43 UTC)

Base: `git rev-parse HEAD` after merging the join = 4945e44954647be866e0e7238b57006b961229eb (the lane at d9f1f9137
was already on the join: `git merge --no-edit lane/fourth-join-2026-12-06` at 4945e4495 fast-forwarded the lane to it).
The lane's only writer. The join never pushed.

## G-1, THE REFERENCE'S EIGHT COMPENDIUM LINKS: BUILT (CONFIRMED)

THE GUARANTEE, BEFORE (the join 4945e4495, word for word from the chair): each of the eight links is the label alone;
the line stands outside it, not spoken with the link and not clickable.
THE GUARANTEE, AFTER: EACH OF THE EIGHT LINKS IS SPOKEN AND TAKES A CLICK AS BEFORE THE REBUILD: THE LABEL WITH ITS
LINE, THE WHOLE ROW ITS TARGET, THE SAME ADDRESS. THE ROW LOOKS AT REST AS IT LOOKS ON THE JOIN TODAY.

The change, the Guide's own two files: `src/components/HowToUse.jsx` (CompendiumLink: the label and its line both
inside the link, two spans, as 25593112d had them) and `src/styles/guidePage.css` (`.sg .sg-roll.guide-links`: the item
loses its padding, the link takes it and is a block of the row's height (`min-height: inherit`, the phone's 44 px), no
underline of its own; the label's span underlined as the grammar's links are: 1 px, offset 0.15em). No word.

| reading | the join 4945e4495 | the tip | how |
|---|---|---|---|
| arm 5, `tests/components/guideGrammar.test.jsx` (each link's accessible name is label and line; href; the link the row's one child, its words the row's) | RED ("Unable to find ... name \"Tiers & RoutesSize tiers, trade routes, and what each unlocks.\"") | GREEN, 5 of 5 | vitest by name through gate-tail |
| plant: the line moved back outside the link | | arm 5 red; file restored, sha256 equal | `tools/plants.sh`, its last row |
| the browser: spoken as label and line (CDP's accessibility tree) | 0 of 8 at 1440 and 390 | 8 of 8 at both | `tools/rowTarget.mjs` |
| the link's box equal to its row's box inside the row's hairlines | 0 of 8 | 8 of 8 at both | the same |
| a click at the row's four corners (2 px in), its middle, the middle of its line lands on the link | 0 of 6 points on any row | 6 of 6 on every row, both widths | the same |
| addresses | `/compendium?tab=` tiers, economy, power, arcane, living, stress, neighbour, institutions | the same | the same |
| `/about/guide` at rest, proof tool, base beside tip | | 0 pixels changed at 1440 and at 390; text equal; words 2,412 and 2,412 | `proofPages.mjs` take --only guide, compare |

No pixel moved, so nothing to say before the push. Hover (not at rest), CORRECTED by SITE-PAGE GUIDE 6 (the reader
AMENDS CHECK 1, row B-1; measured again below): at this tip the whole row took the link's hover ink, the label AND the
line (the line 74,59,34 to 27,20,8). That is NOT as before the rebuild: before the rebuild (25593112d) no ink changed on
hover; on the join (4945e4495) the label darkened and the line kept its ink. SITE-PAGE GUIDE 6 put the join's look back.

Gates (T-2, this seat's container, 2026-12-09 00:49 to 00:58 UTC): `tools/gates.txt`'s 43 files and
`guideGrammar`, each by name through gate-tail: 39 green, 5 red: `mutationCoverageManifest`, `proseNumerics`,
`sourceCitationIntegrity.walker`, `sovereigntyLightingContract.walker`, `dossierProseManifest` (3). The same five run
on the base worktree (4945e4495): the same tests red with the same counts, the failure bodies line for line equal (only
report-only figures differ: a timing, a file count). The join's reds, not this lane's.

## G-3, THE START OF A PASS ON A PHONE: NAMED, LAID AS A ROW (CONFIRMED by measurement; nothing built)

THE GUARANTEE, BEFORE (the reader's, word for word): on a phone the rebuilt Guide drops no more frames as a scroll
pass starts than its base does (T-50's reading (iii)), or the chair rules on these figures.
THE GUARANTEE, AFTER: UNCHANGED AND NOT YET MET. Its cure is not the Guide's: a STOP row for the ground lane (below).

(a) THE READER'S TEN RUNS (its STATE, 00:01 to 00:15 UTC), each list's mean and sample variance; the chair's reading:
real when the difference of means exceeds 2 x sqrt(var1/10 + var2/10).

| row | old 25593112d | rebuilt | difference | 2 SE | |
|---|---|---|---|---|---|
| 390, start drops | 1 0 0 0 1 0 0 1 1 0: 0.4 (0.267) | 3 2 3 3 2 2 2 3 3 2: 2.5 (0.278) | 2.1 | 0.47 | REAL |
| 1440, start drops (THE DESK'S ROW) | 4 3 3 4 2 5 4 4 3 2: 3.4 (0.933) | 4 4 6 4 4 4 3 5 5 6: 4.5 (0.944) | 1.1 | 0.87 | REAL (the medians 3.5 / 4.0 understate it) |
| 390, whole-run drops | 1.1 (1.211) | 4.3 (1.567) | 3.2 | 1.05 | real |
| 1440, whole-run drops | 10.0 (17.111) | 20.3 (55.344) | 10.3 | 5.38 | real |

(b) THE TRACE. Tool `tools/frameTrace.mjs` (committed): scrollSplit.mjs's counting unchanged (4x slowed processor,
30 px a frame, three passes, over 25 ms dropped); a mark at each pass's first five frames, every complete trace event
in the window of the first four summed by thread and name; `--off` takes one thing off by an injected rule
(visibility where the length must hold); `--layers` the compositor's layers at rest at the top (CDP LayerTree), in a
load of its own. Builds by the proof tool: the old Guide 25593112d, the rebuilt (this lane's tip, f3edb8f0a's tree),
served by `vite preview`. 390, four runs each, turn about, 2026-12-09 01:06 to 01:23 UTC:

| at 390 | start drops, four runs | mean | raster ms in the start windows (mean) |
|---|---|---|---|
| OLD 25593112d | 0 1 0 0 | 0.25 | 71 |
| REBUILT | 2 4 1 3 | 2.50 | 265 |
| the paper's mask off | 0 0 1 0 | 0.25 | 28 |
| the paper not drawn | 1 0 0 1 | 0.50 | 26 |
| the paper's will-change off | 1 1 0 2 | 1.00 | 212 |
| the painting under the veil off | 3 0 1 2 | 1.50 | 247 |
| the header off (header, the phone's Primary nav) | 1 1 2 3 | 1.75 | 243 |
| the two floating buttons off | 2 1 2 1 | 1.50 | 229 |
| the sheet's own children hidden, all / first half / second half (two runs each, 01:24 UTC) | 2 1 / 2 1 / 1 0 | | 251 to 363 / 217 to 255 / 200 to 226 |

Layers at rest, 390 (area in px): OLD one that draws much, the document 390 x 10,068 (3.9 M), plus the header's
three small ones; total 4.0 M. REBUILT: `main#main-content::before` (the paper) 774 x 14,482 (11.2 M, reason
WillChangeTransform), the document 390 x 14,848 (5.8 M), `main#main-content` 390 x 14,544 (5.7 M, reason Overlap: it
lies over the paper's layer), the header's three; total 22.8 M. With the mask off: THE SAME LAYERS, 22.8 M, yet
raster 28 ms. With the paper not drawn: 5.9 M (the document and the header's).

At 1440 (three runs each, turn about, 01:27 to 01:31 UTC; the chair asked the trace at 390, this is the desk's check):
start drops OLD 0 2 0 (0.67), raster 215 to 260; REBUILT 3 5 4 (4.0), raster 464 to 513; the mask off 2 1 1 (1.33),
raster 233 to 249.

THE NAMED CAUSE: THE PAPER'S MASK. `.page-wash main#main-content::before` carries `mask: var(--wash-mask)`, the
generated SVG of `src/styles/wash/wash-guide.css` (two feTurbulence, eight feComposite, two feFlood), sized 100% x 100%
of the paper's box (at 390: 774 x 14,482 px). As a pass starts (a jump to the top, then the first frames) the paper's
layer needs new tiles, and each new tile re-runs the mask's filter: the start window's raster is 265 ms against the
old page's 71, and 28 with the mask off. Not the layers' area (unchanged with the mask off), not the will-change
(off, the cost stays: 212), not the painting, the header, the buttons, nor the page's own sections. The same mask
carries the desk's row. AN INFERENCE, labelled, NOT MEASURED: the cost grows with the paper's height (the Guide's paper at 390 is
14,482 px tall), which would be why the reader saw none on the shorter /terms.

NO CURE IN THE GUIDE'S OWN FILES (the mask is `src/styles/siteWash.css` and the generated `wash-guide.css`, the ground
lane's). STOP ROW, for the ground lane, built once for every washed page (the Pricing seat traces the same frame):
"the paper's mask is re-rastered per new tile of a page-tall layer; the start of a scroll pass on a phone costs 2 to
3 frames on the Guide (old page 0 or 1)."

## KNOWN, NOT A FINDING, NOT MINE (named here, as the chair ordered)

The phone census's row for `/about/guide` moved at the join (files 12 to 8, floored 9 to 0, ruled 3 to 1): the owner's
to sign at the final tree. The lane's STATE never named it before this line.

## FOR THE OWNER (in a person's words)

On the Guide's Reference part, each of the eight "Look it up in the Compendium" rows is again one link from edge to
edge: a screen reader reads the name with its line, and a tap anywhere on the row opens that Compendium tab. The page
looks exactly as it did. The small stutter as you start scrolling the Guide on a phone comes from the paper's torn
edge (its mask), not from the Guide itself; it is listed for the lane that owns the paper.

## RESUME PLAN (SITE-PAGE GUIDE 5)

G-1 built and pushed (f3edb8f0a). G-3 named and laid as a row; if the chair rules a Guide-only cure, it must move no
pixel and be one plain change in `HowToUse.jsx` or `guidePage.css`; none is known (the cost is the ground's mask).

The join merged: 4945e44954647be866e0e7238b57006b961229eb (the base above). Gates: as in G-1's line; no product file
changed after f3edb8f0a (only this STATE and the tools), so they stand for the close.

SITE-PAGE GUIDE 5 BUILT 9392af7a7 (G-1 built; G-3 named, laid as a row for the ground lane)

# SITE-PAGE GUIDE 6 (successor seat, 2026-12-09 from 02:25 UTC)

## SITE-PAGE GUIDE 6

Start: `git rev-parse HEAD` = 8452b906b141c0e832b730a8c329c1e75581aaa3 (the container's checkout was at 8df8ed297,
an ancestor; fast-forwarded to the lane's tip). The lane's only writer. The reader AMENDS CHECK 1 (part B) read the
cure f3edb8f0a: it works; AMEND on three things, the chair's rulings: B-1 the hover, B-2 a standing browser guard,
P8 red under that guard.

How this seat ran a browser: three plain e2e builds outside the checkout (`git worktree add --detach` in scratch;
`npm run build -- --mode e2e --outDir <scratch>`; the postbuild prerender's exit 1 is its own `./dist` path, the
bundle is whole), each served by `vite preview` on its own port. The repository pins Playwright 1.60, whose browser
build is not the container's: the guard runs through a scratch config that is the repository's own
(`playwright.config.js`) with `launchOptions.executablePath` the installed Chromium, no web server (the build under
test served by the caller, `E2E_BASE_URL`), output in scratch. Nothing of it in the tree.

### Unit 1, THE HOVER (B-1)

MEASURED FIRST (CONFIRMED, `tools/hoverInk.mjs`, each build served; computed ink, label / line; all eight rows alike):

| tree | 1440 at rest | 1440 pointer on the label | 1440 pointer on the line | 390 at rest | 390 a finger held on the label |
|---|---|---|---|---|---|
| 25593112d (before the rebuild) | 201,162,76 / 44,34,16 | the same | the same | 201,162,76 / 44,34,16 | the same |
| 4945e44954 (the join) | 74,59,34 / 74,59,34 | 27,20,8 / 74,59,34 | 74,59,34 / 74,59,34 (the line is outside the link) | 74,59,34 / 74,59,34 | the same |
| 8452b906b (the start) | 74,59,34 / 74,59,34 | 27,20,8 / 27,20,8 | 27,20,8 / 27,20,8 | 74,59,34 / 74,59,34 | the same |
| this unit | 74,59,34 / 74,59,34 | 27,20,8 / 74,59,34 | 27,20,8 / 74,59,34 | 74,59,34 / 74,59,34 | the same |

A phone shows no ink change while a finger is down on a row, on any tree (the house has no press style; the press
navigates). On this unit the pointer on the LINE darkens the label too (the row is the link since f3edb8f0a); on the
join the pointer on the line changed nothing. The label's hover ink is the join's (27,20,8, `--oc-ink-deepest`).

THE CURE: `src/styles/guidePage.css`, one rule: `.sg .sg-roll.guide-links .guide-after { color: var(--oc-ink-body); }`
(the line takes its own ink, the ink it inherits at rest, so the link's hover no longer reaches it). No word, no
address, `HowToUse.jsx` untouched (sha256 136b62c9911217cb30c45d5cd91db000f5b3276f832e374c154ebae24369c116).

THE CASE: `e2e/guide-reference-rows.spec.js`, guarantee 1 (beside the lane's arm 5 in `guideGrammar.test.jsx`, which
reads names and markup): at 1440, each row, the pointer on the label: the label's ink is 27,20,8 and the line's ink is
its ink at rest.

| reading | before | after |
|---|---|---|
| guarantee 1, word for word | (none: no arm or case read the line's ink under hover) | "ON HOVER THE LINE KEEPS ITS INK. At 1440, for each row, with the pointer on the label: the line's ink is its ink at rest, and the label takes the links' hover ink (the grammar's `--oc-ink-deepest`), as on the join 4945e4495." |
| the case on 8452b906b (the start) | RED: "tiers: the line keeps its ink on hover", expected rgb(74, 59, 34), received rgb(27, 20, 8) | |
| the case on 4945e44954 | green (the join's look) | |
| the case on this unit | | GREEN |
| plant `hover` (`tools/plantsBrowser.sh`: the rule taken out) | | the case RED (1 failed, 16 passed with unit 2's cases); file restored, sha256 equal (68f9bfc9501d957fd6a11251a39b5325ce5a968a4bd4fc69954497663b693cd1) |

FOR THE OWNER'S VETO (the lane's veto table above carries it now, its last row): today's page changes no ink on
hover; on the rebuilt page the label darkens on hover and its line does not.

### Unit 2, THE STANDING GUARD (B-2) AND THE PLANT P8 (row 3)

THE GUARD: `e2e/guide-reference-rows.spec.js` guarantee 2 (the e2e suite's own file, chromium; beside guarantee 1):
at 1440 and at 390 (phone emulated: 390 x 844, mobile, touch), for each of the eight rows, a real mouse click at the
gap between the label and its line (the middle of the space between the label's box and the line's first box, at
the label's middle height) and one at the row's right corner 2 px in (inside the top hairline), each lands on
`/compendium?tab=<key>`. Before each click the row is scrolled to the middle and held until it stops moving (two
readings 150 ms apart equal), and the point is checked to be on that row (`elementFromPoint`'s item), so a click can
not miss for a layout shift (one late shift once moved a click at 390 onto the row above, on a run of the first draft:
named here, cured by the hold).

| reading | before | after |
|---|---|---|
| guarantee 2, word for word | (none standing: held only by the one-off probe `tools/rowTarget.mjs`) | "A PRESS ANYWHERE ON A ROW GOES TO ITS ADDRESS. At 1440 and at 390 (a phone), for each of the eight rows, a real click at the gap between the label and its line, and a real click at the row's right corner 2 px in (inside the row's hairlines), each lands on `/compendium?tab=<key>`, the row's own key." |
| on 4945e44954 (the join) | RED: 16 of 16 cases; 32 of 32 clicks miss (16 at the gap, 16 at the corner), the page stays | |
| on 8452b906b (the start) | 16 of 16 green (the cure f3edb8f0a delivers it) | |
| on this tip (three runs) | | 17 of 17 green, three times |
| plant P8 (`tools/plantsBrowser.sh P8`: `display: inline` for `display: block` on `.sg .sg-roll.guide-links a`) | arm 5 GREEN under it (the reader; jsdom lays nothing out) | the guard RED: 16 of 16 cases, every one at the right corner (16 of 16 corner clicks miss, the gap clicks land); file restored, sha256 equal (68f9bfc9501d957fd6a11251a39b5325ce5a968a4bd4fc69954497663b693cd1) |
| the reader's P6 (the line inside the link, `aria-hidden`) on arm 5 | RED | RED (1 failed, 4 passed); `HowToUse.jsx` restored, sha256 equal 136b62c9... |
| the reader's P7 (a second element in the item beside the link) on arm 5 | RED | RED (1 failed, 4 passed); restored, sha256 equal |
| arm 5 clean | 5 passed | 5 passed |

The e2e suite needs a served build and a browser; the push hook does not run it. To run it here: serve a build
(`vite preview`), then `E2E_BASE_URL=<url> npx playwright test guide-reference-rows --project chromium` with the
browser the repository's Playwright expects (in this container: a config with `launchOptions.executablePath`).

### Unit 3, THE GATES, THE PROOF AT REST, THE JOIN, THE CLOSE

THE JOIN MERGED (COMMON-REBUILD point 11): `lane/fourth-join-2026-12-06` at
cdd43784ba505aab9a3b9dbe4c02002aa6e83abd, merge b71b86eef, no conflict. Its 8 new commits change 5 files (two STATEs,
`scripts/mutation-coverage-manifest.json`, `tests/components/phoneChromeFloor.census.test.js`,
`tests/store/accountImportSlice.test.js`), none of this lane's. Step 9: neither side changed a list of outlines or of
grounds since the last merge, so there was nothing to keep or regenerate; their checks (`washOutlines` 11 of 11,
`viewGrounds` 43 of 43) green on the merge.

GATES (T-2, CONFIRMED, each by name through `scripts/gate-tail.sh` to its own file; the 43 of `tools/gates.txt`,
`guideGrammar`, and the 8 tests that read `e2e/` (for the new e2e file): `domainStrictBaseline`, `chainPrintSites
.walker`, `deadCodeDisposition.walker`, `settlementMapSurfaceAllowlist.walker`, `engineGenerateBodyCap`,
`ciGateHardening`, `enforcedByExists`, `moneyPathCoverageContract`; 52 files):

| tree | green | red |
|---|---|---|
| 8452b906b (the start, its own worktree) | 47 | 5: `mutationCoverageManifest` (1), `proseNumerics` (1), `sourceCitationIntegrity.walker` (1), `sovereigntyLightingContract.walker` (1), `dossierProseManifest` (3), the join's, as SITE-PAGE GUIDE 5 found them |
| a0b968cc8 (units 1 and 2) | 47 | the same 5, the same tests failing, the same counts (`sourceCitationIntegrity` ARM 2: 4,539 rows both, none of this lane's files) |
| b71b86eef (the merge) | 49 | 3: `proseNumerics`, `sovereigntyLightingContract.walker`, `dossierProseManifest`, their outputs equal to the start's but for timings; the join cured the other two |

The anchor walker (`negativeAssertionAnchor.walker`): 9 of 9 before and after. The sovereignty walker
(`sovereigntyLightingContract.walker`): 33 of 34 before and after, the one red the join's ("THE CENSUS IS AN ASSERTION,
NOT A SENTENCE"), the same; `sovereigntyKindPools.walker` 53 of 53 both. Nothing re-recorded, no ceiling raised.

THE PROOF AT REST (the lane's proof tool, `rebuild-guard/tools/proofPages.mjs` build, take `--only guide`, compare;
CONFIRMED): 8452b906b beside a0b968cc8: guide@1440 0 pixels changed, text equal, words 2,412 and 2,412 (shell 13 and
13); guide@390 0 pixels, text equal, 2,412 and 2,412 (shell 18 and 18). The merge changes no file of the page.

THE READER'S TABLE (each guarantee before and after, word for word in units 1 and 2 above; here in one place):

| holder | before (8452b906b) | after (this tip) | its red |
|---|---|---|---|
| e2e guarantee 1, the line keeps its ink on hover | none held it; the line darkened | GREEN | RED at 8452b906b; RED under plant `hover`; restored, sha256 equal |
| e2e guarantee 2, a press at the gap and at the right corner reaches the row's address, 1440 and 390 | none standing (the one-off probe) | GREEN, 17 of 17, three runs | RED at 4945e44954 (32 of 32 clicks miss); RED under P8 (16 of 16, at the corner); restored, sha256 equal |
| arm 5, `guideGrammar.test.jsx` | 5 of 5 | 5 of 5 (unchanged) | P6 RED, P7 RED (the reader's), restored, sha256 equal; P8 GREEN on it (no layout), now held by guarantee 2 |

FOR THE OWNER (in a person's words): on the Guide's Reference part, pointing at a "Look it up in the Compendium" row
darkens its name only, as on the rebuilt page before the last fix; the line under it keeps its colour. Today's page
changes no colour on pointing at all: that difference is listed for your veto (the veto table's last row). A browser
test now clicks each of the eight rows, on a desktop and on a phone, between the name and its line and at the row's
far right corner, and fails if a click does not open that row's Compendium tab. The page at rest is unchanged to the
pixel.

## RESUME PLAN (SITE-PAGE GUIDE 6)

Nothing open on the three findings. The e2e file runs in the suite's chromium project (the hook does not run it); a
successor re-runs it as unit 2 says. If the chair sends a newer join's sha: merge it, gates again, the proof again.

SITE-PAGE GUIDE 6 BUILT b71b86eef

## SITE-PAGE GUIDE 7

Start: `git rev-parse HEAD` = 2f30affdd661b1a27a6019093d0c88dd12ba9d6c (the container's checkout was at 8df8ed297, an
ancestor; fast-forwarded to the lane's tip). The lane's only writer. Test file and STATE only: no product file changed
(`src/styles/guidePage.css` 68f9bfc9501d957fd6a11251a39b5325ce5a968a4bd4fc69954497663b693cd1 and
`src/components/HowToUse.jsx` 136b62c9911217cb30c45d5cd91db000f5b3276f832e374c154ebae24369c116, both equal at the
close, in the checkout and in the scratch worktree where every plant stood). STOPPED at the chair's line (its message,
2026-12-09, about 05:00 UTC from `date -u`): the account's usage window.

How run (scratch, nothing in the tree): a detached worktree of the tip; each tree built `vite build --mode e2e`; served
by `vite preview`; the guard run by name (`npx playwright test guide-reference-rows`) through `scripts/gate-tail.sh`
with a scratch config that is the repository's own with the container's Chromium, chromium project only, no retries, no
web server, `E2E_BASE_URL` the served build. Each plant applied in the scratch worktree, built, the file restored and its
sha256 shown equal, then the guard run on that build.

### B1, THE GUARD: BUILT (the unit whole; its long proofs part run, see below)

THE CHANGE, `e2e/guide-reference-rows.spec.js` guarantee 2: each row is now pressed at SIX points, not two: its four
corners 2 px inside the row's box and its hairlines (top left, top right, bottom left, bottom right), its middle, and the
gap between label and line; at 1440 and at 390 (a phone), each of the eight rows, each press a real click on a freshly
opened page, each checked to land on `/compendium?tab=<key>`. The hold before measuring and the hit check that the point
is on that row are kept. Each case may take 90 s (six page loads).

THE READER'S TABLE:

| test | before (2f30affdd) | after (this tip) |
|---|---|---|
| guarantee 2, the 16 cases (8 rows, 2 widths) | two points a row: the gap and the top right corner. Guarantee: a press at those two points reaches the address; a row any OTHER part of which does not take a press stays green | six points a row: four corners inside the hairlines, the middle, the gap. Guarantee: a press on any of them reaches the row's address, so a row a corner, the middle or the gap of which does not take the press is red |
| guarantee 1, the hover | unchanged | unchanged |

THE PLANTS (each on row 5, Living World, unless said; every file restored, sha256 equal to the figures above):

| plant, in a person's words | old guard at the base | new guard | restored |
|---|---|---|---|
| B1-P4: the row's bottom strip belongs to the list item, not the link (looks the same at rest) | GREEN 17 of 17 | RED 2 of 17 (that row, 1440 and 390; the bottom left and bottom right corners miss) | guidePage.css equal |
| B1-P5: an unseen layer over the row's bottom left part | GREEN 17 of 17 | RED 2 of 17 (that row, both widths; the bottom left corner misses) | guidePage.css equal |
| B1-P1: that row's link no longer laid as a box | RED (the reader) | RED 2 of 17 (both widths; top right and bottom right corners) | guidePage.css equal |
| B1-P2: an unseen box over the right end of that row | RED (the reader) | RED 2 of 17 (both widths; top right and bottom right corners) | guidePage.css equal |
| B1-P3: one row's address changed | RED (the reader) | RED 3 of 17 (both widths and guarantee 1) | HowToUse.jsx equal |
| B1-P7: a press on that row sent to another row's address | RED (the reader) | RED 2 of 17 (both widths; all six points) | HowToUse.jsx equal |
| P8: every row's link laid inline | RED (GUIDE 6) | NOT RUN under the new guard (built, killed at the stop) | guidePage.css equal |
| hover: the rule that keeps the line's ink taken out | RED (GUIDE 6) | NOT RUN under the new guard (built, killed at the stop) | guidePage.css equal |
| B1-P6: two rows' addresses exchanged | held by arm 5 (`guideGrammar.test.jsx`), not by the browser | unchanged: arm 5 holds it; not re-run here | |

Unplanted, the new guard on the tip's product: GREEN 17 of 17 (1.5 min), ONE run. THE TEN UNPLANTED RUNS: NOT RUN (the
stop). The gates of the push hook: run by the push.

### B2, THE HOVER, IN WORDS (no rule changed)

What is true of the hover, as the second reader measured it: the row's line keeps its ink everywhere. With the pointer
ON THE LABEL the row is exactly as on the lane before the cure (4945e44954; 0 px moved). With the pointer on the gap or
on the line, the label now takes the hover ink (27,20,8) where before it did not (717 and 658 px of the row, Tiers and
Living World). GUIDE 6's sentence above "as on the rebuilt page before the last fix" is true only with the pointer on the
label. The owner's veto row stands and is TRUE against master (today's site, 813e14228b: no ink changes on hover
anywhere on the row; its name 25593112d is the same markup and inks). No rule is changed for it: making the row look as
on 4945e44954 for every place of the pointer is a change of the look, the owner's.

FOR THE OWNER (in a person's words): on the Guide's Reference part, pointing at a "Look it up in the Compendium" row's
NAME darkens the name exactly as on the rebuilt page before the last fix; pointing anywhere else on the row (between the
name and its line, or on the line) now darkens the name too, where before it changed nothing. The line under the name
never changes colour. Today's site changes no colour on pointing at all (the veto row). The browser test now clicks each
row at its four corners, its middle and between the name and its line, on a desktop and on a phone.

NOT MEASURED (the stop): whether the guard runs on the server CI uses for the e2e suite (the dev server, with one retry
under CI) as it runs here; the hover at 390.

## RESUME PLAN (SITE-PAGE GUIDE 8)

1. Set up as above (npm ci; a scratch worktree; builds `--mode e2e`; `vite preview`; a scratch Playwright config with
   the container's Chromium at `/opt/pw-browsers/chromium-1243/chrome-linux64/chrome`, retries 0, no web server).
2. Under the new guard: P8 (`display: inline` for `display: block` on `.sg .sg-roll.guide-links a`) and the hover plant
   (the `.guide-after` ink rule removed), each built, restored, sha256 shown equal; expect RED.
3. Ten unplanted runs of the guard on the tip's build: ten green expected.
4. One line each, measured, nothing built: the guard under the dev server CI uses (`npm run dev`-style webServer of the
   repository's config, one retry under CI); the hover at 390.
5. Close `SITE-PAGE GUIDE 8 BUILT <sha>`.

SITE-PAGE GUIDE STOP B1 (the guard BUILT, P4 and P5 red under it; P8, hover and the ten runs not run), B2 words written
