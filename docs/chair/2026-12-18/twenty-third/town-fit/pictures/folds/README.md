# The Compendium's folds (TOWN FIT 4, unit F)

Taken from this lane's own build (`vite build --mode e2e`, then `vite preview`), before the change and after it, at
1440 by 900 and at 390 by 844, two pixels to a point. Each name says the section page, the width, and whether it is
before the change or after it. No picture carries the two rows known by their catalogue ids; the script that took them
checked each frame for them.

- `institutions-*`: the Institutions page at rest, from the top of the page. The row of classes with their counts
  stands in both.
- `institutions-open-*`: the same page with the third row of its first class open among folded rows.
- `a-z-*`: the A to Z page. Its rows have no text to fold, so they carry no mark before or after; it is pictured as
  ordered, to show that it is unchanged.
- `economy-*`: the Economy page.

Before, each row's head carries the browser's own marker at its left, pointing to the side while folded and down while
open. After, the marker is not drawn; the kit's triangle stands at the right end of the head, up while folded and down
while open, after the fact where the row has one; the facts stand in one column under the head word "Size"; the fold's
text starts under the name, at the row's left edge.

A FAULT, seen by the chair: at 1440 the pair `institutions-1440-*` is one picture twice, byte for byte, since no row stands in the first screen; it shows nothing of the change.
