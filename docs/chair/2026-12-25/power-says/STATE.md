# POWER SAYS: what every power on the page Power says

Branch lane/power-says-2026-12-25, cut from lane/join-7-2026-12-25 at dd9d892586. No pull request, by the order.

## What stands

- src/domain/display/powerSays.js: the choosing. Pure; the lines are handed in.
- tests/helpers/powerSaysStandIn.js: every cell that can be asked, and a stand-in that fills each.
- tests/domain/display/powerSays.test.js: every combination, and one test for each rule.

## FOR WHOEVER WRITES THE LINES: how many a cell needs

Measured over 1200 forged settlements of all sizes: how often one page asks the same cell. A cell with fewer lines than this says a sentence twice on some page
(where a tie is the cause, the cell "none" of the same seat and weight is asked next, so only the cells below matter).

| Lines needed | Cells |
|---|---|
| 17 | general: anyone none.less.none |
| 8 | general: anyone none.more.none |
| 6 | general: anyone we.less.none |
| 4 | general: anyone we.less.friends; merchants: other.more; the cells none.more.none and none.less.none of merchants, military, religion, nobility, mages and crime about each other |
| 3 | merchants: place.*, ruler.*, own.first, own.second, self.suppressed.not.large, crisis.wartime, crisis.insurgency; military: ruler.doubted, own.first, own.second, self.suppressed.not.large, crisis.occupied, occupiers; general: crisis.occupied |
| 2 | 171 more: chiefly the cells of merchants, military, religion, nobility, mages and crime, who may stand twice on a page, and the general speaker's |
| 1 | the other 586 that were asked at all |

## What is next

The page, the print, the search, "Could contend, bound to ...", the notes on one rival, the built site, the 300 settlements, then the real lines.

## What is red and why

Nothing known.

## The proof, run again

npx vitest run --maxWorkers=2 tests/domain/display/powerSays.test.js
