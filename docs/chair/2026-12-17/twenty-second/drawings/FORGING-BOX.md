# The forging screen's box (Y-20 to Y-28)

Ordered by the owner after the twenty-second chair's stop: the box that lists the forging steps fits the theme, is
less opaque so the scene behind it shows, and has no straight edges (Y-20). The owner then said in full what was meant
(Y-22): "a filter in the background video similar to our other pages only slightly less opaque to see the motion. With
the same paper as the rest for the actual text and the fade matching seamlessly between paper and filter"; and then
(Y-23) that the paper's edge is tighter but still organic, never a straight line, and that the step reached is marked
by the ink blot of the site's buttons, in place of bold or another face, and that the blots stay, in black ink; then
the title in black too, no progress line, and the title's dots cycling (Y-24); and then that each blot brushes onto
its words from left to right (Y-25), smoothly (Y-26); and that the film behind moves smoothly too (Y-27); and that the
lines' brushing ends with the film (Y-28). Ruled by the chair, the owner's to strike: D, as Y-23 to Y-28 refine it, is
built. A, B and C, shown before the owner's full word, are dropped; one line each below records what was shown. The
box is drawn in `src/components/generate/PipelineReveal.jsx`; its words stay as they are in the copy.

## D: the pages' wash over the film, the pages' paper under the words (built)

- THE WASH. The film keeps playing under one even veil of the page tone (the token `--sem-page-bg`), as every rebuilt
  page lays over its painting (`src/styles/siteWash.css`, section 1), a little thinner than the pages' own so the
  film's motion shows: 50 in the mockup against the pages' 62 (`--wash-veil`). It is a named value of its own beside
  `--wash-veil`; the pages' value does not change.
- THE GROUND. The screen's own ground, under the film, is the page tone, not today's dark ink: before the film's first
  frame paints, the wash then lies on paper, not on dark (a recording showed half a second of grey with the dark
  ground).
- THE PAPER. Flat page tone, opaque over the box that holds the words, dissolving outward across the bands of a seeded
  outline as the pages' paper does (`siteWash.css`, section 2: `--wash-mask` with its side, head and foot bands). The
  waiting screen stands on a settlement page's ground, whose outline does not reach it, so it takes an outline of its
  own: a new name in `WASH_NAMES` (`src/config/pageBackgrounds.js`), written by `scripts/generate-wash-outlines.mjs`
  as a page adds its own.
- THE EDGE, TIGHTER (Y-23). That name's outline takes settings of its own in the generator's `SETTINGS`, in place of
  the one profile: slope 1.5, amplitude 1.2, three octaves, side bands 56 to 64 px, head band 44 to 50 px, foot band
  52 to 60 px, and the frequency by the generator's own rule over the mean side band. It dissolves in about half the
  distance the pages' paper does and still wanders. Of three tightnesses tried in pictures, the narrowest (side bands
  about 37 px) read as a straight edge with rough bits. At a phone, the generator's own phone outline of the same
  name.
