# R2 AFTER: the state of the lane

Lane `lane/r2-after-2026-12-25`, cut from the joined copy at 72c291af. The list is `after.md` beside this file (11 classes), the way of working `ORDER.md`.

## STOPPED 2026-12-26 07:22 UTC
All work was stopped by the owner's word. This section is for somebody who knows nothing of the lane; the rest of the file holds the detail.

**Finished and proved**
- The eleven classes of `after.md`, at f73f8ef11d. Then the pages under "Still named", asked page by page in both directions, at 2c19b460ff.
- The seat taken back (the entry of that name under "What stands"), at e7def957aa: `peaceEnds.js`: raisedUnderAnother and endAtPeace, `seatKept.js`: rememberSeat, `seatKept.test.js`: one new case.
  Run on that code and green: the townEdit and coherence tests that touch a ruler, a conflict or `townPlaces`, the round2After sweeps, the riders' fence (its number has not moved),
  types, strict types, lint, build, boot smoke. Not run on it: the page sweeps of the last block under "How to run the proof" (green at 2c19b460ff) and the whole suite.
- This commit changes this file only.

**Half done**
- Nothing. No patch, no merge under way, no file outside a commit.

**What would have come next, in order**
1. The second chair was reading 2c19b460ff; the board's row said READING when work stopped. e7def957aa is one commit further and has not been read: it needs a reading of its own.
2. If the reading sends points back: cure them as classes, on this lane, after a fetch.
3. Once cleared, slips-people takes this lane in. The newer heads of r1-wealth and r2-trade are still to be joined ("Merged in" says where they meet this lane, and to keep both).

**Red, and why**
- The full list is under "Red, and why". Of the runs made, only one red was found after 2c19b460ff's report: `layerBoundaries`, the cycle of imports, red on the start commit too.
  It is not on the board's list for the close (`FOR-THE-CLOSE.md` on lane/reads-2026-12-26) and belongs there.

**Open questions, each with advice**
- The cycle of imports (`houseKept.js`, `houseCrisis.js`, `crisisQuarrels.js`, `peaceEnds.js`). Advice: put newNamesOf of `houseKept.js` in a file of its own that imports none of the four, and let
  the three readers import it from there. Do not add a row to the list of the test. Lines of `houseKept.js` are cited by number in places, so look at those citations after the move.
- The closed lists that this lane has made longer (`domainGeneratorsBoundary`, `entropyRootCensus`, `presumedThings`, `tuningRegister`). Advice: close them once, after the last join, and not lane by lane.
- A conflict that ends because the first ruler is back is told by the door under the cause `peace_made`. No page prints the cause. Advice: leave it, and give it a cause of its own only if a page ever prints one.
- A seat lost in a settlement saved before this rule has no memory of its conflicts, so nothing ends there. Advice: leave it; guessing could end a conflict that was there all along.
- `houseChosenClausesOnPlayersPage`, one case, came with r1-crisis. Advice: the holder of that lane reads it before the join is called good.
- What is more than words is under "More than words", for the owner to strike.

**Words of the chair that are not on the lane**
- None is left undone. The ruling on the seat is in. Still in force when work stopped: this lane was not to touch `linesToday.js`, `linesThatFit.js`, `wantsThatFit.js`, `wantsStand.js`, `goneWords.js`,
  `wordsAnew.js`, `placesAnew.js`, `crisisCastsAnew.js`, `crisisWants.js` or `round2AfterSweep.js` any more, and f73f8ef11d is built on and never rewritten.

The eleven classes are closed.

