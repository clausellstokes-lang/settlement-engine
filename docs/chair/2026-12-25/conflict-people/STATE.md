# CONFLICT PEOPLE: STATE (lane/conflict-people-2026-12-25, from lane/join-6-2026-12-24)

The order: an active conflict between two powers stems from people at odds in them, the higher ranked first, and names one person a side.

## WHAT STANDS

- The six lanes that worked in the same files are merged in, in this order: cards-true, import-cut, tonight, economics-true, search-words,
  what-changes. No knot had to be untied by hand.
- STEP 1, the one function: src/domain/people/pointPeople.js :: `pointPeopleOf(record, conflict)`. It answers one person a side, by id, in
  the order of the conflict's parties, and how they stand ("enemies", "rivals", "tense" or null). It draws nothing and stores nothing: a
  conflict still holds its six fields and no person, id or name (held by tests/ui/conflictPointPeople.test.jsx).
- STEP 2, the line printed: Relationships (RelationshipsTab.jsx :: ConflictEntry), Overview (OverviewTab.jsx), the dossier's search
  (the same entry, and domain/dossier/dossierSearch.js finds a conflict by its people's names), the PDF (pdf/lib/viewModel.js maps one
  named field, `pointPeople`, in both places a conflict is mapped; pdf/sections/Overview.jsx prints it) and Foundry
  (foundry/journalPages.js, the Power page, from the same field). The wording is one function for all of them:
  src/domain/display/pointPeopleLine.js. On the pages each name is a door to that person by id (primitives/EntityLink.jsx, through
  src/components/new/tabs/PointPeopleLine.jsx), so a rename follows by itself. Parties, issue, stakes and desc keep their text.
- STEP 3, readers: `readerPointPeopleOf(served, conflict)` in the same file, asked of the record the reader is served. See "WHERE THE
  DESIGN COULD NOT STAND AS WRITTEN", point 1.

## THE RULE OF THE PAIR, AS BUILT

- Whose side a person is on between two powers: the power they lead (first in it); else their home, the power their institution gives
  most to (the first of the highest shares, as generators/people/standing.js :: homePlaceOf reads it). So a leader counts for the power
  they lead though their home is elsewhere, and nobody is on both sides.
- At odds: an open tie of type enemy ("enemies") or rival ("rivals"), or an open tie of a tense kind ("tense"). Never a covert tie.
  Two ties between the same two: the stronger says how they stand.
- The best pair: the worse of the two places first (so two seconds stand before a first against a third), then the two places together;
  at equal places enemies and rivals before a tense tie; then the order of the roster. A place is the rank inside the party (1, 2, 3);
  a member with no rank counts as a fourth place.
- No pair at odds: the first in rank of each side, standing null: first the power's own side's people, then a member whose side is
  elsewhere. A side with nobody answers nobody.
- Never a person marked ousted.
- People who are away, missing, imprisoned or dead: they stand like anybody else. The Power page lists and ranks them like anybody
  else and marks none of them; only an ousted person is left out of the ranks. A reader's record carries none of these marks, so any
  other rule would give the maker's page and a reader's page different people.

## THE TENSE KINDS TAKEN (the kind's key, the name it prints, its type in src/data/npcData.js)

1. gov_mil_friction, "Jurisdictional Tension", political
2. mutual_leverage, "Mutual Leverage", political
3. secret_between, "A Secret Between Them", political
4. econ_crim_exploitation, "Protection Arrangement", debt
5. gov_econ_dependence, "Financial Dependence", debt
6. old_debt, "Outstanding Debt", debt
7. money_on_account, "Money on Account", debt
8. family_complication, "Family Complication", family

That is every political kind and every kind of debt of the store, and the one family kind, which is a complication by its own name. A
test holds the table against the store (tests/domain/people/pointPeople.test.js). The handlers' ties of debt are covert and never count.

## WHERE THE DESIGN COULD NOT STAND AS WRITTEN

1. READERS. The design: the same function over the served record, and the pair is the maker's own or none. The plain function cannot hold
   that. A served record does not say what it leaves out, so a pair found in it may stand behind a pair that only the maker's record has,
   and then a reader would be told another pair than the maker. The nearest thing that keeps the meaning: a reader's page names a pair only
   where no other pair could stand before it, that is, where the two lead the two powers and are at odds by a tie the served record
   shows. Every lesser pair prints nothing, and the two powers stand alone as before. The reading is the same code (`pairsAtOdds`).
   One limit left: a served record does not carry the mark "ousted", so it cannot leave such a person out.
