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

## WHAT IS NEXT

1. Peace ends a conflict; "What changes" says who now stands for a power and which conflict ends.
2. The proof over generated settlements, the remaining pictures (the player view, the search, a page of the PDF), the type gates, the
   six merges once more.

## RED AND WHY

Named tests, run over this lane and over the start commit (the six merges) in a second worktree, the failing names compared:
- Red on the start commit too, the same names, not of this lane: tests/domain/generalStateProseDesk.test.js (2),
  tests/domain/powerProseNameInSentences.test.js (4), tests/generators/conflictRelationsTwin.test.js (3), tests/store/pairSave.test.js (1).
- tests/joins/conflictsSeam.test.js had two red on the start commit (a hand-made cast with no shares); both are green now.
- tests/lint (the walkers, but the one that is not to be run): being compared by name with the start commit. To be filled in here.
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

## HOW TO RUN THE PROOF AGAIN

GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/domain/people/pointPeople.test.js tests/ui/conflictPointPeople.test.jsx tests/joins/conflictsSeam.test.js tests/generators/conflictTouched.test.js tests/generators/conflictRulingIssue.test.js

## EVERY NEW SENTENCE FOR A READER

All under a conflict, on Relationships, Overview, the search's results, the PDF's Overview and Foundry's Power page. Words in braces
are values of the record; a power takes its article as in every sentence ("the Merchants", "Religion").

1. "{person} for {power}, {person} for {power}." (two people, no pair at odds; the maker's pages, the PDF and Foundry alone)
2. "{person} for {power}, {person} for {power}. They are enemies."
3. "{person} for {power}, {person} for {power}. They are rivals."
4. "{person} for {power}, {person} for {power}. There is tension between them."
5. "{person} for {power}." (one side has nobody)
