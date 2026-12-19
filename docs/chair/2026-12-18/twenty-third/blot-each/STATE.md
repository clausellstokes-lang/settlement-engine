# BLOT EACH 1: STATE (lane `lane/blot-each-2026-12-19`)

Seated by the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy). Start file:
`docs/chair/2026-12-18/twenty-third/prompts/START-BLOT-EACH-1.txt` on `lane/chair-2026-11-08` at `7bf12328dd3f` (sha256
ee7fc9ed...9357, matched). Base: the combined copy `lane/fifth-join-2026-12-13` at
`5c76a110ed2d89b59ebde6da8c25565f30a126fb`. This is look work on the fast track (X-7 point 2 (c) to (i)).

## UNITS

| unit | state | sha |
|---|---|---|
| (B0) measure | sent to the chair by message | n/a |
| (B1) the area that reacts, and no box | BUILT, pushed | see the push message (this commit) |
| (U) every control unique by its own markup (the chair's order of 07:52 UTC) | BUILT, pushed | the commit after 0eb8909f55df |
| (B5) a blot's outline depended on the store's state on five guarded pages; cured at its root (the chair's order of 07:23 UTC) | BUILT, pushed | the commit after 7c4345f786a9 |
| (B4) the inks file moved out of the outlines' folder (the chair's ruling (i) of 06:02 UTC) | BUILT, pushed | the commit after a3a8ea7d58de |
| (B3) the hand-written buttons draw no box before the late sheet (the chair's word of 05:48 UTC) | BUILT, pushed | the commit after 1ab8a63aafaf |
| (B2) every blot its own outline | BUILT, pushed | see the push message (the commit after 7fa4b9305c9d) |

## (B0) THE CENSUSES (built base, 1440 and 390)

THE AREAS. On the base, at none of the four corners of any patch does the pointer reach its control (0 of 4 for every kind,
at both widths). Each patch reaches past its box (border box, px, sides/top): blot 17/10 (calm) or 8/9 (tight, at a phone's
width); a press drawn as words, a line of the bookmark, a section link 15/8; a tab and a sub tab 8/0; a station of the gauge
17/10. The nearest neighbour's gap: 0 for the bar's words, the bookmark's lines, the section links and the sub tabs; 2.4 for
the tabs; 8 for the blots and stations on Create.

THE BOXES. (1) Every blot of the shared Button before the late sheet: four lines and a fill. They stand about 590 ms after the
first paint on slow 3G and about 140 ms on fast 3G (measured: the late sheet's end against the first contentful paint).
(2) The chosen sub tab, the kit's chosen tab and the Gallery's chosen name before the late sheet: a solid black rectangle,
because the outline's variable is not yet defined. (3) The chosen tab group ("Summary"): a folder tab with three lines and a
paper ground. (4) The phone's bottom bar: a tint and a top line. (5) After a press by the pointer: no ring, since the ring is
`:focus-visible` only. (6) Forced colours: the plain box (G4). (7) The hand-written buttons that draw their box through
`var(--blot-line, <ink>)` and `var(--blot-fill, <ink>)` until the late sheet arrives: `HomeHero.jsx` (the chosen station),
`generate/crChip.js`, `StaleNarrativeModal.jsx`, `primitives/LockedDestination.jsx`, `primitives/ActionRail.jsx`,
`primitives/EditableText.jsx`, `primitives/CategorySelect.jsx`, `primitives/AiOverlayViolations.jsx`,
`gallery/GalleryReactionChips.jsx`, `generate/pipelineReveal.css`, `styles/createForms.css`.

COUNTS AND COSTS. Controls of the census on the busiest pages: a made draft 26, Create 20, the landing 16. One outline as a
CSS url is 2,535 characters, and the generated sheet is 32,726 B. Making 1,000 outlines in node takes 40 ms.

FIRST PAINT, base: html 7,257 B; blocking CSS 22,907 B; entry and preloaded JS 1,323,024 B; the late blot CSS 38,003 B.
Tip (B1): html 7,257 B; blocking CSS 22,907 B; entry and preloaded JS 1,323,125 B (+101 B, the Button's inline style: the
new custom properties); the late chunk: blot CSS 38,719 B (+716 B) and `blotLate` JS 3.5 kB, new, late. No ceiling was edited.

CASES THAT PIN THE TWELVE OR THE PLACE: `tests/build/blotOutlines.test.js` (six seeds a family; the `nth-of-type` rules;
the selectors); `tests/components/buttonInkBlot.test.jsx` and `buttonPickList.test.jsx` (the plain box at first paint;
re-aimed in (B1), below); `e2e/look-buttons-swap.spec.js` (the plain box before the sheet; re-aimed in (B1), below).

## (B1) WHAT IS BUILT

- `src/lib/blotLate.js` (new): the late chunk's one module. `Button.jsx` asks for it by one dynamic import, in place of the
  sheet's import. It starts `lib/blotReach.js`, then asks for `styles/blot.css` (so that (B2) can deal before the ink first
  shows).
- `src/lib/blotReach.js` (new). For every control the
  late sheet names, it sizes a hit layer (the control's `::after`) to the patch (its `::before`). It cuts the layer at the
  halfway line where it would meet another control's area or another press, and it stops the layer at any ancestor that
  clips. Where nothing hovers, a finger's area is at least 44 by 44 px. It writes only `--blot-hit-t/r/b/l` and
  `data-blot-hit`. It measures again on the next frame after a mutation, a resize, the fonts settling or a sheet loading.
- `src/styles/blot.css`: the hit layer's rules (`:where([data-blot-hit])` and its `::after`); `--blot-on` (the words' ink
  colour, turned on with the patch); `:root --blot-chosen-on`; G4 restated (no masks, or forced colours, gives the plain box
  back through `--blot-line`, `--blot-fill` and `--blot-on`).
- `src/components/primitives/Button.jsx`: no line and no fill until the late sheet arrives
  (`1px solid var(--blot-line, transparent)`, `--sf-btn-bg: var(--blot-fill, transparent)`). Until then the words are in the
  body's ink (`color: var(--blot-on, var(--oc-ink-body))`, with `--blot-words` carrying the ink's own words colour). It also
  asks for `lib/blotLate.js` in place of `styles/blot.css`.
- In other sheets (FOR THE MERGER): `src/styles/siteGrammar.css` `.sg .sg-btn--main` and `--plain` (the same three
  properties; the comment under them). `src/styles/organicDevices.css` `.lk-tabs__sub.is-on`, inside its mask block: the
  words get `color: var(--blot-chosen-on, var(--oc-btn-blotchosen))`, and the `::before` mask falls back to
  `linear-gradient(transparent, transparent)`. `src/styles/organicEditStack.css` `.lk-edit-tab[aria-selected="true"]` and
  `src/components/gallery/galleryVisit.css` `.gv-mention__name--on` get the same two changes.

## CASES (B1): `e2e/blot-reach.spec.js`, run by name on the built site (scratch config, the container's browser)

| case | base `5c76a110ed2d` | tip |
|---|---|---|
| (1)(2) Create: blot, station, words wake at each corner of their area; no two areas meet | red | green |
| (1)(2)(3) draft: bookmark line, section link, tab, sub tab; a press at an area's edge is its own | red | green |
| (4) Create: no line, ground, ring or square at rest, hovered, after a pointer press | red (1) | green |
| (4) before the late sheet: the shared Button and the chosen sub tab | red (the boxes) | green |
| (5) the keyboard's ring on every kind | red (1) | green |
| (6) no box moved without the hit layers | red | green |
| (7) at 390, the finger's 44 px or a neighbour's cut | red | green |

(1) On the base these two are red only at the wait for the hit layers. The property they hold (no box at rest, the ring)
already holds there. PLANTS: NOT RUN. Under the fast track (X-7 point 2 (g)) a look builder owes none. Named FOR STRIKING.

Re-aimed unit cases, old beside new (all green at the tip, run by name with `blotGrey` and `buttonLaunchSkin`):
- `tests/components/buttonInkBlot.test.jsx` (the inks). Old: `--sf-btn-bg` is the ink; border
  `1px solid var(--blot-line, <ink>)`; colour = the words' ink. New: `--sf-btn-bg` is `var(--blot-fill, transparent)`; border
  `1px solid var(--blot-line, transparent)`; `--blot-words` = the words' ink; colour `var(--blot-on, var(--oc-ink-body))`. The
  signed table: colour moves to `--blot-words`. The kit: background `var(--blot-fill, transparent)`, border
  `var(--blot-line, transparent)`, colour `var(--blot-on, var(--oc-ink-body))`, and `--blot-words` in place of the plain
  colour.
- `tests/components/buttonPickList.test.jsx`. Old: the chosen option's border is `var(--blot-line, BLACK)` and its colour is
  the chosen ink. New: border `var(--blot-line, transparent)`, `--blot-words` = the chosen words' ink, colour through
  `--blot-on`.
- `tests/components/buttonInkBlot.test.jsx` (the late sheet). Old: the Button imports `styles/blot.css`. New: it imports
  `lib/blotLate.js`, which asks for the sheet.
- `e2e/look-buttons-swap.spec.js` (run by name at the tip: 6 green). Old: before the sheet the line is its ink. New: before
  the sheet, no line. The boxes are still equal to the px.
- `e2e/look-buttons-guarantees.spec.js`: run by name at the tip, 15 green (G1 to G4, G4 being the forced colours' plain
  box). Not changed.
- `tests/components/designPrimitives.test.jsx` (the disabled wash). Old: colour = the wash's words. New: `--blot-words` = the
  wash's words.

PRE-EXISTING RED, CURED IN (B4): `tests/build/blotOutlines.test.js` "passes on the tree" was red on the base too. The generator's
`--check` names `src/styles/blot/blot-inks.css` (added by BLOT 1) as a stranger in its folder.

## (B2) WHAT IS BUILT

- `src/lib/blotRecipe.js` (new): THE ONE RECIPE for the generator and the page. It holds the two families (calm and tight,
  two settings of one recipe), the drawing of a 32-bit number's bands, `coversWords`, the image (the paper's `svg(p)` with no
  box, character for character), `urlOf`, and `deal(family, key, taken)`. A deal takes FNV-1a of the key. If that number
  fails the words' cover, or its noise seed is already worn on the page, it is dealt again from `<key>#1`, `#2`, ... in
  turn.
