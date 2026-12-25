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

## WHAT IS NEXT

1. The pages photographed (a village and a city; 390, 768, 1440).
2. Which pairs of powers become a conflict (by the best ranks at odds), and how grave each is (high, moderate, low), as one commit.
   The Overview prints "Moderate tension" for a conflict that is not high; it must print "Low tension" before a low one is made.
3. Peace ends a conflict; "What changes" says who now stands for a power and which conflict ends.
4. The proof over generated settlements, the type gates, the six merges once more.

## RED AND WHY

- Being measured against the start commit (the six merges): tests/lint, by name. To be filled in here.
- Expected red because of this lane, and left for the final join: the golden record of the PDF view model
  (tests/pdf/__snapshots__/goldenViewModel.test.js.snap), which now holds the field `pointPeople` on each conflict.

## HOW TO RUN THE PROOF AGAIN

GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/domain/people/pointPeople.test.js tests/ui/conflictPointPeople.test.jsx

## EVERY NEW SENTENCE FOR A READER

All under a conflict, on Relationships, Overview, the search's results, the PDF's Overview and Foundry's Power page. Words in braces
are values of the record; a power takes its article as in every sentence ("the Merchants", "Religion").

1. "{person} for {power}, {person} for {power}." (two people, no pair at odds; the maker's pages, the PDF and Foundry alone)
2. "{person} for {power}, {person} for {power}. They are enemies."
3. "{person} for {power}, {person} for {power}. They are rivals."
4. "{person} for {power}, {person} for {power}. There is tension between them."
5. "{person} for {power}." (one side has nobody)
