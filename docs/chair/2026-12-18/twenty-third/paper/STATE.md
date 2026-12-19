# PAPER 1: STATE

Lane `lane/paper-2026-12-19`, made at `5c76a110ed2d89b59ebde6da8c25565f30a126fb` (the combined copy, the thirteenth
merge's third round). Seated by the twenty-third chair; start file
`docs/chair/2026-12-18/twenty-third/prompts/START-PAPER-1.txt` on the record (sha256 `26366fa2...f27d0`, matched).
Look work on the fast track. Updated 05:40 UTC on 2026-12-19. P1 pushed at `8323fda41018`; P2 (pages) pushed after it.

## THE MEASURE OF STRAIGHTNESS (P0)

An outline is inked: its mask painted black on white at the size the browser paints it. For each side, the contour of
the paper's strength at 15, 50 and 85 per cent is read row by row (or column by column) over the side's middle (the
corners' bands left out). THE FIGURE is the longest run, in px along any side and at any of the three levels, in
which the contour stays inside a band 4 px wide. A run of 200 px or more reads as a straight line.

## THE CENSUS OF PAPERS (P0), at 1440 by 900

| paper | drawn by | outline today, shared with | bands (side / head / foot) | longest straight run |
|---|---|---|---|---|
| landing sheets x4 (forge, voice, realm, commons) | `src/styles/siteLate.css` `.sf-home-sheet::before` | `wash-home`, all four the same | 100,90 / 62 / 93 | 400 px each (new: 141 to 184) |
| every page's sheet, 14 kinds | `src/styles/siteWash.css` `.sg::before` (desk), `main::before` (phone) | one per kind: every Compendium page one edge, every Library page one | about 88 to 102 / 57 to 69 / 86 to 105 | terms 331, privacy 266, signin 336, first-hundred 422, about 276, roadmap 222, guide 357, create 282, pricing 365, compendium 323, gallery 418, library 284, account 254 |
| forging screen | `src/components/generate/pipelineReveal.css` | `wash-forging` | 56 to 64 / 44 to 50 / 52 to 60 | 254 |
| a settlement's page | `src/styles/siteWash.css` section 6, border image | `wash-dossier`, every settlement the same | 89 to 101 / 34 / 114 to 134 | not yet inked (a ring image, P2) |
| the bookmarks' box | `wash-dossier` `--wash-box-l/-r` | every settlement the same | 28 to 32 | not yet inked (P4) |
| the Gallery's gone page | `src/components/gallery/galleryVisit.css` | `wash-gallery` (with the Gallery's pages) | as gallery | as gallery |
| pop-ups, cards on a painting | to be read (P4) | | | |

Page sheets were inked at a reading sheet's size (666 px plus padding, 1200 px tall). AT A PHONE'S WIDTH a page's
paper runs edge to edge: its sides lie past the screen, and only the head (and the foot, where the page ends on the
picture) dissolve. The landing's lower part is not mounted at a phone's width.

Cases that pin an outline's bytes: `tests/build/washOutlines.test.js` (sha256 of the terms and privacy masks, desk and
phone; `--check` of every file); `tests/build/blotOutlines.test.js` (the blots' sheet, by its generator's `--check`).
Neither moves in P1.

What an outline costs: one mask image per box size, rastered once (two noises plus a third and a fourth for the
tear; four sheets now raster four images where they rastered one).

THE TWO WAYS OF POINT (6), measured: (a) the recipe run in the browser for each sheet's own mask: 3,736 bytes minified
(1,436 gzipped) of code, a turbulence in the browser, and one page-sized mask rastered per sheet; (b) numbers alone,
placing generated strips: the entry carries the hash and the offsets (+560 bytes, +212 gzipped), each page's sheet file
carries four strips (+17 KB, +0.9 KB gzipped), and each strip is rastered once at a fixed 128 by 2048 px whatever the
page's size. CHOSEN: (b).

## BUILT

### P1, THE LANDING'S FOUR SHEETS (pushed; see the commit after `5c76a110ed2d`)

