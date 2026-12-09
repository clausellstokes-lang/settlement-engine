# PAPER COST 1: STATE

Branch `lane/paper-cost-2026-12-09`, cut at the ground lane's tip `230f85e5298e9dcf9ba9b1b77673e3636ea67d28` (`git rev-parse HEAD`
at the seat's start, 2026-12-09 01:27 UTC by `date -u`). A measure-and-proposal seat of the seventeenth chair: no product file is
changed on this branch; only this folder is pushed.

## HOW THIS SEAT MEASURES

- Builds: `npm ci`; `npm run build -- --mode e2e --outDir <dir>` (the postbuild prerender looks for `./dist` and fails; the vite
  build is whole). /terms from this tree (`/home/user/scratch/build-terms`); Pricing from a scratch merge of
  `lane/site-page-pricing-2026-12-08` at eb4ddd78a (`git worktree add --detach`, `git merge --no-commit`, the two shared conflicts
  in `src/config/pageBackgrounds.js` and `tests/design/siteGrammarSheet.test.js` resolved by taking both lanes' entries, no test run
  there, `node_modules` linked; never committed, never pushed). Served by `tools/serve.mjs` (the app's fallback) on :4181 and :4182.
- A variant is a PLANT (`tools/plants.mjs`): a sheet injected after the page settles that overrides only the page's
  `--wash-mask` (or, where named, the paper's box or mask list) with a more specific selector. The page measured is the built
  page with only that changed. `tools/runRows.sh` runs, per variant, page and width, three takes of `tools/jumpLayers.mjs` and
  one `tools/scrollCostByPass.mjs --runs 3`, sequentially; `tools/table.mjs` prints the table. Both tools are the Pricing lane's
  (eb4ddd78a), copied unchanged but for one import path: throttle 4, the jump's frame is the second requestAnimationFrame after
  `scrollTo(0,0)` from the foot; a pass is 30 px a frame, a frame over 25 ms is dropped, START is places 0 to 3 of a pass.
- `tools/maskDiff.mjs`: the paper alone at rest (black paper on white, everything else hidden), whole page at 1 device pixel,
  each variant against today's pixel by pixel (DIFF, over 8 of 255, MAX, and CORE: the differing pixels inside the opaque
  middle). `tools/bytes.mjs`: the generated stylesheet's bytes, raw and gzip, and C2's images.
- Raw lines: `out/*.jsonl`; tables `out/*-table.md`.

## UNIT 1: THE CAUSE, CONFIRMED ON THIS TREE (2026-12-09 01:35 to 01:44 UTC)

(a) today, (b) the mask taken off, (c) the mask kept with its gradients and masks and ONLY the `feTurbulence` filter taken out
(`<filter>` and its `filter=` removed; the SVG otherwise the generator's). JUMP: the jump's frame, three takes; PAPER: the raster
of the paper's own layer in the jump's window; START: frames dropped at places 0 to 3 of a pass, of 36 (three runs, three passes).

| variant | page | width | JUMP ms (3 takes) | PAPER raster ms | START dropped / frames | worst start ms | ALL dropped / frames |
|---|---|---|---|---|---|---|---|
| (a) today | /terms | 1440 | 49.8 59.6 65.6 | 118.2 122.4 122.6 | 2 / 36 | 33.4 | 2 / 972 |
| (a) today | /terms | 390 | 46.1 54.9 58.6 | 93.4 103.2 103.1 | 1 / 36 | 26.4 | 1 / 1395 |
| (a) today | /pricing | 1440 | 130.6 98.1 116 | 235.7 191.1 230 | 16 / 36 | 92.2 | 17 / 1332 |
| (a) today | /pricing | 390 | 66 66.2 66.1 | 109.2 107.9 130.2 | 6 / 36 | 33.4 | 8 / 1593 |
| (b) mask off | /terms | 1440 | 25.5 34.7 21.5 | no layer | 3 / 36 | 33.4 | 3 / 972 |
| (b) mask off | /terms | 390 | 16.7 29.4 16.8 | no layer | 0 / 36 | none over 25 | 0 / 1395 |
| (b) mask off | /pricing | 1440 | 32.2 32.6 31.5 | no layer | 6 / 36 | 33.4 | 10 / 1332 |
| (b) mask off | /pricing | 390 | 32.3 32.3 32.1 | no layer | 2 / 36 | 33.4 | 2 / 1593 |
| (c) no filter | /terms | 1440 | 31.9 34.3 38.1 | 38.3 60.3 39.8 | 3 / 36 | 50.0 | 3 / 972 |
| (c) no filter | /terms | 390 | 23.7 17.4 18.5 | 17.9 12.7 13.3 | 0 / 36 | none over 25 | 0 / 1395 |
| (c) no filter | /pricing | 1440 | 32.2 30.3 65.5 | 55.9 53.2 71.7 | 8 / 36 | 33.4 | 10 / 1332 |
| (c) no filter | /pricing | 390 | 31.8 32.4 32.2 | 22.4 20.6 28.8 | 0 / 36 | none over 25 | 0 / 1593 |

READING. (c) reads as (b): the filter is the cost. CORRECTED in unit 2 (row `noturb`): with the filter kept and only its
feTurbulence replaced by a flat feFlood, the cost stays at today's, so the cost is the RUNTIME SVG FILTER as a whole (its
chain of composites over the whole layer, tile by tile), not the turbulence primitive alone. With only the filter out, the paper's layer still rasters (its gradient
masks: 38 to 72 ms at 1440, 13 to 29 at 390) but the jump's frame stands at the mask-off figure (one Pricing take of 65.5 against
30 to 32; /terms at 1440 31.9 to 38.1 against 21.5 to 34.7). The start of a pass follows: Pricing at 1440 16 of 36 today, 6 with
the mask off, 8 with the filter out. Today's figures here sit near the Pricing lane's (Pricing 1440 98 to 131 against its 82; /terms
50 to 66 against its 59 to 83): the same finding on this tree.

## UNIT 2: THE CANDIDATES (2026-12-09 01:49 to 02:30 UTC), measured as unit 1

