# CONFLICT PEOPLE: STATE (lane/conflict-people-2026-12-25, from lane/join-6-2026-12-24; second turn on lane/join-7-2026-12-25)

The order: an active conflict between two powers stems from people at odds in them, the higher ranked first, and names one person a side.

## WHAT STANDS

- The six lanes that worked in the same files are merged in, in this order: cards-true, import-cut, tonight, economics-true, search-words,
  what-changes; at the start, after steps 1 to 7, and a last time before the last commit. One knot, at the last merge, in the two
  files of "What changes" that this lane and what-changes both wrote (src/components/townPages/followsTold.js,
  tests/helpers/whatChangesRead.js): both sides kept. That lane now tells no conflict with a power no page names; this lane's two
  lines follow the same rule.
- SECOND TURN: lane/join-7-2026-12-25 is merged in at its start (this lane was in that copy already, so nothing knotted). The chair
  ruled on the open points and ordered ten cures; they are under "THE SECOND TURN" below, and every part of this record is set to them.
- STEP 1, the one function: src/domain/people/pointPeople.js :: `pointPeopleOf(record, conflict)`. It answers one person a side, by id, in
  the order of the conflict's parties, and how they stand ("enemies", "rivals", "tense" or null). It draws nothing and stores nothing: a
  conflict still holds its six fields and no person, id or name (held by tests/ui/conflictPointPeople.test.jsx).
- STEP 2, the line printed: Relationships (RelationshipsTab.jsx :: ConflictEntry), Overview (OverviewTab.jsx), the dossier's search
  (the same entry, and domain/dossier/dossierSearch.js finds a conflict by its people's names), the PDF (pdf/lib/viewModel.js maps one
  named field, `pointPeople`, in both places a conflict is mapped; pdf/sections/Overview.jsx prints it) and Foundry
  (foundry/journalPages.js, the Power page, from the same field). The wording is one function for all of them:
  src/domain/display/pointPeopleLine.js. On the pages each name is a door to that person by id (primitives/EntityLink.jsx, through
  src/components/new/tabs/PointPeopleLine.jsx), so a rename follows by itself. Parties, issue, stakes and desc keep their text.
- STEP 3, readers: `readerPointPeopleOf(served, conflict)` in the same file, asked of the record the reader is served. See "THE SIX
  POINTS OF THE FIRST TURN, AS THEY STAND NOW", point 1.
- STEPS 4 AND 5: which pairs of powers come into conflict is chosen by the people at odds, the best places first; how grave a conflict
  is, is read from their places. STEP 6: peace ends a conflict. STEP 7: "What changes" says who stands for a power now and which
  conflict ends. Each has its own part below.
- All seven steps and the ten cures of the second turn are pushed; the tests named below are green; the pages were photographed in the
  first turn; the proof of the first turn has run, and the births were measured again for the gravity in the second.

## THE RULE OF THE PAIR, AS BUILT

- Whose side a person is on between two powers: the power they lead (first in it); else their home, the power their institution gives
  most to (the first of the highest shares, as generators/people/standing.js :: homePlaceOf reads it). So a leader counts for the power
  they lead though their home is elsewhere, and nobody is on both sides.
- At odds: an open tie of type enemy ("enemies") or rival ("rivals"), or an open tie of a tense kind ("tense"). Never a covert tie.
  Two ties between the same two: the stronger says how they stand.
- The best pair: the worse of the two places first (so two seconds stand before a first against a third), then the two places together;
  at equal places enemies and rivals before a tense tie; then the order of the roster. A place is the rank inside the party (1, 2, 3);
  a member with no rank counts as a fourth place.
- No pair at odds: the first in rank of each side, standing null: first the power's own side's people, then a member whose side is a
  third power. Whoever is on the other side of the two never stands for this one, so the answer does not turn on the order of the
  parties. A side with nobody answers nobody.
- Never a person marked ousted. Where that mark is written the person's rank in every power is cleared with it
  (src/domain/people/oustedPlace.js), so the maker's page and the reader's face read alike.
- People who are away, missing, imprisoned or dead: they stand like anybody else. The Power page lists and ranks them like anybody
  else and marks none of them, so the maker's page and a reader's page name the same people.

## THE TENSE KINDS TAKEN (the kind's key, the name it prints, its type in src/data/npcData.js)

1. gov_mil_friction, "Jurisdictional Tension", political
2. mutual_leverage, "Mutual Leverage", political
3. secret_between, "A Secret Between Them", political
4. econ_crim_exploitation, "Protection Arrangement", debt
5. gov_econ_dependence, "Financial Dependence", debt
6. family_complication, "Family Complication", family

The chair's ruling of the second turn: old_debt ("Outstanding Debt") and money_on_account ("Money on Account") are out, since their own
lines tell of thanks and patience and not of strain; secret_between stays, since all its lines state a strain. A test holds the table
against the store (tests/domain/people/pointPeople.test.js). The handlers' ties of debt are covert and never count.