- `src/design/paperEdge.js` (new): THE ONE RECIPE. A paper's key gives its number; its number gives every figure. A wide
  eased fade (smootherstep) whose bands run past the box as far as before and on inward over most of the sheet's padding
  (ending outside the content's box); a wander of two sizes (a long wave of about 220 to 300 px and a short one of about
  45 to 60 px) whose envelope is whole over the band's middle, so even the faint end wanders; a soft tear: along
  stretches picked by a slow noise, the paper outside a ragged line at about half strength keeps 82 to 88 per cent of its
  strength, softened over the fade's own ease. A mask image only, no live filter.
- `scripts/generate-wash-outlines.mjs`: a row `home-paper` (`of: 'home'`) writes `--paper-forge`, `--paper-voice`,
  `--paper-realm`, `--paper-commons` into `src/styles/wash/wash-home.css`. Every other generated file is byte for byte
  as on the base (`--check` green). The exports the blots use (`svg`, `fnv`, `ease`) are untouched.
- `src/styles/siteLate.css`: the sheet's paper reads `var(--sheet-mask, var(--wash-mask))`; each scene sets
  `--sheet-mask` to its own outline. Both arrive in the same file as Home's outline, so the first paint shows the
  sheet's own edge.
- Measured on the built site: every sheet's box at x 144, width 1152, the same y and height as on the base (no box
  moved). Four distinct masks where there was one. Longest straight run 141 to 184 px, was 400.
- First paint: the page 7,054 bytes, its first style sheet 22,907, the entry 510,373, all equal to the base. Later:
  the landing's lower part's style sheet 50,680 to 72,326 bytes (2,135 to 2,859 gzipped), the late sheet 11,937 to
  12,285. No ceiling names either.
- Case: `tests/build/paperEdge.test.js` (5): four outlines, none alike; the late sheet hands each its own; the same key
  the same outline; the ease first, exactly nothing and exactly full; the bands' reach past the box equal to Home's,
  inward inside the padding. Run by name, green. No plant (fast track, X-7 (g)).
- Also run by name, green: `tests/build/washOutlines.test.js`, `tests/build/landingFog.test.js`,
  `tests/design/organicMaterial.test.js`, `tests/ui/homeLanding.test.jsx`.

### P2, EVERY PAGE'S SHEET ITS OWN EDGE (the pages; a settlement's page still to come)

- `src/design/paperEdge.js`: `paperStripSvg(key, side)`, one side's strip of edge (128 px across, 2048 along, its
  noises stitched to tile with no seam), by the same recipe as P1, its wander 1.2 times a sheet's (the head and foot
  bands it is drawn into are short), carrying the paper's MISSING strength.
- `src/design/paperNumber.js` (new): the hash, and `paperOffsets(address)`, four offsets along the strips. Kept apart
  so that the entry carries only this.
- `scripts/generate-wash-outlines.mjs`: a row `paper-strips` (`every`) writes `--paper-strip-len` and
  `--paper-strip-l/-r/-t/-b` into every page's file. Every outline the files carried before is byte for byte as it was
  (the terms and privacy pins untouched).
