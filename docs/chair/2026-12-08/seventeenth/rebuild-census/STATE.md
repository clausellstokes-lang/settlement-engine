# REBUILD-GUARD 2: STATE

## REBUILD-GUARD 4 (the successor; the lane's one writer)

STATE: base `7283492efd2b12667b21b0a61cf9133a01869725` (`git rev-parse HEAD` at seating, the tip of `lane/rebuild-census-2026-12-08`). Seated 2026-12-08 by the seventeenth chair. Work: part 3 (the test that holds wave 2), the wave-2 classes (T-38), and point 4 of the seating prompt (Create's small text on a phone). Part 2 (the hues) is another seat's. No product file is changed.

### POINT 4: CREATE'S SMALL TEXT ON A PHONE (CONFIRMED, executed 2026-12-08 19:06 to 19:20 UTC on 7283492efd)

THE TWO PHONE CENSUSES, run by name (`sh scripts/gate-tail.sh npx vitest run tests/components/publicChromeFloor.census.test.js tests/components/phoneChromeFloor.census.test.js`, exit 1):
- `publicChromeFloor.census.test.js`: 12 of 12 green. Its roster holds 13 files (the bottom bar, the Create hero, the pricing page); its one ruled exception is the painted Sign In slip (`EXCEPTIONS`, §934.26).
- `phoneChromeFloor.census.test.js`: 8 of 9 green; ONE RED, `each surface matches its registry row, and an owned surface may only shrink`: `/create floored 624 -> 625`, `/settlements 869 -> 870`, `/realm roots 2 -> 3, floored 496 -> 497`, `/map` the same, `/gallery floored 669 -> 670`. The red is on the base as seated (this lane changes no product file; the last product commit is `318729abc`, the fourth join S-0c); a floored site was added without its rows re-recorded. Not this seat's to repair; the chair's to route. Its `/create` row: `bare: 97, owner: 'lane 28 — the create page + the tier picker'` (bare sites the census sees and lets stand, may only fall).

THE 74 RUNS, traced: `census.mjs trace --only create-basic,create-advanced --widths 390` (the dev servers; React's record of where each element was written). The trace found 31 and 43 runs under 12 px, the same as part 1's production count. Each source line was then put through the census's own scanner (`phoneFloorCensus.shared.mjs :: censusOfSource`) and the route closure (`tests/helpers/routeClosure.js :: routeClosures`).

| component | the line that sets the size | px | runs (Basic + Advanced) | what holds it |
|---|---|---|---|---|
| generate/CharacterPresetCard.jsx | `:53` `CHIP_STYLE.fontSize: FS.xs`, passed as `style` to `primitives/Button`, whose `...style` (Button.jsx:202) comes AFTER its own `chromeFontSize(s.fontSize, isMobile)` (:195) and undoes the floor | 11 | 17 + 17 = 34 | NEITHER: a bare literal the route census sees inside its `/create` row (bare 97, owned); not in the public roster |
| ConfigurationPanel.jsx | `:65` `Lbl`'s `base.fontSize: FS.xs` (rendered at :69 and :70) | 11 | 9 + 9 = 18 | NEITHER: bare, inside `/create`'s row. (This file is in part 1's dossier list, `census.mjs :: DOSSIER_FILES`, yet it draws Create's options before any settlement exists) |
| generate/WizardCloseout.jsx | `:247` the fact chips' `fontSize: FS.xs` | 11 | 0 + 12 = 12 | NEITHER: bare, inside `/create`'s row |
| ConfigurationPanel.jsx | `:390` `<p>` `FS.xxs` (the tradition's help line) | 10 | 1 + 1 = 2 | NEITHER: bare, inside `/create`'s row |
| ConfigurationPanel.jsx | `:414` `<p>` `FS.xxs` (the tone's help line) | 10 | 1 + 1 = 2 | NEITHER: bare, inside `/create`'s row |
| ConfigurationPanel.jsx | `:481` `<p>` `FS.xs` (the region's help line) | 11 | 1 + 1 = 2 | NEITHER: bare, inside `/create`'s row |
| generate/CharacterPresetCard.jsx | `:165` `<p>` `FS.xs` (the card's help line) | 11 | 1 + 1 = 2 | NEITHER: bare, inside `/create`'s row |
| AccountMenu.jsx (the shell) | `:382` `fontSize: nameSize`: the signed-in name in the painted slip, starting at `slipFont(layout.s)` (:254) and fitted down | 10 | 1 + 1 = 2 | RULED EXCEPTION by its cause: `publicChromeFloor.census.test.js :: EXCEPTIONS['the painted Sign In slip']` (§934.26, the slip's geometry). The row's words name the Sign In slip; the signed-in name is the same slip's text, from the same `slipFont` |

Totals: 74 runs; 2 a ruled exception; 0 set in a stylesheet; 72 neither. Every one of the 72 is a literal the scanner SEES and judges bare; none is in the public census's roster (so the census that "holds Create" does not hold these files), and all are inside the route census's `/create` row, which counts them and lets them stand as an owned debt (bare 97). The largest site is the floor undone by a caller: `Button` floors its own size on a phone, and a `style` passed to it overrides the floor (34 of 74).


STATE: base `1e343d9f76eb4ff9b0f17edb8d686782a031f174` (`git rev-parse HEAD` at seating; the guard lane's tip, as the seating prompt named). Branch `lane/rebuild-census-2026-12-08`. Seated 2026-12-08 by the seventeenth chair (session_019yED1SKqbHW8cJMgVvEVp3). Start file: `docs/chair/2026-12-08/seventeenth/prompts/START-REBUILD-GUARD-2.txt` on `lane/chair-2026-11-08`. No product file is changed by this lane.

CONFIRMED means executed in this seat's container; UNVERIFIED otherwise.

## THE CLASSING RULES (written 2026-12-08 18:12 UTC, before the first run of either part)

### Part 1, the sizes: what a run is, and its class

A RUN is the visible text one element holds itself: its own non-blank text nodes, joined (a child element's text is that child's run). The text inside a form control is a run of the control: an input's or a textarea's value (its placeholder when empty), a select's chosen option. Set aside as a reader cannot see it: no box, `display:none`, `visibility:hidden`, opacity 0 on the element or an ancestor, a screen-reader-only box (clipped to 1 px or less), a box parked off the page. Its size, face and weight are the element's computed `font-size`, `font-family` (first face) and `font-weight`; its length is its characters, whitespace collapsed.

The class is the FIRST of these that holds, in this order:

1. **shell**: outside `<main id="main-content">` and inside `header`, `footer`, `[role=banner]`, `[role=contentinfo]` or a `nav` that is not inside a dialog.
2. **working text (control contents)**: the run of an `input`, `textarea` or `select`.
3. **heading**: inside `h1` to `h6` or `[role=heading]`.
4. **control label (a word)**: inside a control (`button`, `[role=button]`, `summary`, `[role=switch]`, or an `a` whose text is the whole text of its nearest block, a link standing alone) and holding a word of two or more letters, whatever its length.
5. **mark**: digits and signs only (`0-9 . , % / : + - −` and space) and eight characters or fewer; a single character; inside an `svg`; or, outside a control, three characters or fewer.
6. **control label**: any other text inside a control.

(Points 4 to 6 as the chair RULED them on 2026-12-08, before the first full run: a control's word is its label whatever its length; the circled "?" stays a mark by the single-character rule. The rule as first sent had mark before control label.)
7. **working text**: inside `[role=tab]`, `[role=menuitem]` (and its radio and checkbox kinds), `[role=option]`, `option`, `label`, `legend`, `td`, `th`, `[role=cell]`, `[role=gridcell]`, `[role=row]`, `dt`; inside a `form` or a `fieldset`; the text of an element another names by `aria-describedby` (a help line); inside an `li`, `[role=listitem]` or `dd` whose own block text is under 120 characters.
8. **reading prose**: inside `p`, `blockquote`, `figcaption`, an `li` or `dd` of 120 characters or more; or a run whose nearest block holds 80 characters or more.
9. **unclassed**: none of the above. Listed, never forced.

Where it sits, for every run: the nearest heading before it in the page's order, and of the element or its nearest ancestor that has one: the role, the `data-testid`, the class. Nothing is added to the product.

A run is "under the floor" at 1440 when its size is under 14 px; at 390 the phone's two floors are read beside it (12 for chrome, 14 for prose; `src/design/proseScale.js`, which do not move).

### Part 2, the hues: what a use is, and the meaning it carries

A USE is one colour on one element in one role: the text colour of a run (as part 1 finds runs); a border's colour (each side with a width over 0 and a style not `none`, and `hr`); the fill (background colour) of an element that is not transparent. Each is named by the house's token where its value equals one (`src/design/tokens.js`: `color`, `semantic`, `swatch`, `legacy`, the named exports; the CSS custom properties of `src/index.css`), and put in a FAMILY by its hue: gold, oxblood and the reds, green, purple, slate, blue, lavender, pink, or NEUTRAL (chroma too low to be a hue: the inks, the parchments, white and black). Neutral uses are counted but carry no meaning to rule.

The meaning is the FIRST of these that holds for the element that carries the colour:

1. **data**: inside an `svg` or a `canvas`; an `input[type=range]`, `[role=slider]`, `meter`, `progress`, or an element whose class names a chart, a bar, a slider or a meter.
2. **AI register**: the element or an ancestor's class, test id or label names AI (`ai`, `surveyor`, `analyst`, `narrat` as a word part), or its text names the Surveyor or AI.
3. **paid or launch**: the element or an ancestor's class, test id or text names a price, a purchase, a plan, premium, paid, founder, launch, subscribe or checkout.
4. **danger**: `[role=alert]`, `[aria-invalid=true]`, or a class, test id or text naming error, danger, warning, delete, remove or destructive.
5. **success**: a class, test id or text naming success, saved, done, complete or confirmed; `[role=status]` with such a word.
6. **a tier's own ink**: the element's whole text is a tier's name (a settlement's size word: thorp, hamlet, village, town, city, metropolis; or a plan's name: Wanderer, Cartographer, Founder), or its class names a tier.
7. **the main action**: the fill, border or label of the one control in `<main>` (or in an open dialog) that has a filled ground and the largest box; one a page and width.
8. **a control's own chrome** (a class this rule adds; the chair may strike it): the fill, border or label of any other button, link-button, tab, input or select.
9. **a link in running text**: an `a` inside reading prose (part 1's class 7).
10. **structure**: a border or `hr` not on a control; the text of a heading; a rubric (capitals with letter spacing).
11. **decoration**: an element hidden from the reader's assistive tools (`aria-hidden`) that shows a glyph or a fill; a fill of a box that is not a control.
12. **unclassed**: none of the above. The text colour of ordinary running text in a hue falls here and is listed.

The chair's ruling on part 2 (2026-12-08): "a control's own chrome" STAYS; table (c) lists every control's chrome in a ruled family (gold, oxblood and the reds, green, purple, slate) where the family's one meaning is not what the control does; table (b) shows the class among each family's meanings. The main action stays a guess by size; a table names, for each page, the control the rule took (its label), both where two tie.

## PART 1: THE SIZES (DONE; CONFIRMED)

THE TOOL: `tools/census.mjs`, a second file beside the proof tool that forks nothing: it imports the list (`../../rebuild-guard/tools/pages.mjs :: PAGES`), the builds' server and the configured build's environment (`proofPages.mjs :: serve, CONFIGURED_ENV`), and every step that holds a page still (`e2e/support/pageProof.js :: prepare, settle, loadEverything, bringToRest, makeSettlement, ACTIONS`). THE ONE CHANGE TO THE PROOF TOOL: its export line, `proofPages.mjs:443`, `export { build, take, compare, ROOT };` became `export { build, take, compare, ROOT, serve, CONFIGURED_ENV };`. The classing rule as it ran is `collectRuns :: classOf` in `census.mjs` (the rule above, with the chair's ruling).

```sh
T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs
C=docs/chair/2026-12-08/seventeenth/rebuild-census/tools/census.mjs
node $T build --tree . --work <w>                                              # about 4 minutes: two production builds
node $C take  --work <w> --out <runA> --chromium /opt/pw-browsers/chromium     # about 5 minutes: 68 pages x 1440, 390
node $C take  --work <w> --out <runB> --chromium /opt/pw-browsers/chromium
node $C agree <runA> <runB>                                                    # the tool's check: exit 0 when every run is equal
node $C trace --tree . --out <trace> --chromium /opt/pw-browsers/chromium      # about 6 minutes: two vite dev servers (ports 5391, 5392), 1440 only
node $C sizes <runA> --trace <trace> --md docs/chair/2026-12-08/seventeenth/rebuild-census/SIZES.md
```
Options of take and trace: `--only id,id`, `--widths 1440,390`. Run folders are scratch, outside the tree, not committed.

HOW THE SOURCE IS FOUND (trace): on the vite dev server (`--mode e2e`; a second with the configured environment), for each run under 14 px at 1440 the Chrome DevTools protocol's matched styles of the element and of each ancestor in turn give the nearest level that declares `font-size` (or `font`): an inline style, a stylesheet rule (its file from the dev server's `data-vite-dev-id`, its line from the rule's range), or the browser's own style. For an inline style, React 19's own record of where the element was written (`fiber._debugStack`) is mapped back through the dev server's source map to the file and line, and the line of its `fontSize` is read from the source after it; where the size comes through a style object (e.g. `primitives/Button.jsx:170`) the element's line is given and the table says so.

CONFIRMED, executed 2026-12-08 18:20 to 18:37 UTC on 1e343d9f76 (the census lane's base; the product is unchanged on this lane):
- Runs A and B (two takes of one build): 136 page-widths, 0 failed; `agree` exit 0, every run equal.
- The trace: 67 of 68 pages taken; `route-error` FAILED on the dev server (its action's locator timed out at 15 s: the dev server does not fail a lazy load as the stale build does), so its runs have no source line. Beside the production run, runs under 14 at 1440 are equal on 66 of 67 pages once the dev server's own "flags" button (a system-ui control at 12 px that only the dev server adds) is set aside; `route-loading` differs (15 in production, 166 on the dev server: the dev server does not hold the loading state, so its trace shows the loaded page). Untraced runs: 0.
- Left out (both widths): `create-made`, `moment-card`, `stale-deploy` (a made or saved settlement fills the page), `public-frame`, `party-link`, `gallery-report` (a shared settlement's page), `admin-refusal` (Admin). Counted as it shows: the Realm's closed door. The signed-in name slip at 390 (the proof tool masks it in pictures) is counted here as it stands: one shell run on signed-in pages.

THE FIGURES (SIZES.md, written by the tool):
- (a) At 1440, every page together, runs / characters under 14 px by class: reading 829 / 108,613; working 299 / 7,073; control 1,115 / 15,022; heading 63 / 739; mark 161 / 314; shell 1,026 / 7,726; UNCLASSED 5,237 / 118,153. At 390: reading 472 / 66,804; working 231 / 5,867; control 1,012 / 13,558; heading 47 / 661; mark 139 / 285; shell 1,026 / 9,766; unclassed 4,804 / 85,122. Largest pages at 1440 (runs under 14): compendium-institutions 3,437; compendium-operations 674; compendium-a-z 472; guide 291; compendium-powers 231.
- (b) At 1440: 2 to 17 sizes a page, median 6, over 68 pages (the roadmap: 3 to 17, median 7). Most: landing 17; pricing 10; account-profile 10; guide 9; create-anon-cap 9.
- (c) 89 files. Largest sites: `compendium/CatalogTabs.jsx:269` `FS.sm` 2,520 runs (unclassed 2,476); `compendium/primitives.jsx:18` `chromeFontSize(FS.xs, mobile)` 556; `footer/LegalRibbonRow.jsx:150` `FS.sm` 536 (shell); `primitives/Button.jsx:170` 11 px through a style object 264 runs and 12 px 166; `footer/LegalRibbonRow.jsx:183` 12 px 335 (shell).
- (d) At 390: 152 runs under 12 px (68 of them shell), 472 reading and 231 working runs under 14. Largest: create-advanced 43 under 12 (sizes 10, 11), create-basic 31, compendium 8, about 5 (and 67 reading runs under 14), library 2.

WHAT IS UNSETTLED (for the chair):
1. UNCLASSED is the largest class by far: 4,913 of its 5,237 runs at 1440 are bare `span` and `div` in `<main>` with no list, table, form or paragraph around them, nearly all the Compendium's catalog rows (`CatalogTabs.jsx:269, 359, 363`). They read as "a row of a list" drawn without list markup. The rule did not force them; the chair rules whether they are working text.
2. Legal lists: a Terms `li` under 120 characters is working text by the rule (13 px). The chair rules whether a legal page's list item is reading prose.
3. (d) shows Create's phone pages render 43 and 31 runs at 10 and 11 px, under the 12 px chrome floor, while `publicChromeFloor.census` holds Create's source. NOT INVESTIGATED (the census tests were not run by this seat; it may be ruled sites, helpers or sizes set in CSS, which that census does not read). A successor runs both censuses by name and reads the rows of (d) against them.

## PART 2: THE HUES (NOT STARTED: a successor's)
The rule is written above (with the chair's ruling). What the successor needs from part 1: `collectRuns` already finds every run and its class (part 2's meaning 9 reads class 8, reading prose); add a collector of colours in the same file (text, each border side, fill; computed), named by token, its family by hue, then its meaning by the rule; and the tables (a) to (e) of the start file, plus the chair's column naming the main action per page. Read the four tests of (e) whole. Run the same way: take twice, `agree`, trace for (c) (the trace's CSS and inline lookup works for `color`, `border-*-color`, `background-color` as it does for `font-size`: change `FONT_PROPS`).

## PART 3: THE TEST THAT HOLDS WAVE 2 (NOT STARTED: a successor's)
A source census of text set under 14 px outside the dossier's directories (`census.mjs :: DOSSIER_DIRS, DOSSIER_FILES, isDossierFile` hold the list), in the manner of `tests/components/phoneFloorCensus.shared.mjs` (espree over `src/**/*.{js,jsx}`, `literalPx`, and `src/index.css` rules), today's count a ceiling that may only fall, one door that lowers it, its classes taken as ONE TABLE the chair's ruling fills. SIZES.md (c) is the list of sites it should find; three plants.

## GATES
None of T-2's test files is touched by this lane; no test was added (part 3 not started). `npx eslint` on `census.mjs` ran in the commit hook (lint-staged, `eslint --fix`): clean. The tool's own check: `agree` exit 0 (above).

## NEXT STEP
CLOSED `REBUILD-GUARD 2 STOP part 2` at the chair's word (2026-12-08: the platform counted this seat's context at 205,000). Part 1 is at 7b500da59a. A successor starts at part 2 with the command block in part 1 (build, take twice, agree, trace), then part 3.
