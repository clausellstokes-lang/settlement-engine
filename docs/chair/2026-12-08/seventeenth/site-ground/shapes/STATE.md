# GROUND SHAPES 1: STATE

`git rev-parse HEAD` at the seat's start: e40a830aea355d262431dead70934598bd4df5b7 (branch
`lane/site-ground-shapes-2026-12-09`, made from it). A builder seat of the seventeenth chair beside the lane's own
builder (SITE-GROUND 12); this file is the seat's only record; the lane's `site-ground/STATE.md` is not touched.

THE OWNER'S WORDS (2026-12-09): "make sure that the paper and text where ever appropriate and possible is centered in
the middle of the graphic height and length wise"; and for the paper: "keep the organic shape and outline (no straight
lines ever), an organic fade from the background picture, but also to display as much of the background picture as
possible without disrupting the other two goals."

THE GUARANTEE (the chair's): at 1440 by 900 the VISIBLE paper of every washed page that stays a page stands on the
window's centre line to 3 px; the tear's character kept (the same noise, the same depth and softness of edge, no
straight line, never one side the mirror of the other); the content column does not move; no paper narrower than its
sheet; nothing down the page moves.

## UNIT 1: THE MEASURE (2026-12-09 03:55 to 04:16 UTC; no product file changed)

THE BUILD: a scratch worktree under the scratchpad, this seat's start (e40a830ae) with `lane/site-page-signin-2026-12-08`
at cb286882e merged `--no-commit` (the two shared conflicts: WASH_NAMES the union, VIEW_GROUNDS both sets; the grammar
sheet's test kept as ours), the generator run, `--check` OK (7 outlines), built `--mode e2e` (the postbuild prerender
fails on `./dist`, the vite build is whole), served by `vite preview` on 4191. 13 washed pages.

THE MEASURE: `tools/paperCentre.mjs` (SITE-GROUND 11's), rows in `rows/`. ONE CORRECTION TO THE TOOL'S READ: its
scratch variant hides `main`'s children and the fixed layers once, before the full-page picture; the picture resizes
the window, and a layer outside `main` that mounts then (on /roadmap a dark thing at x 1424, y 740 to 770; others on
/terms and /privacy at 1400, /first-hundred and /signin at 1024) is read as paper. The PAPER-ONLY read passes the
tool's own `--css` with `tools/paperOnly.css` (everything in the body hidden but `main`, whose children stay hidden:
only `main::before`, the paper, is drawn). Both reads are in `rows/` (`unit1-base-plain.txt`, `unit1-base-paperOnly.txt`).

THE MODEL: `tools/turb.mjs` (feTurbulence by the SVG 1.1 reference code, fractalNoise, the alpha channel) and
`tools/shape.mjs` (the mask's alpha exactly as the generator's SVG composes it: field, envelope, the three arithmetic
composites) give the visible shape OFF THE BROWSER from an outline's figures. Against the paper-only read, 52 rows (13
pages at 4 windows): the largest difference 0.7 px (`rows/unit1-model-vs-browser.txt`, `tools/valall.mjs`). So an
outline's balance can be read from the generator's output alone, at any paper height.

### THE TABLE: the visible shape's centre against the window's (px, + is right; the paper-only read)

| page | outline (bands L/R, noise seed) | 1440x900 | 1440x1400 | 1024x768 | 800x900 | the box | paper height at 1440 | the centre with the height, +-2 lines (model) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| /terms, /refunds | terms 187/204, 72041 | +5.7 | +5.7 (plain +9) | +5.6 | +1.7 | +8.5 | 3937 | +5.6 .. +5.7 |
| /privacy | privacy 209/190, 57608 | -5.5 | -5.5 (plain -3) | -5.5 | -0.2 | -9.5 | 4096 | -5.8 .. -4.8 |
| /first-hundred | first-hundred 198/192, 62469 | +12.8 | +12.8 | +12.8 (plain +17) | +8.5 | -3 | 1020 | +10.2 .. +15.9 |
| /about/what-this-is | about 195/190, 93267 | -3.5 | -3.5 | -3.5 | -1.0 | -2.5 | 5784 | -4.1 .. -3.1 |
| /roadmap | roadmap 196/212, 43740 | -1.2 (plain +5.7) | -1.2 (plain +3.6) | -1.2 (plain 0) | -1.9 | +8 | 1925 | -2.3 .. -0.5 |
| /about/guide | guide 194/190, 65244 | -1.4 | -1.4 | -1.4 | +0.2 | -2 | 11025 | -1.4 |
| /set-new-password (stays) | signin 208/208, 34764 | +11.9 | +11.9 | +11.9 | +1.7 | 0 | 718 | +10.4 .. +13.7 |
| /verify-email, /confirm-email (stay) | signin | +8.9 | +8.9 | +8.9 | +2.2 | 0 | 584 | +5.6 .. +9.9 |
| /signin (leaving) | signin | +21.4 | +21.4 | +21.4 (plain +24.9) | +8.3 | 0 | 1090 | +21.1 .. +21.5 |
| /register (leaving) | signin | +16.8 | +16.8 | +16.8 | +4.3 | 0 | 874 | +15.6 .. +18.3 |
| /reset-password (leaving) | signin | +13.9 | +13.9 | +13.9 | +2.7 | 0 | 772 | +12.1 .. +15.5 |

