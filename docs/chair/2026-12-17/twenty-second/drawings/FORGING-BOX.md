# The forging screen's box (Y-20 to Y-38)

Ordered by the owner after the twenty-second chair's stop: the box that lists the forging steps fits the theme, is
less opaque so the scene behind it shows, and has no straight edges (Y-20). The owner then said in full what was meant
(Y-22): "a filter in the background video similar to our other pages only slightly less opaque to see the motion. With
the same paper as the rest for the actual text and the fade matching seamlessly between paper and filter"; and then
(Y-23) that the paper's edge is tighter but still organic, never a straight line, and that the step reached is marked
by the ink blot of the site's buttons, in place of bold or another face, and that the blots stay, in black ink; then
the title in black too, no progress line, and the title's dots cycling (Y-24); and then that each blot brushes onto
its words from left to right (Y-25), smoothly (Y-26); and that the film behind moves smoothly too (Y-27); and that the
lines' brushing ends with the film (Y-28); and then that the house seal forms at the sheet's foot when the lines are
done, in hot wax, from the owner's own painting, at the size of a seal of the time on a page (Y-31); and that the
finished sheet and its seal stand in full view for 0.8 s, then the paper fades out as the film reaches its
destination, and the wash over the film lifts as the scroll there stands up (Y-33); and that the film holds still on
arrival while the paper fades, then moves again as the wash lifts, the paper slower (Y-35); and a quarter second more
at the end, the scroll standing clear (Y-36); and that the screen's length is kept, as the buffer in which the PLAT's
maps will build with the dossier, which is treated almost as its own page (Y-38). Ruled by the chair, the owner's to
strike: D, as Y-23 to Y-36 refine it, is built. A, B and C, shown before the owner's full word, are dropped; one line
each below records what was shown. The box is drawn in `src/components/generate/PipelineReveal.jsx`; its words stay as
they are in the copy. What the chair offered and the owner has not ordered is listed below (Y-37): build none of it
unless the owner orders it.

## D: the pages' wash over the film, the pages' paper under the words (built)

- THE WASH. The film keeps playing under one even veil of the page tone (the token `--sem-page-bg`), as every rebuilt
  page lays over its painting (`src/styles/siteWash.css`, section 1), a little thinner than the pages' own so the
  film's motion shows: 50 in the mockup against the pages' 62 (`--wash-veil`). At the ending it lifts (THE ENDING,
  below). It is a named value of its own beside `--wash-veil`; the pages' value does not change.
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
  jumps in under 3 s. Built: the progress `PipelineReveal.jsx` hands the overlay is the screen's own time (stamped in
  its effect, as its start is), mapped so the film glides at one steady pace from the screen's opening to its arrival
  about 12.05 s in, easing to a stop over the last half second of screen time before it (Y-35); it holds there while
  the paper fades, then moves on from rest at the film's own speed (THE ENDING, below). The chase rule's feedforward
  plays the glide at a steady rate, between about one and a half and nearly four times the film's own speed by the
  settlement's size (Y-29, Y-35), with no hard seek once it runs. `progressChase.js` is unchanged, and the realm map's
  loading screen, which shares the overlay, keeps its real progress. Phones, tablets and reduced motion keep the
  still, as now.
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
  gentle finish (`cubic-bezier(.37, 0, .63, 1)` in the mockup), and then stays. THE PACE (Y-28, refitted in Y-33 and
  Y-35): the lines are brushed one after another, each brush lasting one step and each step beginning as the one
  before ends, so the brush never pauses. The screen's length is the window it already rolls for its hold and 0.8 s
  (Y-31), longer where the lines would be rushed (Y-35), and then a quarter second more at the end (Y-36). Counted
  back from the screen's end, the last half second, the wash's lift (1 s), the paper's fade (the film held still), the
  full view's 0.8 s and the seal's moment come last, and the lines share what is left, one step each. A step is at
  least about 333 ms where the screen can grow by up to 1 s to give it, and never less than about 180 ms, the screen
  growing as that needs; screens whose steps already have 333 ms do not grow. So the screen takes about 5.45 s at the
  least and about 11.05 s at the most, a length kept (Y-38): when the PLAT is built, its maps build with the dossier
  while this screen plays, its time their buffer room, and no shorter version is made for repeat forgings; on the
  mockup's village (a 5.38 s window) 7.43 s, with about 333 ms a line (Y-33 gave it about 257 ms, Y-28 about 498 ms);
  about 650 ms a line at the largest tier's 10 s. The seal's moment and the fade keep their lengths on a screen of
  7.18 s and scale with the screen's length, from three quarters of them on the smallest screens to one and a quarter
  times on the largest. Where the film does not play, the screen keeps Y-31's pace exactly: a step is the window, less
  a rest of about 400 ms, over the number of steps; the seal forms as the last line's brush ends; and the settlement
  opens 0.8 s after the window's end. The steps' fixed 280 ms interval and the dwell after them go. The brush's
  leading edge is soft and uneven, about 32 px across, never a straight line: in the mockup, a band of full ink and a
  narrow drawn edge that wanders a few px either way, the two together cut by the blot's own outline. The words take
  the paper's tone exactly where the ink has passed, at one sharp line that moves with the middle of the brush's edge,
  so every letter reads at every moment: dark on the paper ahead, light on the ink behind. One brush position, run
  once as each step is reached, drives both the ink's mask and the words' colour, so the two cannot drift apart. Under
  reduced motion the blot and its light words appear at once, whole. The site's hover wave for blots
  (`src/styles/a11y.css`, LINK REACH 1) sets the size and place of every blot's mask and outweighs a plain rule for
  the steps: the steps are not controls, take no wave, and are left out of that rule, or the brush is cut short.
