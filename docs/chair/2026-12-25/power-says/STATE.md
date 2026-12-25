# POWER SAYS: what every power on the page Power says

Branch lane/power-says-2026-12-25, cut from lane/join-7-2026-12-25 at dd9d892586. No pull request, by the order.

## What stands

- src/domain/display/powerSays.js: the choosing. Pure; the lines are handed in.
- tests/helpers/powerSaysStandIn.js: every cell that can be asked, and a stand-in that fills each.
- tests/domain/display/powerSays.test.js: every combination, and one test for each rule.
- src/lib/powerSays.js: the one door to the lines, loaded late. src/data/powerSays/index.js reads whatever speakers' files stand beside it; while there are none the page,
  the print and the search are as they were.
- src/components/new/tabs/power/PowerSays.jsx and PowerTab.jsx: the rows, for the maker alone. src/pdf/primitives/PowerSays.jsx: the same in the print.
- src/domain/display/rivalNotes.js: the notes on one single rival, taken out of the description where the rows stand (the maker's page and print alone). Its test runs the
  forge's own writer over every note, both ways.
- "Could contend, bound to the Artisans" in the seat's list and in the power's row (powerView.js :: powerMarkOf).
- The search finds a power by what it says, at the rank of a word of the text, on the maker's page alone: its law is that a thing is found by the strings its card shows.
- The Chronicle reads the maker's page off, so it reads these rows too, each whole, as it reads the quotes (changeLog/pageRead.js, readPages.jsx). A change that makes a power
  say something else is told there as every other change of the page is.
- tests/property/powerSaysForge.test.js: 300 forged settlements. tests/components/powerSaysRows.test.jsx: the page and the reader. tests/build/powerSaysLazy.test.js: the first paint and the worker.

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

The wider tests, the built site, looking at the page at three sizes, then the real lines (ten files in src/data/powerSays/).

## New words for a reader

1. "What they say": the heading over the rows, on the maker's page Power and in the print.
2. "Their own place": the label of the line a power says of itself, there too.
3. "The village", "The town", "The city": the label of the line about the settlement, there too.
4. "Could contend, bound to the Artisans": in the seat's list and in the power's row; the name is the ruler's.

## What is red and why

Nothing known.

## The proof, run again

npx vitest run --maxWorkers=2 tests/domain/display/powerSays.test.js tests/domain/display/rivalNotes.test.js tests/components/powerSaysRows.test.jsx tests/build/powerSaysLazy.test.js tests/pdf/powerSaysPdf.test.jsx tests/property/powerSaysForge.test.js