- THE FILM'S MOTION (Y-27). The film glides at one steady pace from the screen's opening until the settlement opens,
  never standing still on the way. Today the overlay's progress is the share of steps played, so the realm journey
  film jumps about 1.5 s at each step (a hard seek, a hair over the chase rule's snap) and stands still between: ten
  jumps in under 3 s. Built: the progress `PipelineReveal.jsx` hands the overlay is the screen's own time over the
  window it already rolls for its hold, less the rest of Y-28 (stamped in its effect, as its start is), so it reaches
  1 as the last line's brush ends; the chase rule's feedforward then plays the film forward at a steady rate, between
  about one and a half and six times its own speed by the settlement's size (Y-29), with no hard seek once it runs.
  `progressChase.js` is unchanged, and the realm map's loading screen, which shares the overlay, keeps its real
  progress. Phones, tablets and reduced motion keep the still, as now.
- THE SEAM. Paper and wash are one tone, so the paper fades into the wash with no line: no border, no shadow, nothing
  rounded, no colour but a token, as `siteWash.css` keeps.
- THE BOX. Today's dark fill and gold border go. The box keeps about today's width (420px in the mockup, padding 36px
  by 48px), so the paper covers no more of the film than the words need.

## The words

- Every step in full-strength ink `#2E2112`, in the book serif the title uses, not the typewriter face, at the size of
  body text (17px in the mockup); the title ("Forging <name>...") in the black ink `#1B1408`, in italic (Y-24). Its
  dots cycle ".", "..", "..." about every two fifths of a second, in a box as wide as three dots so the name never
  moves. The screen is a live region, so the cycling dots are hidden from screen readers and the title is spoken once
  as it stands; under reduced motion the three dots stand still.
- THE STEP REACHED (Y-23): no bold, no other face, no other ink of its own. As each step is reached it stands on the
  same ink blot as the site's buttons, drawn by the buttons' own rules and outlines (`src/styles/blot.css`,
  `src/styles/blot/blot-outlines.css`: full ink behind the words, fading to the paper at an uneven edge, its outline
  by its place among its siblings, tight beside a blot), not a copy of them. THE BLOTS STAY: at the end every step
  stands on one. The ink is the buttons' black, the ink a chosen option wears (`--oc-btn-blotchosen`), and the words
  on it take the paper's tone (`--oc-btn-blotchosenink`), as on a chosen button, about sixteen to one (Y-24; the
  buttons' sepia was shown first). The screen asks for the buttons' late sheet itself, as the shared Button does, and
  keeps the buttons' own fallback where it never arrives. THE BRUSH (Y-25, smoothed in Y-26, paced in Y-28): as its
  step is reached, the blot is brushed on from its left end to its right, easing in and out, a gentle start and a
  gentle finish (`cubic-bezier(.37, 0, .63, 1)` in the mockup), and then stays. THE PACE (Y-28): the lines are brushed
  one after another across the screen's whole time, each brush lasting one step and each step beginning as the one
  before ends, so the brush never pauses. A step is the window the screen already rolls for its hold, less a rest of
  about 400 ms, over the number of steps: about 260 ms a line at the smallest tier's 3 s, about 960 ms at the largest
  tier's 10 s. The last line's brush ends as the film reaches its last frame; the finished page rests about 400 ms;
  the settlement opens at the window's end, as today. The steps' fixed 280 ms interval and the dwell after them go.
  The brush's leading edge is soft and uneven, about 32 px across, never a straight line: in the mockup, a band of
  full ink and a narrow drawn edge that wanders a few px either way, the two together cut by the blot's own outline.
  The words take the paper's tone exactly where the ink has passed, at one sharp line that moves with the middle of
  the brush's edge, so every letter reads at every moment: dark on the paper ahead, light on the ink behind. One brush
  position, run once as each step is reached, drives both the ink's mask and the words' colour, so the two cannot
  drift apart. Under reduced motion the blot and its light words appear at once, whole. The site's hover wave for
  blots (`src/styles/a11y.css`, LINK REACH 1) sets the size and place of every blot's mask and outweighs a plain rule
  for the steps: the steps are not controls, take no wave, and are left out of that rule, or the brush is cut short.
- The ticks and the bullet go: the blot is the mark of a step reached; a step to come carries none. The lines stand a
  little further apart (11px between them in the mockup), so each blot stands on its own and the ten do not run into
  one column. The contrast rule this screen already keeps stands.
- NO PROGRESS LINE (Y-24): today's bar goes and nothing takes its place; the blots show how far the forging has come.

## Dropped (shown before the owner's full word)

- A, a torn parchment note: a cream fill with torn edges and a drop shadow (alpha `C7` at the centre).
- B, a soft wash: a heavy cream oval with no edge (alpha `DB` at the centre, `B8` about half way).
- C, a slight fade: B's shape, far thinner (alpha `8C` at the centre), with a paper glow around each line of text.
- The title in the rubric oxblood, and a progress line of dotted ink with an oxblood line drawn along it (Y-20 to
  Y-23).
- For the step reached (Y-23): an ochre brush stroke that lifted when the next step was reached, and blots drawn for
  this screen alone; the owner asked for the buttons' own blot, and for the blots to stay.
- The blot's bloom (Y-23): each blot grew in over about a quarter of a second; the brush of Y-25 takes its place.
- The brush as Y-25 first showed it: about a third of a second, quick at first, with a 24 px edge; Y-26 smooths it.
- The steps 280 ms apart with a dwell on the finished list, each brush about 450 ms (Y-26): the lines finished in
  under 3 s while the film went on; Y-28 paces them across the screen's time.

## Pictures

Shown to the owner in chat on the combined copy of the site, each still at about the same moment of the forging as the
screen as it is: A and B at about 21:00 UTC on 2026-12-17; C, and C again earlier over the desk painting, at about
21:08 UTC; D at about 21:15 UTC; D as Y-23 refines it, again earlier over the desk painting, and a close look at the
stroke at about 21:33 UTC; and a clip of about five seconds of it in motion at about 21:36 UTC (the stroke, dropped);
the steps on the buttons' own blot in sepia, midway and at the end, a close look and a clip at about 21:45 UTC; and in
black, at the end, a close look and a clip at about 21:50 UTC; the black title with no progress line, at the end, a
close look and a clip with the dots cycling at about 21:51 UTC; the brush, stopped halfway through one step, beside
the screen as it is, with a close look and a clip, at about 22:04 UTC; the brush smoothed beside Y-25's, and the
smoothed screen whole, both recorded frame by frame at 60 frames a second, at about 22:10 UTC; today's film beside the
steady glide, and the glide whole, at about 22:28 UTC; Y-27's screen beside the lines paced to the film, and the paced
screen whole through to the settlement opening, at about 22:43 UTC, both with the same hold read from the page (5.38
s, the random roll seeded for both). Once built, show the owner old beside new the same way, the clip included. In a
still, stop the rows' colour change from easing, and show each brush either whole or stopped on purpose at a point the
caption names: a frame otherwise catches a line half lit or a blot half brushed. Record a clip frame by frame, the
page's clock held and stepped, every animation pinned to it, and the videos' own clock held too (a playing video moved
on by its rate at each frame), so a recorder's dropped frames are not taken for a rough animation.