- The ticks and the bullet go: the blot is the mark of a step reached; a step to come carries none. The lines stand a
  little further apart (11px between them in the mockup), so each blot stands on its own and the ten do not run into
  one column. The contrast rule this screen already keeps stands.
- NO PROGRESS LINE (Y-24): today's bar goes and nothing takes its place; the blots show how far the forging has come.

## The seal (Y-31)

- WHERE AND WHEN. The house seal forms at the foot of the sheet, centred under the last line, as the last line's brush
  ends. Its room is kept from the screen's opening, so nothing moves when it forms: in the mockup the sheet is about
  74 px taller (10 px above the seal, the seal's box of about 84 px, 20 px of it taken from the sheet's foot).
- THE PAINTING. The owner's painting of the seal in hot wax, given in chat at 02:26 UTC on 2026-12-18, which the owner
  holds: the house device stamped in glossy red wax, an uneven lip, two drips, on a cream ground. It is placed as
  given, as a new file beside `public/brand/seal.png` (which with its every use stays as it is), and shown lifted off
  its cream ground: the wax exactly as painted, the ground made clear, and the ground's darkening near the seal kept
  as a see-through dark, so the painted shadow falls on the sheet's own paper. In the mockup: the ground under the
  seal taken from the ground around it, the wax found by its red and every hole in it filled, the shadow smoothed of
  the ground's grain and fading with distance from the wax. A copy for the page is made at about four times its size
  on the sheet, so it is sharp on every screen. The chair's lifted copy was sent to the owner in chat at 02:49 UTC on
  2026-12-18, to keep with the hand-over.
- THE SIZE. As a seal of the time on a page: the sheet taken as about 21 cm wide, the wax about 3 cm across, about a
  seventh of the sheet's width. On the mockup's sheet of about 470 px: the wax about 64 px across, the painting, drips
  and all, about 67 by 84 px. Where the sheet is narrower the seal keeps that share of it.