## What stands
- CLASS 11, cured. The pages named under "What changes" are the pages where the words stand.
  - One table says where each part of the record is printed, and each field that is printed elsewhere (`src/copy/townPages.js`: PART_PAGE, WORDS_PAGE, FIELD_PAGES,
    read through `pagesThatSay`): every hook stands on Plot hooks, a conflict and a tension on Overview too, the state of order on Defence, the notable connection on
    Overview. `src/domain/townEdit/namesStanding.js` tells a field from its part where it is asked to (`apart`).
  - The record is read as the pages are handed it, through their one door (`printRecordOf`), and a page that composes its words is read by the functions it reads itself:
    Economics, Outlook, Resources, Institutions, Services, Defence, Daily life and Rumours, the mark on a person's card, the troubles of today, the Crisis page, what the powers say and the sayings on
    every card (`src/components/townPages/saidOnPages.js`). So a page that says a name for a mark alone ("Stopped for lack of iron.") is named like any other. What a page
    composes and no part stores has its page in the same table (`said.*`).
    The sayings and what the powers say stay in files of their own that load late: the two pages that change a settlement wait for them as they open (`withSayings`), and open
    without them where they do not come.
  - The pages of a new name ("Also renamed on", and an event's new name) read the same table: the door's line of a followed name says its field.
  - The names that still stand have the heading "Still named"; the lines that name nothing keep "What is left" (`WhatChanges.jsx`: `named` beside `left`).
  - Proof, both ways: a page that is named says the name, and a page that says it is named (`tests/helpers/stillNamedBothWays.js`). `tests/ui/stillNamedPages.test.jsx` asks it of
    sixty settlements, each with one thing taken out, over every page; the sweep of an import taken off (class 10) asks it of sixty more, where houses stop for want of the good.
    One line is set aside there, the heading "Disasters and famine" on Defence, which stands in every settlement.
    A line that supposes a siege ("under siege the outlying fields would be lost") does say "under siege", so Defence is named where a siege is taken out.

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

- CLASS 10, cured by the lanes that hold its members, and held together here: `tests/ui/importTakenOffPages1.test.jsx` to `importTakenOffPages5.test.jsx`, by
  `tests/helpers/importTakenOffSweep.jsx`. Sixty settlements, one import that houses live on taken off each, with no substitute, and every page printed. Held: a stopped
  house says so first and marks its services, the card of whoever keeps it says so, a stopped income brings in nothing, no trade "keeps everyone in work", the good
  itself is neither dear nor late, Economics names it among what is needed and not brought in, a watch short of arms is not "well equipped" and the defences are not
  "in good order", nobody has a line that the settlement refuses, the past stands, and so does every tie, by its two people and its kind. With the good put back everybody says again what they said.
  Before the lanes of round 2 were merged, this sweep was red on the pairs of r1-wealth, slips-economy and r1-crisis; it is green with them, and nothing waits.

- THE SEAT TAKEN BACK (the chair's word of 2026-12-26, on the case of `seatKept.test.js` that was red): a conflict between two other powers that was raised under another ruler
  goes when the first one is seated again, unless its maker wrote words on it or chose it (`peaceEnds.js`: raisedUnderAnother). The memory of a lost seat holds the
  conflicts that stood then, each by its two powers and its issue (`seatKept.js`: quarrels). It goes before the conflicts that come back with their power, since it may
  hold the matter of one of them: that is what kept the Elders' own from coming back. What the Occupiers leave stays the crisis's own matter (`crisisQuarrels.js`), and a
  seat lost in a settlement saved before ends nothing. The case is green as it was written; its rule has a case of its own beside it.

## Merged in
join-7, r2-trade, slips-economy, r1-wealth, r2-persons (slips-people and r1-ties come with it), conflict-people and r1-crisis. Two newer heads are not in, for the join: r1-wealth from ebb087fce6 on and r2-trade from
0cc4c40fef on; both meet this lane in `economicsCrisisMarks.js`, r2-trade in `linesThatFit.js` too, where lines stand side by side: keep both. Where they met this lane:
- `src/domain/people/linesThatFit.js`: a way of dealing is asked twice, of the settlement (waysStillBorne) and then of the person's own flaw (dealingsThatFit, r2-persons).
  Each looks for the next line with the other's question too. r2-trade's reader of the same name is gone: a trade at a stand is one more need, and stillBorne asks it.
- `src/domain/people/wantsThatFit.js` (r1-ties) says the next line of a list where a want cannot stand beside a tie, a house or a truce. It is asked at the print and at a
  birth's end, after this lane's own question; a want that a maker chose is left alone there too (the card's own mark since 2026-12-26: slips/STATE-people.md).
- `src/domain/display/economicsCrisisMarks.js`: incomeDescShown asks the five readers of an income's line one after the other. The four lines on wool and on the catch stood
  in two files; they have one home, `incomeOrdinaryLines.js`.
- `src/domain/summary/settlementQuickGuide.js`: r2-trade's question (a siege stops the passing trade), so that the first page loads no more.
- Two readers are gone, since nothing asked them any more: `newlyDeclared` (`src/data/people/linesSaidBefore.js`; every secret is asked of its own row) and `dealTroubleHooks` (the
  door asks the hooks through linesToday.js; a birth asks them as before).
- r2-persons asks `blocOfTheSplitStands` at every print, so the end of a change writes nothing for it. The tie grounds of r2-road are read by `factsOf`; nothing to add here.

## More than words (for the owner to strike)
- A line a maker CHOOSES on a person's page (not only one they write) is marked in the card's own ledger (`townPlaces.chosen` until 2026-12-26: slips/STATE-people.md), so that no later change deals it again. Until now nothing told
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

## What moved in a birth, and after a change
- A birth, laid beside the start commit seed for seed: the words of a few wants, places, limits and conditions that the finished record refused, the river line where
  nothing lands, and a hook, secret or way of dealing that its own row refuses. The same people, houses, goods, ties, powers, prices and figures; no draw moves.
- After a change, figures move by the chair's word alone: a settlement whose number of people was changed is worked with that number (class 5), and a famine that ran
  before the change keeps its months in store (class 6). One whose number was never changed comes out to the letter as before.
- The recorded settlements were red on the start commit and are not recorded again: generatorGoldenMaster, generatorGoldenMasterLit, dmLayerGoldenIsolation,
  dossierProseManifest, espionageDormancyFence (its driven golden), worldFactRederive (A7), rosterFinalUnderHeldRoster, heraldKnowledgeDeskGolden, safetyReaderBytes, goldenViewModel.
  tests/property/espionageRiderDormancyFence.test.js is green and its number has not moved.

## Red, and why
- Set to the new truth, each with the reason in its line: `houseAdd`, `houseCrisis`, `houseGoods`, `importCures` (a want to buy iron goes with the iron), `removePerson`, `personAttribute`, `personAttributeConstraint`,
  `personAttributeGoal`, `personAttributePresentation`, `personAttributeSecret`, `personTyped`, `townPlacePage`, `tailTies3Batch1` (two settlements re-keyed), `bar3PlacesRows` (the river line),
  `storedHookShown` (a birth stores no refused hook any more, so one is laid as an older settlement keeps it), `slipsEconomyWords` (one line, by r2-trade's class 12).
- `houseDescReader.walker` and `finalLinesPrintGate.walker` name `saidOnPages.js` with the maker as its audience.
- Lists that name every reader with its reason have a row for the lane's new files: `economyReadModelCoverage.walker`, `houseDescReader.walker`, `ruinFilterRoster.walker`,
  `goodNamesPrinted`, and `domainGeneratorsBoundary`: src/domain/townEdit/linesToday.js asks four writers of the forge, so that list and its count have grown by them.
  This is for the chair to see: it is the way of every row in that folder, and it is a list that would sooner shrink.
- `entropyRootCensus.walker` counts two more roots of a stream, each named there: linesToday.js (a refused want dealt again at a step's end) and wantsStand.js (the same for
  a birth's few). Neither draws from a birth's own sequence.
- tuningRegister.walker, red on the start commit too, counts one named number more in `src/domain/display/outlookShown.js` (from how many houses the row is one) and one in
  `src/generators/people/wantsStand.js` (how often a want is dealt again): for the chair to close.
- presumedThings.walker, red on the start commit too, gains two rows by this lane, for the chair to close: `src/generators/history/troubleHooksOf.js` (the pool of a trouble in
  its settled order, asked row by row after it) and `src/components/townPages/saidOnPages.js` (the incomes off the two lists, read as Economics prints them).
- `goalSentencesOnceInTown`: a want that a birth's finished record refuses is marked there as one that the last pass says over; its count of sentences said twice is
  untouched, and it found one fault of this lane, which is cured (a want dealt again could repeat a sentence that somebody had kept).
- New against the start commit and red with the lanes merged in, not by this one:
  - r1-crisis, red on that lane by the same names: `pageFramesRanked`, `siegeLinesCure` (one case), `factLayers.walker` (the register of the pools), `proseEntryContradiction.walker`,
    `proseWaveGate.walker` and `samenessHideable.walker` (one count each), `ruinFilterRoster.walker` (one reader more).
  - r1-crisis too, and for its holder to read: `houseChosenClausesOnPlayersPage`, one case, where a player's page of a settlement with a hidden house should print the line that a
    settlement without one prints.
  - The joined copy, red there by the same names: `oneSpelling.walker` (three), `seedNeverRendered.walker`, `tuningRegister.walker` (two rows whose numbers live elsewhere now).
  - `whatChangesFollows`: its largest settlement runs past the time limit of the test on the start commit too; under load the city does as well.
- `layerBoundaries`, the cycles of imports: red on the start commit with three files in one circle (`houseKept.js`, `houseCrisis.js`, `crisisQuarrels.js`), and four since conflict-people
  is merged in (`peaceEnds.js`, which reads newNamesOf of `houseKept.js`). The seat taken back adds nothing to it. For the close: newNamesOf in a file of its own opens the circle.
- Every other red in the files that were run is red on the start commit too, by the same name; so is the size of the worker's bundle (`generationWorkerLazy`), which is only
  measured where a build lies beside the tests.
- Three tests hold less of a card than they did, since what they held is asked again now: `houseGoods` and `houseAdd` (place, limit, condition, wants) and `houseCrisis` (the hooks
  of a trouble). Each asks in its place that no line moves which the settlement still gives (`movedForNothing`, tests/helpers/linesOfAfter.js).
## How to run the proof
`npx vitest run --maxWorkers=2 tests/domain/coherence/round2After1.test.js tests/domain/coherence/round2After2.test.js tests/domain/coherence/round2After3.test.js`
`npx vitest run --maxWorkers=2 tests/domain/coherence/round2AfterFigures.test.js tests/domain/coherence/round2AfterPeople.test.js tests/domain/coherence/round2AfterPlace.test.js`
`npx vitest run --maxWorkers=2 tests/ui/stillNamedPages.test.jsx tests/ui/importTakenOffPages1.test.jsx tests/ui/importTakenOffPages2.test.jsx tests/ui/importTakenOffPages3.test.jsx tests/ui/importTakenOffPages4.test.jsx tests/ui/importTakenOffPages5.test.jsx`
