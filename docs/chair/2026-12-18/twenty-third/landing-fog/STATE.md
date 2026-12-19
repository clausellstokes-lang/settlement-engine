# LANDING FOG 1, STATE (lane `lane/landing-fog-2026-12-19`)

Seated 00:57 UTC on 2026-12-19 by the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy); start file
`docs/chair/2026-12-18/twenty-third/prompts/START-LANDING-FOG-1.txt` on the chair's record (sha256 matched). Branch made
at `3dec08d4758393696e4a9768750d8d9b81c29c67` (the twelfth merge). Look work on the fast track. Updated 01:12 UTC.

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

## CASES (red first, plants)

None yet: (F4).

## RE-AIMED CASES, OLD BESIDE NEW

None yet: the two tail pins (`tests/ui/homeLanding.test.jsx` "cream stops fade their empty tails...",
`e2e/visual-polish.spec.js` (c)) are re-aimed with (F2).

## CHOICES MADE, FOR STRIKING

1. The slide runs on the browser's own scroll-driven timeline, no script: Chrome and Edge 115 and after, Safari 26; every
   other browser shows the still edge.

## FOR THE OWNER'S SIGNING

None yet.

## SIGNED BY THE SEAT (N-96)

None yet.

## FOR THE MERGER

- `src/styles/wash/wash-home.css` is generated: on a conflict, run `node scripts/generate-wash-outlines.mjs` on the
  merged tree, never merge it by hand.

## RESUME PLAN

1. Read COMMON (twentieth, with the twenty-first, twenty-second and twenty-third beside it), the start file, Z-11 and
   any later Z entry naming LANDING FOG, then this file.
2. STOPPED AT 01:12 UTC, waiting for the chair's word: the combined copy's tip `ad37110a916b` (the thirteenth merge's
   first batch, pushed) does NOT merge clean into this lane: `scripts/generate-wash-outlines.mjs` conflicts at the end of
   SETTINGS, where this lane added the row `home-fog` and FORGING 1 (`8968df646`) added the row `forging`. Purely
   additive: both rows kept, in either order, then the generator run and `--check` would resolve it. The merge was
   aborted; nothing of it is on the lane. Proceed only on the chair's word.
3. Done: (F0), (F1). Next: (F2) the still edge in `src/styles/siteLate.css` and the scenes' wrappers in
   `src/components/home/LandingBelowFold.jsx` (BEFORE the first change to either, read the combined copy's tip by name
   and take the thirteenth merge's first batch by a plain merge if its STATE says it is pushed); then (F3) the slide,
   (F4) the cases, (F5) the pictures.