Variants (all in `tools/plants.mjs`): `c1` the filter confined to the edge (one SVG; the core a plain rect; each band a group whose
filter region is its own box, `objectBoundingBox`, the noise still in the root's user space); `c2` the four bands as alpha images
cut from today's own mask at the measured page's size (the cost of image masks; it cannot fit another box); `c2p` (C2') the edge
drawn ahead of time so that it FITS ANY BOX (`tools/c2pmake.mjs`; below); `c3o1` numOctaves 1; `c3s4` the SVG drawn on a box a
quarter the size and the box scaled back by `transform: scale(4)` (also the C4 probe: does the browser raster the layer at the
small size and keep it?); `noturb` diagnostic: the filter kept, feTurbulence replaced by a flat feFlood; `c3n` the filter kept,
its noise read from a pre-drawn 64 px tile (`tools/noiseTile.mjs`) by feImage and feTile; `c1c3n` both.

| variant | page | width | JUMP ms (3 takes) | PAPER raster ms | START dropped / frames | worst start ms | ALL dropped / frames |
|---|---|---|---|---|---|---|---|
| c1 | /terms | 1440 | 53 63 38.1 | 94.2 90.5 79.9 | 2 / 36 | 33.4 | 3 / 972 |
| c1 | /terms | 390 | 33.4 33.9 46.8 | 74.8 62.5 84.3 | 1 / 36 | 33.4 | 1 / 1395 |
| c1 | /pricing | 1440 | 66.1 66 65.5 | 95.3 118.3 96.3 | 8 / 36 | 48.8 | 13 / 1332 |
| c1 | /pricing | 390 | 31.3 47.9 32.5 | 61.5 74.7 68.9 | 6 / 36 | 33.4 | 7 / 1593 |
| c2 | /terms | 1440 | 29.4 32.3 19 | 8.4 8.8 8.4 | 4 / 36 | 33.4 | 5 / 972 |
| c2 | /terms | 390 | 29.4 18.8 18.4 | 3.9 3.8 3.6 | 0 / 36 | none over 25 | 0 / 1395 |
| c2 | /pricing | 1440 | 49 49.1 47.9 | 12.2 11.6 13 | 5 / 36 | 33.4 | 13 / 1332 |
| c2 | /pricing | 390 | 30.1 30.9 31.7 | 4.4 5.7 3.3 | 2 / 36 | 33.4 | 3 / 1593 |
| c3s4 | /terms | 1440 | 77.9 77.7 106.5 | 149.8 163.4 203.7 | 4 / 36 | 33.4 | 8 / 972 |
| c3s4 | /terms | 390 | 53.9 46 45.5 | 83.9 81.3 69.1 | 1 / 36 | 33.4 | 1 / 1395 |
| c3s4 | /pricing | 1440 | 98.8 98.7 115.4 | 186.2 199 240.9 | 17 / 36 | 97.8 | 32 / 1332 |
| c3s4 | /pricing | 390 | 49.4 49 32.3 | 70.3 68.4 58 | 7 / 36 | 47.0 | 8 / 1593 |
| c3o1 | /terms | 1440 | 70 74.4 77.7 | 139.3 137.2 162.9 | 3 / 36 | 33.3 | 6 / 972 |
| c3o1 | /terms | 390 | 37.4 52.8 54.2 | 70.4 82.2 92.8 | 1 / 36 | 33.3 | 1 / 1395 |
| c3o1 | /pricing | 1440 | 113.7 114.7 114.5 | 209.6 201.1 190.5 | 17 / 36 | 93.3 | 41 / 1332 |
| c3o1 | /pricing | 390 | 48.4 49.2 65.4 | 83.8 64.7 98.9 | 6 / 36 | 33.5 | 7 / 1593 |
| noturb | /terms | 1440 | 81.3 75.8 65 | 141.8 118.5 140.5 | 7 / 36 | 33.4 | 12 / 972 |
| noturb | /terms | 390 | 25.6 48.1 40.3 | 58.6 78.3 85.1 | 2 / 36 | 33.3 | 2 / 1395 |
| noturb | /pricing | 1440 | 115.7 97.1 115.6 | 209.9 176.1 228.1 | 18 / 36 | 75.9 | 51 / 1332 |
| noturb | /pricing | 390 | 49.1 48.6 48.8 | 79.2 74.2 80.2 | 8 / 36 | 33.4 | 10 / 1593 |
| c3n | /terms | 1440 | 110.2 118 116 | 251.7 251.3 307.6 | 6 / 36 | 50.1 | 13 / 972 |
| c3n | /terms | 390 | 112.4 138.3 93.8 | 192.6 261.4 192.4 | 9 / 36 | 93.8 | 9 / 1395 |
| c3n | /pricing | 1440 | 132.7 115.4 130.7 | 300.7 296.9 298.3 | 15 / 36 | 147.8 | 43 / 1332 |
| c3n | /pricing | 390 | 98.4 131.8 115.1 | 175.9 243.8 208.5 | 12 / 36 | 93.3 | 13 / 1593 |
| c1c3n | /terms | 1440 | 62.4 91.6 68.6 | 122.3 171.1 136 | 4 / 36 | 50.0 | 7 / 972 |
| c1c3n | /terms | 390 | 51.7 30.5 40.5 | 87.4 61.6 60.5 | 1 / 36 | 33.2 | 1 / 1395 |
| c1c3n | /pricing | 1440 | 64.5 65.9 81.7 | 105.5 122.5 128 | 12 / 36 | 52.2 | 18 / 1332 |
| c1c3n | /pricing | 390 | 64.5 47.4 48.9 | 99.8 82.1 71 | 7 / 36 | 33.4 | 7 / 1593 |
| c2p | /terms | 1440 | 19.1 26 30 | 18 16.7 23.5 | 4 / 36 | 33.3 | 6 / 972 |
| c2p | /terms | 390 | 23.7 19 31.6 | 10.3 6.7 5.5 | 0 / 36 | none over 25 | 0 / 1395 |
| c2p | /pricing | 1440 | 49.5 32.6 32.4 | 14.7 21.6 15.2 | 3 / 36 | 33.4 | 10 / 1332 |
| c2p | /pricing | 390 | 31.2 31.2 31.1 | 10.3 12.9 9.2 | 3 / 36 | 33.4 | 6 / 1593 |

THE OTHER MEASURES (`/terms`; `tools/maskDiff.mjs` at rest, Chromium; `tools/bytes.mjs`, one page, desk and phone masks both):

| candidate | edge pixels differing from today (1440 / 390) | max of 255 | core | fits any box | colour a plain background | bytes for one page |
|---|---|---|---|---|---|---|
| today | 0 | 0 | 0 | yes (`100% 100%`) | yes | stylesheet 7246 raw, 1100 gzip |
| c1 | 89472 / 2671 | 11 / 6 | 0 | yes | yes | +2221 raw, +113 gzip |
| c2 (strips at one size) | 13534 (1440) | 6 | 0 | NO (made for one box) | yes | images 146 KB WebP or 292 KB PNG |
| c2p | 1196446 / 59041 (a new noise: same kind of edge, another shape) | 255 | 0 | yes (below) | yes | images 48.3 KB PNG (both sets; a visitor loads one, about 24 KB); the stylesheet's two SVGs go |
| c3o1 | 897193 | 136 | 0 | yes | yes | 0 |
| c3s4 | 570470 | 17 | 0 | yes | yes | +18 raw |
| c3n | 1074534 | 255 | 0 | yes | yes | +13016 raw, +4999 gzip |

READING. (1) Every candidate that keeps an SVG filter at run time fails the guarantee: `c1` halves the paper's raster but its jump
stands at 38 to 66 ms at 1440 (Pricing 65.5 to 66.1 against 31.5 to 32.6 with the mask off); `c3o1`, `c3s4`, `noturb`, `c3n` are
no better than today or worse; `c1c3n` is `c1`'s figure. (2) C4: `c3s4` shows Chromium rasters the `will-change` layer at its
full drawn scale (the paper's raster rises to 150 to 240 ms), so the browser cannot be led to raster the filter small; and the
jump's 30 fresh tiles show it releases the paper's top tiles when the page is scrolled to its foot. No CSS keeps them; that is
the compositor's tile management (a habit of Chromium's, not a rule one can rely on). (3) Image masks cost what the mask-off page
costs: `c2p` jumps at 19 to 31.6 ms on /terms (mask off 16.7 to 34.7) and at 31.1 to 32.6 on Pricing (mask off 31.5 to 32.6),
with one Pricing take of 49.5 at 1440; START 3 of 36 at Pricing 1440 against 6 with the mask off; the paper's raster 6 to 24 ms.
(`c2`'s Pricing 47.9 to 49.1 is its two 5123 px images; `c2p`'s images are small.)

HOW C2' FITS ANY BOX. The paper takes transparent borders the height of its head and foot bands and padding the width of its
side bands (`box-sizing: border-box`; its colour still paints under them, `background` is unchanged). Nine mask layers: the core
(`linear-gradient(#000, #000)`, origin and clip `content-box`); the two side tiles (period 1024 px, `no-repeat round`, origin and
clip `padding-box`: they repeat only between the head and foot bands and a whole number of times, so the noise's phase is 0 at
both joins); the head and foot bands (`no-repeat`, stretched between the side bands: exact at the sheet's width, 666 or 1040 at a
desk and 390 on the phone, stretched elsewhere); the four corners (fixed). All eight images come from ONE noise torus per set
(x period the sheet's width, y period 1024, stitched), so every join meets in value. The alpha is the generator's own formula on
the band's ramp. Images stored at a quarter of their size and stretched back. On a box shorter than about 1.5 tiles between its
bands the side tile is squeezed by `round` (a shorter box gets a squatter edge): the cost of fitting any box.

NOT MEASURED. WebKit and Firefox: the container's network policy refuses the browser downloads (`cdn.playwright.dev`,
`playwright.download.prss.microsoft.com`), so no picture in either; Chromium only. A builder in an environment that allows those
hosts runs `node tools/maskDiff.mjs <base> /terms 1440 c2p --browser webkit` (and `firefox`, and 390) and looks at `--shots`.
(Inferred, not measured: `-webkit-mask-*` with `padding-box`/`content-box` and `round` are long supported in Safari, unprefixed
`mask-*` in Firefox; the plant writes both.)

## UNIT 3: THE PICTURES (pushed alone at 5af5d672)

`pictures/terms-<1440|390>-<c2p|c1>-<screen|corner-x3|side-x3>.png` (`tools/pictures.mjs`): Today beside the candidate on the
real page at rest, labelled; the first screen, and a corner and a side at three times. C1's edge is today's (11 of 255 at most);
C2''s is the same kind of edge with another shape.

## UNIT 4: THE PROPOSAL

BUILD C2', the uneven edge drawn ahead of time: the only candidate that holds the guarantee. No filter runs in the browser;
eight small alpha images per set, placed by the paper's own boxes so it fits any box; the colour stays a plain `background`
under an alpha mask; print unchanged (print removes the paper).

| /pricing, 1440 | jump ms | START dropped / 36 |
|---|---|---|
| today | 130.6 98.1 116 | 16 |
| mask off | 32.2 32.6 31.5 | 6 |
| C2' | 49.5 32.6 32.4 | 3 |

WHAT THE OWNER WOULD SEE. The same soft, uneven dissolve from paper into the painting, but with a different shape: the lumps
and bites fall in other places (a new noise, wrapped so it can repeat seamlessly), every 1024 px down a long page the side's
pattern repeats, and on a very short page the sides' lumps are squatter. The opaque middle is unchanged to the pixel. The
owner may strike it by picture (unit 3); if the owner wants today's exact shape, C1 keeps it but does not cure the cost.

FILES A BUILD WOULD TOUCH. `scripts/generate-wash-outlines.mjs` (draw the noise torus in Node: the SVG turbulence's reference
algorithm with stitching, ported, instead of the browser's; the eight images per set; the stylesheet then names images, not an
SVG); `src/styles/wash/wash-<name>-<desk|phone>-<piece>.png` (new, generated) and `wash-<name>.css` (regenerated);
`src/styles/siteWash.css` (the paper's borders, padding and nine-layer mask, inside the sheet's law: every selector `.page-wash`,
nothing rounded, no shadow, colour only the token, no `!important`); `tests/build/washOutlines.test.js` (it pins the sha256 of
the sample's SVG masks for terms and privacy: retiring that pin is the owner's, not a re-record); `tests/design/siteGrammarSheet.test.js`.
THE RED-FIRST CASE (structural, no timing): "no wash outline carries a filter": every generated `wash-*.css` and `siteWash.css`
holds no `<filter`, no `feTurbulence` and no `filter=` in any mask (red today: each outline's SVG has one); and the paper's
repeating mask layers are clipped to `padding-box` (a repeat never reaches a corner). Beside the scroll proof, unchanged.
WHAT I COULD NOT MEASURE: WebKit and Firefox (above); C2' from a real build (measured as a plant on today's built pages; the
generator's Node noise is not written); the images' bytes at an eighth of their size; the short-box squeeze by picture.

## CLOSE

`PAPER COST 1 STOP unit 2` (this replaces the `DONE` this seat sent at 42b5e8a0). Three messages of the chair's, queued at
01:38, 02:15 and 02:25 UTC, reached this seat only after that close; they widen unit 2 past what this seat's context carries.
LEFT OPEN BY NAME for a successor:
- THE GUIDE (/about/guide, on this tree): units 1 and 2 at 390 and 1440, with whole-run drops read too (the Guide lane's
  `tools/frameTrace.mjs`, `lane/site-page-guide-2026-12-08` at 8452b906b). C2' is not yet shown to cure the Guide at 390 (its
  paper is 774 x 14,482 px), so its proposal stands unproven against the guarantee there. To run it here: add `guide: 666` to
  `SHEET` in `tools/c2pmake.mjs`, give the tools the wash name apart from the route (they take the name from the route today),
  and run `tools/runRows.sh` and `tools/maskDiff.mjs` on `/about/guide`.
- ADVANCED (Create's, `lane/site-page-create-2026-12-08`, by a scratch merge): the wash's parts taken away one at a time at a steady
  scroll (the mask, the layer hint, the paper's background, the veil, the painting's own layer), ten runs turn about by T-52's
  rule, to name what carries the three quarters of the steady cost that the mask does not. Then each candidate on Pricing, /terms
  and Advanced at both readings. This seat measured only the jump and the start of a pass; C2' answers the mask's part, not the rest.
- WebKit and Firefox (unit 2, above).
The colour: the owner has taken the new colour back (the chair, 02:25 UTC); C2' keeps the colour a plain background either way.

## PAPER COST 2

`git rev-parse HEAD` at the seat's start: 27823d8998f88bb75f8090d561b3bdb6a31ccaab (2026-12-09 02:43 UTC by `date -u`). The
successor of PAPER COST 1 on the same branch; the same rule: no product file changed, only this folder pushed. New tools:
`tools/readTen.mjs` (the rule of ten runs read from a sitting), `tools/edgeStats.mjs` (unit B). Records: `out2/`.

HOW UNIT A WAS MEASURED. Scratch worktrees outside the checkout (never pushed): `/home/user/scratch/ctip` the Create lane's tip
fe06914c0e8c891d7a8fb464aaddd08be05a616b, `/home/user/scratch/cbase` the base 934b5fc4d (same `package-lock.json`, one `npm ci`).
Builds by the Create lane's `rebuild-guard/tools/proofPages.mjs build` into `pb` (base) and `pt` (tip). The Create lane's tool
`site-pages/create/tools/scrollPasses.mjs`, unchanged, run from that tree: row `create-advanced@1440`, ten runs, every set turn
about in each run, one sitting; each part of the wash taken away by ONE `--css` plant on the tip (the rule is in the table).
Reading (i): raster ms a frame. `tools/readTen.mjs`: the mean above the reference's by more than twice
sqrt(va/10 + vb/10) is REAL; the paired differences (run k minus the reference's run k) read beside it.

### UNIT A: ADVANCED, THE WASH TAKEN APART AT A STEADY SCROLL (2026-12-09 02:48 to 03:13 UTC)

W = `.page-wash.page-painted.parchment-bg,.page-wash.page-bg.parchment-bg` (the painted wrapper), P = `.page-wash
main#main-content::before` (the paper), VM = `color-mix(in srgb,var(--sem-page-bg) 62%,transparent)` (the veil's colour as
the sheet writes it). Every plant ends its declarations with `!important` (a plant, never the product's way).

| set (sitting) | the plant on the tip | mean (sd) | diff to base, SE | verdict | paired diff, SE, runs above |
|---|---|---|---|---|---|
| base (1) | none, 934b5fc4d | 11.272 (1.297) | | reference | |
| base again (1) | none, the same build | 12.051 (1.450) | +0.779, 0.615 | no real difference | +0.779, 0.248, 9/10 |
| tip (1) | none | 16.178 (1.056) | +4.906, 0.529 | REAL | +4.906, 0.309, 10/10 |
| mask (1) | `P{-webkit-mask:none;mask:none}` | 14.978 (1.546) | +3.705, 0.638 | REAL | +3.705, 0.283, 10/10 |
| layer hint (1) | `P{will-change:auto}` | 174.388 (7.486) | +163.116, 2.403 | REAL | 10/10 |
| paper's background (1) | `P{background:transparent}` | 15.862 (1.551) | +4.589, 0.639 | REAL | 10/10 |
| the paper whole (1) | `P{content:none}` | 14.934 (1.596) | +3.662, 0.650 | REAL | 10/10 |
| main's isolation and clip (1) | `.page-wash main#main-content{isolation:auto;overflow-x:visible}` | 15.132 (1.644) | +3.860, 0.662 | REAL | 10/10 |
| THE VEIL (1) | `W{background-image:var(--page-bg,none)}` | 9.617 (1.185) | -1.656, 0.555 | BELOW base (real) | -1.656, 0.298, 1/10 |
| the painting (1) | `W{background-image:linear-gradient(VM,VM)}` | 10.790 (1.057) | -0.482, 0.529 | no real difference | 3/10 |
| painting fixed to scroll (1) | `W{background-attachment:scroll}` (diagnostic; changes the look) | 1.705 (0.262) | -9.568, 0.418 | BELOW base | 0/10 |
| base (2) | none | 9.670 (0.619) | | reference | |
| tip (2) | none | 13.589 (0.676) | +3.919, 0.290 | REAL | +3.919, 0.206, 10/10 |
| VEIL IN SRGB (2) | `W{background-image:linear-gradient(in srgb,VM,VM),var(--page-bg,none)}` | 9.988 (0.588) | +0.318, 0.270 | NO REAL DIFFERENCE | +0.318, 0.152, 7/10 |
| base's own scrim (2) | `W{background-image:linear-gradient(rgba(247,240,228,0.49),rgba(247,240,228,0.56)),var(--page-bg,none)}` | 9.953 (0.431) | +0.283, 0.239 | no real difference | 8/10 |
| mask and veil (2) | both plants | 7.063 (0.289) | -2.607, 0.216 | BELOW base | 0/10 |
| painting and veil on one fixed layer (2) | at 601 px and up: `W{background:none}` and `.page-wash.parchment-bg::after{content:'';position:fixed;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(VM,VM),var(--page-bg,none);background-size:cover;background-position:center top;background-repeat:no-repeat;will-change:transform}` | 1.335 (0.077) | -8.335, 0.197 | BELOW base | 0/10 |

Records: `out2/unitA-sitting1.jsonl`, `out2/unitA-sitting2.jsonl` and their `.read.md`; the layer tree `out2/unitA-layers.jsonl`
(`traceLayers.mjs`, one pass a side: base 18 layers drawing content, the tip 10: `#document` (RootScroller), the paper `::before`
(WillChangeTransform, 1453 x 2789) and `main#main-content`; no layer of the painting's own on either; the tip's raster in the
pass: #document 1025 ms, the paper 590 ms, against the base's #document 585 ms). Pages: base 150 frames a run, tip 210.

THE REFERENCE BESIDE ITSELF. Unpaired, no real difference (+0.779 against 2SE 1.230): the rule cannot see a difference under
about 1.2 to 1.3 ms a frame in this container (the SE of a difference ran 0.24 to 0.66 ms across the sets). Paired, the second
slot of the same build ran 0.78 ms slower in 9 of 10 runs: an order effect of the turn of about that size; a paired reading
under about 0.8 ms is not a finding here.

NAMED, PROVED BY TAKING IT AWAY: THE REST OF THE +5.4 IS THE VEIL'S GRADIENT. The sheet writes the veil as
`linear-gradient(color-mix(...), color-mix(...))` over the FIXED painting; the tip with the veil's gradient interpolated `in srgb`
(the same two stops, the same colour) shows NO REAL DIFFERENCE from the base (+0.318, SE 0.270), the mask and the paper left as
they are. The paper's parts (mask, background, hint, the paper whole, main's isolation) each take only about 1.2 ms (the mask's
share, which C2' answers at the jump and the start of a pass), and none alone brings the tip to the base. INFERRED, NOT MEASURED
in the browser's source: a `color-mix()` result is a colour of the newer syntax, and a gradient with such a stop interpolates in
Oklab by CSS Color 4; the fixed painting under it is repainted into `#document` every scroll frame (no layer of its own), so the
gradient's dearer shading runs over the whole screen each frame. Removing the painting instead (the veil's gradient alone) is
also at the base: the cost is the Oklab gradient over the painting, repainted each frame. The two stops being one colour, `in
srgb` changes no pixel (to be shown by picture in unit D). THE LAYER HINT STAYS: without it the paper's filter re-runs every
frame (174 ms a frame). Beyond the guarantee: the painting and the veil on one fixed layer of their own drops the steady scroll
to 1.3 ms a frame (a structural change, measured once, kept for unit D).

### UNIT B: THE LOOK OF C2' (2026-12-09 03:13 to 03:20 UTC, by the commits' own times: unit A pushed 03:13:33, the pictures 03:18:58, the close 03:20:06)

HOW. /terms built from this tree (`vite build --mode e2e` in a scratch worktree of HEAD, `/home/user/scratch/build-terms`), served
by `tools/serve.mjs`. `tools/maskDiff.mjs --shots` (the paper alone at rest, black on white, 1 device pixel; it reproduces PAPER
COST 1's figures exactly: c2p differs from today in 1196446 / 59041 pixels) and the new `tools/edgeStats.mjs` on each picture,
side by side band (the corners left out), measured from the box's outer edge inward: HALF where the alpha first reaches 0.5;
BITES its 5th to 95th percentile spread; OUTER where it first reaches 0.02; INNER where the opaque middle begins (0.98 on);
SOFT from 0.1 to 0.9 on a line; LUMP the mean length along the side between crossings of HALF's mean. The whole table:
`out2/unitB-edges.md` (raw `out2/unitB-edges.jsonl`). At 390 the side bands lie beyond the screen (only the head and foot read).

THE CAUSE OF THE LOOK. C2' as planted draws the WHOLE side from one 1024 px draw of a NEW, stitched noise, repeated down the page.
On /terms that draw has few crossings: its left side's lumps run 453 px against today's 330 (LUMP), and at the foot on the phone
its edge stands 39 px further out (HALF 77 against today's 116, OUTER 42 against 96): the larger, softer paper the chair saw.
By picture (a 4000 px strip of the left side, both): today's side has small lumps riding on the large ones; C2''s draw has one
smooth wave a tile. It is the draw, not the formula (the alpha is the generator's own) and not the storage.

THE TUNING (`tools/c2tmake.mjs`, plant `c2t` in `tools/plants.mjs`): C2' DRAWN FROM TODAY'S OWN NOISE. The same eight images
and the same placing, but the noise is the generator's feTurbulence with the page's seed and frequencies, UNSTITCHED, read in
the box's own space as today's mask reads it: the head band and the corners from today's rows 0 to dt; each side's tile from
today's rows dt to dt + 1024, its last 256 rows turned into today's rows y - 1024 by a variance-keeping blend so the tile wraps;
the foot band and foot corners from the rows that follow the join (dt + j). Parameters: store 4 (or 2), blend 256, period 1024.

| /terms | today | C2' as planted | C2' as tuned |
|---|---|---|---|
| 1440, head band HALF mean (sd), SOFT | 32.4 (1.4), 52.4 | 29.8 (4.4), 47.1 | 32.5 (1.3), 52.5 |
| 1440, head band rows 0 to 121, pixels over 8 of 255 / max | 0 | (not taken) | 7 / 11 at store 2; 100 / 19 at store 4 |
| 1440, sides L / R HALF mean (sd) | 95.6 (31.5) / 99.5 (35.7) | 73.3 (42.3) / 117.6 (38.6) | 106.6 (38.1) / 85.9 (45.3) |
| 1440, sides L / R SOFT, LUMP | 71.5, 330 / 72.4, 227 | 66.4, 453 / 58.8, 227 | 63.7, 453 / 64.1, 453 |
| 1440, foot HALF mean (sd), SOFT | 96.3 (31.6), 92.3 | 93.6 (56.3), 51.5 | 112.2 (30.2), 58.1 |
| 1440, first screen (rows 0 to 900), pixels over 8 / max | 0 | 287806 / 255 | 129813 / 229 (the sides, below) |
| 390, first screen (rows 0 to 844), pixels over 8 / max | 0 | 15610 / 239 | 1 / 9 at store 2; 68 / 14 at store 4 |
| 390, foot HALF mean (sd), OUTER | 116.2 (6.0), 96.1 | 77.0 (33.3), 42.1 | 77.2 (29.8), 47.8 |
| bytes, both sets (a visitor loads one) | the SVGs in the stylesheet | 48262 (store 4) | 44696 (store 4); 124777 (store 2) |

THE TOLERANCE STATED: where C2' as tuned matches, it matches within 20 of 255 at store 4 (within 11 at store 2): the PHONE'S FIRST
SCREEN WHOLE (its sides lie beyond the screen) and the DESK'S HEAD BAND AND TOP CORNERS. Elsewhere it matches in KIND, within
today's own spread between its sides: HALF within 15 px of today's mean of its sides, its sd 30 to 45 (today 31 to 36), SOFT 58
to 64 (today 72 to 92: about a fifth sharper), the bites' spread 79 to 125 (today 97 to 115). THE PICTURES (store 2): `pictures-
tuned/`, pushed alone at e32e06f8; the short paper is the same plant with the paper's height set to 560 px, both sides.

WHAT CANNOT BE MATCHED, PLAINLY. (1) THE DESK'S SIDES BELOW THE HEAD: today's sides are today's noise at the box's own height;
an image fitting any box must repeat, and `round` squeezes the tile to a whole number of repeats (on /terms 1024 to 906 px), so
the side's lumps start at today's places and drift from them down the first screen. Today's exact sides at the desk would need
`repeat` from the head (exact first tile) and a seam where the last tile is cut at the foot corners, or an image per page height.
(2) THE REPEAT down a long side, every 1024 px (squeezed). (3) THE FOOT: today's foot is today's noise at the page's own height,
known only at run time; the tuned foot is today's noise at the head's rows, the same kind, other places. (4) A SHORT BOX: under
about 1.5 tiles between its bands the side tile is squeezed hard (the 560 px picture: one tile of 248 px a side), so its lumps are
squatter than today's. (5) Other phone widths and other desks: the head band is exact at the box width it was drawn for (the sheet
plus the bands at the desk; 390 plus the bands on the phone) and stretched at others.

### WHAT UNITS A AND B CHANGE FOR THE PROPOSAL (findings for unit E; the proposal itself is not yet amended)

(1) A SECOND PART, FROM UNIT A: THE VEIL'S GRADIENT INTERPOLATED IN SRGB. In `src/styles/siteWash.css`, the painted wrapper's
`background-image`: `linear-gradient(in srgb, color-mix(...), color-mix(...))`, one word, the same two stops; its guarantee: the
steady scroll on Advanced at 1440 shows no real difference from the base (unit A, sitting 2), no pixel changes (the two stops are
one colour; to be shown by picture). A red-first case a builder can write (structural, no timing): every gradient in the sheet
whose stops are `color-mix()` names its interpolation `in srgb`. The layer hint (`will-change: transform`) stays. C2' still
answers the jump and the start of a pass; unit A did not measure C2' at a steady scroll. NOT YET MEASURED: whether the veil
carries the same share on /terms, Pricing and the Guide at a steady scroll (they wear the same veil).
(2) C2' AS TUNED replaces C2' as planted: `scripts/generate-wash-outlines.mjs` would draw TODAY'S noise in Node (the reference
feTurbulence, unstitched, at the box's own coordinates: the sheet plus the bands at the desk, 390 plus the bands on the phone),
the side tile wrapped by the 256-row blend, store 4: 44.7 KB both sets on /terms. The geometry and the stylesheet are C2''s.
(3) Optional, beyond the guarantee: the painting and the veil on one fixed layer of their own (1.3 ms a frame on Advanced).

NOT MEASURABLE HERE: WebKit and Firefox (the network policy refuses their downloads; PAPER COST 1's unit 2 says how a builder
elsewhere takes them).

## CLOSE (PAPER COST 2)

`PAPER COST 2 STOP unit C`: units A and B are done and pushed; this seat's context will not carry units C and D (each needs fresh
builds and several sittings), so by the chair's rule they are not started. LEFT OPEN BY NAME:
- UNIT C, THE GUIDE: as PAPER COST 1's close says (add `guide: 666` to `SHEET` in `tools/c2tmake.mjs`, which already has it, and
  in `tools/c2pmake.mjs`; give the tools the wash name apart from the route), at 390 and 1440: the jump, the start of a pass,
  whole-run drops, for today, mask off, C2' as tuned; and the veil in srgb at a steady scroll.
- UNIT D: C2' as tuned WITH the veil in srgb, on Pricing, /terms and Advanced: the jump and the start of a pass (three takes,
  `tools/runRows.sh` with variant `c2t`) and the steady scroll (the rule of ten, `scrollPasses.mjs` with `--css`, read by
  `tools/readTen.mjs`); the plant for Advanced needs `create` in `SHEET` (1040) and its images built into the Create build.
- UNIT E: the proposal amended in STATE from the findings above and units C and D.
- A picture of the veil in srgb beside today (expected identical).
Scratch, never pushed: `/home/user/scratch/{ctip,cbase,ghead}` worktrees, builds `pb`, `pt`, `build-terms`.

### THE CHAIR'S REORDER (queued 03:17 UTC, reached this seat at 03:20 UTC, after this seat's close was pushed at 6efd7cf9)

The owner's law of the paper (tonight): "keep the organic shape and outline (no straight lines ever), an organic fade from the
background picture", as much of the painting shown as possible, the original colour. So a cure that leaves today's edge exactly
as it is beats any that redraws it; a drawn-ahead edge that reads straighter or softer is refused. UNIT B WAITS (its pictures
at e32e06f8 were pushed before the reorder reached this seat; they stand as a record, not as a proposal). LEFT OPEN BY NAME for
a successor, in the chair's order: the veil `in srgb` (mask on) against each place's own base, ten runs turn about, both lists:
(1) the Compendium's hub at 1440; (2) Pricing at 1440, the jump and START's dropped frames; (3) /terms at 390 and the Guide at
390. The proof that no pixel changes: a picture difference of the veiled painting and the paper's edge at 1440 and 390 on two
paintings. One table: where the veil's form alone clears the finding with the mask on; where not, the mask's share, and only
there the drawn-ahead edge tuned until a pair of pictures cannot be told from today's. If the veil clears all, unit E is that
one change with its proofs. The fallback (painting and veil on one fixed composited layer, 1.335 ms a frame): its pixel
difference and its memory. Tools ready: `tools/readTen.mjs`; the Create lane's `scrollPasses.mjs --css` for the plant;
`tools/runRows.sh` for the jump and START. This seat's context does not carry it: STOP stands.

## PAPER COST 3

`git rev-parse HEAD` at the seat's start: 196703c5aad45490df9b8b334dbebd8daf0d682e (the checkout stood at 230f85e5 and was
fast-forwarded to the lane's tip; 2026-12-09 03:2x UTC by `date -u`). The successor of PAPER COST 2 on the same branch, the same
rule: no product file changed, only this folder pushed. Records: `out3/`. A CORRECTION: unit B's heading carried times later than
its own push; it is now set from the commits' own times (`git log --format=%cI`: 03:13 to 03:20 UTC).

HOW THIS SEAT BUILDS. The predecessors' scratch was gone with their container. Worktrees (detached, `node_modules` linked; one
`package-lock.json` across all, never pushed) under `/home/user/scratch/`: `terms` = this tree (230f85e5's product), `termsb` =
0e723c73^ (the tree before the wash existed: /terms's own base; /terms already wears the wash at every lane's base), `pri` = the
Pricing lane's tip 8e7e6dc1 and `prib` its base e014024de (its STATE: "it has NO paper"), `cmp` = the Compendium lane's tip
e91b7e43 and `cmpb` its base be48e037e (its unit 0), `gui` = the Guide lane's tip a0b968cc and `guib` its old Guide 25593112d
(its frameTrace table), `ctool` = the Create lane's tip 84b44cc8 (the tools' tree). Every build by `rebuild-guard/tools/
proofPages.mjs build --tree <t> --work /home/user/scratch/w-<t>` from `ctool`, one at a time.

NOT MEASURABLE HERE: WebKit and Firefox (the network policy blocks their downloads).

### UNIT 1: THE VEIL'S FORM, PIXEL BY PIXEL (2026-12-09 03:33 to 03:34 UTC)

HOW. `tools/veilDiff.mjs` (new): the page at rest as a visitor sees it (painting, veil, paper, edge, text; nothing hidden),
1 device pixel, the external requests aborted, served by `tools/serve.mjs` (`w-terms/e2e` on :4181, `w-pri/e2e` on :4182). Three
takes: TODAY, TODAY AGAIN (a second load: the page's own noise), SRGB (one sheet: the painted wrapper's `background-image`
restated as `linear-gradient(in srgb, <the same two stops>), var(--page-bg, none)`; the plant `srgb` in `tools/plants.mjs`).
Each is the first screen and the whole page; every pixel against TODAY's. Raw: `out3/unit1-veil.jsonl`.

| page, width | today again: first screen / whole | SRGB first screen: differ, max | SRGB whole page: differ, max |
|---|---|---|---|
| /terms 1440 | 0 / 0 | 11,143 of 1,296,000, max 1 | 11,742 of 5,906,880, max 1 |
| /terms 390 | 0 / 0 | 578 of 329,160, max 1 | 1,529 of 2,129,010, max 1 |
| Pricing 1440 | 0 / 214,296 over 8 (load noise below the first screen) | 5,358, max 1 | not readable (the noise) |
| Pricing 390 | 0 / 0 | 602, max 1 | 1,334 of 2,368,860, max 1 |

THE FINDING: NOT ZERO. The veil `in srgb` differs from today in up to 0.9% of the first screen's pixels, by ONE level of 255,
every one of them UPWARD (srgb a hair lighter; blue in about half, red and green in about a quarter each), scattered as single
dots over the veiled painting; none in the paper's opaque middle, none in the text, none over 8 anywhere. READ (inferred, not
from the browser's source): today's gradient of two equal `color-mix()` stops interpolates in Oklab, and the round trip rounds
the veil's colour a step darker in places; `in srgb` lays the stop's own colour. Sent to the chair at once (a changed look is
the owner's to see). THE PICTURES: `pictures-veil/<page>-<width>-today-screen.png` beside `-srgb-screen.png`, and
`-diffmap.png` (the page in grey, each differing pixel red).

### UNIT 2: THE VEIL IN SRGB WITH THE MASK LEFT ON, EACH PLACE AGAINST ITS OWN BASE

HOW. The Create lane's `site-pages/create/tools/scrollPasses.mjs` (84b44cc8), unchanged, run from `ctool`: the proof tool's page
list and `openPage`, the processor slowed four times, 30 px a frame, three passes a run, ten runs, every set turn about in each
run, one sitting a place. Sets: `base` (the place's own base build), `tip` (the lane's tip build), `srgb` (the tip with ONE
`--css` plant: the painted wrapper's `background-image` restated `linear-gradient(in srgb, <the same two stops>), var(--page-bg,
none) !important`), `mo` (the tip with `.page-wash main#main-content::before{-webkit-mask:none !important;mask:none !important}`).
Read by `tools/readTen.mjs` (raster ms a frame): REAL when the mean is above the base's by more than twice the SE of the
difference; the paired differences beside it. No push hook ran during any sitting (the sittings wait on a flag between them).
Raw: `out3/unit2-<place>.jsonl`.

#### (a) THE COMPENDIUM AT 1440 (2026-12-09 03:41:53 to 03:55:01 UTC; base be48e037e, tip e91b7e43)

The hub (`compendium`) is short (base 1.16 screens, tip 1.38: 18 and 39 frames a run), so the Compendium's own long page where its
seat's finding stands, `compendium-operations` (7,168 px; its seat's unit 0), was sat beside it in the same sitting. THE
REFERENCE BESIDE ITSELF (`base2`, the same build, on the hub): -0.468, SE 0.304, no real difference; paired 3/10 above.

**compendium@1440**
| set | the runs, rasterMsPerFrame | mean (sd) | diff, SE | verdict | paired: mean diff, SE, runs above |
|---|---|---|---|---|---|
| base | 16.151 13.881 14.326 13.911 13.767 14.011 13.589 14.078 13.865 14.293 | 14.187 (0.726) |  | reference |  |
| base2 | 13.504 13.214 13.890 13.341 14.248 14.867 13.518 12.800 14.441 13.368 | 13.719 (0.633) | -0.468, 0.304 | no real difference | -0.468, 0.326, 3/10 |
| tip | 13.623 14.068 14.205 14.785 15.100 12.744 14.075 13.894 14.007 14.596 | 14.110 (0.654) | -0.077, 0.309 | no real difference | -0.078, 0.348, 6/10 |
| srgb | 12.372 11.658 10.722 10.124 10.905 10.955 10.556 10.549 10.116 10.971 | 10.893 (0.686) | -3.294, 0.316 | below (real) | -3.294, 0.160, 0/10 |
| mo | 15.089 13.874 13.643 14.061 13.777 13.310 14.312 14.676 13.197 15.241 | 14.118 (0.704) | -0.069, 0.320 | no real difference | -0.069, 0.218, 5/10 |
**compendium-operations@1440**
| set | the runs, rasterMsPerFrame | mean (sd) | diff, SE | verdict | paired: mean diff, SE, runs above |
|---|---|---|---|---|---|
| base | 13.777 13.757 13.208 13.670 12.862 12.559 13.218 13.297 13.652 13.769 | 13.377 (0.423) |  | reference |  |
| tip | 17.381 17.008 17.407 17.576 17.024 16.504 17.275 17.002 17.573 17.954 | 17.270 (0.404) | +3.894, 0.185 | REAL | +3.894, 0.095, 10/10 |
| srgb | 13.374 13.395 13.596 13.660 13.072 13.597 13.677 13.492 14.151 14.530 | 13.654 (0.413) | +0.277, 0.187 | no real difference | +0.278, 0.144, 7/10 |
| mo | 12.946 13.302 13.163 13.470 12.982 12.984 13.533 12.892 13.945 14.512 | 13.373 (0.519) | -0.004, 0.212 | no real difference | -0.004, 0.150, 5/10 |

READ. ON THE HUB THERE IS NO FINDING TO CLEAR: the tip stands at its base (-0.077, SE 0.309) with the mask on and the veil as it is;
the veil in srgb sits below the base (-3.294, real). ON OPERATIONS THE FINDING IS REPRODUCED (+3.894, SE 0.185, 10/10) AND THE
VEIL'S FORM ALONE CLEARS IT (+0.277, SE 0.187: no real difference; paired +0.278, SE 0.144, 7/10, under this container's order
effect of about 0.8 ms); the mask off also clears it (-0.004). WHY BOTH (inferred, not read in the browser's source): the cost is
an AREA times a PRICE. The fixed painting under the veil is rastered into `#document` every scroll frame; with the mask on the
paper's layer is not opaque, so every tile of the page under it is rastered (the area is the whole screen); with the mask off the
paper's layer is opaque over its middle and the compositor's occlusion skips the tiles under it (the area shrinks to the margins).
The veil `in srgb` instead lowers the PRICE of each pixel (no Oklab gradient). Either factor removed takes the product under the
rule's sight.

#### (b) PRICING AT 1440 (2026-12-09 03:58:33 to 04:05:55 UTC; base e014024de, tip 8e7e6dc1)

| set | the runs, rasterMsPerFrame | mean (sd) | diff, SE | verdict | paired: mean diff, SE, runs above |
|---|---|---|---|---|---|
| base | 14.604 14.191 14.002 13.480 13.439 12.855 13.952 13.817 13.680 13.017 | 13.704 (0.530) |  | reference |  |
| tip | 19.325 16.634 17.202 17.196 16.788 16.725 16.394 15.939 16.112 16.456 | 16.877 (0.953) | +3.173, 0.345 | REAL | +3.173, 0.258, 10/10 |
| srgb | 14.544 14.013 12.695 12.532 13.109 12.760 12.850 12.377 12.994 12.531 | 13.040 (0.700) | -0.663, 0.277 | below (real) | -0.663, 0.162, 0/10 |
| mo | 15.249 14.339 13.844 14.256 13.566 13.945 13.646 13.398 14.015 14.236 | 14.049 (0.524) | +0.346, 0.236 | no real difference | +0.346, 0.181, 7/10 |

READ. The finding is reproduced (+3.173, SE 0.345, 10/10). THE VEIL IN SRGB ALONE, MASK ON, CLEARS IT: -0.663 against the base
(below it, real; paired 0/10 above). The mask off also clears it (+0.346, SE 0.236, no real difference).

#### (c) /TERMS AT 390 (2026-12-09 04:08:55 to 04:16:08 UTC; base 0e723c73^ (before the wash existed), tip this tree)

| set | the runs, rasterMsPerFrame | mean (sd) | diff, SE | verdict | paired: mean diff, SE, runs above |
|---|---|---|---|---|---|
| base | 3.650 3.700 4.168 3.738 3.517 3.387 3.508 3.520 3.405 3.682 | 3.627 (0.226) |  | reference |  |
| tip | 1.336 1.245 1.334 1.312 1.239 1.288 1.308 1.308 1.267 1.363 | 1.300 (0.040) | -2.327, 0.073 | below (real) | -2.327, 0.067, 0/10 |
| srgb | 1.205 1.273 1.447 1.280 1.238 1.319 1.235 1.237 1.243 1.348 | 1.283 (0.072) | -2.345, 0.075 | below (real) | -2.345, 0.057, 0/10 |
| mo | 0.162 0.151 0.153 0.146 0.140 0.154 0.155 0.158 0.151 0.162 | 0.153 (0.007) | -3.474, 0.071 | below (real) | -3.474, 0.071, 0/10 |

READ. AT 390 THERE IS NO STEADY-SCROLL FINDING TO CLEAR: the tip with its wash rasters LESS than its unwashed base (1.300 against
3.627 ms a frame, 0/10 runs above); the veil in srgb is the tip's equal (1.283); the mask off lowers it further (0.153). (The
phone's mask still has a price, about 1.1 ms a frame here, but it stands under the base's own cost.)

#### (d) THE GUIDE AT 390 (2026-12-09 04:29:21 to 04:46:49 UTC; base the old Guide 25593112d, tip a0b968cc; 17.6 screens)

The Create lane's `scrollPasses.mjs` (the same tool as (a) to (c), so the four places read alike), not the Guide lane's `frameTrace.mjs` (one target a call, no turn about in one sitting). A first sitting was cut at 14 of 40 measures by this container's 30-minute limit on a background job (04:19 to 04:29; kept in scratch, not read); the sitting below is whole.

**raster ms a frame**
| set | the runs, rasterMsPerFrame | mean (sd) | diff, SE | verdict | paired: mean diff, SE, runs above |
|---|---|---|---|---|---|
| base | 4.648 4.838 4.805 4.660 4.593 4.832 4.897 4.402 4.683 4.688 | 4.705 (0.146) |  | reference |  |
| tip | 1.829 1.928 1.918 1.895 1.870 1.923 1.891 1.929 2.021 2.033 | 1.924 (0.063) | -2.781, 0.050 | below (real) | -2.781, 0.050, 0/10 |
| srgb | 1.858 1.886 1.924 1.836 1.852 1.834 1.896 1.920 1.908 1.955 | 1.887 (0.041) | -2.818, 0.048 | below (real) | -2.818, 0.049, 0/10 |
| mo | 0.192 0.186 0.181 0.195 0.189 0.178 0.183 0.187 0.187 0.192 | 0.187 (0.005) | -4.518, 0.046 | below (real) | -4.518, 0.047, 0/10 |

**dropped frames, the whole run (of about 1,425 at the tip, 945 at the base)**
| base | 0.000 1.000 2.000 0.000 0.000 1.000 3.000 1.000 1.000 1.000 | 1.000 (0.943) |  | reference |  |
| tip | 1.000 2.000 3.000 2.000 3.000 2.000 4.000 3.000 5.000 4.000 | 2.900 (1.197) | +1.900, 0.482 | REAL | +1.900, 0.348, 10/10 |
| srgb | 3.000 2.000 5.000 4.000 2.000 2.000 3.000 5.000 3.000 5.000 | 3.400 (1.265) | +2.400, 0.499 | REAL | +2.400, 0.452, 9/10 |
| mo | 0.000 0.000 1.000 1.000 0.000 0.000 0.000 0.000 0.000 0.000 | 0.200 (0.422) | -0.800, 0.327 | below (real) | -0.800, 0.327, 1/10 |

**dropped at START (the first four frames of each of the three passes, 12 a run), and in the REST**
| set | START: runs | mean (sd) | diff, SE | verdict | REST: mean (sd) | diff, SE | verdict |
|---|---|---|---|---|---|---|---|
| base | 0.000 0.000 1.000 0.000 0.000 0.000 2.000 1.000 0.000 0.000 | 0.400 (0.699) |  | reference | 0.600 (0.516) |  | reference |
| tip | 0.000 1.000 1.000 2.000 1.000 1.000 3.000 2.000 3.000 3.000 | 1.700 (1.059) | +1.300, 0.401 | REAL | 1.200 (0.632) | +0.600, 0.258 | REAL |
| srgb | 2.000 1.000 2.000 2.000 1.000 0.000 2.000 3.000 1.000 2.000 | 1.600 (0.843) | +1.200, 0.346 | REAL | 1.800 (0.789) | +1.200, 0.298 | REAL |
| mo | 0.000 0.000 1.000 1.000 0.000 0.000 0.000 0.000 0.000 0.000 | 0.200 (0.422) | -0.200, 0.258 | no real difference | 0.000 (0.000) | -0.600, 0.163 | below (real) |

READ. THE RASTER A FRAME HAS NO FINDING (the tip 1.924 under the base's 4.705; srgb 1.887). THE FINDING ON THE GUIDE AT 390 IS
DROPPED FRAMES, AND IT IS THE MASK'S, NOT THE VEIL'S: at START the tip drops 1.7 of 12 against the base's 0.4 (REAL), the veil in
srgb 1.6 (REAL, unchanged), the mask off 0.2 (cleared); over the whole run 2.9 / 3.4 against 1.0 (REAL), the mask off 0.2. The veil's
form does nothing here: on the phone the fixed painting is not the cost (inferred: the mask's filter, rastered as the long paper's tiles come in, is).

#### (e) THE JUMP AND THE START AT 1440, PRICING AND /TERMS (2026-12-09 04:46:49 to 04:54:04 UTC)

`tools/runRows.sh` as PAPER COST 1 ran it (three takes of `jumpLayers.mjs`, one `scrollCostByPass.mjs --runs 3`, throttle 4), the
tips (`w-terms`, `w-pri`) with the plants today, srgb, maskoff, maskoff+srgb; then the bases (`w-termsb`, `w-prib`) unplanted,
labelled `base`. Raw `out3/unit2-jump.jsonl`; the table by `tools/table.mjs`:

| variant | page | width | JUMP ms (3 takes) | PAPER raster ms | START dropped / frames | worst start ms | ALL dropped / frames |
|---|---|---|---|---|---|---|---|
| today | /terms | 1440 | 58 65.7 94.2 | 124.9 133.2 174.7 | 3 / 36 | 33.4 | 6 / 972 |
| today | /pricing | 1440 | 82.7 115.3 99 | 163.1 192.7 198.4 | 14 / 36 | 75.1 | 22 / 1323 |
| srgb | /terms | 1440 | 95.8 77.2 70.4 | 175.4 142.4 155.1 | 1 / 36 | 33.3 | 1 / 972 |
| srgb | /pricing | 1440 | 82.7 82.4 115.3 | 173.1 168.9 229.8 | 15 / 36 | 74.9 | 20 / 1323 |
| maskoff | /terms | 1440 | 17.8 32.1 31.1 | - - - | 3 / 36 | 33.4 | 4 / 972 |
| maskoff | /pricing | 1440 | 32 33.1 32.4 | - - - | 3 / 36 | 33.4 | 4 / 1323 |
| maskoff+srgb | /terms | 1440 | 19.8 24.4 25.6 | - - - | 2 / 36 | 33.4 | 2 / 972 |
| maskoff+srgb | /pricing | 1440 | 31.9 32.4 32.5 | - - - | 8 / 36 | 33.4 | 12 / 1323 |
| base | /terms | 1440 | 18.3 19.3 28.7 | - - - | 2 / 36 | 33.3 | 2 / 450 |
| base | /pricing | 1440 | 32.6 49.5 32.3 | - - - | 3 / 36 | 33.4 | 6 / 810 |

READ. THE VEIL'S FORM DOES NOT TOUCH THE JUMP OR THE START: srgb's jump 70 to 115 ms is today's 58 to 115; its paper layer is
rastered 142 to 230 ms in the jump's window as today's 125 to 198. THE MASK'S SHARE REMAINS, as the chair expected, measured: the
jump with the mask off is the base's (/terms 18 to 32 against 18 to 29; Pricing 32 to 33 against 32 to 50), so the mask holds
about 50 ms of /terms's jump and 50 to 80 ms of Pricing's. THE START: on Pricing the mask's (today 14 of 36 dropped, srgb 15, the
mask off 3, the base 3; with both off 8, one sitting of three runs, not read further); on /terms at 1440 there is no start finding
(today 3 of 36 against the base's 2).

## UNIT 3: ONE TABLE (sent to the chair at once)

| place, reading | today vs its base | veil in srgb alone | mask off | verdict |
|---|---|---|---|---|
| Advanced 1440, steady (PAPER COST 2 unit A) | +3.92 REAL | +0.32, SE 0.27 | +3.71 REAL (alone) | CLEARED by srgb |
| Compendium operations 1440, steady | +3.89 REAL | +0.28, SE 0.19 | -0.00 | CLEARED by srgb (or mask off) |
| Compendium hub 1440, steady | -0.08 | -3.29 | -0.07 | no finding |
| Pricing 1440, steady | +3.17 REAL | -0.66 (below) | +0.35 | CLEARED by srgb (or mask off) |
| Pricing 1440, jump (ms, 3 takes) | 83 to 115 (base 32 to 50) | 82 to 115 | 32 to 33 | MASK'S SHARE about 50 to 80 ms |
| Pricing 1440, start (dropped of 36) | 14 (base 3) | 15 | 3 | MASK'S SHARE 11 of 36 |
| /terms 1440, jump | 58 to 94 (base 18 to 29) | 70 to 96 | 18 to 32 | MASK'S SHARE about 50 ms |
| /terms 1440, start | 3 (base 2) | 1 | 3 | no finding |
| /terms 390, steady | 1.30 (base 3.63) | 1.28 | 0.15 | no finding |
| Guide 390, steady raster | 1.92 (base 4.71) | 1.89 | 0.19 | no finding |
| Guide 390, start (dropped of 12, ten runs) | 1.7 REAL (base 0.4) | 1.6 REAL | 0.2 | MASK'S SHARE +1.3 |
| Guide 390, whole run (dropped) | 2.9 REAL (base 1.0) | 3.4 REAL | 0.2 | MASK'S SHARE |

So: THE STEADY SCROLL IS THE VEIL'S AND `in srgb` CLEARS IT EVERYWHERE IT IS FOUND; THE JUMP, THE START AND THE PHONE'S DROPS ARE
THE MASK'S AND THE VEIL'S FORM DOES NOT TOUCH THEM. Unit 4 (the edge made today's) is owed exactly there.

## UNIT 5 (IN PART): THE PROPOSAL, AMENDED: CHANGE ONE, THE VEIL IN SRGB (buildable alone)

WHAT A BUILDER BUILDS. In `src/styles/siteWash.css`, part 1 (THE VEIL), the painted wrapper's `background-image`: one keyword,
`linear-gradient(in srgb, color-mix(in srgb, var(--sem-page-bg) calc(var(--wash-veil) * 100%), transparent), <the same stop>),
var(--page-bg, none)`. Nothing else: the paper, its mask, its layer hint (`will-change: transform`, which MUST stay: without it
174 ms a frame, PAPER COST 2 unit A), the colour, the print rule, the outlines are untouched.

ITS GUARANTEE, measured (units A and 2): the steady scroll at 1440 with the mask left on shows no real difference from its base
on every page where a finding stood: Advanced +0.32 (SE 0.27), the Compendium's operations +0.28 (SE 0.19), Pricing -0.66 (below).
Where no steady finding stood (the Compendium's hub, /terms at 390, the Guide at 390) it is the tip's equal. IT DOES NOT ANSWER the
jump, the start of a pass at the desk, or the phone's dropped frames (unit 3): those are the mask's, change two's.

THE RED-FIRST CASE (no timing): in `tests/design/siteGrammarSheet.test.js`, the block `src/styles/siteWash.css: the wash, keyed
on the painted wrapper's class` (line 209), one `it`: every `linear-gradient(` in `siteWash.css` whose stops hold `color-mix(`
opens with `in srgb`. Red on today's sheet (the veil's gradient names no interpolation), green after the one keyword.

THE FILES: `src/styles/siteWash.css`, `tests/design/siteGrammarSheet.test.js`. THE BYTES, old beside new (the built
`siteWash-*.css` of /terms's build, measured): 1,972 / 1,980 raw, gzip 679 / 679, brotli 569 / 570.

WHAT THE OWNER WOULD SEE, in a person's words: nothing that a screen can show as a change of look. The veil over the painting is
the same colour; on the first screen of a desk about one dot in a hundred over the painting (none on the paper, none in the text)
is lighter by the smallest step a screen has (1 of 255), because the browser no longer rounds the veil through a second colour
space. The pairs and a map of every changed dot: `pictures-veil/` (unit 1). It is his to look at and to strike.

WHAT IS HIS TO SIGN: no pin moves (the outlines are untouched, so `tests/build/washOutlines.test.js`'s sample sha256 stands). NOT
CHECKED: whether a pixel golden covering a washed page compares at zero tolerance (it would move by 1 of 255 over the painting);
a builder runs the page pictures by name before and after; re-recording a golden is the owner's word, never the builder's.

WHAT STAYS UNMEASURED: WebKit and Firefox; the Guide at 1440 at a steady scroll; any page not named in unit 3.

CHANGE TWO (the mask's share at the jump, the start and the phone's drops): NOT PROPOSED BY THIS SEAT. Unit 4 (the edge drawn ahead
made today's on every box) was not started: this seat's context will not carry it. The refused C2' as tuned and PAPER COST 2's
findings stand as its starting record.

THE FALLBACK (the painting and the veil on one fixed composited layer, PAPER COST 2 unit A, 1.335 ms a frame on Advanced): its
pixel difference NOT MEASURED; its memory NOT MEASURED (inferred only: one more layer the size of the screen, 1440 x 900 x 4 bytes
= 5.2 MB at one device pixel, about 20.7 MB at two).

## CLOSE (PAPER COST 3)

`PAPER COST 3 STOP unit 4`: units 1, 2 and 3 are done and pushed, and unit 5's part that is the veil's one change is written above;
by the chair's word that is a right close. LEFT OPEN BY NAME:
- UNIT 4, THE EDGE MADE TODAY'S, owed only where the mask's share remains (unit 3): the jump on Pricing and /terms at 1440, the start
  on Pricing at 1440, the Guide's drops at 390. The form that is today's on every box (a side never scaled or squeezed, a period of
  4096 px or none, SOFT within a twentieth of today's on each side, head and foot, the four corners, the widths 666, 1040, 572 and
  the phone's), its pictures pushed alone, then its cost with the veil in srgb on.
- UNIT 5, CHANGE TWO (from unit 4), and the fallback's pixel difference and memory.
- A paired note: unit 2(e)'s START with both the mask and the veil off on Pricing read 8 of 36 in one sitting of three runs; not
  read further.
Scratch, never pushed: `/home/user/scratch/` (the nine worktrees, `w-*` builds, `unit2-guide-cut.jsonl`).

### THE RESUME PLAN (for a successor starting alone; the chair's stop of 04:57 UTC, no measure started after it)

MEASURES TAKEN: every one above, with its trees and figures (units 1, 2(a) to 2(e), 3). MEASURES NOT TAKEN: unit 4 whole; the
fallback's pixels and memory; the Guide at 1440; the jump and start on the Guide and the Compendium; WebKit and Firefox.
THE PROPOSAL: change one WRITTEN (unit 5 above); change two NOT WRITTEN.
TO RESUME: (1) a fresh container has none of this seat's scratch: `npm ci`, then the worktrees and builds as "HOW THIS SEAT BUILDS"
says (each `proofPages.mjs build` about 1.5 minutes, one at a time; a background job here is cut at 30 minutes unless given
`timeout` up to two hours). (2) Unit 4 starts from PAPER COST 2's `tools/c2tmake.mjs` (C2' as tuned) and its WHAT CANNOT BE
MATCHED: the open question is a side that is never squeezed (`repeat`, not `round`, from the head, with the foot band laid over
the cut) and a period of at least 4096 px; measure its edge with `tools/edgeStats.mjs` and `tools/maskDiff.mjs` against today on
a long and a short (`+short`) box at 1440 and 390 before any cost; push its pictures alone. (3) Its cost: `tools/runRows.sh
<out> c2t+srgb,today,maskoff terms,pricing 1440` (serve tips on :4181/:4182) and the Guide at 390 by the Create lane's
`scrollPasses.mjs` with `--css` (the plant from `tools/plants.mjs`), ten runs turn about, read by `tools/readTen.mjs` with
`--field headDropped` as well as raster; never a push hook during a sitting.