- `scripts/generate-blot-outlines.mjs` draws THE GENERATED SET (the fallback) from the recipe. The sheet on disk is unchanged
  to the byte.
- `src/lib/blotDeal.js` (new): deals each control the late sheet names, plus the Gallery's chosen name. Its key is the page's
  address, its words, and its place among the same words on that page. It writes `--blot-own-calm` and `--blot-own-tight`
  on the control. A control is dealt once, so it keeps its outline while it stands.
- `src/lib/blotLate.js`: once the late sheet has arrived, it starts the dealing in the same task, before the sheet's rules
  are first painted (NO JUMP).
- `src/styles/blot.css`: the family rules and the hover patch read `var(--blot-own-*, <the set's>)`.
  `organicDevices.css`, `organicEditStack.css` and `galleryVisit.css` do the same in their chosen tabs' masks (FOR THE
  MERGER, the same lines as (B1)).

COSTS: a made draft deals 26 controls, two outlines each. In node, 1,000 outlines take 40 ms, so the draft's deal is about
2 ms. One outline is about 2.5 kB of inline custom property. The late chunk grows from 3.5 kB to 8.3 kB of JS, and the blot
CSS is 38,900 B. FIRST PAINT AT THE TIP: html 7,257; blocking CSS 22,907; entry and preload JS 1,323,125, the same as (B1).
The dealing rides the late chunk. Not measured: the browser's raster time per mask.

