# The forging screen's box (Y-20, Y-21, Y-22)

Ordered by the owner after the twenty-second chair's stop: the box that lists the forging steps fits the theme, is
less opaque so the scene behind it shows, and has no straight edges (Y-20). The owner then said in full what was meant
(Y-22): "a filter in the background video similar to our other pages only slightly less opaque to see the motion. With
the same paper as the rest for the actual text and the fade matching seamlessly between paper and filter". Ruled by
the chair, the owner's to strike: D is built. A, B and C, shown before the owner's full word, are dropped; one line
each below records what was shown. The box is drawn in `src/components/generate/PipelineReveal.jsx`; its words stay as
they are in the copy.

## D: the pages' wash over the film, the pages' paper under the words (built)

- THE WASH. The film keeps playing under one even veil of the page tone (the token `--sem-page-bg`), as every rebuilt
  page lays over its painting (`src/styles/siteWash.css`, section 1), a little thinner than the pages' own so the
  film's motion shows: 50 in the mockup against the pages' 62 (`--wash-veil`). It is a named value of its own beside
  `--wash-veil`; the pages' value does not change.
- THE PAPER. Flat page tone, opaque over the box that holds the words, dissolving outward across the bands of a seeded
  outline exactly as the pages' paper does (`siteWash.css`, section 2: `--wash-mask` with its side, head and foot
  bands). The waiting screen stands on a settlement page's ground, whose outline does not reach it, so it takes an
  outline of its own: a new name in `WASH_NAMES` (`src/config/pageBackgrounds.js`), written by
  `scripts/generate-wash-outlines.mjs` as a page adds its own. The mockup lent it the Forge page's outline
  (`wash-create.css`). At a phone, the outline's own phone values.
- THE SEAM. Paper and wash are one tone, so the paper fades into the wash with no line: no border, no shadow, nothing
  rounded, no colour but a token, as `siteWash.css` keeps.
- THE BOX. Today's dark fill and gold border go. The box keeps about today's width (420px in the mockup, padding 36px
  by 48px), so the paper covers no more of the film than the words need.

## The words (as A, B and C had them)

- Every step in full-strength ink `#2E2112`; the title ("Forging <name>...") in the rubric oxblood `#8B2E2E`, in
  italic.
- The steps are set in the book serif the title uses, not the typewriter face, at the size of body text (17px in the
  mockup).
- The step under way is in oxblood and bold; a step done keeps its tick; a step to come carries no mark. On flat paper
  the words read as on every page; the contrast rule this screen already keeps stands.
- Progress: no bar. A dotted ink trail (2px dots, the ink at about two fifths strength) with an oxblood line drawn
  along it (3px, rounded ends, its edge roughened by a fine noise displacement of a pixel or two).

## Dropped (shown before the owner's full word)

- A, a torn parchment note: a cream fill with torn edges and a drop shadow (alpha `C7` at the centre).
- B, a soft wash: a heavy cream oval with no edge (alpha `DB` at the centre, `B8` about half way).
- C, a slight fade: B's shape, far thinner (alpha `8C` at the centre), with a paper glow around each line of text.

## Pictures

Shown to the owner in chat on the combined copy of the site, each at about the same moment of the forging as the
screen as it is: A and B at about 21:00 UTC on 2026-12-17; C, and C again earlier over the desk painting, at about
21:08 UTC; D, and D again earlier over the desk painting, at about 21:15 UTC. Once built, show the owner old beside
new the same way. In a still, stop the rows' colour change from easing: it outlasts a step, so a frame otherwise
catches two lines half lit.
