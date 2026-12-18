# FORGING 1: STATE (lane `lane/forging-2026-12-18`)

Seated by the twenty-third chair (Z-1 point 5 (e)); start file `docs/chair/2026-12-18/twenty-third/prompts/START-FORGING-1.txt`
on the record. The build's measure is the drawing `docs/chair/2026-12-17/twenty-second/drawings/FORGING-BOX.md` (section D,
The words, The seal, THE ENDING), with Y-20 to Y-38, Y-42 and Y-43 of the twenty-second chair's file. Base: `89a60792`
(the chair's commit placing `public/brand/seal-hot-wax.png` upon the twelfth merge `3dec08d4`).

Written 16:21 UTC on 2026-12-18, brought up to date at 17:58 UTC (read from `date -u`). Pushes: 1 `8968df646`; 2 `87fda4a9c`; 3 (this one: the gloss, the round glob, F6, F7).

## WHAT IS BUILT

- (F0) The measure, sent to the chair at about 16:05 UTC; answered (Z-3 point 5): the plan by file and its six choices
  stand, with three notes, each built: (1) the frame's render kept cheap (each step is its own memoised part, re-rendered
  only while its brush moves); (2) the film's length is one named constant (`FORGING.FILM_S`) pinned by a case against
  the film's own header; (3) a case shows the screen running its whole plan when the film is expected and never starts.
- (F1) The wash, the ground, the paper and its edge, the box, the words, the title and its dots, the steps on their blots:
  `src/components/generate/PipelineReveal.jsx`, `src/components/generate/pipelineReveal.css` (new, imported by the screen
  alone, a lazy leaf), the outline `forging` (`WASH_NAMES` in `src/config/pageBackgrounds.js`; its settings in
  `scripts/generate-wash-outlines.mjs`; `src/styles/wash/wash-forging.css` written by that script). No bar, no ticks, no
  bullet.
- (F2) The brush and the plan of times: `src/components/generate/forgingPlan.js` (new), one pure function of the window,
  the count of steps and whether the film plays; one clock (the screen's own time, by animation frame, each of the
  plan's moments also set as a timer) drives every moment.
- (F3) The film's glide, its stop on arrival and its resume: the progress the screen hands the overlay is the plan's
  `filmProgressAt`. The overlay and the chase rule (`progressChase.js`) are byte for byte as on the base; the Realm map's
  loading screen is untouched.
- (F4) The seal's moment (gathering, moulding, drips; the owner's painting through a goo filter, then itself) and the
  ending (the full view, the paper's fade with the film held, the wash's lift with the film moving, the last half
  second).