## THE SIX POINTS OF THE FIRST TURN, AS THEY STAND NOW

1. READERS. A reader's page names a pair only where the two lead the two powers and stand at odds. What is guaranteed: the pair a
   reader's page names is the maker's own pair or nobody; every lesser pair prints nothing, and the two powers stand alone as before.
   The reading is the same code (`pairsAtOdds`). An ousted person is named on neither page (the reader's face).
2. THE MAKER'S CHOICE (ruled, cure 7). A conflict whose two powers or whose cause the maker chose never ends by peace. The record
   remembers the choice beside the ties its maker chose: `townPlaces.madeQuarrels`, one mark a conflict, by its issue (no two conflicts
   of a settlement share an issue, and a power's new name leaves it as it is). Written by src/domain/townEdit/setQuarrel.js, read by
   peaceEnds.js :: conflictsAtPeace. Nothing is written on the conflict; no database change; `townPlaces` is on no reader's face
   (src/domain/display/publicSafe.js takes it out in both its forms, and tests/domain/townEdit/peaceEnds.test.js holds it for the mark).
3. THE END AND THE PLACES (ruled, cure 1). The conflict ends, the places are laid once more without it, and there it stops. Where
   those places set two other people at odds across its two powers, the conflict has ended all the same: a birth too leaves two powers
   with people at odds and no conflict between them. The second look of the first turn is taken out.
4. A STEP TAKEN AND TAKEN BACK. A tie made friendly and then made its own again does not bring an ended conflict back: no conflict is
   born from a maker's tie. tests/domain/townEdit/placesAnew.test.js says so.
5. A GOAL IN THE MAKER'S OWN WORDS that names the issue of a conflict that ended stays as typed, and the maker is told (cure 6): the
   step's `left` holds a line for that person, cause `words_name_ended`, said as sentence 8 below. It never says "what you removed":
   nobody removed the conflict.
6. THE WORDS FOR A TENSE PAIR. "{X} for the Merchants, {Y} for the Artisans; there is tension between them." in one sentence, so that
   no sentence of five words or more stands twice on one tab (tests/components/tabSentencesOnce.test.jsx). "They are rivals." and
   "They are enemies." stand as the design has them.

## STEPS 4 AND 5, AS BUILT (src/generators/power/conflicts.js)

- HOW MANY conflicts: as before, from the pairs of powers a rival or enemy tie crosses by its people's homes; the same roll, then one
  pick of a cause for each. No roll more, none fewer, on the same stream.
- WHICH PAIRS (`pairsToFill`): every pair of powers with people at odds as the function of step 1 reads them, first by the best places
  at odds (the worse place of the two, then the two together), then in the order the pairs were always taken in. After them, so that
  the count stands, a pair that a rival or enemy tie crosses by homes while nobody stands at odds across it by the sides (one of the
  two leads the other power): rare, and it then names the first in rank of each side.
- THE PLACES FOR THE CHOICE (`placesForChoice`): laid by generators/people/standing.js :: layPlaces on copies of the people, over a
  copy of the record whose two conflict lists are empty. The birth, the remaking of the people and a later working all call it.
- HOW GRAVE (`gravityOf`), laid when the conflict is made (the chair's ruling of the second turn, cure 5): by the places of the two at
  odds, and the tie between them speaks both ways. The places: two who lead their powers, the highest step; both among the first
  three, the middle; a minor figure on a side, the lowest. The tie: enemies one step up, a tense tie one step down, rivals as the
  places say; held between low and high. So leaders who are enemies or rivals are high, leaders with a tense tie moderate; among the
  first three enemies high, rivals moderate, a tense tie low; with a minor figure enemies moderate, else low. Nothing is counted: a
  second pair at odds moves no step. No roll and no choice of pairs moves by it. `desc` says it in the sentence it always had
  ("... are in low conflict over ...").
- EVERY READER OF `intensity`, read for "low": Relationships printed "Low tension" already and orders high, moderate, low. The Overview
  printed "Moderate tension" for anything not high: it prints the same word and order as Relationships now. The PDF prints "Low
  tension" in its quiet tone; Foundry "(low)"; the plot hooks give a low conflict's hook the priority 5 they always held for it; the
  search ranks it last; the state prose has its pool for it. Weights: domain/institutions/houseBonds.js counts a low conflict as a
  moderate one, and domain/institutions/crisisAnswers.js as a lesser one; both left as they are. The stable chip, the powers' ties
  and the ruler's support read "high" alone.

## STEP 6, AS BUILT: PEACE ENDS A CONFLICT (src/domain/townEdit/peaceEnds.js, asked once by placesAnew.js)

- Where: in placesAnew.js, after the places are laid (settleStanding) and before a crisis is weighed (weighedInCrisis).
- A conflict ends where: it stood before the step and after it; two people stood at odds across its powers before the step; nobody does
  after it; everybody who stood at odds is still there; and two of them have no tie at odds left (the last three are one reading,
  src/domain/people/pointPeople.js :: peaceMadeIn). Then, by setQuarrel.js :: quarrelGone, the note between the two powers is taken
  back first, the conflict leaves both homes and the goals that spoke of it are dealt again, on a stream of the step's own; and the
  places are laid once more. There it stops.
- What its going leaves for the maker is handed on: peaceEnds.js :: endAtPeace answers `left`, placesAnew.js lays it into the list the
  door hands it, and door.js joins it to the step's own `left`.
- The door's lines: `{ op: 'remove', thing: { kind: 'quarrel', id }, cause: 'peace_made' }`, and the two lists as changed parts.
- Never ended: a conflict whose two powers or whose cause the maker chose (the mark above); a conflict the maker wrote words on (read
  from the saved row, as for a tie); one with nobody at odds before the step;
  one whose people at odds were taken away or ousted (it passes on, by the function of step 1 alone); one whose people changed sides
  while their tie stands; anything in a settlement with no seed.
- A person removed never ends one: tests/domain/townEdit/removePerson.test.js stands as it stood.
- An institution that comes back (cure 8): src/domain/townEdit/houseKept.js :: housePeopleBack gives a goal back, or leaves a returning
  person theirs, only while the conflict it speaks of stands (setQuarrel.js :: goalOfQuarrelGone); else the goal is dealt again by its
  writer, as a goal of a crisis that went is.

## STEP 7, AS BUILT: "WHAT CHANGES" (src/components/townPages/followsTold.js, src/copy/townPages.js)

- Under "Changed conflicts", before that part's own lines: for a conflict that stands before and after, one line for each side whose
  person is another now. It is the difference of two readings by the function of step 1, like every line of the column.
- Under "Ended conflicts": a conflict that went where peace was made across its two powers (`peaceMadeIn`, the reading the step itself
  ends it by) is said in the sentence of the order in place of the line "{power} against {power}: {issue}", so it is said once, also
  where the places laid anew set two others at odds. A conflict its maker deletes keeps that line.
- The column's own test reads both with a second reader that shares no code with the column or with step 1
  (tests/helpers/whatChangesRead.js :: standFor).

## WHERE THE CHOICE WAS NOT ONE RULE, AND IS NOW

At a working (the pipeline run again with the people held) the settlement has not yet been handed its seed at the moment the conflicts
are made, and the places break a tie between equals by a key of the seed. So a working laid other first places than the birth did and
chose other pairs: a crisis that came and left again left a conflict behind. The choice is handed the seed now
(src/generators/steps/assembleSettlement.js). Measured over births of all six sizes: a working chooses as the birth did in every one.

## THE SECOND TURN: THE TEN CURES, EACH WITH ITS CASE

Each case was run red with its cure taken out on the working tree and the file put back (the controls), then green with it.

1. The end stops after the places are laid once more. Cases: tests/domain/townEdit/peaceEnds.test.js, "the conflict ends though the
   places laid without it set two others at odds across its powers" and "What changes says that it ends, though two others stand at
   odds by then"; the door's case there no longer accepts a conflict that stands with nobody at odds.
2. Whoever is on the other side never stands for this one. Case: tests/domain/people/pointPeople.test.js, "whoever leads the other
   power never stands for this one, whichever of the two is named first".
3. An ousted person holds no rank. src/domain/people/oustedPlace.js :: oustedCard is used at both places the mark is written on a
   card: an institution closed by an event (src/domain/events/mutateEntities.js :: severCorruptionTiesTo) and a pulse's record of who
   was ousted (src/domain/worldPulse/npcAgency.js :: mirrorCorruptionOntoSettlement). Cases: tests/domain/people/oustedPlace.test.js
   (the function and both writers) and tests/security/conflictPeopleServed.test.js, "a leader ousted".
   WHAT ELSE READS THAT RANK: about fifty files of src read a person's rank in a power. Those that already leave an ousted person out
   read as before: the places and the unity (generators/people/standing.js, unity.js), the seat and its holder (domain/seat/seatRead.js,
   titleAsHeld.js, rulerOfOnePower.js, changeOfRuler.js, domain/rulingPower.js, domain/townEdit/seatKept.js), the Power page's strata
   (domain/dossier/powerStrata.js), the crisis cast, and this lane's own reading. The others now read an ousted person as a member
   with no rank, the same on every face: the card's line of places (domain/people/cardPowers.js, display/cardStandingRead.js), the
   people's page and the PDF, the hold of the criminals on the hall (people/hallCapture.js), patronage, the bonds of the institutions
   (institutions/houseBonds.js), the facts (facts/factsOf.js, officialsInPay.js, pairPlace.js), the goals of rank and the ties that
   lean on a place. No birth writes the mark, so no birth moves.
   STORED FIGURES: every test that holds a stored figure and touches a pulse, an event or an institution was run once with a probe on
   the clearing (never committed). Two of them clear a rank; neither moves by it: one is green, the other is a golden that is red on
   both trees by the births, with the same figure whether the rank is cleared or kept.
4. The tense kinds: see the table above. Cases: tests/domain/people/pointPeople.test.js (the table against the store, and "an old debt
   and money on account set nobody at odds"), tests/joins/conflictsSeam.test.js and tests/helpers/whatChangesRead.js set to it.
5. The gravity: see STEPS 4 AND 5. Case: tests/joins/conflictsSeam.test.js, "the gravity: by the places of the two at odds, enemies
   one step up, a tense tie one step down, held between low and high". Measured before and after over births of all six sizes; the
   table is with the chair, not here.
6. What a conflict's own end leaves is told. Cases: tests/domain/townEdit/peaceEnds.test.js, "a goal in the maker's own words that
   names the conflict is handed on, once a person, as naming what is gone" (the function, and the two sentences) and "a goal in the
   maker's own words that names a conflict which ends in peace is told to the maker" (through the door).
7. The maker's choice of a conflict is marked. Cases there: "a conflict whose two powers or whose cause the maker chose never ends by
   peace" and "a conflict whose cause the maker chose stands when peace is made, by a mark no reader is given" (through the door).
8. A goal of a conflict that ended is not given back. Cases there: "a goal that speaks of a conflict holds while that conflict stands,
   and no longer" and "an institution out, its person's goal speaks of a conflict that ends in peace meanwhile: back, the goal speaks
   of it no more" (through the door).
9. The head of tests/domain/people/pointPeople.test.js names files that exist. The count that could never fail is out of
   tests/security/conflictPeopleServed.test.js (it was nought on those settlements); the one in tests/ui/conflictPointPeople.test.jsx
   asks for more than nought, which its settlements hold.
10. This record says what is guaranteed for a reader, and nothing else of the reader's face.
11. (The chair's point 11.) Where nobody is paid for the watch (the village's own rota; facts/guardPay.js reads 'unpaid'), the quarrel
    "The cost of keeping the guard" hooked the month's wages or the tally of costs all the same. Each of the row's two hooks has a twin
    there, in place, as the paid case has: no redraw, no draw moves (src/generators/power/conflicts.js :: buildConflictPlotHooks;
    sentences 10 and 11 below). Both declare the watch they name. Cases: tests/joins/conflictsSeam.test.js, "the quarrel over the
    guard's cost, where the watch is an unpaid rota" (the function for both twins, and the one village of its family that holds the
    case); tests/domain/bar4SafetyKinds.test.js "F1 F2 F3" is green by it. The detectors stand as they were.
12. (The chair's point 12.) docs/implementation/PACKET_MANIFEST.json quotes the first line of `generateConflicts` as it reads now;
    `npm run validate:packets` is green. Nothing else in that file moved.

## THIRD TURN (on lane/join-7-2026-12-25, merged first)

1. A CRISIS THAT COMES AND GOES GIVES BACK THE CONFLICTS THERE WERE (the fault the lane of the old reds measured: after an occupation,
   an insurgency or a famine had come and gone the settlement kept another conflict than it had, and the ranks followed it; part of it
   was older than this lane). Measured here before the cure over every kind of crisis on twelve settlements: other conflicts after an
   occupation, an insurgency, a revolt of the unfree and a famine; after the cure, none after any kind, and the ranks as they were.
   THE WAY TAKEN, of the two named: the conflicts are kept by the crisis as an institution that leaves keeps them (houseKept.js), in
   the record's own memory: src/domain/townEdit/crisisQuarrels.js, `townPlaces.crisisQuarrels`, one entry a crisis: the conflicts
   before it, word for word, and which stood under it once its step had ended. It is on no reader's face.
   WHY NOT the whole record's way back (firstPlace.js, `_config.crisisWas`): that one is sealed on the whole record, so any change
   made in between breaks it and then nothing comes back, and it is laid for a settlement of the older seat law alone. The kept
   conflicts hold under any seat law, and each conflict is asked on its own when the crisis leaves: one that stood before the crisis
   and stands still is as it was, word for word; one the crisis took out comes back in its place; one that stood before it and under
   it and is gone since (its maker deleted it or gave it other powers or another cause, or peace was made) is not brought back; one
   the crisis brought leaves with it; one its maker chose stays as they made it, and nothing comes back between its two powers or
   over its issue; none stands whose power is gone; a power renamed meanwhile is read by its name of today. The ranks, the notes
   between the powers and the cards follow at the step's end, as after every step.
   MORE THAN ONE CRISIS: the one that came last gives back. One that leaves from under a later one goes by the working as before, and
   the next one keeps what the settlement would have without both. A SAVE OLDER THAN THE MEMORY, or a settlement born under its
   crisis: that crisis leaves by the working as before; held by a case: its conflicts are between powers that stand, and never none
   where there were some.
   Cases: tests/domain/townEdit/seatKept.test.js, "the Occupiers come and gone, on their own and after two changes of ruler", green
   and untouched; tests/domain/townEdit/crisisQuarrels.test.js: the rules on records made by hand, and through the door every kind of
   crisis on every size, a person taken away and a power renamed in between, a conflict set and one taken out under the crisis, two
   crises in both orders, a settlement born under a crisis, and an older save. The sweep is red without the cure.
   RED AND WHY, third turn: every test of tests/domain/townEdit and tests/domain/people, the Chronicle's four every-door files and the
   tests that name what this turn changed (192 files), and the walkers of tests/lint with the tests of tests/build (344 files), were
   run on this tree; each file that fails was run on the commit the turn began on, and names and failure texts compared. No test fails
   on this lane alone. One row more in tests/lint/observedShapeReaders.walker.test.js, the read of `crisisQuarrels` in the record's
   memory, of the same kind as its rows for every other reader of that memory; the estate's count of files is two more.
   NOT CURED, FOUND IN PASSING, older than this lane: with an insurgency standing, an occupation that comes and goes takes the
   speaker of the insurgency's own power away for good in a hamlet and a village (the power stays). And a crisis that comes and goes
   deals the goals of some people again, as it always did: the order asks for the conflicts, the people, the sides and the ranks.
2. A PLURAL EVENT NAME TAKES "ARE": src/generators/narrative/siegeCapability.js :: eventVerb chooses the verb by the name, over the
   store's plural names ("The Plague Years", "The Heresy Trials"). They are the keys of the page's own table
   (domain/display/historyShown.js :: EVENT_NAMES_SHOWN); the forge keeps its list beside the verb, since a generator that read the
   page's file would carry the forge onto the first page (tests/build), and the test holds the two lists to each other.
   Used in the sentence of living memory and in the two sentences of the settlement's character that set one great event before
   "is" (src/generators/narrativeText.js). The other sentences that name an event were read: their verbs are in the past and do not
   bend, and the two that say "is long past" and "is recent enough" name events of trade alone, none of which is plural.
   A page prints those two names as one thing ("The Plague"), as it did; its copy now sets the verb to that name again, so a page
   never reads "The Plague are". A save made before stored "is" and prints as it printed. The pool of living memory reads the name
   back from either verb. Cases: tests/generators/eventVerb.test.js (every event name of the store, the stored and the printed
   sentence, an older save, the town the fault was found in).

## FOURTH TURN (round 2; lane/join-7-2026-12-25 merged first, and again before the proof)

The whole of it stands in docs/chair/2026-12-25/round-2/STATE-conflict-people.md: what stands, what is still wrong, what is red and
why, and how to run the proof. In short:

1. A CONFLICT ENDS WHEN ONE OF ITS PARTIES IS NO LONGER A POWER OF THE PLACE (the chair's new word on R82), by whatever change, at
   the step's end (src/domain/townEdit/peaceEnds.js), unless its maker chose it by hand or wrote words on it. Where the lost party held
   the seat it passes to the new holder, if its matter is open to the two and the same two people stand for its sides. What went
   with a power comes back with it (`townPlaces.goneQuarrels`, in the record's own memory, on no reader's face). The rule that a
   conflict kept such a power by its name alone, written in the second turn's record and in gonePowers.js, holds no more but for
   the maker's own conflicts.
2. THE SECOND READER'S FIVE CURES on a crisis that comes and goes (src/domain/townEdit/crisisQuarrels.js, houseCrisis.js, one line in
   placeChange.js): a conflict drawn later over a matter of the crisis leaves with it; a conflict goes for want of a power only where
   the power leaves in that step; the kept conflicts are laid before the words the crisis left are dealt again, and a want that
   speaks of a conflict which is gone is dealt again; another size's names are laid on what the crisis kept; a later crisis keeps
   its list when an earlier one is taken off. The sixth, the verb after an event its maker renamed, is left with its reason.
   THIS CHANGES TWO SENTENCES OF THE THIRD TURN'S PART ABOVE: "one that came since by another road stays" holds for a matter that is
   not the crisis's own; "one that leaves from under a later one ... the next one keeps what the settlement would have without both"
   is now: each later one keeps its list with that crisis's part taken out.
3. ONE HELPER FOR THE VERB OF AN EVENT: isOrAre (src/domain/facts/shapingEvent.js). eventVerb and its list of plural names, named in
   the third turn's part above, are gone; the page's copy sets "are" to "is" only where the event stands alone as the subject.

No new sentence for a reader in this turn.

## FIFTH TURN (round 2, the second readers' nine points; lane/join-7-2026-12-25 merged before the proof)

The whole of it stands in docs/chair/2026-12-25/round-2/STATE-conflict-people.md, "THE FIFTH TURN". In short: a conflict its maker
took out under two crises stays gone; a crisis that leaves reckons with what went with a power meanwhile; the marks go with the
conflict, at the one save of every town page (src/store/quarrelMarks.js); what went with a power is kept while either of its two
powers is away, comes back in its place and with the wants that spoke of it, and takes the name its power bears at another size;
the conflicts are asked once more where a step's last weighing moved the list of powers; a conflict its maker deletes takes the
maker's mark with it. THIS CHANGES ONE SENTENCE OF THE FOURTH TURN'S PART ABOVE: the memory `townPlaces.goneQuarrels` names no single
power any more.

No new sentence for a reader in this turn.

## SIXTH TURN (round 2: one walk, five laws; lane/join-7-2026-12-25 merged before the proof)

The whole of it stands in docs/chair/2026-12-25/round-2/STATE-conflict-people.md, "THE SIXTH TURN". In short: one walk over chains of
a maker's steps drawn by a fixed seed, with five laws asked after every step (tests/domain/townEdit/conflictWalk.js and its test); the
class cured by what the walk found (what a crisis brought leaves by every way out; the seat's conflict follows the seat; the marks
go with the conflict also under another id and at Undo and Redo); and the readers' eight cases, each with its case.

No new sentence for a reader in this turn.

## WHAT IS NEXT

What the fourth turn leaves open stands in docs/chair/2026-12-25/round-2/STATE-conflict-people.md, "what is still wrong". Of the
earlier orders nothing is open on this lane. For whoever goes on:
1. The golden records, the bundles and the landing fixture are renewed once, by the chair, at the end (see RED AND WHY).
2. The chair is moving the conflicts from Relationships to Power in files this lane's second turn did not touch; the line of step 2
   and its test of the pages (tests/ui/conflictPointPeople.test.jsx) go with that.

## RED AND WHY (the second turn)

Compared by the names of the failing tests: this lane's tree against a second worktree at the commit the second turn began on
(lane/join-7-2026-12-25, which holds this lane's first turn).

- The named tests of this lane (the list under "Run again"): green, but for the cases named below as red on both trees.
- tests/property/espionageRiderDormancyFence.test.js: green, its number as it was.
- Every test that names a module this turn changed (108 files): no test fails on this lane alone. Red on both trees by the same names:
  tests/generators/powerEconomyFreshness.test.js (6), tests/domain/powerProseNameInSentences.test.js (4),
  tests/domain/generalStateProseDesk.test.js (2), tests/domain/display/priceMoves.test.js (2),
  tests/domain/display/goodNamesPrinted.test.js (1), tests/security/readersFace.pglite.test.js (1),
  tests/generators/powersReadTheRosterP31.test.js (one KEEP row), tests/domain/townEdit/setQuarrel.test.js ("a goal aimed at the other
  side follows the conflict": its pool holds no such goal), and tests/domain/townEdit/removeEntry.test.js ("a quarrel goes"): in one
  city under a siege, a conflict deleted takes the note of another pair of powers with it at the step's end, where the powers' figures
  are read again. That last one is not of this lane's files and is left for the chair.
- THREE REDS OF THE FIRST TURN, found in the second and cured: tests/build/domainGeneratorsBoundary.test.js (peaceEnds.js took a
  function straight from the generators; the taking out of a conflict is setQuarrel.js :: quarrelGone now, beside its sibling, and
  peaceEnds.js imports no generator module); tests/domain/townEdit/bookOfWorkings.test.js (a seed's premise, aimed again);
  tests/domain/townEdit/removeEntry.test.js, "a tie goes" (set to the truth that peace ends a conflict). The first turn had compared
  the walkers of tests/lint and not those of tests/build, and its run over tests/domain/townEdit was stopped unfinished.
- The walkers of tests/lint (but the one that is not to be run) and the tests of tests/build, 343 files: no test fails on this lane
  alone (the files that fail here were run again on the comparison tree, and their failure texts compared as well as their names).
  Rows of this turn's own inside walkers that are red on both trees: a literal sentence as a test anchor (cured: the sentence is
  composed in the test); a second reader of a goal's aim (cured: one reading, in setQuarrel.js, with no read site more). LEFT, and
  why: tests/lint/observedShapeReaders.walker.test.js counts one row more, the read of `madeQuarrels` in the record's memory. Every
  reader of that memory is such a row there already (`made`, `seats`, `houses`, `powers`, `governments`), since no birth writes the
  memory; its cure is that walker's own governed re-freeze, not a hand of this lane.
  tests/lint/sovereigntyLightingContract.walker.test.js counts the files of the estate, which is one more by the new source file;
  tests/lint/writerReach.walker.test.js counts one shape more in its corpus and one dark identity fewer.
- GOLDEN RECORDS, the bundles and the landing fixture: red on both trees, not renewed here (the chair renews them once at the end).
  The second turn moves the ones that hold a settlement's conflicts further (the tense kinds and the gravity), among them
  tests/property/heraldKnowledgeDeskGolden.test.js, whose figure moves by the births and not by the ousted person's rank.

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
- tests/generators/conflictRelationsTwin.test.js (three rows; red on the start commit, green now),
  tests/generators/power/bar2PeoplePowers.test.js (two rows) and tests/generators/powersReadTheRosterP31.test.js (two rows, one of
  them red on the start commit): each aimed again at the lowest seed of its family on which the row's own rule holds.
- tests/helpers/whatChangesRead.js: the second reader of "What changes" reads who stands for a power, and peace.
- tests/lint/nameListColumns.walker.test.js: one ruling more, for the new line's two names.

Set in the second turn:

- tests/domain/people/pointPeople.test.js: the table of the tense kinds is the store's political, family and debt kinds but for the two
  the chair took out; the tie read by its printed name is "Financial Dependence".
- tests/joins/conflictsSeam.test.js: its own list of the tense kinds, and the table of the gravity, by the chair's rulings.
- tests/helpers/whatChangesRead.js: its own list of the tense kinds; nobody of the other side stands for this one; a conflict that went
  is told as ended where two who stood at odds have no tie at odds left, whoever stands at odds by then.
- tests/domain/townEdit/peaceEnds.test.js: the branch that accepted a conflict standing with nobody at odds is gone; a conflict that
  stands has two at odds.
- tests/domain/townEdit/setQuarrel.test.js, "the two change places, and back again": the record is the first one again but for the
  mark that its maker chose the conflict.
- tests/domain/townEdit/removeEntry.test.js, "a tie goes": a tie taken away between the last two at odds ends their powers' conflict
  in peace (the first turn's step 6; this case was not in what the first turn compared), so the conflicts, the powers' note and a
  goal that spoke of the conflict may follow where the delta names the peace; counted, so the case is met.
- tests/generators/powersReadTheRosterP31.test.js (one row) and tests/generators/conflictRelationsTwin.test.js (three rows): each aimed
  again at the lowest seed of its family on which the row's own rule holds, since the gravity is read anew.
- tests/domain/townEdit/bookOfWorkings.test.js, "a conflict its maker changed stays": aimed again at the lowest hamlet of its family
  whose one conflict under a famine has a party that leaves with an institution.

## THE PROOF, AND HOW TO RUN IT AGAIN

Figures are kept outside the checkout. What they showed, in words:

a) Births, 40 quiet a size and 20 a size under one chosen crisis, six sizes, on this lane and on the start commit, read by one reading:
   - Every conflict names a person on each side; no side is empty where its power has people; nobody stands on both sides; both homes
     hold the same list.
   - The count of conflicts is the start commit's, size for size, quiet and under a crisis.
   - Conflicts whose two people both hold one of the first three places: measured, much more often than on the start commit, in
     every size from the hamlet up.
   - High, moderate and low: measured in the first turn, and again in the second, before and after the chair's ruling on the gravity
     (40 quiet births a size); the table is with the chair.
   - The pair the page names is the pair the choice was made by, but for a very few conflicts, all in settlements under a crisis:
     there the places are laid once more after the conflicts are made (generators/people/crisisPeople.js), and another pair at odds
     then stands before the chosen one.
b) The same births as a reader is served them at rest: where a pair is named it is the maker's own, in every case; no other pair in
   any. The other conflicts show the two powers alone.
c) The maker's steps over 72 settlements: peace made tie by tie between the point pair (by a tie deleted and by a tie made friendly)
   ended every conflict it was made for, and never while two still stood at odds; a point person removed ended none, and the conflict
   passed to the next pair at odds or to the next in rank; an institution taken out and put in again left the conflicts as they stood,
   every time; the door never wrote the record it was handed, so a step taken back lays the kept record back; the people made anew
   kept every born conflict in both homes. After each step: both homes alike, and no goal, note, hook or sentence left that speaks of
   a conflict that is gone. (What the record remembers of an institution that is out, to give it back, is kept in `townPlaces`, which
   no page prints and which is on no reader's face.) Run in the first turn, before the cures of the second.
d) The pages in Chromium at 1440, 768 and 390, a village and a city: Overview and Relationships on the maker's page, the search for a
   person's name, a shared page and a party's link (the backend answered from fixed data on this machine), and a page of the PDF. The
   line stands at 14 to 15 px in the entry's own line form, both names doors, nothing wider than the window.

Run again:
- The tests: GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 tests/domain/people/pointPeople.test.js
  tests/domain/people/oustedPlace.test.js tests/domain/townEdit/setQuarrel.test.js tests/domain/bar4SafetyKinds.test.js
  tests/domain/townEdit/crisisQuarrels.test.js tests/domain/townEdit/seatKept.test.js tests/generators/eventVerb.test.js
  tests/ui/conflictPointPeople.test.jsx tests/security/conflictPeopleServed.test.js tests/domain/townEdit/peaceEnds.test.js
  tests/joins/conflictsSeam.test.js tests/generators/conflictTouched.test.js tests/generators/conflictRulingIssue.test.js
  tests/domain/townEdit/placesAnew.test.js tests/domain/townEdit/setTie.test.js tests/store/pairSave.test.js
  tests/ui/whatChangesFollows.test.js tests/ui/whatChangesPages.test.jsx tests/components/tabSentencesOnce.test.jsx
  tests/generators/conflictRelationsTwin.test.js tests/generators/power/bar2PeoplePowers.test.js
  tests/generators/powersReadTheRosterP31.test.js
- The births (a, b): docs/chair/2026-12-25/conflict-people/proof/dump.mjs, then analyse.mjs; each file's head says how. For the start
  commit, run dump.mjs in a second worktree at that commit and read its files with this lane's analyse.mjs.
- "The pair the choice was made by" is read with one line set after `const chosenPairs = ...` in a scratch copy of
  src/generators/power/conflicts.js, never committed:
  `globalThis.__probe?.({ chosen: chosenPairs.map((p) => p.factionA.name + '~' + p.factionB.name), best: chosenPairs.map((p) => (p.best ? p.best.a.id + '/' + p.best.b.id : 'none')) });`
- The maker's steps (c): proof/proofC.mjs.

## NOT TOUCHED, AND LISTED

- The narration server's input reads `c.factions` of a conflict, which the record does not have (it has `parties`). Narration is closed;
  left as it is.
- The Summary tab (src/components/new/SummaryTab.jsx) prints conflicts with their two powers and "MOD" for anything not high. No page
  mounts it (src/components/dossier/dossierLazyTabs.js), so it has no line and no low word.
- The three highest hooks on Tonight: their rule is not changed. A conflict's own hook keeps the priority its gravity always gave it;
  more conflicts are high now, so their hooks stand higher more often.
- Narrated settlements, the campaign book and the world pulse: not looked at.

## EVERY NEW SENTENCE FOR A READER

All under a conflict, on Relationships, Overview, the search's results, the PDF's Overview and Foundry's Power page. Words in braces
are values of the record; a power takes its article as in every sentence ("the Merchants", "Religion").

1. "{person} for {power}, {person} for {power}." (two people, no pair at odds; the maker's pages, the PDF and Foundry alone)
2. "{person} for {power}, {person} for {power}. They are enemies."
3. "{person} for {power}, {person} for {power}. They are rivals."
4. "{person} for {power}, {person} for {power}; there is tension between them." (one sentence: see point 6 above)
5. "{person} for {power}." (one side has nobody)

Under "What changes" (the right column of the pages that add or edit):

6. "{person} now stands for {power} in the conflict over {issue}." (under "Changed conflicts"; the issue with a small first letter)
7. "The conflict between {power} and {power} ends." (under "Ended conflicts")

Under "Left as it was" (the same column), since the second turn:

8. "Some words on {person} still mention what is gone." (a goal in the maker's own words names a conflict that ended in peace;
   src/copy/townPages.js :: leftPlace, cause `words_name_ended`)
9. "Some words still mention what is gone." (the same, where the line names nobody; the function's own second form, as the sentence
   beside it has one)

A conflict's hook, wherever a conflict prints its hook, for the conflict "The cost of keeping the guard" in a settlement whose only
watch is the unpaid rota (the chair's words, letter for letter):

10. "The householders who take turns on the watch want to be paid for it, and neither side will say who should pay." (in place of
    "The guard has not been paid this month, and some of them have started taking payment in kind.")
11. "The roll of who has walked the watch, and how often, does not add up." (in place of "A tally of what the guard costs has been
    drawn up, and the numbers on it do not add up.")

Under History, the sentence of living memory, and the settlement's character, since the third turn (a verb, not a new sentence):

12. "The {event} are still present in living memory." where the event's name is plural, in the record as stored; a page prints such
    a name as one thing and says "The Plague is still present in living memory.", as before.
13. "The {event} are the one event people here still date things by; the rest of its history is quieter" and "The {event} are the one
    great event in its past, and what it faces now may be the second", likewise, for a plural name alone.

A word that stood already and stands in a new place: "Low tension" on the Overview, for a conflict that is low.
