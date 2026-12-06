# FIGURES: state (lane/figures-2026-12-05, from e32398b093)

The seat FIGURES 2 took the lane over at ecd1c64994d7 on 2026-12-05 (the predecessor's scratch is lost). CONFIRMED means
executed in this seat; UNVERIFIED otherwise. Every gate below was read through `sh scripts/gate-tail.sh`.

## Item 1: the base-versus-cured render comparison (CONFIRMED; held with the chair)
- 600 births (thorp, hamlet, village, town, city, metropolis × 100; seeds `figcmp-<tier>-<i>`), each players' page at rest
  (`lib/gallery.js :: atRestDossier`), stamped and unstamped, 19 players' tabs, every fold opened: 22,800 pages on the base
  e32398b093 and 22,800 on ecd1c64994d7. No page threw on either. The births are byte-equal on 600 of 600.
- Pages with a moved line: Economics 1,200 (every town, both states), Power 1,200 (every town, both states); the other 17
  tabs: none.
- Every moved line on Power, and all but 30 on Economics, pairs with a line that differs only in a figure, a standing word,
  or the three strings of `src/data/printedFigureWords.js`.
- The 30: one sentence in 15 towns, stamped Economics only. The income-mix rung of the stamp moves band ("a broad spread"
  to "two or three sources") because the leading share the page prints crosses 20 (16 to 19 on the base, 20 to 28 on the
  tip). On the tip that sentence agrees with the share the page prints. Sent to the chair as a STOP; nothing cured; the
  chair's ruling is awaited.
- Income Sources shares summing other than 100, read off the rendered Economics pages: 88 of 1,200 on the base, 0 of 1,200
  on the tip.

## Item 2: the civility point (CONFIRMED)
- `tests/lib/veilMarksThroughCivility.test.jsx` is green at the base e32398b093 and on ecd1c64994d7. It states something
  true: the public projection runs the civility pass before the veil records its marks, so the payload's pass after it
  makes no second copy.
- It is not kept: the guard lane's `tests/security/veilMarksOnPlayersPage.test.jsx` and `veilMarksPerProducer.test.js`
  (8498e3b822) pin the same order on every producer. A mutant that leaves the civility pass to the payload's boundary reds
  this file (6 of 6 towns) and 9 tests of those two (green, 47 of 47, without it); `veiledBlockOnPlayersPage` stays green
  under it. The file leaves by its own commit.

## Item 3: the gates (NOT YET RUN on this tip)
`tests/security`, `tests/domain`, `tests/lint`, `tests/generators`, each whole, then the first-paint and engine-chunk bytes.

## Not built, by order
The old save shape (`powerBands.js :: isOldPowerShape`) passes as stored: an open item with the owner.

## Next
Item 3, one directory at a time; the reds read by name against the chair's PDFTIP lists.