- (F5) Phones, tablets and reduced motion: the plan without the film (Y-31's pace); under reduced motion each blot whole
  as its step is reached, the seal formed at once, the dots still.
- (F4, push 3) The wax's wet gloss along its lip, fading as it moulds; the glob made round (the goo is laid on a layer
  over the painting, the drips cut from the painting beneath it, so the glob's foot is not cut flat).
- (F6) THE BROWSER SPECS, run by name under a scratch config (the container's chromium, traces off, never committed): the
  45 specs that open `/create` or press a forge (404 cases, chromium): 275 passed, 122 failed, 7 skipped, 33 minutes. The
  122 failing cases (85 places in 28 specs, signin-one-container 48 of them) were run again on the base in a scratch
  worktree: EVERY ONE is red on the base too (none red on this lane alone). No spec waited on the old screen's length,
  ticks, bar or bold step: none re-aimed. They are the fix-list builders' (CURES BROWSER 1).
- (F7) THE PICTURES, `docs/chair/2026-12-18/twenty-third/forging/pictures/` with its README: from the built site, the
  page's clock and the film's own clock both held and stepped at 60 frames a second; old beside new at 1440 whole, the
  new whole, its ending at its own speed and a quarter of it, stills at twice the resolution (old beside new, the seal
  close in its four phases, the sealed sheet in full view, the upright scroll, 390 px old beside new and the sealed
  sheet, reduced motion). FRAMES DROPPED: NONE (the chair's note of 16:17 UTC): each clip holds one frame for every
  sixtieth of a second of the screen's time, by the held clocks. Recorded at the screen's own resolution (1440 by 900)
  to keep the clips small (5.8 MB for all); the stills at twice it.

## THE CASES (behaviour: red first on the base, then a plant)

| case | file | red on the base | plant, red, taken out (sha256 equal) |
|---|---|---|---|
| (a) the plan of times; the film's length; (g) `progressChase.js` sha256 | `tests/components/forgingPlan.test.js` | the plan's module absent: the file fails to load | the 180 ms floor removed (red); the no-film seal unclamped (red); `FILM_S` 15.5 (red); `forgingPlan.js` back to `03e39424e5cc` |
| (b) one brush number for ink and words; (c) reduced motion; (d) the live region; (e) without the film; the film never starting; (f) no hard seek, still in the fade | `tests/components/forgingScreen.test.jsx` | the base screen in place: 6 of 12 red (the (f) group is pure and reads the new plan) | dots spoken (red); reduced motion ignored (red); the film's plan on a phone (red); the film moving in the fade (red, 5); the words given a clock of their own (red); the close 2 s late (red, 3); `PipelineReveal.jsx` back to `30ebf7c98357` |

A plant that stayed GREEN, named: the film's ease into its stop removed (it is look, held by the pictures, not a case).

(h) FIRST PAINT, the build's own checks by name (`VERIFY_DIST=1`, after `npm run build`, base in a scratch worktree):
`tests/build/firstPaintNonJs.test.js`, `tests/build/loadingJourneyLazy.test.js`, `tests/build/vendorPdfLazy.test.js`:
6 red on the base and the same 6 red on this lane, name for name (render-blocking CSS over 19,800 B; five of the vendor
PDF contract), none of them this lane's. The figures, base and lane EQUAL: index.html 8,210 B; render-blocking CSS
22,729 B (one sheet); the entry's static JS closure 1,322,746 B (8 files). Neither `pr-forge`, nor `seal-hot-wax`, nor
the outline `forging` is in any first-paint file.

## RE-AIMED (F6)

- `tests/components/pipelineRevealSteps.test.jsx`: it pinned the old dark card (contrast over its lightest ground), the
  typewriter face and the ticks (done / current / to come by their marks, the current step the strongest ink). Re-aimed,
  every other assertion kept: every step to come clears 4.5 to 1 on the paper; the words on a blot and the words ahead
  of the brush each clear 4.5 to 1; none is faded; the state is the blot's alone (no bold, no face, no ink of its own:
  Y-23 gives the step under way no ink of its own, so "the current step is the strongest ink" gives way); the step list
  is set in the serif token's own stack. The two face tests stand unchanged.
- `tests/build/washOutlines.test.js`, BY THE CHAIR'S RULING of 16:30 UTC (the owner's order of Y-23 point 3, "in place of
  the one profile"; not a row off a guard: the guard gains a second pinned profile), old beside new:
  - "one profile: slope 0.7, amplitude 0.9 ..." over EVERY name -> over every name but `forging`, no figure loosened;
  - NEW "forging: its own profile, the drawing's figures exactly": slope 1.5, amplitude 1.2, three octaves, side 56 to
    64, head 44 to 50, foot 52 to 60, the frequency 0.28 over the mean side band within the seeded spread, and the
    generator's own row equal;
  - NEW "the names with a profile of their own are exactly `forging`: a second one reds here";
  - "wash-<name>: the transfer follows the clamp, eased at both ends": the clamp's range read at 0.7 for every name ->
    at the name's own slope (`forging` 1.5, where the range is the whole table), the steepest step bound by the same
    smootherstep figure over that range.
  Red first: the two old cases were red on the lane at push 1 (named in push 1's STATE). Plants: `terms` given slope 1.0
  (6 red, among them "exactly `forging`"); `forging`'s amplitude 1.1 (red); the generator back to its sha256, equal.
- The browser specs that pass through the screen: run (F6, above); none re-aimed.

## CHOICES MADE, FOR STRIKING (the fast track)

1. The plan is chosen as the screen opens by the overlay's own media test (a fine pointer that can hover, motion allowed),
   the asset taken as present; the overlay learns of the asset only after a probe.
2. The film's arrival is mapped from the shipped film's 15.042 s (12.05 / 15.042), pinned against the file.
3. The seal's and the fade's scale is read on the screen less Y-36's quarter second (Y-35's numbers stand before the last
   half second): the village 7.43 s, the least 5.45 s, the most 11.05 s, as drawn.
4. Without the film the seal takes the same scale, never more than 1 (so its drips have run as the settlement opens).
5. The words' ink is `--oc-ink-strong` (#2C2210), the token nearest the mockup's #2E2112 (no token holds that colour);
   the title's is `--oc-ink-deepest` (#1B1408, the mockup's own).
6. The title keeps today's size and weight (`FS.xl`, 600), in italic; the step list keeps the box's left edge (Y-26 (b),
   centring it, is an offer not ordered).
7. The box: 420 px wide (or the window less 48 px), padding 36 by 48 px, 16 px at the foot (the seal's room: 10 px over
   an 84 px box); on a phone 28 by 24 px.
8. The seal is shown at 67 by 84 px (the painting is 268 by 336, four times that), centred under the last line.
9. The hover wave (a11y.css) is OVERRIDDEN, not edited: the steps' ink rule is written at seven classes' weight against
   the wave's six, its mask a shorthand. Editing a11y.css put 14 B into the first-paint sheet; overriding adds nothing.
10. The brush's edge is a drawn SVG band 32 px wide, its boundary wandering a few px, cut with the blot's own outline.
11. The words' turn and the ink use the same line, the middle of the edge, in the step's own box, derived in the sheet
    from the one number `--b`.
12. Each step is a `div` of the class `sf-blot` from the opening, its ink cut to nothing until reached, so its outline
    (tight beside a blot, by its place) never changes as later steps are reached.
13. The glob: the painting through a blur and an alpha steepening (a goo filter), from a fifth of its size to seven
    eighths while it gathers, with a small wobble; the steepening and blur ease to nothing while it moulds; the drips
    are uncovered from four fifths of its height down, quick then slowing. The wet gloss along the lip: the paper's tone at 70 in a soft ellipse at the upper left, cut by the painting's shape, fading as it moulds.
14. The fallback where blot.css never arrives: each reached step a plain box of the ink, brushed to the same line.
15. The pictures' clips at the screen's own resolution, not twice it (size); the stills at twice it.

## FOR THE OWNER

- `tests/build/aiMediaProvenance.test.js`, by name: "every media file on disk is registered with an origin" is red for
  `public/brand/seal-hot-wax.png` (the register wants its maker and date: the owner's facts). Left. (Its other red on the
  base, "every file marked present carries every marker it declares", is not this lane's.)
- No visible word changed but these, old beside new: the title "Forging <name>…" is drawn "Forging <name>" with its dots
  cycling in a box three dots wide (spoken "Forging <name>…", as before); the ticks "✓" and the bullet "•" are gone.

## FOR THE MERGER

- THE POINTER'S WAVE AND THE STEPS (the chair's word of 16:30 UTC): `src/styles/a11y.css` is NOT changed by this lane.
  The steps' ink rule in `src/components/generate/pipelineReveal.css` outweighs the blots' hover wave (a11y.css, LINK
  REACH 1, six classes) by its count of classes (seven), and its mask is a shorthand. Another builder may soon change
  what the pointer does to a button (the owner's proposal of about 16:23 UTC: a black blot under the pointer, a grey one
  on the chosen thing of a set): if that rule's weight rises to seven or more, or it reaches `background-color` or the
  mask's layers, the steps must still take none of it.

- `src/config/pageBackgrounds.js` (one name added to `WASH_NAMES`, and its comment) and
  `scripts/generate-wash-outlines.mjs` (one row added to `SETTINGS`): a merge with another lane that adds a wash name
  regenerates with `node scripts/generate-wash-outlines.mjs`.

## SIGNED BY THE SEAT (N-96)

- none yet.

## BASE FIGURES (the 57 test files that name this lane's files, by name, on the base)

36 red in 11 files, none this lane's: arrowHeaderAssets (8), arrowHeader (2), aiMediaProvenance (2), createFirstOneControl
(1), createFirstScreen.guards (14), viewPages (1), docCounts (1), launchPillHostWrap (1), negativeAssertionAnchor (1),
sovereigntyLightingContract (2), dossierProseManifest (3). Also red on the base and not this lane's:
`tests/ui/verbLineTarget.test.js` (organicChrome.css).

## RESUME PLAN

A successor starts here alone. Read COMMON (twentieth, with the twenty-first, twenty-second and twenty-third beside it),
the start file, Z-1 and every Z entry after it that names FORGING or this lane, then this file.

1. `npm ci`. Check the lane's tip by name equals the last push named below.
2. Run by name: `tests/components/forgingPlan.test.js tests/components/forgingScreen.test.jsx
   tests/components/pipelineRevealSteps.test.jsx tests/build/washOutlines.test.js` (all green).
3. Owed: nothing of F0 to F7. Wait for the chair's reading of the pushes and the pictures; then any ruling on the look,
   with the pictures taken again the same way (`vite build --mode e2e`; `vite preview --mode e2e --port 4300`; a
   Playwright script with `page.clock.install()`, the clock held before the forge is pressed and stepped by `runFor`
   in 8 ms slices until the screen mounts, then by a sixtieth of a second; the video's `play`, `pause` and `paused`
   replaced in an init script so the video never plays by itself, and each frame its `currentTime` moved on by its
   `playbackRate` and the frame taken on `seeked`; `Math.random` seeded alike for old and new; frames joined by
   `ffmpeg` at 60 a second, libx264, crf 28 to 30).
4. The scratch helpers of this seat (outside the repository, lost with its container): a Playwright script that opens
   `/create`, presses the hero's "Forge a ..." and shoots the screen at set times; a first-paint figure script reading
   `dist/index.html`'s stylesheet and the entry's static closure.