## CASES (B2)

| case | base | tip |
|---|---|---|
| `tests/build/blotRecipe.test.js`: the recipe is the paper's svg for the set and 300 dealt keys; the generator draws the set from it; 3,000 keys a family all cover the words (the re-deal used); deal is a function of its key; 200 keys give 200 outlines and 200 noises | n/a (new module) | green |
| `e2e/blot-each.spec.js` (1) the landing, Create and a made draft: every control its own outline, every patch wears its own, the same after a reload (the draft is forged again on a reload, so the reload is checked on the other two) | red | green |
| (2) six outlines painted at one size give six different pictures | red | green |
| (3) no jump: on the first frame a blot's ink shows, it wears its own outline | red | green |
| regression at the tip: `blot-reach`, `look-buttons-guarantees` (G1, the words in full ink by pixels), `blot-grey`, `blot-hover-wave` | | 30 green |

RE-AIMED for (B2): none. `blotOutlines.test.js` still holds the set and its place-dealing, which are now the fallback.

## (B3) WHAT IS BUILT (the chair's word of 05:48 UTC: "a box drawn until the late sheet arrives is a box shown")

Each of the census's hand-written places got the same three properties as the shared Button, and nothing else changed
there: the line `var(--blot-line, transparent)`, the fill `var(--blot-fill, transparent)`, and the words
`color: var(--blot-on, var(--oc-ink-body))`, with `--blot-words` carrying their old colour. No box moves, no word changes,
the keyboard's ring stays, and forced colours keep the plain box (G4, blot.css).
FILES: `src/components/HomeHero.jsx` (the chosen station), `src/components/generate/crChip.js`,
`src/components/StaleNarrativeModal.jsx` (both cards; the unused import `GOLD_DEEP` dropped),
`src/components/primitives/LockedDestination.jsx` (fill and words; it had no line),
`src/components/primitives/ActionRail.jsx` (the blot branch only; the launch teaser untouched),
`src/components/primitives/EditableText.jsx` (the revert mark), `src/components/primitives/CategorySelect.jsx` (Add, Cancel),
`src/components/primitives/AiOverlayViolations.jsx` (dismiss), `src/components/gallery/GalleryReactionChips.jsx`,
`src/styles/createForms.css` (`.cr-key-on`).
NOT CHANGED, NAMED: `src/components/generate/pipelineReveal.css`, the forging screen's step. It is no button, and its words
turn colour at the brush's line, so a transparent fill would leave paper-coloured words on the paper. Also not changed: the
launch skin's line in `Button.jsx` (a purchase control, hidden until launch, drawn as today).
CASES: `tests/design/blotNoBoxBeforeSheet.test.js` walks every `var(--blot-line|fill, ...)` in src/ and each place by name.
It was red on the (B2) tip (11 of 14) and is green at the cure. `e2e/blot-reach.spec.js` (4) before the sheet now also holds
the chosen station. At the tip, 33 browser cases are green by name: blot-reach, blot-each, look-buttons-guarantees (G4
included) and look-buttons-swap.
Unit files of the touched components: 385 green, and 3 red that are red on the (B2) tip too
(`editorHalo.test.jsx` A2a and A2b; `launchLock.upsells.test.jsx` GalleryDetail import). Not mine.
FIRST PAINT, before and after (B3): html 7,257 / 7,257; blocking CSS 22,907 / 22,907; entry and preload JS 1,323,125 /
1,323,125. No ceiling raised.

