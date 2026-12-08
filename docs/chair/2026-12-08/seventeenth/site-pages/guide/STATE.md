# SITE-PAGE GUIDE: STATE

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

## FOR THE OWNER (what he would see changed)

Nothing yet. Part 1 fills this.

## FOR THE OWNER'S SIGNING

Nothing yet.

## OWNER'S LIST (words)

| id | page | old | new |
|---|---|---|---|
| N6 | Guide, head | (the five boxes, no heading) | "In this guide" over the list of the five parts (RULED-2 row N6; roadmap 4.I2 add 1) |

## RESUME PLAN (a successor starts here)

1. Part 0 is pushed. Next: the red-first arm (`tests/components/guideGrammar.test.jsx`), red on the base.
2. The recipe steps 3 to 6 for the head, the index and Quick start and Power user; "In this guide" in its own commit;
   first pictures commit; then the Living world, Reference, FAQ; then the proofs.