- `src/App.jsx`: on a page on the wash, `paper = paperOffsets(window.location.pathname)`; the wrapper takes
  `data-paper` and `--paper-ol`, `--paper-or`, `--paper-ot`, `--paper-ob` in its style. Three changed places (one import,
  one const after `pageBg`, the wrapper's attribute and style).
- `src/styles/siteWash.css`: one rule at the file's foot (PAPER 1, unit P2): where `data-paper` stands, the sheet's paper
  (`.sg::before` at the desk, `main::before` at a phone) is masked by the solid paper less the four strips, each shifted by
  the page's offset and drawn as deep as the page's own band. A settlement's page (`data-sheet="dossier"`) is left out.
- Measured on the built site: three pages (two Compendium sections and Terms) at 1440 and 390: every box measured
  (the sheet, the first heading) equal to the base; each page its own offsets. Inked (the four strips composed at a
  reading sheet's size, six addresses): longest straight run 150 to 188 px (the page outlines before: 222 to 422).
- First paint: the page and its first style sheet equal; the entry 510,373 to 510,933 bytes (162,206 to 162,418
  gzipped). A page's own style sheet: Compendium 18,614 to 35,587 (2,804 to 3,725 gzipped), Terms 11,282 to 28,255
  (1,135 to 2,030).
- Cases in `tests/build/paperEdge.test.js` (3 more, 8 in all): every file carries the same four strips, fixed in size
  and stitched; an address gives the same offsets each time and another address others; App.jsx hands the number and
  the wash cuts by the four. Green by name with `tests/build/washOutlines.test.js` and
  `tests/design/siteGrammarSheet.test.js`.
- Pictures: `pictures/p2/` (contact sheet `CONTACT-SHEET-P2.jpg`).
- NOT YET: a settlement's page (its paper is a ring image on the card, `wash-dossier`, by border image, which takes no
  shift): to be built next, by the settlement's id; the forging screen and the Gallery's gone page (one paper each; in
  P4 with the papers inside pages); the browser case of the measure under `e2e/`.

## RED ON THE BASE, NOT MINE

- `tests/build/blotOutlines.test.js` "the generator's --check passes on the tree": `node
  scripts/generate-blot-outlines.mjs --check` names `src/styles/blot/blot-inks.css` as not written by the generator, on
  the base itself (checked in a worktree at `5c76a110ed2d`). BLOT EACH 1's files; named to the chair.

## CHOICES MADE, FOR STRIKING

1. The recipe lives at `src/design/paperEdge.js`, not under `src/design/organic/`: the material law's filter ban scans
   that folder, and the recipe writes a turbulence inside a mask image (as the wash's generator does). In P1 it runs
   only in the generator.
2. The tear's strength (the paper keeps 82 to 88 per cent outside the line) and its softness; the wander's two sizes;
   the inward reach (24 to 32 px at the sides, 20 to 28 at the head and foot, inside the 36 and 32 px padding).
3. The threshold of the measure: 4 px band, 200 px reads straight.
4. P2's way (b), strips shifted by the address, over way (a), the recipe in the browser.
5. The address is the page's path alone (no search, no hash); two addresses that differ only in their search share an
   edge.
6. The solid layer of the pages' mask is drawn in the page tone's token (any opaque colour is a full mask; the sheet's
   law bans a colour literal).

## FOR THE MERGER

- `src/styles/siteLate.css`: two lines changed in `.sf-home-sheet::before` (the mask now `var(--sheet-mask,
  var(--wash-mask))`), two in the cream scene's tail rule (the same), and one block of five rules added before the
  print block at the file's foot ("EACH SHEET ITS OWN EDGE").
- `scripts/generate-wash-outlines.mjs`: one import, one row in SETTINGS after `home-fog`, one function `sheetVars`
  before `fogVars`, two lines in `outline()`'s `boxes`.
- `src/styles/wash/wash-home.css`: generated; regenerate rather than merge by hand.
- `src/App.jsx`: one import line after `config/pageBackgrounds.js`'s; one const (4 lines with its comment) after `const
  pageBg`; the wrapper's `data-paper` beside `data-sheet`, and four custom properties spread first in its style.
- `src/styles/siteWash.css`: one block appended at the foot.
- Every `src/styles/wash/wash-*.css`: generated; regenerate rather than merge by hand.
- No line of `src/config/pageBackgrounds.js` changed.

## FOR THE OWNER'S SIGNING

Nothing.

## RESUME PLAN (for a builder on another account, holding none of this account's messages)

1. Read COMMON (twentieth, with the twenty-first, twenty-second and twenty-third beside it), the start file, Z-14 and
   every later Z entry naming PAPER on `lane/chair-2026-11-08`. Fast-forward to this branch's tip; run `npm ci`.
2. P1 and P2's pages are pushed. Next: (a) A SETTLEMENT'S PAGE its own edge by its id: its paper is the card's border
   image (`src/styles/siteWash.css` section 6, `wash-dossier`), a ring which takes no shift; ways open: a second set of
   strips drawn as a mask on a layer of paper behind the card (as the pages' are), keyed by the settlement's id, or
   choosing among generated rings (which cannot keep every settlement unique). The Edit mode builders change that page:
   change the paper's rules alone and list each line under FOR THE MERGER. Pictures of two settlements side by side
   (a settlement's page needs a signed-in account in the browser; the e2e build may hold a fixture, look first).
   (b) a browser case under `e2e/` with the measure of straightness, and a reload case.
3. Then P3 (the parchment trial on three pages, behind one name; its message ends the turn), then P4 on the chair's word.
4. Tools used (in scratch, not committed): an inking script that sets a mask on a black box on white in a blank page,
   screenshots it and reads contours; the browser at `/opt/pw-browsers/chromium` with playwright from `node_modules`.
