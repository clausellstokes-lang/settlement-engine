# Reads, the second board: which lanes may be joined

STOPPED 2026-12-26 08:32 UTC, by the owner's order that the first chair passed on: all work on contradictions pauses until the site is open. Nobody is reading now, and no helper is at work. The reading is taken up again from here after the opening.

ONE LANE IS CLEARED: slips-defence, at the id in its row. NO OTHER LANE OF THIS TABLE HAS A VERDICT. Whether the cleared one is joined before the opening is the first chair's to say.

A verdict stands for one commit id only. "Points" in a row were seen in a run unless the file says otherwise; each file also says what was not asked yet.

The line, by the owner's word of 2026-12-26: a fault is cured where somebody who forges a settlement, reads its pages and makes one change or two meets it, and it is plainly false, or two lines deny each other on a matter that counts, or a maker's own words are lost, or it is the reader's face, or a page breaks. The rest is left, one line each, in FOR-THE-CLOSE.md or on the lane's STATE page.

| lane | read as far as | state | points | newest head seen |
|---|---|---|---|---|
| lane/slips-defence-2026-12-25 | aecfbed100f3961603b61640c2d322b13751bb99 | CLEARED at that id (0b291034ef changes its page alone) | defence.md: nothing is open | 0b291034ef |
| lane/slips-power-2026-12-25 | c6f24b49374fe75168d873a842313471310ea478, begun | STOPPED, NO VERDICT. The eight points are cured by its builder; most of the cures were not asked in a run | power.md: two new points, 9 and 10, and what is not asked | c6f24b4937, no end line |
| lane/r2-force-2026-12-25 | a0b554bb4687ed20ff77353bb07d99cf17bc9a6d, the fifth pass, by two readers | STOPPED, NO VERDICT. Read ahead of its end | force.md: three points, open | b7bf24b622, not read, no end line |
| lane/slips-economy-2026-12-25 | f3468513d8499959b004b892e8b11de1fdf3f610, with r2-trade 11983dd69a and r1-wealth f9755e9171, by two readers | STOPPED, NO VERDICT. Read ahead of its end | economy.md: four points for its builder and one that the reader cures, open | d008a1a012, not read, no end line |
| lane/r3-crises-2026-12-26 | ff4ced4aa5fa5903adcf6be21b3f52aaaf6bce65, by one reader | STOPPED, NO VERDICT. Read ahead of its end | crises.md: three points, open | 9bacc8dbf2, no end line |
| lane/r3-lands-2026-12-26 | 1be73cd335cd5d4604e571aaf8f69dc5dd6258b7, begun | STOPPED, NO VERDICT. Little of it was asked in a run | lands.md: one point, open, and what is not asked | 1be73cd335, no end line |
| lane/r3-copies-2026-12-26 | d7c100d71c5aa15f0303545211f30457e93742f6, begun | STOPPED, NO VERDICT. Class 6 was asked and holds; most other classes were not | copies.md: one point, open, and what is not asked | d7c100d71c, no end line |

## Where to go on, in this order

1. For each lane, its newest head first: git log --no-merges <lane> ^<the id in "read as far as">. The points of its file are asked there before anything else; the builders look at the files only after their end line, so tell them where the points stand.
2. The reader's face on slips-economy (economy.md, point 6): the cure is known to the first chair.
3. slips-power and r3-crises are the nearest to an end; r3-lands and r3-copies need two fresh readers each, for the pages after a change have not been read.
