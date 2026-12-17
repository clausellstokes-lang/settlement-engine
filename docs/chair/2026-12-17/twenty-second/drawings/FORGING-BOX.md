# The forging screen's box (Y-20 to Y-24)

Ordered by the owner after the twenty-second chair's stop: the box that lists the forging steps fits the theme, is
less opaque so the scene behind it shows, and has no straight edges (Y-20). The owner then said in full what was meant
(Y-22): "a filter in the background video similar to our other pages only slightly less opaque to see the motion. With
the same paper as the rest for the actual text and the fade matching seamlessly between paper and filter"; and then
(Y-23) that the paper's edge is tighter but still organic, never a straight line, and that the step reached is marked
by the ink blot of the site's buttons, in place of bold or another face, and that the blots stay, in black ink; then
the title in black too, no progress line, and the title's dots cycling (Y-24). Ruled by the chair, the owner's to
strike: D, as Y-23 and Y-24 refine it, is built. A, B and C, shown before the owner's full word, are dropped; one line
each below records what was shown. The box is drawn in `src/components/generate/PipelineReveal.jsx`; its words stay as
they are in the copy.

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
  keeps the buttons' own fallback where it never arrives. A blot blooms in over about a quarter of a second as its
  step is reached; under reduced motion it appears at once.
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

## Pictures

Shown to the owner in chat on the combined copy of the site, each still at about the same moment of the forging as the
screen as it is: A and B at about 21:00 UTC on 2026-12-17; C, and C again earlier over the desk painting, at about
21:08 UTC; D at about 21:15 UTC; D as Y-23 refines it, again earlier over the desk painting, and a close look at the
stroke at about 21:33 UTC; and a clip of about five seconds of it in motion at about 21:36 UTC (the stroke, dropped);
the steps on the buttons' own blot in sepia, midway and at the end, a close look and a clip at about 21:45 UTC; and in
black, at the end, a close look and a clip at about 21:50 UTC; the black title with no progress line, at the end, a
close look and a clip with the dots cycling at about 21:51 UTC. Once built, show the owner old beside new the same
way, the clip included. In a still, stop the rows' colour change and the blot's bloom from easing: a frame otherwise
catches a line half lit or a blot half grown.