## (U) THE KEY IS A FUNCTION OF THE CONTROL'S OWN MARKUP ALONE (the chair's order of 07:52 UTC)

(U2) BUILT in `src/lib/blotDeal.js` `nameOf`. After the control's classes and words, the key also takes its own stable
attributes where it has them: `aria-label`, `href`, `value`, `name`, each with figures taken out. Never an id made at mount,
never its place, never anything of the page or the store.
(U1) beside (U4), on the built site at 1440: the pairs of controls in one document that wear the same outline.

| page | dealt | pairs before (U2) | pairs after (U2) |
|---|---|---|---|
| landing | 16 | 1 (2x "Forge a settlement") | 1 (the same two) |
| Create | 19 | 0 | 0 |
| Library (signed in; the mock store holds no cards) | 9 | 0 | 0 |
| Gallery | 12 | 0 | 0 |
| Compendium front | 8 | 0 | 0 |
| Compendium section (the first) | 9 | 0 | 0 |
| a settlement's page (a made draft) | 25 / 24 | 0 | 0 |
| Community tab's Sharing form | not reached (a draft has no Community tab; it needs a saved town) | | |

ACCEPTED, NAMED (the second table): the landing's two "Forge a settlement" controls are the same in classes, words, label,
target, value and name, so they keep one outline. Nothing more was built for them.
(U3) The five guarded files, run by name with one worker, before (U2) at 0eb8909f55df and after: 4/4, 3/3, 7/7, 5/5, 8/8
green both times. `tests/components/blotDealStable.test.jsx` holds the stability (an empty store, then a filled one: markup
equal) and adds one case: the same words with different targets or labels wear different outlines. That case is red with a
plant that drops the attributes from the key. The plant is out, and the file's sha256 is equal before and after
(435c210087aa9d8190fbe97497006eddbea65a2a381307d7f35e065cee5668db). `e2e/blot-each.spec.js`: 5 green (its name now carries
the same attributes).

