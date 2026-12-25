# POWER SAYS: what every power on the page Power says

Branch lane/power-says-2026-12-25, cut from lane/join-7-2026-12-25 at dd9d892586. The lane has ended. In it: lane/join-7-2026-12-25 at 148fa09c80,
lane/chair-late-2026-12-25 at dfc6d4ff0a, lane/power-says-lines-2026-12-25 at 8b11aaaa10. No pull request, by the order.

## After the second reader, by the chair

- Seven lines were reworded (the four with "a stranger", and the three too grand for a small place).
- Who rules, and who came with a crisis, now sees that crisis from the inside (`cellsOfToday` in src/domain/display/powerSays.js):
  - the Occupiers have lines of their own about the settlement they hold, in every crisis and in a forced quiet; those who resist them keep the lines of the held;
  - each power that a crisis raises (the Grain Holders, the Creditors, the Newcomers, the new, the breakaway and the old faith, the Rebels, the risen of an insurgency) has lines of its own about
    that crisis, whosever turn it is, also under a new name;
  - in a dispute over who rules, and where nobody has been chosen, the power in the seat has lines of its own, one pair for each of the ten speakers and each of the two crises;
  - where people leave, nobody speaks of newcomers.
- 69 new lines, so 3458 stand. Tests: "who rules and who came with a crisis see it from the inside" in tests/domain/display/powerSays.test.js; the helper powerSaysStandIn.js knows the new cells.

## For the chair

1. Answered: the four lines with "a stranger" are reworded by the chair, and tests/lint/styleLaw names no line of this lane any more.
2. Answered: the three lines too grand for a small place are reworded by the chair.
3. The smallest size prints "thorpe", not "thorp": the site prints it so everywhere, on that page too ("Thorpe"). placeWordOf answers "thorp"; the site's own print step makes it "thorpe".
4. The first page weighs 39 bytes more (22 when packed), about the length of the late file's name, which the built site lists so that it can fetch it. The lines are not in it.
5. tests/lint/priceLines: four spoken lines are allowed there singly, each with its reason (three remarks of the merchants on prices, and "yes, dear").
6. Whoever changes who hears the voices (the `audience` in OutputContainer.jsx) opens or closes these rows with it; nothing here has to follow.
7. Where no house of worship stands, these cells have no line of their own left, for every line in them names the house of the faithful. The chooser then takes the same cell without the
   tie, and after it what the speaker says of any power that counts for more, or for less. One line more in each, without the house, would mend it:
   - artisans: religion we.more.none
   - crime: religion we.less.rivals
   - religion: merchants none.less.rivals; artisans we.less.friends; military they.more.friends; crime they.more.rivals; elders they.less.none; crisis.mass_migration (both of its lines)
8. The faithful's graves, benches and candles were left as they are: people are buried, sit and light a candle where no house stands. If you see it otherwise, it is one word list in
   src/domain/display/powerSaysNeeds.js.

## What stands

- src/domain/display/powerSays.js: the choosing. src/data/powerSays/: the ten files and their index. src/lib/powerSaysRead.js reads the two together; src/lib/powerSays.js is the pages' one
  door to them, loaded late; the print, itself loaded late, asks powerSaysRead by name.
- src/components/new/tabs/power/PowerSays.jsx and PowerTab.jsx: the rows under each power. src/pdf/primitives/PowerSays.jsx: the same in the print, a power's card whole on its page.
- src/domain/display/rivalNotes.js: where the rows stand the description gives up its sentences on one single rival, by the forge's one list of them (src/data/powerPlaceNotes.js).
  The maker's own words, and a text written for the field, are printed whole. The forge, the record and a reader's page are as they were.
- "Could contend, bound to the Artisans" in the seat's list and in the row, for the audience that hears the voices; "Could contend" for any other.
- The dossier's search finds a power by what it says, as a text that mentions the word. The Chronicle reads the rows off the page, each whole, as it reads the quotes.

## Who hears them, and how a line is chosen

- One thing decides: the `audience` that OutputContainer.jsx hands to VoicesAudience. The rows, the shorter description, "bound to" and the search ask it and nothing else. Where it
  says 'owner' they stand; everywhere else nothing is fetched and nothing is drawn. The print has the rows where it has the quotes.
- A line is chosen by the settlement's `id`, which its birth gives it and every copy keeps, never by the seed; a record without an id chooses by its name. A known kind of power stands by
  its kind, so a new name or another size changes no word; a second group and every other power stand by the name they were first given.
