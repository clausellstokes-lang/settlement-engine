# Reads: which lanes may be joined

STOPPED on 2026-12-26 at 08:30 UTC, by the owner's order as the first chair gave it: all work on contradictions pauses until the site is open. NO LANE OF THIS TABLE IS CLEARED. Nobody is reading now.
None of the three had shown its end line. The lanes do not go into the release. The reading goes on from here after the opening.

A verdict stands for one commit id only. CLEARED: the chair of the join may merge that id. SENT BACK: the points stand in the file named in the row; cure them, end with your own end line, and the lane is read again for what is new.

The owner's line of 2026-12-26: a point is cured if somebody who forges a settlement, reads its pages and makes one change or two meets it, and it is a line that is plainly false for the place, two lines that deny each other on what matters, a maker's own words lost or changed, the reader's face, or a page that breaks. Everything else is left, one line each, and holds no lane up.

This board holds the three rows of one reader.

| lane | head read | state | points | time (UTC) |
|---|---|---|---|---|
| lane/slips-people-2026-12-25 | 3fcbd7919b46807d7db829f2b89533b22735b09c | READ, NOT CLEARED: four points to cure. Its newer head 78049f8d5918ebfd1b4d0d3c2e0f4ac090788e17 (three merges) is not read; point 4 alone was run on it and stands | people.md | 2026-12-26 08:30 |
| lane/conflict-people-2026-12-25 | da6070c42db12e62d3f8c73e4e883ee505c7a6c6 | NOT READ AGAIN, NOT CLEARED: its head 69f10e0014 is a stop with no cure in it; the points of the reading before stand | conflict-people.md | 2026-12-26 08:30 |
| lane/r2-persons-2026-12-25 | 294b141953308e0c80573365d657efa395aebffe | READ, NOT CLEARED: points 1 to 9 are answered by 1e23fd95170a226c4740e5d6a3fe79df04fd25d0, which was read by its difference alone; point 10 is open | persons.md | 2026-12-26 08:30 |

## What was done, lane by lane

slips-people
- Read by two readers at 3fcbd7919b: its second piece of work (54021ccb, 18fa45b0, 6492fb64, cbde799d, 989f9381). The findings 1 to 3 were run a second time by the reader of this board; 4 as well, on 78049f8d59.
- r1-ties' fifth order and r1-voices' third reading, by their differences: nothing in them under the owner's line. Their own cases are green; two of r1-voices' passed their time beside other work and are green alone.
- Not read: the merges c817eb1fe1, 3df7f538f3 and 78049f8d59 as they were settled; the server's twin of the shared copy; the reader's page in a browser.

r2-persons
- Read at 294b141953: whether the cures reach every page, and the changes after a birth. Of the nine points, 1, 3 and 4 were run again on 1e23fd9517 and are cured; 2, 5, 6, 7, 8 and 9 were seen in the difference and not run.
- Point 10 has a cure, made and tried on 1e23fd9517 and on no lane: its case is red without it and green with it, and ten named test files are green. The first chair has it. It is the same on the joined copy.
- Not read: the merge 599e89f31c.

conflict-people
- Nothing new was there to read. checks/conflicts.mjs shows points 1 and 2 on da6070c42d; nobody ran point 3 again.
- Under the owner's line, point 1 takes two steps and points 2 and 3 take three: 1 is to be cured, 2 and 3 may be left.

## What to do next

1. Lay the cure of point 10 of persons.md, then read 599e89f31c and the last commits of r2-persons, and give the verdict.
2. slips-people: the four points, then its last commits and the three merges.
3. conflict-people: point 1, asked with checks/conflicts.mjs.

The two checks run from their own folder: `T=<a tree with its node_modules> node --experimental-import-meta-resolve dispute-over.mjs` (point 4 of people.md) and `conflicts.mjs` (points 1 and 2 of conflict-people.md). Each says how many it asked and how many were bad.
