# LANDING FOG 1, STATE (lane `lane/landing-fog-2026-12-19`)

Seated 00:57 UTC on 2026-12-19 by the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy); start file
`docs/chair/2026-12-18/twenty-third/prompts/START-LANDING-FOG-1.txt` on the chair's record (sha256 matched). Branch made
at `3dec08d4758393696e4a9768750d8d9b81c29c67` (the twelfth merge). Look work on the fast track. Updated 02:03 UTC.

## WHAT IS BUILT

- (F0) THE MEASURE: sent to the chair by message at about 01:02 UTC (1440 by 900, built site). Its figures:
  - Straight edges: the first screen's foot (HomeLanding.jsx, not this lane's); each cream scene's head (flat veil,
    `.sf-landing-scene-cream`, 0.9) and its tail (`creamTailFade`, a straight mask over 84 px); the voice's hairline at
    its head; the dark scene's head (`.sf-landing-scene-dark`); its foot meets the sticky footer (124 px) with no film
    between.
  - Boxes (document top + height): forge 1746 + 845.6, voice 4391.6 + 623.2, realm 5914.8 + 1189.1, commons 8003.9 +
    769.7, closer 9673.6 + 544.3; legs 0 to 5 at 846, 2591.6, 3491.6, 5014.8, 7103.9, 8773.6, each 900 tall. Words in
    every scene from 88 px below its top to at least 116 px above its foot.
  - Weights on the base: the lazy chunk 26,751 B (8,090 gzipped); its sheet (wash-home) 11,260 (1,076); siteLate 6,171
    (1,891).
- (F1) THE OUTLINES: a new kind in `scripts/generate-wash-outlines.mjs`, the row `home-fog` of SETTINGS, written into
  Home's file (`of: 'home'`) as `--fog-<scene>-<edge>` (the bank) and `--fog-<scene>-<edge>-wisp` (the wisps), seeded
  by `home:fog:<scene>:<edge>:<layer>`; head and foot for the four cream scenes, head (bank and wisps) and `under` (the
  bank inside the dark scene's top) for the closer. 19 images. `--check` passes; `tests/build/washOutlines.test.js`
  green (58). wash-home.css: 11,260 B to 53,094 B raw (1,076 to 2,466 gzipped as a file); it rides the lazy chunk only.

- THE MERGE: the combined copy's tip `ad37110a916b` (the thirteenth merge's first batch) taken by a plain merge at
  `ccd22cf24`, by the chair's word of 01:20 UTC: at the end of SETTINGS both rows stand, `forging` first, `home-fog`
  after; the generated sheets written by the generator on the merged tree (only wash-home.css differs from the tip);
  `--check` passes; washOutlines green (63). THE BASE FOR 'OLD' IN EVERY PICTURE AND RED FIRST IS `ad37110a916b`.
- (F2) THE STILL EDGE, in `src/styles/siteLate.css` (THE LANDING'S FOG, at its end) and the scenes' wrappers in
  `LandingBelowFold.jsx`:
  - each cream scene lays no ground of its own; its veil (the same tone, 0.9) is its BANK, `::before`, painted past the
    box: flat from 24 px above the box's top (`--fog-slack`) to 24 px below the tail's top (60 px below the sheet), and
    beyond both a band of 15vh (`--fog-bank`) thinning to nothing through the scene's own outline; its WISPS, `::after`,
    the same tone at 0.6, in a band of 21vh (`--fog-wisp`) out from each edge, thinning away over the band's inner 45%;
  - the dark scene: an opaque bank of the scrim's dark (rgb 20 14 5) across its head, 48 px flat (twice the slack), its
    head band of 15vh thinning up into the film, its under band of 180 px (`--fog-under`) thinning down into the scene's
    picture (under the light words it only darkens, so their contrast can only rise); its wisps above at 0.66. At any
    strength under full the film above and the picture below differ and draw a line (tried at 0.9: a line);
  - nothing takes room: the layers are absolutely placed; `position: relative` and `isolation: isolate` on the scenes
    move no box; the voice's two hairlines keep their pixel, drawn transparent;
  - the sheet's paper in the tail: the fade the scene's mask gave it is carried on the paper's own mask (the chair's word
    of 01:20 UTC), so the sheet reads as before;
  - print: the scene's flat veil back, no fog.

