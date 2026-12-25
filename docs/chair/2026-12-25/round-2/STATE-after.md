# R2 AFTER: the state of the lane

Lane `lane/r2-after-2026-12-25`, cut from the joined copy at 72c291af. The list is `after.md` beside this file (11 classes), the way of working `ORDER.md`.

## What stands
- CLASS 11, cured. The pages named under "What changes" are the pages where the words stand.
  - One table says where each part of the record is printed, and each field that is printed elsewhere (`src/copy/townPages.js`: PART_PAGE, WORDS_PAGE, FIELD_PAGES,
    read through `pagesThatSay`): every hook stands on Plot hooks, a conflict and a tension on Overview too, the state of order on Defence, the notable connection on
    Overview. `src/domain/townEdit/namesStanding.js` tells a field from its part where it is asked to (`apart`).
  - Economics, Outlook and Resources print little of what their parts store (a price, a want, a check of the forge names a good no page says). Their words are read
    by the functions their own pages read: `src/components/townPages/saidOnPages.js`.
  - The pages of a new name ("Also renamed on", and an event's new name) read the same table: the door's line of a followed name says its field.
  - The names that still stand have the heading "Still named"; the lines that name nothing keep "What is left" (`WhatChanges.jsx`: `named` beside `left`).
  - Proof: `tests/ui/stillNamedPages.test.jsx`: sixty settlements, each with one thing taken out, every page that is named read as it is printed.

- CLASS 1, cured. A person's place in the order and limit are asked again at every step's end, by the birth's own rows (`src/generators/npcStructure.js`:
  cardLinesOf, cardLinesDealt). Only the line the settlement gives no more is dealt again; who comes to hold the seat takes its line. The birth asks the same on its
  finished record (settleCardLinesToRecord): a few births change by a line, no draw moves.
- CLASS 2, cured. A want stands while the deal could still give one of its family, kind and target (`src/generators/people/wantsStand.js`). One pass at the step's end;
  the birth asks once its last ties between powers are written (settleWantsToRecord, a stream of its own).
- BOTH stand in `src/domain/townEdit/linesToday.js`, which the door asks last. It remembers what a line was (`townPlaces.lines`, given to no reader), so that a change
  taken back gives the lines there were. A step that writes both wants of a person anew though one still holds gives that one back.
- CLASS 3, cured. The hooks of a trouble are asked in the same pass (`troubleHooksOf.js`: troubleHooksToday). A person's hook, secret and way of dealing are asked in
  `src/domain/people/linesThatFit.js` (stillBorne, waysStillBorne, at the end of the file), which every page, the book and the exports read and a birth ends with: the
  record keeps the line, so nothing is lost when the change is taken back. A row that another lane declares is asked from then on without a line of code.
- CLASS 4, cured in the same place: the steward's three secrets and one way of dealing are not said of one who holds the seat in their own right (seat.way 'crown').
- CLASS 5, cured. Every working reads the number of people the record holds (`houseWorking.js`, `options.held` of the pipeline). A settlement whose number nobody
  changed holds the very number its settings draw, so its workings are the same to the letter.
- CLASS 6, cured. Where a famine ran before the change and still runs, the months in store are the record's (`foodGenerator.js`, the same option). A famine that a
  maker lays stands in its middle, as one at a birth.
- CLASS 7, cured. `src/domain/townEdit/standingBefore.js`: when a crisis is laid, the standing is the word the page printed before it. The cause was not the crisis: a
  change of size, road or threat in calm times moves the printed word and the stored standing apart; that is left as it was, as the chair's word says.
- CLASS 8, cured. The two river lines that let the water carry the loads ask a landing, a ferry, a boatyard, a shipyard, a barge house, docks or a harbour
  (`settlementOriginProse.js`: hasLandingAmong); else the next line of the table is said. The second of them was not on the list ("carries what the fields produce").
- CLASS 9, cured. `placeChange.js`: keptAtSize marks a house above the new size as one forced at Create is (outOfTier, nativeTier), and unmarks it when the place
  is large enough again. It does not take the mark of a hand (forcedByToggle), which would move the seat and the weights. Outlook and the book print the rows by
  `outlookShown.js`: choicesShown, and name four or more in one row for each sentence.

## What is next
Class 10, then the joined copy and the lanes that have ended, then the whole proof on the merged tree.

## More than words (for the owner to strike)
- A line a maker CHOOSES on a person's page (not only one they write) is marked in `townPlaces.chosen`, so that no later change deals it again. Until now nothing told
  a chosen line from a dealt one.
- The record remembers in `townPlaces.lines` what a dealt line was.
- Fresh births: where a birth's own want or place was denied by its finished record, it is another line now. The same people, houses, goods and powers, the same draws.

## Left, and why
- A maker's chosen way of dealing is kept on their own pages; a shared copy carries no `townPlaces`, so there the settlement's own answer is said.
- An older save's stored river line stands until a change works the settlement again: the words are stored without the houses they lean on.

## New words, letter for letter
1. "Still named": the heading over the names that some words still say (`TOWN_PAGE_WORDS.stillNamed`).
2. "<name>, on <pages>": "Iron, on Economics, NPCs and Plot hooks" (`stillNamedLine`).
3. "Usually found in a city or larger; here they stand in a village." and "Usually found in a city; here they stand in a village.": the row that names four houses or
   more (`outlookShown.js`: choicesShown). The words are those of the row for one house, with "they stand" for "it stands".

## Red, and why
Tests set to the new truth, each with the reason in its line: `houseAdd.test.js` (U2: a place, a limit and a condition may move, named by the delta), `removePerson.test.js`
(the door asks the lines again after the places), `personAttributePresentation.test.js` and `personAttributeSecret.test.js` (a chosen line is marked), `townPlacePage.test.jsx`,
`economyReadModelCoverage.walker.test.js` (one new file named).

## How to run the proof
`npx vitest run --maxWorkers=2 tests/domain/coherence/round2After1.test.js tests/domain/coherence/round2After2.test.js tests/domain/coherence/round2After3.test.js`
`npx vitest run --maxWorkers=2 tests/domain/coherence/round2AfterFigures.test.js tests/domain/coherence/round2AfterPlace.test.js tests/ui/stillNamedPages.test.jsx`
