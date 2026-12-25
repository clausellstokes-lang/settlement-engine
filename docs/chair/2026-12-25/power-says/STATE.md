# POWER SAYS: what every power on the page Power says

Branch lane/power-says-2026-12-25, cut from lane/join-7-2026-12-25 at dd9d892586; that lane is in again at eebbefed58,
and lane/chair-late-2026-12-25 at ebd97cc014 (the conflicts between the powers stand on Power). No pull request, by the order.

## What stands

- src/domain/display/powerSays.js: the choosing. Pure; the lines are handed in.
- tests/helpers/powerSaysStandIn.js: every cell that can be asked, and a stand-in that fills each.
- tests/domain/display/powerSays.test.js: every combination, and one test for each rule.
- src/lib/powerSays.js: the pages' one door to the lines, loaded late; src/lib/powerSaysRead.js reads them (the print, itself loaded late, asks it by name).
  src/data/powerSays/index.js reads whatever speakers' files stand beside it; while there are none the page,
  the print and the search are as they were.
- src/components/new/tabs/power/PowerSays.jsx and PowerTab.jsx: the rows, for the maker alone. src/pdf/primitives/PowerSays.jsx: the same in the print.
- src/domain/display/rivalNotes.js: the notes on one single rival, taken out of the description where the rows stand (the maker's page and print alone), by the forge's one list
  of them (src/data/powerPlaceNotes.js, which came with lane/conflict-people). Its test runs the forge's own writer over every note.
- "Could contend, bound to the Artisans" in the seat's list and in the power's row (powerView.js :: powerMarkOf); for any other reader "Could contend" stays as it was.
- The search finds a power by what it says, as a text that mentions the word: its law is that a thing is found by the strings its card shows.

## Who hears them, and how a shared copy chooses

- One thing decides: the `audience` that OutputContainer.jsx hands to VoicesAudience. The rows, the shorter description, "bound to", and the search ask it and nothing else (no
  readOnly, no saved row, no flag of a shared page). Where it says 'owner' they stand, a shared page too; everywhere else nothing is fetched and nothing is drawn. This lane does not
  change who gets which audience. The print is made by the maker's own export and gets the rows where it gets the quotes.
- A line is chosen by the settlement's `id`, which its birth gives it and every copy keeps, and never by the seed. A record without an id chooses by its name.
- Of the two powers, each known kind stands by its kind (a settlement has one of each), so a new name or another size changes no word; a second group and every other
  power stand by the name they were first given.
- A copy shared with its secrets has no seed, no config and no earlier names. It chooses what the maker's page chooses: the same words in the same rows, over 300 forged settlements. A
  power its maker renamed is known there by what the rename wrote on it (`kind`). One limit: a second group, or a power of no known kind, that was renamed has lost its first name there, so
  its lines may be others than on the maker's page; they are the same on every load.
- Each row carries `from`, one for each of its lines: { speaker, of, cell, situation }. `of` is the one spoken of in `pairs`, or null for a cell of `rest`. `cell` is where the line was
  taken; `situation` is the cell that says how things stand. The two differ only where that cell had no line left and the same cell without the tie gave one.
- The Chronicle reads the maker's page off, so it reads these rows too, each whole, as it reads the quotes (changeLog/pageRead.js, readPages.jsx). A change that makes a power
  say something else is told there as every other change of the page is.
- tests/property/powerSaysForge.test.js: 300 forged settlements. tests/components/powerSaysRows.test.jsx: the page and the reader. tests/build/powerSaysLazy.test.js: the first paint and the worker.

## FOR WHOEVER WRITES THE LINES: the shape has not changed

Ten files src/data/powerSays/<speaker>.js, each `export default Object.freeze({ pairs, rest })`, the cells as they were ordered at the start (tests/helpers/powerSaysStandIn.js names
every one). What changed since is on the reading side alone: the key a line is chosen by, and `from` on each row.

## How many lines a cell needs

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

The real lines: ten files in src/data/powerSays/, from lane/power-says-lines-2026-12-25. When they are in:
1. src/data/powerSays/index.js takes ten plain imports in place of its reading of the folder.
2. A test of the real files: every cell filled, every line a sentence, no long dash, no slot but {place}, and 300 settlements with no sentence twice.
3. The page is looked at again with the real words, at the three sizes; the built site is measured again.
4. No line may repeat word for word what a conflict, a tie or a description says on the same page: read over the 300 settlements too.

The two walkers of what a line presumes (presumedThings, presumptionClasses) leave the ten files out by name, by the chair's word: a speaker's word is no claim of the page
(tests/lint/spokenFiles.mjs).

## The proof so far, with the stand-in

- Every combination gives a line; every rule has its test; 300 forged settlements: no sentence twice on a page, no row without words, nothing written into the record.
- The shared page, "Preview as reader" and the Gallery's record hold not one line.
- The built site: the first paint is 39 bytes heavier (2 when packed) than join-7's 1142440, the name of one late file; the lines are a file of their own; boot-smoke passes.
- tests/property/espionageRiderDormancyFence: its number has not moved.
- Opened, Black Crag, Mossgate and Cnocby, at 1440 by 900, 1024 by 768 and 390 by 844: every power has its rows, no sideways scroll. Read by eye so far: Cnocby at 1440 and 390,
  Black Crag at 1024. One column, nothing cut. The words
  stand upright: a column of italics under the quote of the card read as one long quote. In the print a power's card stays whole on its page.

## New words for a reader

1. "What they say": the heading over the rows, on the maker's page Power and in the print.
2. "Their own place": the label of the line a power says of itself, there too.
3. "The village", "The town", "The city": the label of the line about the settlement, there too.
4. "Could contend, bound to the Artisans": in the seat's list and in the power's row; the name is the ruler's.

## What is red and why

Nothing that this lane made. 249 test files that name a changed file, and the 273 of tests/lint, architecture, docs and content, were run here and over the start commit: the
same reds on both sides, but for those that this lane's own words moved, each cured or set in its own commit:
- tests/pdf/fullPdf.smoke: the export reaches its worker at once again.
- Two walkers' lists (houseDescReader, nameListColumns) and five lists printed or joined whole (presumedThings, by its own door).
- The 161 of tests/build and tests/design too, over join-7 alone: the same reds. Red in both once the site is built: tests/build/generationWorkerLazy, for the generation worker is
  3805371 bytes in join-7 without this lane, over its ceiling of 2579708.

## The proof, run again

npx vitest run --maxWorkers=2 tests/domain/display/powerSays.test.js tests/domain/display/rivalNotes.test.js tests/components/powerSaysRows.test.jsx tests/build/powerSaysLazy.test.js tests/pdf/powerSaysPdf.test.jsx tests/property/powerSaysForge.test.js