- (F3) THE SLIDE, in `src/styles/siteLate.css` (THE SLIDE): each scene carries a view timeline (`view-timeline-name:
  --sf-fog`, block axis); its bank slides from 24 px up to 24 px down (`sf-fog-bank`) and its wisps from 60 px up to 60 px
  down (`sf-fog-wisp`) as the scene crosses the window, linear, filled both ways: the head's wisps run ahead as a scene
  arrives and the foot's trail as it leaves. No script, no timer, no second listener, no library; a transform alone,
  `will-change: transform`. Only under `@supports (animation-timeline: view())` and `@media (hover: hover) and
  (pointer: fine) and (prefers-reduced-motion: no-preference)` (the film's own condition, JourneyFilm.jsx 64 to 66);
  elsewhere the still edge. Read in Chromium at 1440 by 900: the forge's bank at scroll 900, 1296, 1800, 2400 stands at
  -24, -12.8, +1.5, +18.6 px, its wisps at -60, -31.9, +3.8, +46.4; under reduced motion `none` at every position; two
  frames of a still page a second apart equal, both ways.
  - LAYERS: the page holds ten fog layers (a bank and its wisps for each of the five scenes), each its own composited
    layer; at most four stand in the window at once (the leaving scene's foot and the arriving scene's head).
  - WHAT A SCROLL COSTS, by Chromium's own trace (headless, software raster, this container; 120 wheel steps of 60 px from
    scroll 1000, three runs each; old is `ad37110a916b` built, new this lane built): raster tasks 371 to 376 old, 606 to
    634 new with the slide, 447 new as the still edge (one run); raster time 1,597 to 1,700 ms old, 1,599 to 1,755 ms
    new with the slide, 2,357 ms new still (old still 1,362); paint 78 to 89 ms old, 99 to 122 new; frames drawn 165 to
    170 old, 175 to 176 new; frames dropped 3 to 4 old, 19 to 26 new. BY LAYER: every tile of every fog layer is rastered
    once (at most one raster per tile in each run; the extra tasks are the fog's tiles rastered once as they come in);
    no fog layer is redrawn while the page scrolls. The dropped frames are the first raster of those tiles in software;
    a desk browser rasters on its GPU. The still edge is not composited apart, so its masks are rastered with the scene
    as it comes in (the larger raster time).

- THE FIRST PAINT: built in e2e mode, old (`ad37110a916b`) against new: `index.html` 7,257 B both, its entry script
  510,261 B both, its first style sheet byte for byte equal, every other script it names byte for byte equal. The only
  bytes that differ are hashed file names inside the entry and the page (the lazy chunks' new hashes, same length).
  `tests/build/firstPaintNonJs.test.js` measures `dist/` after the full build (the hook's run); skipped by name here.

- (F5) THE PICTURES, under `pictures/` beside this file, with a README in plain words: at 1440 by 900 and at 1920 by
  1080, the forge's arrival (5) and leaving (5, the last two under the header) and the closer's arrival (5; it never
  leaves, the page ends on it), each a file of three frames: OLD taken on `ad37110a916b` built, NEW with the slide and
  NEW as the still edge, both on this lane's tip as pushed with (F4) (`09e38f13c7e1`, built), scroll positions under
  each; and a recording of one slow scroll at 1440 (`1440-slow-scroll-forge-to-voice.webm`). 31 files, 12 MB. The page's
  text on both builds names neither of the two rows the start file excludes (checked).

## CASES (red first, plants)

Red first on `ad37110a916b` built (`vite build --mode e2e`, `vite preview`); each plant appended to (or swapped into) the
named file, built, the arm run, then the file restored, its sha256 shown equal. Green on this lane's tip.

- `e2e/landing-fog.spec.js` (new; the film's place painted flat grey, the scenes' content hidden, so the veil is read
  alone):
  - (a) no scene's veil ends in a straight line (the bank alone, its wisps hidden; in each column the row where the paint
    comes four fifths of the way from the grey to the scene's own; the spread across the window at least 24 px, at each
    cream head and foot and the dark head, read as the still edge). RED ON OLD: the forge's head spreads 0 px. PLANT: the
    forge's head image swapped for a straight gradient (siteLate.css): red, spread 0. sha256 of siteLate.css before and
    after `8d34d819...498d85`, equal.
  - (b) under every line of the cream scenes' words the veil stands at full strength (within 3 of 0.9 cream over the
    grey), the slide running, at five positions (each scene's top under the header, and the realm's foot). A GUARD:
    green on old (the old veil was flat). PLANT: `--fog-slack: -120px`: red ("forge: the veil at full strength under a
    line at 1834"). sha256 equal (as above).
  - (c) no box moves: every scene, sheet, heading and leg box equal with the fog and with the fog taken away in the page.
    A GUARD: green on old. PLANT: the bank given `position: static` and 10 px of room: red. sha256 equal.
  - (d) on a still page nothing moves: two frames a second apart equal, with the slide placed (its control). RED ON OLD
    at its control (no slide there). PLANT: an idle animation on the voice's wisps: red at the frames' equality. sha256
    equal.
  - (e) where less motion is asked the fog stands still and stands: transform and animation `none`, the mask the
    generated image, at two positions. RED ON OLD: "the fog stands", mask `none`. PLANT: the slide's rules outside the
    media query: red at `transform`. sha256 equal.
  - (f) the phone (390 by 844) mounts none of it: the hero stands (control), no scene, no Home fog. A GUARD: green on
    old. PLANT: HomeLanding.jsx's mount gate `{!isMobile && (` swapped for `{true && (`: red at the scenes' count.
    sha256 of HomeLanding.jsx before and after `ccecd500...865185`, equal. (The case that pins the phone,
    `tests/ui/homeLanding.test.jsx`, stays green as written.)
- `tests/build/landingFog.test.js` (new, unit): Home's file is the generator's own and carries the nineteen images in
  order; each its own seed; each eased from exactly nothing to exactly full, a head's outer end up; the bank keeps the one
  profile, the wisps patchier and thinned; the late sheet gives each scene its own images. RED ON OLD: 5 of 5. PLANT: the
  bank's seed key changed in the generator: red (1 of 5). sha256 of the generator before and after `1ecd8379...22c6c2`,
  equal. Green, 5.
- Run by name on this tip: the fog spec (6) with visual-polish's tail arm and phone arm, 8 passed; landingFog,
  washOutlines, homeLanding: 116 passed.

## RE-AIMED CASES, OLD BESIDE NEW

- `tests/ui/homeLanding.test.jsx`, "cream stops fade their empty tails into the film, and the two-column track never
  exceeds its column". OLD: each cream scene's inline mask is `linear-gradient(... calc(100% - 84px), transparent)`,
  prefixed and unprefixed equal; the closer has none. NEW: each cream scene hands `--sf-tail: 84px` to its fog and
  draws no straight mask of its own (neither prefixed nor unprefixed); the closer has neither. Its other assertions
  (the 84 px padding, the scenes' order, the capped track) stand unchanged. Green (48).
- `e2e/visual-polish.spec.js` (c), "every cream stop fades its empty tail into the film, so no plain strip sits under
  the shaft". OLD: computed padding 84px and computed mask `linear-gradient(rgb(...) calc(100% - 84px), rgba(0, 0, 0,
  0))`. NEW: padding 84px; the scene's own ground transparent and no mask; its `::before` (the bank) is the veil
  `rgba(247, 240, 228, 0.9)`, masked by three layers (the head's generated image, the flat veil, the foot's generated
  image), reaching past the scene's foot, its foot band `100% 195px` at 1440 by 900 (15vh + 84 - 24: it thins from the
  tail's top). What the browser paints is measured by the new spec of (F4). Green on the built tip.

## CHOICES MADE, FOR STRIKING

1. (Stands for now, the chair's word of 01:20 UTC.) The slide runs on the browser's own scroll-driven timeline, no script: Chrome and Edge 115 and after, Safari 26; every
   other browser shows the still edge.

2. The fog's reach: the bank thins over 15vh (135 px at 900) past each end, the wisps reach 21vh (189 px); the chair's
   first figure was about a fifth of the window (180 px). By eye on the built site.
3. The voice's hairline at its head (1 px, `BORDER`) is drawn no more: it was the straight line at that scene's head.
   Its pixel stays (transparent), so no box moves. Its foot hairline was already faded to nothing by the old mask.
4. The dark scene's head: an opaque dark bank, 48 px flat, thinning 15vh up and 180 px down into the scene's picture
   (under "SET OUT" and above the heading). It darkens the top of the scene's picture.
5. The wisps' strength: 0.6 of the cream's tone at most (0.66 of the dark's).

## FOR THE OWNER'S SIGNING

None yet.

## SIGNED BY THE SEAT (N-96)

None yet.

## FOR THE MERGER

- `scripts/generate-wash-outlines.mjs`: this lane already holds the combined copy's row `forging` (merged at
  `ccd22cf24`), so its SETTINGS meets nothing when the lane is joined; `wash-home.css` is regenerated, not merged.
- `src/components/home/LandingBelowFold.jsx`, the scenes' wrappers alone: lines 194 to 202 (the comment of THE FADED
  TAIL and `creamTail`, which replaces `creamTailFade` and returns `{ '--sf-tail': '84px' }`), line 574 (`const tail =
  creamTail(isMobile);`), lines 655 to 656 (the voice's style: its two hairlines `1px solid transparent`).
- `src/styles/siteLate.css`: one block appended at the end (THE LANDING'S FOG); nothing above it changed.
- `src/styles/wash/wash-home.css` is generated: on a conflict, run `node scripts/generate-wash-outlines.mjs` on the
  merged tree, never merge it by hand.

## RESUME PLAN

1. Read COMMON (twentieth, with the twenty-first, twenty-second and twenty-third beside it), the start file, Z-11 and
   any later Z entry naming LANDING FOG, then this file.
2. Done: (F0) to (F5), and the merge of `ad37110a916b`. The lane waits for the chair's reading and the owner's strikes
   (CHOICES MADE, FOR STRIKING). Was next: (F5) the pictures, old on `ad37110a916b`, under `pictures/` beside this file.
   (F5)'s push with the pictures' paths ends the turn.
3. Browser cases in the container: a scratch config outside the tree (`testDir` the repository's `e2e`, the container's
   chromium, base URL a `vite preview` of a `vite build --mode e2e`), run with NODE_PATH at the repository's
   node_modules; never committed.