- THE MOMENT, timed from the last line's brush ending, every part of it driven from that one clock. GATHERING, to
  about 280 ms: a small drop of red wax, deep red from its first frame, swells into a glob, molten and unformed, its
  outline smooth and wobbling a little, with a wet gloss along its lip from the upper left; the gloss fades as the
  seal forms, the painting carrying its own. MOULDING, to about 780 ms (about 500 ms of it, Y-35): the glob moulds
  itself into the seal, spreading slightly (about a seventh) as the stamped face, the lip and the device sharpen out
  of it, until it is exactly the painting. THE DRIPS, to about 1200 ms: only once the seal has formed, the two drips
  run down from its foot, quick at first and slowing as they cool. These lengths are the mockup village's; they scale
  with the screen's length (THE PACE, under The words). Then the finished sheet and its seal stand still, in full
  view, for 0.8 s at every size (Y-33), and the paper fades (THE ENDING, below). In the mockup the glob is the
  painting itself through a goo filter: blurred, its outline then steepened back to a smooth edge, so it reads as one
  glob of the painting's own reds with a soft contact shadow; over the moulding the blur and the steepening ease to
  nothing, so the seal's own outline and face come out of the glob; the drips are masked from the pool's foot down
  (from about four fifths of the painting's height) and uncovered downward as they run.
- THE ENDING (Y-33, Y-35). The full view's 0.8 s end as the film stops on arrival: about 12.05 s into the film's 15 s,
  the travel done and the rolled scroll lying flat at the compass mark where the red road ends, which the sheet has
  covered until then, just before the scroll starts to lift. The film holds still there while the paper, with its
  words, blots and seal, fades out in about 600 ms on the mockup's village (scaled as the seal's moment is), easing in
  and out (in the mockup the box's opacity, the paper being the box's own layer); the wash over the film stays whole,
  so for that moment the still scene shows as the pages show their paintings. When the paper is gone the film moves
  again, from rest to its own speed in about 250 ms and then at its own speed: the scroll lifts, swings and stands
  upright in about a second, tied with its cord, its shadow on the map. As it moves, the wash over the whole film
  lifts, easing in and out, on the owner's curve of Y-33: half gone half a second after it starts, gone at one second
  (in the mockup the wash layer's opacity, from whole to nothing). Half a second after the wash is gone the settlement
  opens (Y-36; a quarter second in Y-35), the film still moving at its own speed and the scroll standing upright and
  clear. On the mockup's village: the last line's brush ends at about 3.33 s, the seal has formed by about 4.53 s, the
  full view ends and the film stops at about 5.33 s, the paper is gone and the film moves again at about 5.93 s, the
  wash is half gone at about 6.43 s and gone at about 6.93 s, the scroll stands by about 7 s, and the settlement opens
  at about 7.43 s. Where the film does not play (phones, tablets, reduced motion) there is no scroll and no wash to
  lift: the screen keeps Y-31's pace exactly, and the sealed sheet stays until the settlement opens.
- UNDER REDUCED MOTION the seal stands formed at once, drips and all. It is decoration: hidden from screen readers, so
  the live region speaks only the words; it takes no pointer.

## Offered by the chair, not ordered (Y-37)

- For phones, tablets and reduced motion, which get no film: two stills from the film, the arrival and the upright
  scroll, with a fade between them (Y-37 point 4 (b)).

## Withdrawn by the owner's word (Y-38)

- The paper unrolling out of the scroll, in place of the cut to the dossier (Y-37 point 4 (a); Y-32 point 3 (a)
  offered the like for the sealed sheet): the dossier is treated almost as its own page, so the cut into it is the
  site's change of page, and it stays.
- A shorter version for repeat forgings in one sitting (Y-37 point 4 (c)): the screen's length is kept, as the buffer
  in which the PLAT's maps will build with the dossier.

## Dropped (shown before the owner's full word)

- The settlement opening a quarter second after the wash is gone (Y-35): the upright scroll showed for only about a
  fifth of a second; Y-36 gives it a quarter second more.
- The paper's fade ending as the film reached its destination, the film never stopping, the wash's lift starting at
  4.8 s on the mockup's village, the lines about 257 ms each (Y-33): Y-35 holds the film still on arrival while the
  paper fades, and slows the paper.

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
- For the seal (Y-31), in the chair's working pictures: `public/brand/seal.png` on a pool of drawn wax with a glossy
  uneven lip and two drawn drips, at its own size and at about twice it, which the owner's painting replaces; and the
  seal coming down from above onto the sheet, from a little over a fifth larger to its size, which the gathering glob
  replaces.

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
s, the random roll seeded for both); the seal forming in hot wax from the owner's painting, close at its own speed and
at a quarter of it, beside Y-28's screen, whole at twice the screen's resolution and as a still of the sealed sheet,
at about 02:49 UTC on 2026-12-18, the same hold again; and Y-33's ending (the sealed sheet in full view for 0.8 s, the
paper gone as the film reaches its destination, the wash lifting as the scroll stands up) beside Y-31's screen, whole
at twice the screen's resolution, the ending at its own speed and at a quarter of it, and a still of the clear scroll,
at about 03:32 UTC on 2026-12-18, the same hold again; and Y-35's ending (the film held still on arrival while the
paper fades, then moving again as the wash lifts, the paper slower) beside Y-33's screen, whole at twice the screen's
resolution, the ending at its own speed and at a quarter of it, and a still, at about 03:58 UTC on 2026-12-18, the
same hold again; and Y-36's quarter second more at the end beside Y-35's screen, whole at twice the screen's
resolution, the ending at its own speed and at a quarter of it, and a still of the upright scroll, at about 04:11 UTC
on 2026-12-18, the same hold again. Once built, show the owner old beside new the same way, the clip included. In a
still, stop the rows' colour change from easing, and show each brush either whole or stopped on purpose at a point the
caption names: a frame otherwise catches a line half lit or a blot half brushed. Record a clip frame by frame, the
page's clock held and stepped, every animation pinned to it, and the videos' own clock held too (a playing video moved
on by its rate at each frame), so a recorder's dropped frames are not taken for a rough animation.
