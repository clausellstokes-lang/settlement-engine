# The short page in the middle: pictures (SITE-GROUND 12, 2026-12-09 04:06 UTC)

Each picture is whole pages side by side, each pane labelled at its top, the footer included. Taken by
`tools/footPanes.mjs` from builds served on this machine. No account was signed in; every page is shown at rest,
before anything is typed or pressed.

WHICH TREE. "Today" is this lane at e40a830ae with the sign-in lane at cb286882e merged in a scratch copy (never
committed): the site as it stands with both lanes together. Every other pane is that same scratch copy with this
seat's new rule in `src/styles/siteWash.css` (2c: a short page stands in the middle), plus two things that live in the
scratch copy ONLY and are not in any lane's files:
- each page's own empty room under its last line, declared as its page's lane would declare it
  (`--wash-trail: 47px` on the sign-in pages, 16px on First hundred). Without it the lines stand 23 px above the middle
  on the sign-in pages;
- in the panes named "lines centred" only: the sheet's heading, the line under it and the closing link set to the
  centre (text-align). That is the sign-in lane's to build if you keep it.

THE PICTURES
- `set-new-password-1440x900-three.png`: New password at 1440 by 900. "Today": the paper and its lines at the top.
  "Centred, lines left": the paper and its lines brought down to the window's middle, the lines still set from the left
  of their column. "Centred, lines centred": the same with the heading, its line and the link centred. This page nearly
  fills the window at this size, so it stands just above the exact middle (13 px), as the rule for such pages allows.
- `verify-email-1440x900-three.png`: Verify, the same three panes. This page is short: its lines stand in the middle to
  the pixel, and the paper's edges are set the same distance above and below them.
- `set-new-password-1440x1400-two.png`: New password on a tall window, "Today" beside "Centred": in the middle to the
  pixel.
- `terms-1440x900-two.png`: a long page, /terms, "Today" beside "Built": nothing moves.

WHAT IS NOT YET IN THESE PICTURES
- The torn edge of the paper is drawn with a seeded noise, so the edge you SEE wanders up and down along its length. The
  rule sets the paper's edges evenly about the lines along the middle of that dissolve; where the edge happens to cross
  the centre of the page it can stand up to about 60 px lower at the foot than at the head. Balancing the edge itself
  belongs to the outlines (another seat tonight), not to this rule.
- The phone (below 640 px) is unchanged here: nothing is centred on a phone.
- The other seats' work tonight (the outlines balanced side to side, the three guards) is not merged here.