WHAT MAKES IT. The box's centre stands (dr - dl) / 2 off the line; the visible shape adds half the difference of the
two torn edges' mean depths over the rows read (the middle half of the paper's height). The noise is anchored to the
box's top left and its wavelength is about 360 px: a long paper (2,000 to 11,000 px) averages many blobs and its
shape follows the bands; a short paper (580 to 1,100 px, about 130 to 270 rows read) averages one or two blobs, so the
shape stands where the noise happens to bite deeper on one side (sign-in +9 to +21 on EQUAL bands) and wanders with
the height (first-hundred 10 to 16, verify 6 to 10, over two lines either way). The window's height does not enter
(the paper ends with its content); 1024 reads as 1440 (the box, 1,040 to 1,075, is barely clipped); 800 clips the
bands on both sides and reads nearer the line.

NO HEIGHT-FREE BALANCE EXISTS: over every paper height from 560 px no seed of 60 drawn for the sign-in outline stays
within 11 px (`tools/search2.mjs` and its sibling run in the scratchpad). The balance is held around each staying
page's own paper height, two lines (48 px) either way, at both header heights (33 and 41 px: 1024 and 1440).

### THE LEVER, PER OUTLINE (the model's centre at the page's height, its range over +-2 lines)

| outline | lever | figures | 1440 before -> after | over +-2 lines after |
| --- | --- | --- | --- | --- |
| terms | THE BANDS ALONE (noise untouched) | sides 187/204 -> 196/196 | +5.7 -> +1.4 | +1.2 .. +1.4 |
| privacy | THE BANDS ALONE | sides 209/190 -> 200/200 | -5.5 -> -0.8 | -1.3 .. -0.3 |
| about | bands equal + a new noise seed (the bands alone reach -2.5, wandering to 3.0: no margin) | 195/190 -> 193/193; seed 93267 -> 9332 | -3.5 -> -0.6 | -1.0 .. 0.0 |
| first-hundred | bands equal + a new noise seed | 198/192 -> 195/195; seed 62469 -> 5820 | +12.8 -> -0.8 | -1.1 .. -0.8 |
| signin | a new noise seed (bands already equal) | seed 34764 -> 3996 | new password +11.9 -> -0.4; verify and confirmed +8.9 -> +0.3 | -1.1 .. +0.7; +0.3 .. +0.6 |
| roadmap | NONE: its shape is already on the line (-1.2, -2.3 .. -0.5) | unchanged | -1.2 | |
| guide | NONE (-1.4) | unchanged | -1.4 | |

THE SEEDS: drawn in order as FNV-1a of `<name>:wash:<k>` (k = 1, 2, ...), the first whose worst over +-2 lines at both
header heights is within 1.5 px (k 12 about, 29 first-hundred, 495 signin). THE TEAR'S CHARACTER: every other figure
is the page's own draw (head and foot bands, both frequencies, two octaves, slope 1.7, amplitude 1.25), the side
bands stay in the sample's 185..215, each side tears by its own noise (no mirror). Bands made equal put the box on
the line too, so a narrow window clips both sides alike.
THE THREE PAGES LEAVING (the pop-up takes them) read on the balanced sign-in outline: /signin +19.7, /register 0.0,
/reset-password -1.1. No seed of 30,000 drawn also balances /signin's 1,090 px paper.