2. THE MAKER'S CHOICE. The design: never end a conflict that carries the maker's choice. A conflict whose powers or cause the maker
   chose leaves no mark on the record or on the saved row (only the maker's words do), and no new field was to be added. What is held:
   a conflict the maker wrote words on never ends; a conflict with nobody at odds across its powers before the step never ends, which
   is the chosen conflict the design names. A chosen conflict between powers whose people are at odds ends like any other when the
   maker makes peace between them; "What changes" says so before the step is taken, and the step can be taken back.
3. THE END AND THE PLACES. The design: if one ended, the ranks are laid once more, then stop. The places read the conflicts, so laid
   without the conflict they can set two other people at odds across the same two powers. Then the conflict would have ended with
   people at odds standing across it. So the end is asked once more by the places laid without it: only if nobody stands at odds by
   those either does the conflict end; else it stands as it stood. Each conflict is asked once; no loop.
4. A STEP TAKEN AND TAKEN BACK. A tie made friendly and then made its own again does not bring an ended conflict back: no conflict is
   born from a maker's tie (the order did not ask for that). tests/domain/townEdit/placesAnew.test.js says so now.
5. A GOAL IN THE MAKER'S OWN WORDS that names the issue of a conflict that ended stays as typed: the maker's words are never rewritten.

## STEPS 4 AND 5, AS BUILT (src/generators/power/conflicts.js)

- HOW MANY conflicts: as before, from the pairs of powers a rival or enemy tie crosses by its people's homes; the same roll, then one
  pick of a cause for each. No roll more, none fewer, on the same stream.
- WHICH PAIRS (`pairsToFill`): every pair of powers with people at odds as the function of step 1 reads them, first by the best places
  at odds (the worse place of the two, then the two together), then in the order the pairs were always taken in. After them, so that
  the count stands, a pair that a rival or enemy tie crosses by homes while nobody stands at odds across it by the sides (one of the
  two leads the other power): rare, and it then names the first in rank of each side.
- THE PLACES FOR THE CHOICE (`placesForChoice`): laid by generators/people/standing.js :: layPlaces on copies of the people, over a
  copy of the record whose two conflict lists are empty. The birth, the remaking of the people and a later working all call it.
- HOW GRAVE (`gravityOf`), laid when the conflict is made: high where the two lead their powers; moderate where both are among the
  first three; low where a minor figure stands on a side; one step up for enemies or for more than one pair at odds, never above high.
  `desc` says it in the sentence it always had ("... are in low conflict over ...").
- EVERY READER OF `intensity`, read for "low": Relationships printed "Low tension" already and orders high, moderate, low. The Overview
  printed "Moderate tension" for anything not high: it prints the same word and order as Relationships now. The PDF prints "Low
  tension" in its quiet tone; Foundry "(low)"; the plot hooks give a low conflict's hook the priority 5 they always held for it; the
  search ranks it last; the state prose has its pool for it. Weights: domain/institutions/houseBonds.js counts a low conflict as a
  moderate one, and domain/institutions/crisisAnswers.js as a lesser one; both left as they are. The stable chip, the powers' ties
  and the ruler's support read "high" alone.

## STEP 6, AS BUILT: PEACE ENDS A CONFLICT (src/domain/townEdit/peaceEnds.js, asked once by placesAnew.js)

- Where: in placesAnew.js, after the places are laid (settleStanding) and before a crisis is weighed (weighedInCrisis).
- A conflict ends where: it stood before the step and after it; two people stood at odds across its powers before the step; nobody does
  after it; everybody who stood at odds is still there; and two of them have no tie at odds left. Then the note between the two powers
  is taken back first (factionDynamics.js :: withoutQuarrel), the conflict leaves both homes, and the goals that spoke of it are dealt
  again by setQuarrel.js's own following (`goalsOfQuarrelGone`), on a stream of the step's own.
- The door's lines: `{ op: 'remove', thing: { kind: 'quarrel', id }, cause: 'peace_made' }`, and the two lists as changed parts.
- Never ended: a conflict the maker wrote words on (read from the saved row, as for a tie); one with nobody at odds before the step;
  one whose people at odds were taken away or ousted (it passes on, by the function of step 1 alone); one whose people changed sides
  while their tie stands; anything in a settlement with no seed.
- A person removed never ends one: tests/domain/townEdit/removePerson.test.js stands as it stood.

## STEP 7, AS BUILT: "WHAT CHANGES" (src/components/townPages/followsTold.js, src/copy/townPages.js)

- Under "Changed conflicts", before that part's own lines: for a conflict that stands before and after, one line for each side whose
  person is another now. It is the difference of two readings by the function of step 1, like every line of the column.
- Under "Ended conflicts": a conflict that went with nobody left at odds across its two powers, where two were, is said in the sentence
  of the order in place of the line "{power} against {power}: {issue}", so it is said once. A conflict its maker deletes keeps that line.
- The column's own test reads both with a second reader that shares no code with the column or with step 1
  (tests/helpers/whatChangesRead.js :: standFor).

## WHERE THE CHOICE WAS NOT ONE RULE, AND IS NOW

At a working (the pipeline run again with the people held) the settlement has not yet been handed its seed at the moment the conflicts
are made, and the places break a tie between equals by a key of the seed. So a working laid other first places than the birth did and
chose other pairs: a crisis that came and left again left a conflict behind. The choice is handed the seed now
(src/generators/steps/assembleSettlement.js). Measured over births of all six sizes: a working chooses as the birth did in every one.

## WHAT IS NEXT

1. The proof over generated settlements (a to c), the remaining pictures (the player view, the search, a page of the PDF).
2. The walkers compared by name once more, the type gates, the six merges once more, the last commit.

## RED AND WHY

Named tests, run over this lane and over the start commit (the six merges) in a second worktree, the failing names compared:
- Red on the start commit too, the same names, not of this lane: tests/domain/generalStateProseDesk.test.js (2),
  tests/domain/powerProseNameInSentences.test.js (4), tests/generators/conflictRelationsTwin.test.js (3).
- tests/joins/conflictsSeam.test.js had two red on the start commit (a hand-made cast with no shares); both are green now.
- tests/domain/townEdit/setQuarrel.test.js, "a goal aimed at the other side follows the conflict": red on the start commit too, the
  same name; not of this lane.
- tests/lint (the walkers, but the one that is not to be run): after steps 1 to 3 the failing names were the same as on the start
  commit, name for name. Inside two walkers that are red on the start commit this lane had added rows of its own (any-holes in two new
  files; one unruled list): both are cured, and the count of any-holes is the start commit's again, file for file. To be compared
  once more at the end.
- Expected red because of this lane, and left for the final join: every golden record that holds a settlement's conflicts or a line
  made from them (both masters, the 360 fence, the world-fact digests, the engine bundle, the landing fixture, the censuses), and
  the PDF view model's golden record, which also holds the new field `pointPeople`. To be listed by name here.
- tests/property/espionageRiderDormancyFence.test.js: green, its number as it was.

## TESTS SET TO THE NEW TRUTH, EACH WITH ITS REASON IN ONE LINE AT THE TEST

- tests/joins/conflictsSeam.test.js: "each conflict is grounded in a rival or enemy tie" reads people at odds by their sides now,
  with a reading of its own; the hand-made cast holds its shares (a home is read by the share); "strongest first, intensity from the
  tie count" is "the best places first, the gravity from the places"; one case more for the steps of the gravity.
- tests/generators/conflictTouched.test.js: the two at odds lead their powers, so the sentence says high where it said moderate.
- tests/generators/conflictRulingIssue.test.js: aimed again at the lowest seed of 400 that draws the cause with its own hook.
- tests/store/pairSave.test.js: aimed again at the lowest seed of its family on which its premise holds (it was red on the start
  commit at that premise; green now).
- tests/domain/townEdit/placesAnew.test.js, "a tie given another kind and its own again": where the first step ended a conflict in
  peace, the conflict stays ended and the places need not be the same.
- tests/domain/townEdit/setTie.test.js, "another NPC at either end": the addresses a step takes away may hold the address of a conflict
  that ended in peace, beside the tie's.
- tests/helpers/whatChangesRead.js: the second reader of "What changes" reads who stands for a power, and peace.
- tests/lint/nameListColumns.walker.test.js: one ruling more, for the new line's two names.

## HOW TO RUN THE PROOF AGAIN

GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/domain/people/pointPeople.test.js tests/ui/conflictPointPeople.test.jsx tests/joins/conflictsSeam.test.js tests/generators/conflictTouched.test.js tests/generators/conflictRulingIssue.test.js tests/domain/townEdit/peaceEnds.test.js tests/domain/townEdit/placesAnew.test.js tests/domain/townEdit/setTie.test.js tests/store/pairSave.test.js tests/ui/whatChangesFollows.test.js tests/ui/whatChangesPages.test.jsx

## EVERY NEW SENTENCE FOR A READER

All under a conflict, on Relationships, Overview, the search's results, the PDF's Overview and Foundry's Power page. Words in braces
are values of the record; a power takes its article as in every sentence ("the Merchants", "Religion").

1. "{person} for {power}, {person} for {power}." (two people, no pair at odds; the maker's pages, the PDF and Foundry alone)
2. "{person} for {power}, {person} for {power}. They are enemies."
3. "{person} for {power}, {person} for {power}. They are rivals."
4. "{person} for {power}, {person} for {power}. There is tension between them."
5. "{person} for {power}." (one side has nobody)

Under "What changes" (the right column of the pages that add or edit):

6. "{person} now stands for {power} in the conflict over {issue}." (under "Changed conflicts"; the issue with a small first letter)
7. "The conflict between {power} and {power} ends." (under "Ended conflicts")

A word that stood already and stands in a new place: "Low tension" on the Overview, for a conflict that is low.