- A copy shared with its secrets has no seed, no config and no earlier names, and chooses what the maker's page chooses. One limit: a second group, or a power of no known kind,
  that was renamed has lost its first name there, so its lines may be others than on the maker's page. They are the same on every load.
- Each row carries `from`, one for each of its lines: { speaker, of, cell, situation }. `of` is the one spoken of in `pairs`, or null for a cell of `rest`. `cell` is where the line was taken;
  `situation` is the cell that says how things stand. They differ only where that cell had no line left and the same cell without the tie, or what is said of any power that counts for more or for less, gave one.
- A line that names what the place does not have is passed over (src/domain/display/powerSaysNeeds.js). Where the record holds no house of worship (a wayside shrine is none), no line of
  the faithful or about them names a door, a step, a roof, a bell, an altar or a floor of theirs; seventeen lines where the door or the step is somebody else's are listed there and stay.
  In a thorpe, a hamlet and a village no line names streets. The rule reads the words, so a line written later is held by it.
- The word for the place is its size's own: thorpe, hamlet, village, town, and city for a metropolis too. Which lines may be drawn, small or large, asks the size and not the word.

## New words for a reader

1. "What they say": the heading over the rows, on the page Power and in the print.
2. "Their own place": the label of the line a power says of itself, there too.
3. "The thorpe", "The hamlet", "The village", "The town", "The city": the label of the line about the settlement, there too.
4. "Could contend, bound to the Artisans": in the seat's list and in the power's row; the name is the ruler's.
5. The 3458 lines of src/data/powerSays/: 3389 written on their own lane, 69 by the chair after the second reader.

## The proof

- The files: 3458 lines, each once; every cell that can be asked holds one and none stands that is never asked; 4 to 24 words, a full stop or a question mark, no slot but {place}, no
  exclamation mark, long dash, figure or curly mark, and no name of a power, house, god or office.
- 300 forged settlements of six sizes, over the real lines and a stand-in: every power has its rows, no sentence twice on a page, none that a conflict, a tie or a description
  says there, nothing written into the record, and the same choice on a copy shared with its secrets.
- All 3458 lines are searched for what a small place may lack. None names a hall, a gate, a town wall, a market square, a watch house, a guild, a bridge, a harbour, an inn or a mill.
  Nineteen cells hold lines that name streets; two of them were cells a small place could draw.
- 90 forged thorpes, hamlets and villages: no line names the house of the faithful where none stands, none names streets, every row has its words, nothing is said twice; and where a
  house stands those lines are still drawn.
- The maker's changes through the change pages' one door: a power renamed, raised, let go, another ruler. A power of the maker's own, their own words.
- Readers: the record of a shared page and the page drawn from it, "Preview as reader", and every record: not one of the lines. The plant: the maker's page prints them all.
- Looked at with the real lines: Black Crag, Mossgate, Cnocby, a village and a metropolis at 1440, 820 and 402, a thorpe and a hamlet at 1440; every one searched by a line of its
  own. Nothing cut, no sideways scroll. Read whole by eye: Black Crag, the village and the metropolis; the print of a metropolis. The Chronicle was read by test, not by eye.
- After looking: the words stand upright, for a column of italics under the card's quote read as one long quote; the print keeps a power's card whole, for a card once broke
  with an empty frame at the foot of a page.
- The built site: first page 1145226 bytes (371357 packed) against join-7's 1145187 (371335). The lines are a file of their own, 297769 bytes (89326 packed). boot-smoke passes.
- tests/property/espionageRiderDormancyFence: its number has not moved.

## What is red and why

No test is red that is not red in join-7 without this lane. On the last tree, tests/lint and tests/architecture (277 files, each run alone, here and over join-7 at 148fa09c80): the
same 112 failing tests in the same 56 files on both sides. tests/lint/poolDominance.walker did not end within 200 seconds on either side, so it says nothing here. Before that merge 513 test files were run here and there (every file that names a changed one, and those two), and before that
tests/build, design, docs and content. styleLaw is red in join-7 too, and names no file of this lane.
Red in join-7 itself: tests/build/generationWorkerLazy once the site is built, the generation worker over its ceiling.

## The proof, run again

npx vitest run --maxWorkers=2 tests/domain/display/powerSays.test.js tests/domain/display/powerSaysLines.test.js tests/domain/display/powerSaysNeeds.test.js tests/domain/display/powerSaysFollow.test.js tests/domain/display/rivalNotes.test.js
npx vitest run --maxWorkers=2 tests/components/powerSaysRows.test.jsx tests/components/powerSaysServed.test.jsx tests/pdf/powerSaysPdf.test.jsx tests/build/powerSaysLazy.test.js tests/property/powerSaysForge.test.js
