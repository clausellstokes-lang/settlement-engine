# BLOT EACH 1: pictures

All pictures come from the BUILT site (`vite build --mode e2e`, then `vite preview`). "old" is the base, the combined copy at
`5c76a110ed2d`. "new" is this lane's tip. Each one is taken at 1440 by 900 unless its name says 390. The pointer is drawn in,
since a screenshot does not show it. Look at `CONTACT-SHEET-B1.jpg` first.

## (B1): the area that reacts, and no box

- `b1-words-*`: a size of the gauge on Create that is not chosen, with the pointer at the top left corner of its area, past
  its words. Old: nothing happens. New: it turns black.
- `b1-verb-*`: a line of the bookmark ("Save to Library") with the pointer at its area's top left corner, left of the words.
  Old: nothing. New: black.
- `b1-subtab-*`, `b1-tab-*`: a sub tab and a tab. These stand edge to edge with their neighbours, so the line halfway between
  them leaves almost no room past the box. The pointer stands where it does on both sides, and both answer. Here the gain is
  above and below, not at the sides.
- `b1-button-*`: a coloured button ("Designer mode") with the pointer at the bottom right corner of its area. A coloured
  button does not turn black: it deepens one step, which is hard to see in a still picture. The case
  `e2e/blot-reach.spec.js` reads the hover state itself.
- `b1-before-sheet-*`: the page before the blots' late sheet arrives (the sheet is blocked). Old: every button is a box with
  a line and a fill. New: only the words show, in the body's ink, and the chosen sub tab is black words with no black
  rectangle. ONE BOX STILL SHOWS IN THE NEW PICTURES: the chosen size "Town" on Create, drawn by hand in
  `src/components/HomeHero.jsx`, which is not this lane's file (STATE: FOR THE CHAIR).

## (B2): every blot its own outline (old above new, enlarged twice, 1440 by 900)

Look at `CONTACT-SHEET-B2.jpg` first.

- `b2-create-buttons-*`: Create's two buttons. Each is now its own outline.
- `b2-subtab-row-all-painted-*`: a made draft's row of sub tabs. For this picture only, every tab's patch is painted black
  at once, so their outlines can be compared side by side. Old: one outline, repeated on every tab. New: each tab its own.
  The two drafts are two different forged towns, so their tabs differ ("Crisis" shows in the old one only).
- `b2-landing-first-button-*` and `b2-pricing-buttons-*`: two pages side by side, with their lone buttons. Old: every lone
  button wears the same first outline of its family. New: each wears its own.

## (B3): the hand-written buttons

- `b3-before-sheet-create-new-390.png`: Create at 390 before the late sheet arrives, after (B3). The chosen size "Town" no
  longer shows a black box: its words stand alone (bold, as the chosen one), as the rest do. Compare
  `b1-before-sheet-create-new-390.png`, taken after (B1) and before (B3).
