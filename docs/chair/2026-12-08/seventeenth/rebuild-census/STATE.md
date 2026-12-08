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

### THE WAVE-2 CLASSES (the chair's T-38), written into the tool (CONFIRMED, executed 2026-12-08 on 7283492efd's product)

`census.mjs :: collectRuns` now takes `{ reading }` (true on a listed reading page) and classes by part 1's order with T-38 woven in; the first that holds wins:
1. **shell**: outside `<main>`, in `header`, `footer`, `[role=banner]`, `[role=contentinfo]`, or a `nav` not in a dialog (unchanged).
2. **working (a control's contents)**: the run of an `input`, `textarea`, `select` (unchanged).
3. **heading**: in `h1` to `h6` or `[role=heading]` (unchanged; NOT RULED by T-38: the guard holds it at the working floor, 14, until the chair rules it).
4. **control**: a control's text with a word (unchanged class; T-38 (3) makes it WORKING text, so its floor is 14).
5. **mark** (part 1's): digits and signs of eight characters or fewer, one character, in an `svg`, or three characters or fewer outside a control.
6. **control**: any other text in a control.
7. **mark** (T-38 (4), new), told apart by ELEMENT: in `kbd` (a keyboard hint), `time` (a date stamp), `th` or `[role=columnheader]` (a column's head; part 1 had `th` as working); by TEXT: a date of 32 characters or fewer (`Nov 1, 2026`, `2026-11-01`, `Updated 1 November 2026`); by a LISTED WORD of a class name on the element or one of its three nearest ancestors inside `<main>` (`badge chip chips pill tag tags stamp eyebrow kicker count counter kbd rubric`, the class split at `-`, `_` and a capital); by PLACE: 40 characters or fewer whose block is followed at once by a heading (or by a box whose first child is a heading): an eyebrow; by SHAPE: 24 characters or fewer in an inline box (itself or its parent) with a fill or a border: a chip.
8. **reading** (T-38 (2), new): on a READING PAGE, in `<main>`, inside `p`, `li`, `[role=listitem]`, `dd`, `blockquote` or `figcaption`, whatever its length. The reading pages are a LISTED SET by page id, `census.mjs :: READING_PAGES`: about, guide, roadmap, founders, first-hundred, terms, refunds, privacy, covenant, bounty, compendium-entry (the chair may strike or add).
9. **working**: in a tab, a menu item, an option, `label`, `legend`, `td`, a cell or a row role, `dt`, a `form` or `fieldset`; the text another names by `aria-describedby` (unchanged, less `th`).
10. **working** (T-38 (1)): inside an `li`, `[role=listitem]` or `dd` off a reading page, WHATEVER ITS LENGTH (part 1 made one of 120 characters or more reading).
11. **reading**: inside `p`, `blockquote`, `figcaption`; then a run whose block holds 80 characters or more (unchanged).
12. **working** (T-38 (1), new), a row without list markup, told apart by PLACE: the run, or one of its three nearest ancestors inside `<main>`, is one of three or more siblings of the same tag and the same class name. This is what classes the Compendium's catalog rows (`CatalogTabs.jsx:269, 359, 363`).
13. **unclassed**: none of these.

THE FIGURES at 1440 (two takes of one build, `agree` exit 0, 68 pages, every run equal; a take is about 140 s): runs by class reading 882, working 5,263, control 1,145, heading 282, mark 616, shell 1,026, UNCLASSED 41 (part 1: 5,237 unclassed under 14 alone). Under the class floors of T-38 (5): reading (16) 866, working (14) 5,134, control (14) 1,115, heading (14) 63, mark (12) 501, shell (12) 1, unclassed (14) 35.

WHAT THE RULE STILL CANNOT CLASS (41 runs): text set loose in `<main>` with no list, paragraph, form or repeated sibling around it and a block under 80 characters. The largest: create-anon-cap 6 (the tier teaser's "Free", "forever", a plan's name: price figures drawn in bare spans), landing 6 (the hero's "Free. No account needed..." line and the painted scenes' captions, "Border incident"), auth-modal 4 (a field's label drawn as a span, "Email address", "Password", and "or continue with"), account-subscription 2, account-preferences 2, create-advanced 2 ("Ready to generate"), the gallery hubs 2 each ("6 settlements", "More collections"). WHAT IT MAY CLASS WRONG, seen in a sample of marks over eight characters: the eyebrow rule takes short lines over a heading that are a lead rather than an eyebrow (about 44 runs on about/guide, "The premise", which read as eyebrows); one `p` and one `label` fall to the chip shape. Part 1's SIZES.md was written by part 1's rule and is left as its record.

### PART 3: THE TEST THAT HOLDS WAVE 2 (BUILT; CONFIRMED, executed 2026-12-08)

WHERE IT LIVES: `tools/typeFloor.guard.mjs`, its baseline `tools/typeFloor.baseline.json` beside it (93 KB: the figures and, per page and class, a short hash of each run under its floor, so a rise can name the runs that are new). It imports the census (`census.mjs :: take, trace, readRun, CLASSES`); nothing is forked. ITS KIND IS E2E: it needs the proof tool's two production builds and a browser, so it is RUN BY NAME and never in a whole-directory run (it sits outside `tests/` and `e2e/` and has no `.test.`/`.spec.` in its name: neither vitest nor playwright collects it; its header says so). HOW LONG: the builds about 4 minutes, then the check about 140 s (68 pages at 1440); a red adds the dev-server trace of the pages that rose (16 s for one page, start included).

```sh
T=docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs
G=docs/chair/2026-12-08/seventeenth/rebuild-census/tools/typeFloor.guard.mjs
node $T build --tree . --work <w>
node $G check --work <w> --chromium /opt/pw-browsers/chromium   # exit 0 green, 1 red, 2 broken
node $G lower --work <w> --chromium /opt/pw-browsers/chromium   # THE DOOR: lowers, or refuses and writes nothing
```

WHAT IT HOLDS: at 1440, every run under its class's floor, PAGE BY PAGE AND CLASS BY CLASS, against the baseline; EACH FIGURE MAY ONLY FALL. THE FLOORS ARE ONE TABLE, `typeFloor.guard.mjs :: FLOORS`: reading 16, working 14, control 14, mark 12, shell 12 (T-38 (5)); heading 14 and unclassed 14 are this seat's holding values (T-38 does not rule them; the chair's word changes one line). A rise is RED and names the page, the class, the figure, and each new run (size, tag, text, test id, the heading above it) with THE SOURCE LINE that sets its size (the census's trace, run on the dev server for the pages that rose; `--no-trace` skips it). A fall is GREEN and says the baseline may be lowered through the door. A page in the baseline that was not taken is red; a take that fails on any page is BROKEN (exit 2), never judged. The door writes only when no figure rises (`--admit id` records a page new to the list; `--init` writes only the first baseline); it stamps a digest of the figures, so a HAND EDIT is red at the next check and the door refuses to work over it. The phone is not held here (its floors are held by the two phone censuses).

THE BASELINE (written by the door, `lower --init` over take A; take B checked GREEN against it, exit 0), totals at 1440 over 68 pages: reading 866, working 5,134, control 1,115, mark 501, heading 63, shell 1, unclassed 35 (7,715 runs).

THE PLANTS (in a scratch worktree of this tree, `src/components/home/LandingBelowFold.jsx` given one `<span style={{ fontSize: 11 }}>` after line 575, built by the proof tool; the worktree removed after):
1. A NEW SMALL RUN REDS: `check --work <planted> --tree <planted> --only landing` exit 1: `RED landing / reading (floor 16 px): 24 -> 25`, `new run: 11 px <span> "A planted run, set at eleven pixels" [typefloor-plant] ... SOURCE src/components/home/LandingBelowFold.jsx:576 \`11\``.
2. A RAISED BASELINE IS REFUSED BY THE DOOR: `lower --work <planted> --only landing` exit 1: `REFUSED landing / reading: 24 -> 25: the door only lowers`, the baseline byte-identical after (`cmp`). And by hand: a copy of the baseline with one figure raised by 5 is `RED ... EDITED BY HAND` at `check` (exit 1) and `REFUSED` at `lower` (exit 1).
3. (The other direction, for the record.) A baseline taken over the planted page, checked against the clean take: `green landing / reading: 25 -> 24 (fell: ... lower)`, exit 0; `lower` then `LOWERED: 1 figure(s) fell`, and the next check is green with nothing to lower.

THE CHAIR'S T-41 (2026-12-08), BUILT: heading and unclassed stay at 14; the reading pages are the five legal pages, about, guide, roadmap, founders, first-hundred (`READING_PAGES`); `compendium-entry` is struck and is the one listed WORKING PAGE (`census.mjs :: WORKING_PAGES`): on it every `p`, `li`, `dd`, `dt`, `blockquote`, `figcaption` of the body, and a run in a block of 80 characters or more, is working text (striking it from the reading list alone moved nothing: a `p` is reading on any page by step 11, and the page has no list item under 16). The 41 unclassed runs stand at 14. THE PAGE RECORDED AGAIN through the door's new one-page form, `lower --only compendium-entry --record compendium-entry --ruling "<T-41>"` (it refuses without a ruling, or for more than one page; the ruling is written into the baseline's `recorded`, and the door restamps the digest); the plain door REFUSED the same take first (`working 197 -> 207: the door only lowers`). `compendium-entry` at 1440, before: reading 10, working 197, control 8, mark 1; after: working 207, control 8, mark 1. TOTALS before: reading 866, working 5,134, control 1,115, mark 501, heading 63, shell 1, unclassed 35; after: reading 856, working 5,144, the rest unchanged (7,715 runs). Every other page's rows are byte-equal (a diff of the baseline's `pages`, page by page: only `compendium-entry` differs). A take made under the old rule (take B) now reds on that page alone, as it should.

GATES: the guard by name (above); the tool's own check, `agree` exit 0 over two takes. No file of T-2's gates is touched. The phone censuses' state is in point 4 (one red on the base, not this lane's).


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
REBUILD-GUARD 4: point 4, the wave-2 classes and part 3 are done (above). Left for the chair: rule the heading's and the unclassed class's floor (held at 14), the list of reading pages, and the 41 runs the rule cannot class. Part 2 (the hues) is another seat's.

REBUILD-GUARD 2 (before): CLOSED `REBUILD-GUARD 2 STOP part 2` at the chair's word (2026-12-08: the platform counted this seat's context at 205,000). Part 1 is at 7b500da59a. A successor starts at part 2 with the command block in part 1 (build, take twice, agree, trace), then part 3.
