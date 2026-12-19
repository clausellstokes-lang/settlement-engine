# BLOT 1: STATE (lane `lane/blot-2026-12-18`, made at `3dec08d4758393696e4a9768750d8d9b81c29c67`, the twelfth merge)

Seated by the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy) on 2026-12-18. Start file
`docs/chair/2026-12-18/twenty-third/prompts/START-BLOT-1.txt` on the chair's record (sha256 `d497833d...74c2`, matched).
Look work on the fast track. The owner's words (Z-5 point 4): black also shows under the pointer on what can be pressed;
where the pointer is on another choice of a set, the chosen one of that set turns grey.

## (B0) THE MEASURE (sent to the chair at about 17:20 UTC)

FIRST PAINT ON THE BASE, from `npm run build` on this lane's base, read by a scratch reader of the built page (the page, its
render-blocking sheet, the entry's static import closure):

| term | bytes | sha256 (first 16) |
|---|---|---|
| `index.html` | 8,210 | `28db53965be571a4` |
| render-blocking sheet | 22,729 | `140a3f03d3b3e85e` |
| entry closure (8 files) | 1,322,746 | `80bb24bf6dbdc881` |

The base already stands over two first-paint budgets (`tests/build/firstPaintNonJs.test.js` CSS 19,800;
`tests/build/vendorPdfLazy.test.js` Brotli 313,994, measured 348,410). Those were red before this lane and were carried to the
cures by name (X-7 point 2 (k)). This lane does not touch them.

WHERE THE START FILE AND THE SITE DIFFER (said in (B0)):
1. The start file puts the grey's pair "in `organicVars.css`" and holds the first paint equal to the byte. `organicVars.css` is
   eager, in the first sheet. The pair is held in the same JS source (`LATE_INSTRUMENT`, `src/design/organic/instruments.js`)
   and projected by the same script (`scripts/gen-organic-vars.mjs`) to a late file, `src/styles/blot/blot-inks.css`, which the
   late sheet imports. Freshness is guarded by `tests/design/organicVars.test.js`.