## (B5) THE STORE-STATE FINDING (the chair's order of 07:23 UTC; by label only)

FINDING: a blot's outline depended on the store's state on five guarded pages. Cured at its root.
THE RULE (the chair's): A BLOT'S OUTLINE IS A FUNCTION OF THE CONTROL'S OWN STABLE NAME AND NOTHING ELSE. It never depends on
how many controls were drawn before it, on what the store holds, on a measured size, on a label's live text where that text
carries a count or a name from the store, or on time. On every page the markup with a filled store equals the markup with an
empty store, letter for letter.
WHAT MOVED (measured): the deal's key held a running counter that lived as long as the page did (a control's place among
earlier dealt controls of the same words, and the set of noises already worn). A second drawing of the same controls on one
page therefore dealt them other numbers.
CURE, in the one place the number is made (`src/lib/blotDeal.js`): `nameOf(el)` is the control's kind (its classes, less
the state classes) and its words with every figure taken out (or its label where it has no words). The deal reads that alone.
The page's address, the counter and the page's set of worn noises are gone. The recipe's re-deal for the words' cover reads
the name alone. No guard and no security file was touched.
CONSEQUENCE, FOR STRIKING: two controls of one name now wear one outline. `e2e/blot-each.spec.js` (1) was re-aimed. Old: no
two controls on a page alike. New: one outline per name, and different names wear different outlines.
RESIDUAL, NAMED: a control whose words carry a NAME from the store (for example a town's name in a button) still takes that
name into its key. No generic way to tell such a name from a fixed label was built. The five guarded pages are green.
CASES: the five security files, run by name with one worker. On 7c4345f786a9: dailyLife 3 of 4 red, sessionNotices 2 of 3,
cardFocus 3 of 7, campaignParts 3 of 5, openingPanels 3 of 8. After the cure: 4/4, 3/3, 7/7, 5/5, 8/8 green. New case
`tests/components/blotDealStable.test.jsx`: the same controls dealt with an empty store and after other controls (a
filled store, with a count in a label), and the markup is equal. It is red with a plant that restores the running counter
(2 of 2 red). The plant is out, and the file's sha256 is equal before and after
(b7ce723cd4bf1800311a065d9ea08872d6f855a2453b1609dae5a1ad22ff0d50).
Green by name: blotRecipe, blotOutlines (the generator's check), blotNoBoxBeforeSheet, buttonInkBlot (60); blot-each,
blot-reach, look-buttons-guarantees (31 browser cases).
PICTURES: every outline took a new number, so each blot's shape moved, within the same family. The (B2) pictures and their
contact sheet were taken again at this tip.

## (B4) WHAT IS BUILT (the chair's ruling of 06:02 UTC, cure (i))

`src/styles/blot/blot-inks.css` moved to `src/styles/blot-inks.css` (git mv, content unchanged). One line each in:
`scripts/gen-organic-vars.mjs` (`LATE_VARS_FILE`), `src/styles/blot.css` (the import), `tests/design/organicVars.test.js`
(the import it pins), `tests/design/blotGrey.test.js` (the file it reads), and two comments in
`src/design/organic/instruments.js` and `src/design/organic/index.js`. No row lets any file off a guard. The generator's
`--check` is now green ("is the generator's own"), and `gen-organic-vars.mjs` writes the same two files byte for byte. Cases
green by name: organicVars, blotGrey, blotOutlines (all of it, including "passes on the tree", red until now), blotRecipe,
blotNoBoxBeforeSheet (54). The built late sheet still holds the inks.

## THE CHAIR'S RULINGS OF 06:02 UTC

(a) B: the script stays for every kind. The conflict: an area holds its whole patch EXCEPT TOWARD A NEIGHBOUR, where it
ends at the halfway line; no two areas overlap. The inks file: cure (i), built as (B4).

## TO FIX AFTERWARDS

- (the chair, on (B2)'s sheet) Where two neighbours are both inked, their patches run into one another. Not built.

## THE CHAIR'S BOUNDS OF 05:04 UTC ON (B1)'s SCRIPT (they reached this lane after (B2) was pushed)

- (c) PLANT RUN: in `lib/blotReach.js` the halfway cut was switched off (areas left at their full patch). Both "(1)(2)" cases
  of `e2e/blot-reach.spec.js` went red: the neighbour's area took the corner ("blot: the pointer at 714,348 wakes it"; "act:
  the pointer at 46,541 wakes it"). The plant is out; the file's sha256 is equal before and after
  (4b696adbdb8348771483cd41fcaf9dbdc2a9c4f131b7db104b71a3425f7ad172).
- (b) HOLDS: the script reads layout only on a frame after a change of the page's tree or of a control's state, a resize, the
  fonts settling, or a sheet loading. It reads nothing while the pointer moves or the page scrolls. It is in the late chunk.
- (a) NOT YET MET, PUT TO THE CHAIR: the script draws every kind's area, including the kinds whose gap is constant. Also
  put to the chair: where two patches overlap (sub tabs edge to edge, 16 px of patch between them), "each area holds its
  whole patch" and "no two areas overlap" cannot both hold. The lane cuts at the halfway line.
- `blot-inks.css` (PAPER 1's find): a real fault. Since BLOT 1, two generators write one folder: `scripts/gen-organic-vars.mjs`
  writes `src/styles/blot/blot-inks.css`, and this lane's generator claims the whole folder. Two cures are put to the chair:
  (i) move the inks file out of the folder, which touches `gen-organic-vars.mjs`, two tests and two comments, none of them
  this lane's; or (ii) the blot generator names the inks file as the other generator's, which is a row that lets a file off a
  guard (a KEPT stop). Not cured.

## CHOICES MADE, FOR STRIKING

1. Before the late sheet, a blot's words stand in the BODY'S ink, not in the ink's own colour. The gold and the sepia fall
   under 4.5:1 as words on the paper.
2. A chosen tab before its outline arrives: its words in the chosen black, with no patch and no underline.
3. Forced colours and browsers without masks keep the plain box (G4), as an accessibility mode.
4. The chosen tab group's folder tab (three lines), and the phone's bottom bar: NOT CHANGED. The owner did not name them.
5. A fold's toggle verb (`.lk-edit-toggle--fold .lk-verb`) and a verb inside a sentence take no hit layer: their `::after`
   is already their mark or their own hit area.
6. An area stops at an ancestor that clips. The bookmark rail clips at its sides, so its lines gain above and below only.
7. No plants were written (fast track).
8. (B2) The key uses the address at which a control was first dealt. A control that stands across pages (the bar) keeps the
   outline it got on the first page opened, until it is drawn again.
9. (B2) The words come from the control's own text (or its label, where it has none), cut to 80 characters.

## FOR THE CHAIR

- The hand-written boxes: ruled at 05:48 UTC and built as (B3).

## FOR THE MERGER

(B4), files not this lane's: `scripts/gen-organic-vars.mjs` (line 31), `tests/design/organicVars.test.js` (line 29),
`src/design/organic/instruments.js` (line 55, a comment), `src/design/organic/index.js` (line 55, a comment). The moved file
`src/styles/blot-inks.css` is generated by `gen-organic-vars.mjs`.

(B3): `src/components/primitives/EditableText.jsx` (the revert mark's style: background, border, words) and
`src/components/primitives/ActionRail.jsx` (the blot branch's background, border and words, and `color`). Both are worked
in by the Edit mode builders; only those lines changed.


`src/styles/siteGrammar.css` (section 7, the two button rules), `src/styles/organicDevices.css` (`.lk-tabs__sub.is-on` in
its mask block), `src/styles/organicEditStack.css` (`.lk-edit-tab[aria-selected="true"]` in its mask block),
`src/components/gallery/galleryVisit.css` (`.gv-mention__name--on` in its mask block). PAPER 1 also works in
`siteGrammar.css`, on its paper rules only.

## FOR THE OWNER'S SIGNING

Nothing yet. No stored picture or figure was moved.

## RESUME PLAN (for a builder on another account)

FOR THE NEXT CHAIR'S WORD, BUILD NONE OF IT (the chair, 07:57 UTC): (i) the key may take a second name that a caller gives,
used once, on the landing's second "Forge a settlement"; (ii) run (U1)'s measure on a Library that holds cards, and on the
Sharing form of a saved town, which the measure did not reach.

NOTED, NOT ORDERED (the chair, 07:23 UTC): where two buttons stand close, their inked patches run together.


1. `git fetch origin lane/blot-each-2026-12-19` and check out its tip. Run `npm ci`. Build with
   `npx vite build --mode e2e --outDir <scratch>/dist`, serve it with
   `npx vite preview --mode e2e --outDir <scratch>/dist --port 4301`, and run
   `E2E_BASE_URL=http://localhost:4301 npx playwright test -c <scratch config> e2e/blot-reach.spec.js`. The scratch config
   points `launchOptions.executablePath` at `/opt/pw-browsers/chromium`, sets traces off, and has no webServer. Never commit
   it.
2. (B1) and (B2) are built. OPEN: the chair's bound (a) (a sheet alone for the constant-gap kinds), the (a)/(c) conflict, and
   the cure for `blot-inks.css`: all three ruled at 06:02 UTC; the cure is built as (B4). Nothing is open from the chair. The hook runs the unit
   gates at the push. The browser cases are run by name only.
3. (B2) IS BUILT (above). What was planned for it is kept below for the record:
   - Move the recipe into one module that both the generator and the page import.
   - `lib/blotReach.js` (or a sibling) deals each blot a 32-bit number: fnv of the page's path, the blot's words and its
     ordinal among same-worded blots. If the number fails `coversWords` or collides on the page, it is dealt again by a fixed
     suffix. The deal writes `--blot-own-calm` and `--blot-own-tight` inline (register them with `@property`, `inherits:
     false`). The sheets read `var(--blot-own-*, <the set's>)`: blot.css's family rules, the hover patch's
     `--blot-tight-2`/`--blot-calm-17`, and the four sheets above plus `siteLate.css`'s Surveyor tab (but not the bookmarks'
     paper line, which is PAPER 1's).
   - NO JUMP: deal before the late sheet's rules first apply (deal on the module's start and by MutationObserver
     microtasks, then load the sheet).
   - Cases: N numbers give N different painted outlines; every blot on three busy pages is different and stays the same
     after a reload; every dealt outline covers its words.
   - Pictures, a contact sheet, then one message to the chair, which ends the turn.
