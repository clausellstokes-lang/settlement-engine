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

(the remaining proofs: below, as they are read)