2. The pale ink: the only press that can be pressed and rests on it is `GalleryReactionChips.jsx`, which nothing mounts. No live
   case. The reaction chips are left as they are (the chair's word of 17:16 UTC, point 3).
3. The fade: `tests/design/organicMotion.test.js` reads `organic.css` alone, so its closed set does not bind the late sheet. The
   fade takes `--oc-motion-ink` (180 ms) on `--oc-ease-ink`.

THE SETS OF CHOICES, by file (container line on the base). How the chosen one is marked, and whether it is drawn black:

| set (file:line) | chosen mark | drawn black? | marked `data-blot-set` |
|---|---|---|---|
| `organic/Devices.jsx:443`, `:466` sub tabs | `is-on` + aria-selected | yes | yes |
| `organic/Devices.jsx:438`, `:460` main tabs | `is-on` + aria-selected | no (three-sided box) | no |
| `settlementDetail/SettlementDetailLinkNeighbourCard.jsx:36` edit tabs | aria-selected | yes | yes |
| `settlementDetail/SettlementDetailLinkNeighbourCard.jsx:45` edit choices | aria-pressed | no (rubric) | no |
| `gallery/CampaignWorldView.jsx:243`, `:267` | aria-selected, aria-pressed | yes (Button picks) | yes |
| `gallery/ReadersSay.jsx:56` | aria-pressed | yes | yes |
| `gallery/GalleryModerationPanel.jsx:207` | aria-pressed | yes | yes |
| `gallery/MapShareEditor.jsx:71` radiogroup | aria-checked | yes | yes |
| `generate/ChangeModeBar.jsx:53` | aria-pressed (`crInkChip`) | yes | yes |
| `generate/CharacterPresetCard.jsx:160`, `:168`, `:179` | aria-pressed | yes | yes |
| `ConfigurationPanel.jsx:112`, `:117`, `:193` | aria-pressed | yes | yes |
| `ConfigurationPanel.jsx:204` resources | `sf-blot` class only, no aria state | yes | no (no mark to find the chosen by) |
| `HomeHero.jsx:436` size gauge | aria-pressed + `sf-blot` | yes | yes |
| `compendium/CatalogTabs.jsx:154`, `compendium/RegistryHubs.jsx:98` | aria-pressed | yes | yes |
| `compendium/CustomContentEditor.jsx:110` | aria-pressed | yes | yes |
| `settlement/ExportSheet.jsx:137`, `:162` | aria-pressed | yes | yes |
| `settlement/CatalogPicker.jsx:78` | aria-pressed | yes | yes |
| `admin/AdminTrendsPanel.jsx:322` | aria-pressed | yes | yes |
| `new/tabs/InstitutionsTab.jsx:243` | aria-pressed | yes | yes |
| `library/LibraryToolbar.jsx:252` secondary filters | aria-pressed | yes | no (a fragment, no element holds them) |
| `organic/SectionList.jsx:297` bookmark sections | aria-current | no (bold) | no |
| `organic/DossierRail.jsx:279` bookmark actions | aria-pressed + `lk-dr__act--on` | no | no |
| `organic/DossierBar.jsx:107` Narrated / Raw | aria-pressed | no (rubric underline) | no |
| `primitives/Segmented.jsx:39` (11 call sites) | aria-pressed | no (strong-ink fill) | no |
| `GalleryPage.jsx:57` `.gx-tabs` | aria-pressed | no (rubric underline) | no |
| `new/tabs/EconomicsTab.jsx:207` ledger filters | aria-pressed | no (rubric underline) | no |
| `gallery/GalleryComments.jsx:447` order | aria-pressed | no | no |
| `account/AccountNav.jsx:87` | aria-current | no | no |
| `compendium/ReadOnlyCustomContentList.jsx:62`, `settlement/eventComposer/ComposerNavigator.jsx:126`, `:182` | aria-pressed | no (ghost) | no |

A set whose chosen one is not drawn black takes no grey (there is no black to thin).

THE FAMILIES OF PRESS, at rest, chosen and under the pointer:

| family | rest | chosen | pointer, before | pointer, now |
|---|---|---|---|---|
| shared Button, inked kinds (primary, secondary, danger, the five hues) | its blot | (picks) black | the ink deepens a step, the wave | unchanged (G6) |
| shared Button ghost; unchosen pick (`data-sf-words`) | words | - | stroke + underline (the link's sign) | the black blot, paper words, the sign in paper |
| bookmark action lines `.lk-act__press` | words | rubric / bold | underline | the black blot (not a quiet, unavailable or inert line) |
| bookmark section links `.lk-dr .lk-sl-list a` | words | bold (aria-current) | underline | unchosen: the black blot; the current one unchanged |
| sub tabs `.lk-tabs__sub` | words | the black blot | the sign | unchosen: the black blot; chosen stays black; while a sibling is under the pointer the chosen one is grey |
| main tabs `.lk-tabs__group` | words | three-sided box | the sign | unchosen: the black blot; chosen unchanged |
| the kit's verbs `.lk-verb` (not in a sentence) | underlined words | rubric underline | the sign | unchosen: the black blot |
| the size gauge `.sf-gauge-station` | words | the black blot | the sign | as the sub tabs |
| edit tabs `.lk-edit-tab` | words | the black blot | none | as the sub tabs |
| fold heads, filter summaries, links, chips with their own fill, Segmented | - | - | the sign | unchanged (CHOICES MADE, 3) |
| a press that cannot be pressed (wash) | wash | - | nothing | nothing |
| painted top bar, phone bar, sign-in sheet and pop-up | - | - | - | nothing |

## BUILT

- (B1) `LATE_INSTRUMENT` `{ blotGrey: '#706A5C', blotGreyInk: '#FBF5E6' }` in `src/design/organic/instruments.js`: the chosen
  black thinned, 62 parts in 100 upon the paper (the chair's figure, kept: at 60 parts the words fall to 4.64:1). It reads at
  4.94:1 for its words, 4.94 against the page and 4.49 against the card, 3.40:1 from the black and 3.92:1 from the wash.
  `organicLateCssRootBlock()` in `src/design/organic/index.js`; `scripts/gen-organic-vars.mjs` writes
  `src/styles/blot/blot-inks.css` beside `organicVars.css` (unchanged to the byte). The rules are in the late sheet
  `src/styles/blot.css` alone.
- (B2) `data-blot-set` on the element that holds the choices, on every set above marked "yes" (one attribute in each file, nothing
  else changed there). The chosen one is found by the mark it already carries (aria-pressed, aria-checked or aria-selected
  true on an `.sf-blot`; `.lk-tabs__sub.is-on`; `.lk-edit-tab[aria-selected="true"]`). The grey comes by `:has()`.
- (B3) Black under the pointer on the families above. Its reach: a tab wears the chosen tab's own patch (its box's height, the
  tight reach at its sides); an unchosen option of the shared Button and a station of the gauge wear a chosen option's own (the
  calm outline and reach); a line of words with no room round its words (a bookmark line, a verb, a ghost) takes the tight
  outline past its box by the outline's own reach above and below and twice it at its sides, so its words stand on the full
  ink (seen first in the seat's own pictures, where the line's words ran into the fade); the words in the paper's colour,
  `--sf-link-ink` re-pointed so the link's sign draws in the paper's colour too. Only where a pointer can hover, masks are drawn
  and colours are not forced. The fade: background colour over `--oc-motion-ink` on `--oc-ease-ink`, only under
  `prefers-reduced-motion: no-preference`. The chosen Button keeps the wave's own settling beside it.

## CASES

| case | red first on the base | plant (taken out, sha256 equal) |
|---|---|---|
| `tests/design/contrast.test.js`, THE GREY BLOT (4 tests) | red: the suite fails to load (no `LATE_INSTRUMENT`) | grey `#80796C`: "its words on it >= 4.5:1" red |
| `tests/design/organicVars.test.js`, blot-inks.css fresh and late | red (no file) | (the freshness arm is the house's own pattern) |
| `tests/design/blotGrey.test.js` (5 tests, the rules as written) | red (no rules) | `:not(p *)` taken out of the pointer's rule: (2) red |
| `e2e/blot-grey.spec.js` sub tabs: black under the pointer, grey chosen, black again, the box unmoved | red | grey painted black: red; black painted transparent: red |
| `e2e/blot-grey.spec.js` gauge, and a gold press keeps its colour | red | grey painted black: red; a plain blot turned black under the pointer: red |
| `e2e/blot-grey.spec.js` the painted top bar takes no patch | green (a guard: nothing reached it before) | a patch on the bar's controls: red |
| `e2e/blot-grey.spec.js` the fade is the ink time, none under reduced motion | red | the press time instead: red |
| `e2e/blot-grey.spec.js` a touch device draws nothing | green (a guard) | `(hover: hover)` taken out: red |

The first paint's bytes: measured below (FIRST PAINT AFTER), and pinned by `tests/design/organicVars.test.js` (the eager vars
carry no grey) and `tests/components/buttonInkBlot.test.jsx` (the late sheet is asked for by a dynamic import alone).

### RE-AIMED, old beside new

- `tests/ui/organicIndexTabs.test.jsx` (1), today's markup: OLD `<div class="lk-tabs__subs" role="tablist">`; NEW
  `<div data-blot-set="true" class="lk-tabs__subs" role="tablist">`.
- `e2e/link-sign-census.spec.js`: OLD the ink (`--sf-link-ink`) and the ground were read after the pointer left the word, and
  the ground was the first ground behind it; NEW both are read while the pointer is on the word, and where a patch is drawn
  under it (its `::before`), that patch is its ground. Every fault it counts is still counted.

## FIRST PAINT AFTER

From `npm run build` on this push's tree, by the same reader:

| term | base | after |
|---|---|---|
| `index.html` | 8,210 | 8,210 (one hashed name differs: the entry `index-BnU8RpEe.js` is now `index--N6KbpkM.js`, same length) |
| render-blocking sheet | 22,729, `140a3f03d3b3e85e` | 22,729, `140a3f03d3b3e85e` (EQUAL TO THE BYTE, same name) |
| entry closure | 1,322,746 (8 files) | 1,322,746 (8 files); the content differs only by the late sheet's hashed name inside the Button's dynamic import |

## REDS ON THE BASE (the chair's word of 17:16 UTC, point 4)

- `tests/build/firstPaintNonJs.test.js`: render-blocking CSS 22,729 B against a budget of 19,800. The same 22,729 B on this lane, equal to the byte.
- `tests/build/vendorPdfLazy.test.js`: first-paint Brotli 348,410 B against a budget of 313,994. The entry closure is 1,322,746 B on the base and on this lane.
- Neither is this lane's. The three byte counts are under FIRST PAINT AFTER: the page 8,210, the sheet 22,729 and the closure 1,322,746, each equal to the base's.

## TO FIX AFTERWARDS (found, not this lane's)

- `e2e/link-sign-census.spec.js`, the visitor's page of a Gallery settlement: "0 comments" (`.lk-db__endlink`, the dark bar) is
  counted at 1.00:1, ink on ground. RED ON THE BASE AS WELL (run in a worktree at the base). The same run on the base also counted
  the chosen sub tab "Overview"; the re-aim (the patch as the ground) cures that one.
- `tests/components/createFirstScreen.guards.test.jsx`: 14 red on the base, the same 14 here.

## (B5) PICTURES

Twelve pictures, old beside new (the sixth pair, the main tabs, is the picture Z-7 point 7 lists for the owner's striking), and a README in plain words: `docs/chair/2026-12-18/twenty-third/blot/pictures/`.

## CHOICES MADE, FOR STRIKING

1. The grey's names live in a late file of their own, projected from the same source, not in `organicVars.css` (the first
   paint, (B1)).
2. The grey kept at the chair's figure, `#706A5C`.
3. Not given the black under the pointer (the chair agreed at 17:16 UTC that a heading never wears a blot; kept for striking): fold heads (`.lk-secfold__summary`, `.sheet-fold-head`, `.cr-goods-head`, `.lk-fold__summary`),
   filter summaries, links that are not lines of the bookmark, chips with a fill of their own, `Segmented`. A fold head spans
   its column and a black band across it reads as a bar; they keep the link's sign.
4. A chosen press that is not drawn black (the current section of the bookmark, the chosen main tab's box, a rubric
   underline) takes no black under the pointer and nothing turns grey in its set.
5. The underline and the hair stroke of the link's sign stay on a word that wears the black blot, in the paper's colour.
6. A multi-choice set (the stresses' chips) greys every chosen one while another choice is under the pointer.
7. The main tabs, unchosen, take the black blot under the pointer although the chosen one is a box.
8. THE SETS WHOSE CHOSEN ONE IS NOT THE BLACK BLOT (the chair's word of 17:16 UTC, point 1). Under the pointer, their other
   choices turn black and the chosen one stays as it is, with no grey. Each family:
   - the main tabs (`.lk-tabs__group`, a box);
   - the kit's verbs (`.lk-verb`, a rubric underline: the dossier bar's Narrated and Raw);
   - the Gallery's tabs (`.gx-tabs`, unchosen ghosts drawn as words);
   - the ledger's filters (`.lk-ledger-filter`, ghosts drawn as words);
   - the bookmark's action lines and sections (rubric or bold).

   The segmented press (`primitives/Segmented.jsx`) is hand-written and not reached: it keeps today's look, both chosen and
   not. One picture, the main tabs: `pictures/6-main-tabs-pointer-on-another-*.png`.
9. A line of words takes a patch reaching past it above and below by the tight outline's reach (9 px) and at its sides by
   twice it (16 px); the edge of that patch may lie faintly over a neighbouring line.
10. The picture of a press that cannot be pressed is the prices page's "Subscribe" (it waits for launch): none other is
   disabled on the pages a free maker sees at rest.

## FOR THE MERGER

How a set is marked: put the attribute `data-blot-set` (no value needed) on the one element that holds the choices of a set
(the row, the group, the tablist). The chosen one needs nothing new: it is found by the mark it already has
(aria-pressed, aria-checked or aria-selected true on a shared Button pick drawn as a blot, `.lk-tabs__sub.is-on`,
`.lk-edit-tab[aria-selected="true"]`). The Edit mode builders' sets (the dossier's marks, the editing page, the Community
tab's Sharing) take the same one attribute on their holder and nothing else. Files where this lane added only the attribute:
`src/components/organic/Devices.jsx` (two lines), `src/components/settlementDetail/SettlementDetailLinkNeighbourCard.jsx`,
`src/components/new/tabs/InstitutionsTab.jsx`, and the gallery, generate, compendium, settlement, admin and HomeHero files of
the table above.

THE OWNER'S FLOORS (no text under 14 px on a desk, none under 12 px on a phone): this lane changes no size, and no rule of it
states a size.

## FOR THE OWNER'S SIGNING

Nothing.

## SIGNED BY THE SEAT (N-96)

- `tests/ui/organicIndexTabs.test.jsx` line 45: the markup pin re-aimed to the one attribute this lane adds.

## RESUME PLAN

1. Fetch `lane/blot-2026-12-18`; it must stand at the tip this file was pushed with (the chair has the sha).
2. Read the start file, COMMON and the Z entries newer than 17:00 UTC on 2026-12-18 that name BLOT 1.
3. Built and pushed: (B1) to (B5). The pictures stand under `docs/chair/2026-12-18/twenty-third/blot/pictures/` with their
   README (made by a scratch script: build both trees in e2e mode, `vite preview` on two ports, 1440 px, pointer placed).
   Open work: whatever the chair rules on (B0) and on the CHOICES MADE above; nothing else is owed.
4. Browser cases run through a scratch config pointing at `/opt/pw-browsers/chromium`, traces off, never committed.
