# REBUILD-GUARD 2: STATE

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

## PART 1: THE SIZES

NOT BUILT YET.

## NEXT STEP
Build the census mode beside the proof tool; send the two lists to the chair; first run.