UNIT 1 PUSHED 2e40e75d8 (the hook's three gates passed).

## UNIT 2: THE BALANCE, BUILT (2026-12-09 04:20 UTC on)

THE CHANGE (product): `scripts/generate-wash-outlines.mjs` gains `BALANCE`, a table of the outlines it balances
(terms, privacy: the bands alone; about, first-hundred: the bands and a noise seed; signin: a noise seed), applied in
`params()` after the page's own draw (the draw's order untouched, so the head and foot bands and the frequencies stay
the page's own); the stylesheet's comment line names the balanced figures beside the page's own. Re-generated:
`wash-terms.css`, `wash-privacy.css`, `wash-about.css`, `wash-first-hundred.css` (and, where the sign-in lane's name
is listed, `wash-signin.css`: on this branch `signin` is not in WASH_NAMES, so the table's entry waits for the merge;
the test reads it through the generator). `wash-roadmap.css` and `wash-guide.css` are byte for byte as before.
`siteWash.css`, `main`, `.sg`, the head and foot, the veil, the filter, `will-change`, the colour, the widths: not
touched.

### FOR THE OWNER: THE OUTLINES THAT MOVED

| outline | side bands (left/right) | noise seed | head, foot, frequencies | desk mask sha256 (first 8), before -> after |
| --- | --- | --- | --- | --- |
| terms | 187/204 -> 196/196 | 72041 (kept) | 121, 191, 0.00254 0.00309 (kept) | 59be4e40 -> 9a2cd8d0 (phone b6e07364 -> 7aff12e2) |
| privacy | 209/190 -> 200/200 | 57608 (kept) | 113, 186 (kept) | 7fc8edbb -> aec4cc93 (phone 8794c5f0 -> 05f74a6b) |
| about | 195/190 -> 193/193 | 93267 -> 9332 | 120, 173 (kept) | changed |
| first-hundred | 198/192 -> 195/195 | 62469 -> 5820 | 111, 174 (kept) | changed |
| signin | 208/208 (kept) | 34764 -> 3996 | kept | changed (the sign-in lane's file) |
| roadmap, guide | unchanged | unchanged | unchanged | unchanged |

THE PINS THAT MOVED (by the owner's word above): `tests/build/washOutlines.test.js`, the sample's terms and privacy:
bands [187, 204, 121, 191] -> [196, 196, 121, 191] and [209, 190, 113, 186] -> [200, 200, 113, 186], and the four
sha256 (desk and phone of each) to the generator's new output; the old figures are written beside them in the file.
The seeds' test (FNV-1a gives 72041 and 57608) holds unchanged. No other pin moved.

### THE NEW ARM, RED FIRST

`tests/build/washBalance.test.js` with `tests/helpers/washBalance.js` (the model, unit 1's, at its test's home):
reads each outline's figures from the generator's own desk mask, computes the visible shape at each staying page's
paper height, two lines either way, at both header heights, and fails past 2.5 px (3 less the model's error); an arm
holds every listed view's outline in its table at its own sheet width; an arm holds the reader to the generator's
figures. PLANTS (the old figures put back by deleting a line of BALANCE; the generator's sha256 014f2c46... before and
after, equal): signin's seed -> RED ("signin on /set-new-password at paper height 766 (header 41): 13.7 px off the
line"); terms' bands -> RED ("terms on /terms and /refunds at paper height 3937: 5.7 px off"). On the tree: 9 of 9.

GATES (by name, `sh scripts/gate-tail.sh`): washOutlines, washBalance, viewGrounds, pageBackgrounds, washWrapper,
siteGrammarSheet: 6 files, 104 passed, 2 skipped, exit 0; the generator's `--check` OK; eslint on the four files clean.

### PROOFS ON THE BUILT TREE (the scratch merge with the sign-in tip, the balanced generator; served on 4192 beside
the base on 4191)

THE CENTRE (paperCentre, paper-only read; plain read in `rows/`), before -> after:
/terms 1440x900 5.7->1.3 | 1440x1400 5.7->1.3 | 1024x768 5.6->1.2 | 800x900 1.7->1  
/refunds 1440x900 5.7->1.3 | 1440x1400 5.7->1.3 | 1024x768 5.6->1.2 | 800x900 1.7->1  
/privacy 1440x900 -5.5->-0.9 | 1440x1400 -5.5->-0.9 | 1024x768 -5.5->-0.9 | 800x900 -0.2->0.4  
/first-hundred 1440x900 12.8->-0.9 | 1440x1400 12.8->-0.9 | 1024x768 12.8->-0.9 | 800x900 8.5->0  
/about/what-this-is 1440x900 -3.5->-0.7 | 1440x1400 -3.5->-0.7 | 1024x768 -3.5->-0.6 | 800x900 -1->0.9  
/roadmap 1440x900 -1.2->-1.2 | 1440x1400 -1.2->-1.2 | 1024x768 -1.2->-1.2 | 800x900 -1.9->-1.9  
/about/guide 1440x900 -1.4->-1.4 | 1440x1400 -1.4->-1.4 | 1024x768 -1.4->-1.4 | 800x900 0.2->0.2  
/signin 1440x900 21.4->19.7 | 1440x1400 21.4->19.7 | 1024x768 21.4->19.7 | 800x900 8.3->1.8  
/register 1440x900 16.8->0 | 1440x1400 16.8->0 | 1024x768 16.8->0 | 800x900 4.3->-0.2  
/reset-password 1440x900 13.9->-1.2 | 1440x1400 13.9->-1.2 | 1024x768 13.9->-1.2 | 800x900 2.7->-0.1  
/set-new-password 1440x900 11.9->-0.3 | 1440x1400 11.9->-0.3 | 1024x768 11.9->-0.3 | 800x900 1.7->0  
/verify-email 1440x900 8.9->0.3 | 1440x1400 8.9->0.3 | 1024x768 8.9->0.3 | 800x900 2.2->0.3  
/confirm-email 1440x900 8.9->0.3 | 1440x1400 8.9->0.3 | 1024x768 8.9->0.3 | 800x900 2.2->0.3  

Every page that stays: within 1.4 px of the line at all four windows (the model predicted each within 0.2). The three
leaving: /signin +19.7 (+1.8 at 800), /register 0.0, /reset-password -1.2.

BOXES (`builtBoxes.mjs`, base 4191 beside tip 4192, 13 pages at 1440x900, 1440x1400, 1024x768, 800x900 and 390x844:
65 rows, `rows/unit2-builtBoxes.txt`): EVERY ROW `moved=0` (boxes 19 to 170 a page), `fixed=0`, `shell=0`, `main`,
the footer and the document equal. The tool exits 1 on 25 rows, all of them the paper's own box and nothing else
(terms and refunds, privacy, first-hundred and about, at each of the five windows): its left edge and width move by the
side bands (1440x900: terms 200/1057 -> 191/1058, privacy 178/1065 -> 187/1066, first-hundred 189/1056 -> 192/1056,
about 192/1051 -> 194/1052); its top and height are equal on every row, and no paper is narrower (its width is the sheet's
666 plus the two bands, never less). The sign-in pages' paper box is equal (their bands did not move).
PAINT ORDER (`paintOrder.mjs`, 1440, six pages, base and tip): 35 layers each, every cell equal (`differ: 0`) on
both, the two lists identical (`rows/unit2-paintOrder.txt`).
PRINT (`printMeasure.mjs`, five pages at 1440 and 390, base and tip): all ten pairs equal, figure for figure
(`rows/unit2-print.txt`).
E2E (by name, `npx playwright test e2e/pinned-footer.spec.js -g "on a washed page" --project=chromium --trace off`, through a
scratch config that only points the repository's Playwright at the installed Chromium; the repository's own build of
it is not in this container): 4 passed (every fixed layer painted as without the wash; no direct child of main given
a position; the paper ends with its content; a second child of main stands on the paper) (`rows/unit2-e2e.txt`).
THE TEAR'S CHARACTER, MEASURED (the model, every row of a 1,100 px paper): no row's visible edge runs straight down
the core's edge (0 rows, before and after, every outline); the mean depth of the left tear stays in today's range (66 to
146 px after, against 78 to 153 today); "hug", the longest run of rows on which the paper turns opaque only at the core's
own edge (where a straight line could show): today 31 to 45 rows (every outline, at its foot corners), after 17 to 43 for
the moved reading outlines and 67 for sign-in (its foot corner). The pictures' README names the one place to look: the
top right of the balanced first-hundred paper.
THE SCROLL SITTING (`scrollCost.mjs --route /terms --width 1440 --runs 10 --frames --ref <base>/terms`, the balanced
build and its base turn about in one sitting, ten runs each; `rows/unit2-scroll-terms.txt`). The three readings of
point 11 pass ((i) 18.95 against 17.94 ms a frame on the worst runs, within a quarter; (ii) 2 dropped against 3; (iii)
0.33 a pass against 0.33). T-52 (a REAL FINDING when the mean exceeds the reference's by more than twice the standard
error of the difference), BOTH LISTS:
```
rasterMsPerFrame: balanced [15.467, 16.417, 16.089, 17.183, 16.506, 16.744, 16.245, 16.849, 18.954, 16.374] mean 16.683; base [16.038, 15.323, 15.94, 16.824, 17.869, 16.025, 17.502, 17.943, 16.905, 16.748] mean 16.712; diff -0.029, 2*SE 0.807: no finding
dropped: balanced [1, 1, 1, 1, 1, 1, 1, 1, 2, 1] mean 1.100; base [0, 1, 1, 1, 2, 1, 1, 3, 1, 1] mean 1.200; diff -0.100, 2*SE 0.537: no finding
paintMs: balanced [273.1, 267.5, 251.7, 289.4, 292.7, 285.5, 270.8, 289.5, 339.1, 280.4] mean 283.970; base [266.4, 281.4, 289.9, 290, 327.1, 264.4, 309.7, 336.1, 276.4, 287.6] mean 292.900; diff -8.930, 2*SE 21.163: no finding
```
NO FINDING on any of the three figures (the balanced paper is no slower to scroll; its mask is the same SVG with other
figures).

UNIT 2 PUSHED 3a5f711a9 (the product, the pins, the arm). UNIT 5 (the pictures) PUSHED ALONE be0932f43.

## GROUND SHAPES 1: CLOSE

`GROUND SHAPES 1 NOT TO BE MERGED: seeds being drawn again by the chair's ruling` (the product of 3a5f711a9 and the
pictures be0932f43 stand on the branch; the ruling and what it refuses: the section after this one).

EVERY OUTLINE, OLD -> NEW: terms sides 187/204 -> 196/196, seed 72041 kept; privacy 209/190 -> 200/200, seed 57608
kept; about 195/190 -> 193/193, seed 93267 -> 9332; first-hundred 198/192 -> 195/195, seed 62469 -> 5820; signin
208/208 kept, seed 34764 -> 3996; roadmap and guide unchanged. Head and foot bands, frequencies, octaves, slope and
amplitude unchanged on every outline.

EACH PAGE'S CENTRE, 1440x900, before -> after (paper-only read): terms and refunds +5.7 -> +1.3; privacy -5.5 -> -0.9;
first-hundred +12.8 -> -0.9; about -3.5 -> -0.7; roadmap -1.2 -> -1.2; guide -1.4 -> -1.4; new password +11.9 -> -0.3;
verify and confirmed +8.9 -> +0.3. Leaving: signin +21.4 -> +19.7, register +16.8 -> 0.0, reset +13.9 -> -1.2. The other
three windows: the table under UNIT 2 (every staying page within 1.4 px at every window).

FOR THE PAPER-COST SEAT'S SUCCESSOR (`lane/paper-cost-2026-12-09`): the outlines whose figures moved are terms,
privacy, about, first-hundred (on this branch) and signin (its file lives on the sign-in lane; the generator's
`BALANCE` entry writes it once that lane's name is merged). The mask's form, its filter and `will-change` are as
before; the sitting above reads no cost.

FOR THE MERGE (a later seat's): the change is `scripts/generate-wash-outlines.mjs` (`BALANCE` and `params()`), the
four re-generated `wash-*.css`, `tests/build/washOutlines.test.js` (the sample's pins, balanced),
`tests/build/washBalance.test.js` and `tests/helpers/washBalance.js` (new). On merging the sign-in lane, run the
generator and its `--check`: `wash-signin.css` takes seed 3996. If a merged lane changes an outline's sheet width or a
staying page's paper height by more than two lines, `washBalance.test.js` reds by name: re-draw that outline's seed by
`docs/chair/2026-12-08/seventeenth/site-ground/shapes/tools/search2.mjs` (its PAGES table is the test's), never relax
the limit. SITE-GROUND 12's centring down the page moves a short paper's box down whole; the balance is read in the
box's own rows, so it holds, except that the head is then the noise's own and not the header's (the test reads both
header heights).

RESUME PLAN: nothing of this seat's guarantee is open. For the owner's eye: the pictures (`pictures/README.md`),
especially the top right of the balanced first-hundred paper. A veto there means taking the next seed in that
outline's draw (`search2.mjs first-hundred`, and skip k 29), then re-generating, re-pinning nothing else, and running
the arm. The tool correction: `paperCentre.mjs` reads layers outside `main` that mount during its full-page picture
(roadmap +5.7 for -1.2); pass `--css tools/paperOnly.css` (this directory) until the tool takes that rule itself.

## THE CHAIR'S RULING (received 2026-12-09 after 04:35 UTC) AND THE DRAW AGAIN

THE RULING, as sent: the new seeds are REFUSED under the owner's law ("keep the organic shape and outline (no straight
lines ever), an organic fade from the background picture"). In `pictures/first-hundred-paper.jpg` (balanced pane), and
more mildly at the top right of the balanced New password, the opaque middle's top edge runs straight for a long stretch
to the top right corner, turns there close to a right angle, drops straight again, and a pale lobe stands beside it: a
cut sheet with a smudge, not a torn one. STAND: terms and privacy (the bands alone, the page's own noise), roadmap and
guide (unchanged). DRAWN AGAIN: about, first-hundred, signin (every outline that took a new seed). The merge is HELD:
this branch is not merged until STATE carries `GROUND SHAPES 1 BUILT <sha>` again, which is written only when the
re-drawn seeds stand with their proofs.

THE TREE AS IT STANDS (3a5f711a9 onward): `BALANCE` in `scripts/generate-wash-outlines.mjs` still names the refused
seeds (about 9332, first-hundred 5820, signin 3996). The draw REPLACES those three numbers (and nothing else of the
table; the bands stay equalised for about and first-hundred unless a test forces otherwise, which is then said), then
re-generates (`node scripts/generate-wash-outlines.mjs`, `--check`), and runs the arm (`washBalance.test.js`).

### THE DRAW: FOUR TESTS A SEED MUST PASS (the chair's; TODAY'S OWN OUTLINE OF THAT FAMILY IS EACH LIMIT)

Each is read on the model (`tests/helpers/washBalance.js`'s mask, or `tools/shape.mjs`'s `maskModel`, the same
function), over the whole paper of each staying page (its paper height: first-hundred 1020; about 5784; signin 718 and
584), both side bands AND the head band's corners (the straight run in the picture lies across the head band's
right corner, rows about 50 to 180), on two contours: THE EDGE AS SEEN (alpha 0.5) and THE OPAQUE MIDDLE'S EDGE (alpha
0.9). Trace each contour as a closed polyline (marching squares on the alpha grid at 1 px, then the contour's points).
1. NO STRAIGHTER RUN. The longest stretch of a contour that stays within 2 px of one straight line (grow a segment
   from each point while every point between stays within 2 px of the chord; take the longest chord length, px).
   Limit: today's longest on that outline, each contour separately.
2. NO SQUARER CORNER. The tightest turn: on each contour, resampled to points 4 px apart along its length, the largest
   change of heading over a fixed arc of 24 px (degrees). Limit: today's largest on that outline. (A right-angle corner
   reads near 90; a round lobe of today's reads far less.)
3. NO LOBE. The width of the fade along the edge: at each point of the 0.5 contour, along its normal, the distance from
   alpha 0.1 to alpha 0.9; read the widest and the narrowest. Limit: both inside today's range on that outline (the
   widest no wider than today's widest, the narrowest no narrower than today's narrowest). This catches "crisp beside a
   pale patch".
4. THE BALANCE, loosened by the chair: the visible centre within 3 px of the window's middle at 1440x900 on each
   staying page (the existing arm's model read; its LIMIT 2.5 and the two-lines span may be loosened to 3 px at the page
   height only by the chair's word, which this ruling gives: "within 3 px ... at 1440 by 900 on each staying page").
THE ORDER: draw as before (`FNV-1a("<name>:wash:<k>") % 100000`, k = 1, 2, ...), test 4 first (cheap: `tools/bal.mjs`),
then 1 to 3 on the survivors. If no seed in a large draw (say k to 20,000) passes all four: report how many were
drawn, which test fails most, and the best three BY PICTURE (the paper alone, today beside each); never loosen a test.

### WHAT THE SUCCESSOR DOES FIRST

1. Write `tools/organic.mjs`: the three readings above from a params object (contours by marching squares on
   `maskModel`'s grid; the box W = 666 + dl + dr at the page's paper height). Read TODAY'S LIMITS for about (seed 93267,
   bands 195/190), first-hundred (62469, 198/192), signin (34764, 208/208), and the figures of the refused seeds beside
   them (9332, 5820, 3996): the refused ones must FAIL (the first-hundred one at least on test 1 or 2: the chair's eye).
   That is the arm's RED-first. Then terms (72041 at 196/196) and privacy (57608 at 200/200) read on the same table for
   the owner (they stand; if one fails a test, say so to the chair: do not change it).
2. The draw, per family; the chosen seeds into `BALANCE`; re-generate; `washBalance.test.js` gets the three tests as
   arms (today's limits as figures in the test, read from today's figures by the same functions); RED on the refused
   seeds, green on the chosen.
3. Proofs on the built tree, as unit 2 ran them (the scratch merge with the sign-in tip cb286882e, `--mode e2e`, base on
   4191, tip on 4192; HOW THIS SEAT RAN THINGS below): paperCentre with `--css tools/paperOnly.css` at four windows,
   builtBoxes (moved=0; only the paper's box), paintOrder, printMeasure, the four e2e cases, ten runs of the scroll sitting
   on /terms only if a mask's form changed (it does not: same SVG, other numbers).
4. THE TABLE FOR THE OWNER'S LAW (every outline, today beside chosen: longest straight run, tightest turn, widest and
   narrowest fade, the centre) in this STATE, with how each figure is read (the four points above).
5. PICTURES, PUSHED ALONE, the sha to the chair at once: New password, Verify and First hundred at 1440x900, today
   beside balanced; THE PAPER ALONE for about, first-hundred and the sign-in family (today beside chosen):
   `node tools/pictures.mjs --base http://localhost:4191 --tip http://localhost:4192 --routes ... --out pictures [--paper]`
   (it writes PNG; convert to JPEG q82 as unit 5 did, about 0.7 MB each).
6. Then and only then: `GROUND SHAPES 1 BUILT <sha>` in place of the NOT TO BE MERGED line.

HOW THIS SEAT RAN THINGS: `npm ci`; `git worktree add --detach <scratch>/mb HEAD`, then `git merge --no-commit --no-ff
cb286882e` (WASH_NAMES the union with `signin`, VIEW_GROUNDS both sets, `tests/design/siteGrammarSheet.test.js` ours),
`node_modules` linked; copy this branch's generator into it, run it; `npm run build -- --mode e2e --outDir ../dist-x`
(the prerender's failure after it is expected); `npx vite preview --outDir ../dist-x --port <p> --strictPort`. E2E: the
repository's Playwright wants a browser build this container lacks; a scratch config outside the tree that spreads
`playwright.config.js` and sets `launchOptions.executablePath: '/opt/pw-browsers/chromium'` on every project (and the
webServer's `cwd` to the checkout) runs the cases by name. NOTE: `tools/search2.mjs` and `tools/after.mjs` read
`params(name)`, which now returns the balanced figures; for TODAY's figures use `{ ...p, ...p.own }`.

## GROUND SHAPES 1: CLOSE (replaces the close above)

`GROUND SHAPES 1 STOP the draw`. Units 1, 2 and 5 built and pushed (2e40e75d8, 3a5f711a9, be0932f43); the close of
12a143301 is superseded by the chair's ruling; the NOT TO BE MERGED line pushed alone at 43641d685. What stands: terms and
privacy (bands alone), roadmap and guide (unchanged), the model, the arm, the pin moves for terms and privacy. What is
refused and to be drawn again: the seeds of about, first-hundred and signin. This seat's context will not carry the
draw and its proofs; the RESUME PLAN is "THE DRAW" and "WHAT THE SUCCESSOR DOES FIRST" above, from this STATE alone.
