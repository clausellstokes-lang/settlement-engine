# ROUND 2, CONFLICT PEOPLE: STATE (lane/conflict-people-2026-12-25, its fourth and fifth turns; lane/join-7-2026-12-25 merged before each proof)

## STOPPED 2026-12-26 08:49 UTC

All work on contradictions pauses until the site is open; nothing of this lane goes into the release. It is kept whole, and is taken up
again from here. For whoever does, knowing nothing of the session that wrote it:

THE COMMIT: the source and the tests stand at 0a3c8b425f, the merge of lane/join-7-2026-12-25 at a3f2e27b (it met no clash). After it came this page.

DONE AND PROVED: the reader's points 1, 2, 3 and 5, and r2-after's question (THE SEVENTH TURN below: what, where, and by which case).
Green on this source, each file whole: tests/domain/townEdit/{crisisQuarrels,peaceEnds,setQuarrel,removeEntry,lastWeighingPowers,conflictWalk,
seatKept}.test.js, the lane's three sweeps (tests/domain/coherence/round2ConflictPeople*.test.js), tests/store/{quarrelMarks,namesFollow,
townEditWordsFollow,lastChange,townEditSession}.test.js, tests/domain/factionRename.test.js, tests/domain/editKit/wordsFollowNames.test.js,
tests/architecture/layerBoundaries.test.js, and the spies' fence, whose number did not move. Types, strict types and lint: with the push.
The walk by hand over other seeds, before the last merge: clean but for the chain named under "Left for after the opening".

NOT PROVED, AND NOT TO BE TAKEN FOR GREEN:
- the whole of tests/domain/townEdit and of tests/domain/coherence on this source: neither was run in this turn. Run both by name, once;
- `npm run build` and `node scripts/boot-smoke.mjs --dist dist`: the build was started and stopped by the pause;
- the lane has no end line and no reader has read this turn: it is NOT CLEARED. Its row on the board (lane/reads-2026-12-26,
  docs/chair/2026-12-26/reads/BOARD.md) still speaks of da6070c42d.

HALF DONE: nothing. No file is left mid-change.

OPEN: "Left for after the opening", below. Then the proof above, the commit "CONFLICTS END:", and the reader.

## THE SEVENTH TURN (2026-12-26): THE READER'S POINTS, UNDER THE LINE "GOOD ENOUGH"

The points: docs/chair/2026-12-26/reads/conflict-people.md on lane/reads-2026-12-26. lane/join-7-2026-12-25 merged first.

1. CURED. A conflict with its maker's words stands once and under the new name after a change of size (houseWorking.js ::
   wordedQuarrelsStay, by the names of today). Its words' address follows once the record has landed (store/quarrelMarks.js ::
   wordsMovedWith, laid by components/editKit/namesFollow.js as halves of the same change, so "Undo" takes them back); the words on
   the card of a power that another size calls otherwise go the same way. Until then, and in a working copy of more steps, such a
   conflict is known by every id its card had (peaceEnds.js :: wordedQuarrelsOf).
2. CURED. What comes back is asked of the place as it stands (setQuarrel.js :: quarrelBorne: the forge's own filter without the
   kinds of power, which a change of ruler moves): what it does not bear is kept on. A hook that is so no more gives way to the one
   the forge would give (hooksAsBorne). The same class met in the measuring: after another ruler was chosen a conflict stood on
   under a siege that stops it, for no working would draw it over those powers and so none moved it; it ends where a step takes its ground, and is kept (peaceEnds.js ::
   borneNoMore).
3. CURED. The maker's mark holds the two powers and the issue, read by the names of today (setQuarrel.js :: isMakersQuarrel); a
   mark of an older save holds the issue alone and is read by it. Two tests of the mark are set to the new truth.
4. LAID IN FROM r2-after: raisedUnderAnother (peaceEnds.js), asked before what comes back, with its memory (seatKept.js ::
   rememberSeat) and its case. The memory holds here also the conflicts that waited when the seat was lost (for a crisis's end, or
   for a power that was away), else one that a crisis gave back under the other ruler went with the first ruler's return.
5. THE WALK asks for numbers the door accepts, writes words on conflicts, gives them other powers or issues, chooses another
   government, renames the power in the seat, and fails where more than a twentieth of what it asks of the door is refused. A sixth
   law: what its maker wrote on or chose stands, once, and the words' address names it.
   A seventh law: every other conflict is one the place bears.
EACH CASE WAS RED on the source before this turn (in a second worktree) and is green: crisisQuarrels.test.js (the mark; the walls; the
hook of a siege), conflictWalk.test.js (words or a choice, then another size, then a crisis or a ruler; another ruler, then a siege),
tests/store/namesFollow.test.js (a village made a town, "Undo" and "Redo"). The case of a quarrel raised under another ruler came with
r2-after's cure (seatKept.test.js).
THE READER'S POINTS 4 AND 6, LOOKED AT: 4 is left (below). 6 needs no cure: a restored version is settled in one act by the server
(migration 266, store/wholeStateWrite.js), which leaves nothing open that its maker can have closed.
crisisQuarrels.js reads a maker's new names through setQuarrel.js :: todaysNames, which takes newNamesOf from newNames.js: the file
is letter for letter the one of slips-people.

### Left for after the opening

- A want that names a person who has another name since, or has left, comes back as it was when its conflict does (another ruler, that
  person changed, the first ruler again: three changes). Cure: keep the person's id beside the want and ask it at the return.
- A famine, another ruler under it, the famine lifted and laid once more: the second famine leaves a conflict that the first had
  taken out. No page is false by it; the walk's law c calls it another moment. Six changes in a row.
- What stood on this page as left before: the place in the order after a crisis; a mark that comes back shut after its maker took it
  off the passed conflict; a conflict that comes back worded with its two powers the other way round; after a change of size a
  conflict that passed with the seat beside one the new size drew over the same issue.
- Two powers that exchange their names: a maker's mark on a conflict of one of them is read by the name, so it goes with the name.

## STOPPED 2026-12-26 07:22 UTC

All work on this lane stopped here by order; the release goes on under another account. For whoever takes it over, knowing nothing
of the session that wrote it:

WHAT IS FINISHED AND PROVED: all six turns of this lane. The last end is commit da6070c42d ("CONFLICT PEOPLE END A SIXTH TIME"); the
commit that holds every cure and the last merge of lane/join-7-2026-12-25 (at 9211ccf979) is 25f2eb4081. Nothing was changed after
da6070c42d but this section. What each turn did, and its proof, stands below, the newest turn first.

WHAT IS HALF DONE: nothing. No file is left mid-change, no patch is laid aside, the tree was clean at the stop.

WHAT IS RED AND WHY: see "RED AND WHY, THE SIXTH TURN" below. In short: no test is red on this lane alone, but
tests/build/generationWorkerLazy.test.js is over its ceiling wherever a built site exists (the joined tree's, not this lane's: in
the fifth turn the worker's bundle was the same file on both trees).

WHAT WAS NOT PROVED ON THE LAST TREE: after the last merge only this turn's own tests, the walk, the three sweeps, the fence, the
build and the boot smoke were run, and the push's gates (types, strict types, lint). The whole of tests/domain/townEdit and
tests/domain/coherence, and the comparison of the walkers and build tests with the joined lane's head, were run on the tree of the
merge before it (the joined lane at 9df3f057). ADVICE: run those two folders by name once on da6070c42d before the join takes it.

THE READ THAT WAS UNDER WAY: a second chair was reading this lane at da6070c42d. Its board is
docs/chair/2026-12-26/reads/BOARD.md on lane/reads-2026-12-26; at the stop the row said READING, with no verdict, and the points
were to stand in conflict-people.md beside the board. ADVICE: take the lane as not yet cleared; if that file holds points, they are
the next work here, to be cured as classes (a rule and one sweep), not case by case.

OPEN QUESTIONS, EACH WITH THIS LANE'S ADVICE:
1. Law c of the walk counts who holds the seat, and the size, as part of "the same powers". ADVICE: keep it; a conflict that went
   with the seat stands with the seat's holder, so without the holder the law cannot hold.
2. "The seat's conflict follows the seat" (peaceEnds.js :: seatFollowed) goes further than the chair's word on R82, which spoke of
   the moment the holder leaves: a conflict that had passed to a holder ends, and is kept, when the seat moves on to a power it
   cannot pass to. ADVICE: keep it; it is what makes the second visit of a ruler find the conflicts of the first. It wants the
   chair's yes.
3. A kept conflict waits where only a crisis's own conflict is in its way (it was forgotten before). ADVICE: keep it.
4. The readers' case 2 (a conflict passed to a crisis's own power) is held by a hand-made record alone; no walk met it through the
   door. ADVICE: leave it so unless a settlement is found where it happens.
5. The walk's births are forged with crises off and fixed seeds, not with the forge button's own settings. ADVICE: walk a few chains
   over births as the button sends them once that file can be read from this lane.
6. Left by the chair's word, and still so: the place in the order after a crisis; a mark that comes back shut after its maker took
   it off the passed conflict; a conflict that comes back worded with its two powers the other way round.
7. Found in passing, not cured: after a change of size a conflict that had passed with the seat can stand beside one the new size's
   working drew over the same issue.

THE CHAIR'S WORDS THIS LANE HOLDS THAT STAND ON NO OTHER PAGE OF THE LANE:
- The sixth turn's order: cure the class, not the cases; one walk beside the seat's test over chains of steps drawn by a fixed seed,
  with five laws after every step (they stand under "THE SIXTH TURN" below as built); print the shortest chain that breaks a law,
  cure, and walk again with other seeds until two runs of different seeds are clean; keep in the suite as many chains as take a few
  seconds; what a maker typed or chose stands word for word; no draw of a birth moves; no new row, heading or feature; no test
  weakened.
- Of the marks: on the record, in commit messages and in test titles only "the marks go with the conflict" is written.
- The one case that stays as it is: a maker's own conflict goes with a crisis's power.
- At the join the wiring census counts this lane's file crisisQuarrels.js (the joined lane has taken the census again since).
- A verdict of the second chair stands for one commit id only; while a row says READING the lane's builder does not push, for the
  reader may lay small cures on the lane itself; CLEARED means the join takes the lane by itself.
- The stop: start nothing new, save and push what stands, write this section, cancel every reminder, end.

REMINDERS: the one this lane had (to look at the board) is cancelled; none is set.

HOW TO GO ON: `git fetch origin lane/conflict-people-2026-12-25`; read this file and docs/chair/2026-12-25/conflict-people/STATE.md;
the walk is tests/domain/townEdit/conflictWalk.js and conflictWalk.test.js (by hand: WALK_SEED, WALK_CHAINS, WALK_STEPS).

The order: docs/chair/2026-12-25/round-2/ORDER.md and conflict-people.md on lane/r2-after-2026-12-25 (read there, not merged), and
the chair's message of the fourth turn. The lane's own record of all four turns: docs/chair/2026-12-25/conflict-people/STATE.md.

## THE SIXTH TURN: ONE WALK, FIVE LAWS, AND THE CLASS CURED BY WHAT IT FOUND

THE WALK: tests/domain/townEdit/conflictWalk.js (the steps, the laws, the walk's own book) and conflictWalk.test.js (the suite's chains
and the chains that broke a law before their cure). A forged settlement, and over it a chain of a maker's steps drawn by a fixed seed:
a crisis added, one taken off (also from under another), another ruler, the first one again, a person, an institution or a tie taken
out, an institution built again, a power renamed, another size, a conflict deleted, a conflict or one part of it marked by its maker,
the mark taken off, a step undone, done again. After every step:
  a. a conflict's two sides are two powers that stand, and no conflict stands twice (two powers, whichever is named first, one issue);
     its two homes hold the same;
  b. what a crisis brought is gone when that crisis is gone, however it was passed on: by the walk's book of what each crisis brought,
     and by the issues only a crisis opens, which also holds for a settlement born in the crisis;
  c. a conflict no crisis brought is never lost by a crisis or a ruler coming and going: with the same powers, the same holder of the
     seat, the same size and the same crises as at an earlier moment, and nothing since but crises and rulers, the same conflicts stand;
  d. the marks go with the conflict, under whatever id it stands now, until its maker takes them off;
  e. a step undone gives the record before it, done again the record after it, and d holds across both.
THE WALK KEEPS ITS OWN BOOK, apart from the code it asks: which conflict is which across a step is read off the two records. The record
goes through the one door; the marks are carried as the one save carries them. A chain that breaks a law is printed at its shortest
(steps are left out one at a time while the same law still breaks). By hand: `WALK_SEED=<a word> WALK_CHAINS=<how many a settlement>
WALK_STEPS=<how long>` with the test file's name walks every size.
TWO THINGS THE LAWS HAD TO SAY MORE EXACTLY, found while writing the walk: a conflict's whole card is never taken from the copy that
is given out (that it stands is no secret): a mark on the whole card holds back its parts, so d asks the parts. And who holds the
seat is part of "the same powers" in c: a conflict that went with the seat stands with the seat's holder, so two moments with the same
list of powers and another holder are not the same moment.

WHAT THE WALK FOUND, each cured and walked again; the chains stand in the test, each red on the head the fifth turn pushed:
- b: a crisis in, a second in, the first taken off from under it: what the first brought stood on. CURED in crisisQuarrels.js ::
  quarrelsBack: by every way out (the last crisis, one from under later ones, one nothing is kept of) what that crisis brought leaves
  both homes and the memory of what went with a power; of a crisis nothing is kept of, by its own issues alone.
- d: a marked conflict, then another size or a power of it renamed: the same conflict under another id. CURED in peaceEnds.js ::
  quarrelCardsMoved (the readers' case 3): every conflict that stood before the step is looked for after it by its two powers,
  whichever is named first, under the names of today, and its issue.
- c: the seat goes round (another ruler, the first one, a third, the second again): the second visit of a ruler did not find the
  conflicts of the first. CURED in peaceEnds.js :: seatFollowed: THE SEAT'S CONFLICT FOLLOWS THE SEAT. A kept conflict whose lost power
  held the seat keeps the two people who stood for its sides, and is asked again whenever the seat has another holder than the power
  it stands with: from the conflict as it first stood, it passes to the holder of today where its matter and its people fit, else
  it ends and is kept. So who holds the seat tells what stands, by whatever road the seat came there.
- c: a ruler, a crisis, the first ruler, a second crisis, the first crisis off, another ruler, the second crisis off, the first ruler:
  the first conflict was lost. Two cures: a kept conflict that cannot stand again only because a crisis's own conflict is in its way
  waits for that crisis (peaceEnds.js :: backWithTheirPowers; it was forgotten); and when a crisis leaves from under a later one, what
  is kept of a power that is away is none of the later crisis's own when the working draws it again (crisisQuarrels.js, `aside`).
- d: a conflict marked, a crisis that takes it out, another size, the crisis gone: it came back under the name its power bears at
  that size and its marks stood at the card it had when it was kept. CURED: a crisis's kept conflict that another size renames keeps
  the id its card had (crisisQuarrels.js :: quarrelsRenamed, `cards`), and the marks are carried from there. This closes what the
  fifth turn's record named as not covered.
- c: a crisis took out one of two conflicts that had stood over one issue before it, and when it left the issue counted as taken by
  the other: the one it took out did not come back. CURED in crisisQuarrels.js :: without: an issue is in the way only where the
  conflict that holds it came since. Case by hand: crisisQuarrels.test.js, "two conflicts stood over one issue before the crisis ...".
- c, found by tests/domain/townEdit/seatKept.test.js once the joined lane's newer births were merged ("the Elders, on the list
  again ..."): another ruler, a crisis whose own conflict is over the same issue, the first ruler again: the conflict that had
  passed did not become the first one again, for its own issue counted as taken. CURED in peaceEnds.js :: backWithTheirPowers: a
  conflict that comes back out of what it passed into is not kept out by that issue.
- ONE FINDING WAS THE WALK'S OWN BOOK, not the code: a marked conflict whose passed form had ended was still known to the book by
  that form, and a conflict a later crisis drew for the same two powers and issue was taken for it. The book knows such a conflict
  by its first form again.
TWO RUNS OF DIFFERENT SEEDS WERE CLEAN on the last source, each over every size; before them nearly every run of a new seed had
found one chain more.

THE READERS' EIGHT CASES, each reproduced red on the fifth turn's head (in a second worktree) and green now:
1. (must) CURED. src/components/lastChange/takeBack.js :: layRecord asks store/quarrelMarks.js before it writes the record, with the
   steps walked from the one side to the other (as taken, or last first). Case: tests/store/quarrelMarks.test.js, '"Undo" and "Redo"
   carry them too ...'. The walk cannot find it: its own undo carries the marks as the cured save does.
2. (must) CURED. A conflict that had passed to a crisis's own power: when that crisis leaves, the passed one leaves with it and the
   first one waits for its powers as one that ended, so it stands again at that step's end (crisisQuarrels.js :: quarrelsBack).
   Case by hand: crisisQuarrels.test.js, "a conflict that had passed to the crisis's own power ...". NOT FOUND THROUGH THE DOOR: in
   the walks no conflict passed to such a power, for the crisis's own working takes the first holder's conflict out before the
   step's end asks.
3. (must) CURED: above, under d. Cases: the walk's chains, and peaceEnds.test.js, "the cards a step moved ...".
4. (should) CURED. The chained return: the marks at the card of what it had passed into are carried too, whether that one stood until
   then or had itself gone with a power. Case: the same test.
5. (should) CURED. The wants kept with a conflict take a power's new name with the entry: read by today's names, and renamed in place
   at another size (crisisQuarrels.js :: renamedEntry). Case: peaceEnds.test.js, "a power renamed while it is away ...".
6. (should) CURED: above, under b. Case by hand: crisisQuarrels.test.js, "what a crisis brought is gone with it by every way out ...".
7. (should) CURED. A crisis that leaves from under a later one: what came by another road while the later one stood is set aside
   when that one's list is noted anew, so it does not go with it. Case: crisisQuarrels.test.js, "a crisis leaves from under a later
   one: what came by another road ...".
8. (small) CURED. src/store/townEditSession.js :: writeTownEdit asks once more, after the wait for the marks, whether the saved
   settlement is still the one the working copy began from and the working copy still the one that asked. Case:
   tests/store/quarrelMarks.test.js, "the saved settlement moved while the marks were written ...".

LEFT, BY THE CHAIR'S WORD, AND NAMED:
- the place in the order after a crisis: a conflict given back at a crisis's end may stand at another place in the list than before;
- a mark that comes back shut after its maker took it off the passed conflict: the carry keeps the old card's marks, so the first
  card is marked again when the conflict returns to it;
- an issue taken by a crisis's own conflict: a kept conflict now waits for that crisis (above), so the four steps of that case give it
  back; what is left is that it comes back as the working words it where the working drew it again first (its two powers may be
  named the other way round), not always word for word.

LINES CHANGED IN FILES ANOTHER LANE HOLDS, in this turn: src/components/lastChange/takeBack.js (the marks asked before the record
is laid, ten lines, and three lines of its head); src/store/townEditSession.js (the second asking, seven lines).
THE MEMORY, MORE: an entry of `townPlaces.goneQuarrels` may hold `who`, the two people who stood for the conflict's sides when its
power left with the seat; an entry of `townPlaces.crisisQuarrels` may hold `aside` until its list is noted anew. Neither is printed
or given out. An entry of the crises' memory may also hold `cards`, the ids a renamed kept conflict's card had.

RED AND WHY, THE SIXTH TURN. The joined lane was merged twice in this turn: before the proof, and once more after it (one knot, in
crisisQuarrels.js: this lane's text and imports stand, the reader of a maker's new names taken from newNames.js as the joined lane has it).
- tests/domain/townEdit and tests/domain/coherence, every file by name, with the named tests of the store and the pages and the
  spies' fence: green on the tree of the first merge, on the last source. The fence's number did not move. One test went red there
  first, tests/domain/townEdit/seatKept.test.js, "the Elders, on the list again ...", and is cured (above); none is red now.
- After the second merge the turn's own tests, the walk, the three sweeps, the fence and the census of streams were run again: green.
  The whole of the two folders was not run again on that tree.
- The walkers of tests/lint and the tests of tests/build by name, without the nine closed files, on the tree of the first merge:
  every file that fails here was run on the joined lane's head too, and the failing names and whole texts compared. The same on both
  sides, but for the estate's count of files (the lane's own files more), one row fewer here in the walker of presumed things, and
  tests/build/generationWorkerLazy.test.js, which reads a built site and found one here and none there. In the fifth turn both trees
  were built and the worker's bundle was the same file on both; they were not both built again in this turn.
  The wiring census is red on neither side alone now: the joined lane has taken it again.
- Types and strict types: no regression, on the tree of the first merge; the push's own gates ask them of the last tree. Lint: clean.
  The build: done, on the last tree. `node scripts/boot-smoke.mjs --dist dist`: PASS.
- RECORDED GOLDENS AND VIEW MODELS MOVED BY THIS TURN: none. No draw of a birth moved.
- No test was deleted, skipped or weakened. No test of another's was set to a new truth in this turn.
- RED BEFORE THE CURE, on the head the fifth turn pushed, in a second worktree: the walk's own seeded chains, the chains that broke a
  law (all but the one of Undo and Redo, which the walk's own book carries on both heads), the store's cases of Undo, Redo and the
  wait, and the hand-made cases of the readers' cases 2 to 7. NOT RUN THERE: the hand-made case of the shared issue and the chain of
  the kept conflict that another size renames, which were written after that worktree had moved on.

## THE FIFTH TURN: THE SECOND READERS' NINE POINTS, EACH WITH ITS CASE

Two readers went over the fourth turn's two commits; the chair's message of the fifth turn names nine points and one missing proof.
Each is cured with a case that is red on the head the fourth turn pushed and green now (each was run there, in a second worktree).

1. (must) CURED. A CRISIS THAT LEAVES FROM UNDER LATER ONES (crisisQuarrels.js :: quarrelsBack): each later crisis keeps its list
   without what stood under it and ended since: of a middle one, what the next crisis did not find standing; of the last one, what
   does not stand as the step begins. So a conflict its maker took out under two crises stays gone when both have left. One that a
   later crisis itself took out is no such conflict and is still given back. Cases: tests/domain/townEdit/crisisQuarrels.test.js,
   by hand ("two crises, a conflict its maker took out under both ...") and through the door ("two crises in, a conflict of before
   them taken out by its maker ...").
2. (must) CURED. A CRISIS THAT LEAVES AND WHAT WENT WITH A POWER MEANWHILE (crisisQuarrels.js, with peaceEnds.js): what that crisis
   brought leaves the memory of the conflicts that went with a power, by the test the crisis's own list is asked by (it stood under
   the crisis and not before it, or it is over a matter of the crisis), and so does the conflict it had passed into; a conflict of
   before the crisis that is kept out only because its power is away is handed on to that memory, to come back with its power. One
   that stood before the crisis and went with its power under it is kept as it stood before the crisis, word for word (the working
   under a crisis may name its two powers the other way round). Cases: the same file, by hand ("what went with a power meanwhile
   ...") and the four steps through the door ("a crisis gives the ruler another conflict for its own; another ruler; the crisis
   out; the first ruler again: the conflicts there were").
3. (must) CURED. THE MARKS GO WITH THE CONFLICT. src/domain/townEdit/peaceEnds.js :: quarrelCardsMoved answers, from a step's two
   records and what the first remembers, which conflict's card the step moved: one that passed with the seat, one that came back
   (also under a name its power took meanwhile), one given back at a crisis's end. The one save every town page writes by
   (src/store/townEditSession.js :: writeTownEdit) asks src/store/quarrelMarks.js before the record: over every step of the working
   copy the marks at a card a conflict left are carried to the card it has, the old kept, by the carry a power's new name uses
   (domain/display/veilRename.js :: carryWritingsTo), and written first, on the row as read then
   (store/shareVeilFirst.js :: closeShareFirst); refused there, the save is refused and nothing is written; once the record has
   landed the carried marks are written (writeCarried). EVERY DOOR: every town page saves through that one function (the adding and
   removing page, the powers' page, the place's page, the deleting page, the pair's page, the backs' and the rumours' pages), so no
   page has a road of its own. A row with no marks, and a save that moved no conflict's card, read and write nothing more.
   Cases: tests/store/quarrelMarks.test.js (another ruler chosen; the first ruler again; the write refused; nothing moved) and
   tests/domain/townEdit/peaceEnds.test.js ("the cards a step moved ...").
   NOT COVERED, AND SAID: a conflict kept by a crisis whose power was called otherwise by a change of size under that crisis comes
   back under the new name, and the marks it had under the old name are not found, for the crisis's list is renamed in place and
   keeps no first id. A power its maker renamed under the crisis is covered.
4. (should) CURED. peaceEnds.js :: backWithTheirPowers and endAtPeace: an entry is kept as long as either of its two powers is away,
   and a conflict that loses both in one step is kept too; it stands again once both stand. Where what it passed into is itself
   kept (the new holder's conflict went with the other power), the first one comes back and the passed one is forgotten; while the
   first holder is still away, the passed one comes back. Cases by hand in peaceEnds.test.js ("an entry is kept as long as ...",
   "both its powers leave in one step ...", "where what it passed into is itself kept ...").
5. (should) CURED. src/domain/townEdit/placesAnew.js :: placesAnew: where the step's last weighing leaves another list of powers
   than it found, the conflicts of the powers that are gone or back are asked once more (peace is not asked again). Case:
   tests/domain/townEdit/lastWeighingPowers.test.js. THE WEIGHING IS STOOD IN FOR THERE: in the searches made over forged settlements
   under every kind of crisis, no step's last weighing moved the list by itself, so the case sets what the weighing leaves and goes
   through the one door.
6. (small) CURED, and it stayed small. The wants that spoke of a conflict when its step began are kept with it. What each was dealt
   is read when the next step begins, for the step's own end may deal a want before the conflict goes (it named the power that left)
   and word it once more after. Each is given back with the conflict where its person still had that dealt want when the step of
   the return began, and no words of the maker's stand on it. Cases: peaceEnds.test.js by hand ("the wants its going dealt anew
   ...") and tests/domain/townEdit/seatKept.test.js through the door ("a want that spoke of a conflict which went with the seat
   ..."). In the forged settlements searched nobody's own want spoke of such a conflict at birth, so the door case sets one,
   written as the writers' own table writes it.
7. (small) CURED. A conflict's place is read from the list as it stood when the step began, and those that come back in one step
   are laid in the order of their places. Case: peaceEnds.test.js ("two that end in one step come back in the order they stood in").
8. (small) CURED. src/domain/townEdit/removeEntry.js :: removeQuarrel takes the maker's mark out with the conflict
   (setQuarrel.js :: makersMarkGone), and the step's list names the record's memory. Case: tests/domain/townEdit/removeEntry.test.js
   ("a conflict its maker chose and then deletes ...").
9. (small) CURED. A kept conflict is read by the name its power bears when it stands again: the name its maker gave it since, else
   the name of the row that is the same power at another size, where one stands (crisisQuarrels.js :: todaysNames: the Elders and
   the Officials; the Manor, the Gentry and the Nobility). The memory is not renamed ahead of time for a power that is away, for the
   place may give that power back under either name: the seat's own record gives the Elders back as the Elders also in a town (the
   fourth turn's case "a crisis in, the village made a town, the crisis out" holds that). Cases: crisisQuarrels.test.js by hand
   ("another size calls a power otherwise ...") and seatKept.test.js through the door ("a small place whose first ruler has gone
   is made a town ...").

THE PROOF THAT WAS MISSING: tests/domain/townEdit/seatKept.test.js, "another ruler, and the first one again: the conflicts whole, in
both their homes", over every other ruler of every forged settlement of that file. It is green on the fourth turn's head too: a
guard, not a cure.

THE ONE CASE LEFT AS IT IS, by the chair's word: a maker's own conflict goes with a crisis's power.

THE MEMORY, AS IT IS NOW (`townPlaces.goneQuarrels`; its reader and writer stand in crisisQuarrels.js, for both files keep it): one
entry a conflict: the conflict as it stood, its place, the id its card had, what it passed into, and the wants that spoke of it. It
names no single power any more: the powers that are away are read off the conflict. It is printed on no page and is on no reader's
face.

LINES CHANGED IN FILES ANOTHER LANE HOLDS, in this turn: src/domain/townEdit/placesAnew.js (r2-after), by the chair's point 5: the
call of endAtPeace takes its `settle` from a name, and seven lines after weighedInCrisis ask once more; one helper line reads the
names of the powers. src/store/townEditSession.js :: writeTownEdit (the save's own file; no lane of round 2 is named for it): the
marks asked before the record and told once it has landed.

A CORRECTION OF THE FOURTH TURN'S RECORD: it said that the door's own proof finds unlisted differences when another ruler or
government is chosen "on a settlement of the smallest size". It is so at every size, and no test of the estate holds a choice's
list to that proof: a choice lists what it lists. So it is no fault found, only a thing this lane's sweeps do not ask.

FOUND IN PASSING, NOT CURED: after a change of size, a conflict that had passed with the seat can stand beside one the working of
the new size drew over the same issue (two conflicts, one issue). The working sets a conflict it did not draw aside by its two
powers, not by its issue; it does the same with a conflict its maker gave other powers.

RED AND WHY, THE FIFTH TURN. The joined lane was merged a fourth time before these runs, with no knot. It moved once more after them,
by tests and its record alone (no file under src), and was merged a fifth time; on that tree the turn's own tests, the three sweeps,
the fence and the census of streams were run again, green.
- tests/domain/townEdit and tests/domain/coherence, every file by name, with the named tests of the store and the pages that the turn
  touches and tests/property/espionageRiderDormancyFence.test.js (138 files): green. The fence's number did not move.
- The walkers of tests/lint and the tests of tests/build by name, without the nine closed files: every file that fails here was run on
  the joined lane's head too, and the failing names and the whole failure texts were compared. The same on both sides, but for:
  1. tests/lint/proseWiringCensus.walker.test.js, two tests, RED ON THIS LANE ALONE: the stamp's count of files, one more here
     (crisisQuarrels.js). See "for the close".
  2. tests/lint/observedShapeReaders.walker.test.js, one test, red on both sides: one row more here, the third turn's; by the two
     counts the fourth and the fifth turn add none.
  3. tests/lint/sovereigntyLightingContract.walker.test.js, one test, red on both sides: the estate's count of files, seven more here.
  4. tests/build/generationWorkerLazy.test.js, "the generation worker bundle stays under its measured ceiling": red here and not
     run there, for it reads a built site and the second worktree had none. Both trees were then built: the worker's bundle is the
     same file on both, to the byte and by its name, so this lane moves nothing in it. The ceiling is the joined tree's to settle.
- Types: no regression. Strict types: no regression. Lint: clean. The build: done. `node scripts/boot-smoke.mjs --dist dist`: PASS.
- RECORDED GOLDENS AND VIEW MODELS MOVED BY THIS TURN: none. No draw of a birth moved; the cures act at a maker's step and at the save.
- TESTS SET TO THE NEW TRUTH IN THIS TURN: tests/domain/townEdit/peaceEnds.test.js, two lines of the fourth turn's own cases that read
  the memory's old shape (the power's name), each with its reason at the line. No test was deleted, skipped or weakened.
- RED BEFORE THE CURE: each new case was run on the head the fourth turn pushed, in a second worktree, and seen red there: the
  hand-made cases of points 1, 2, 4 and 7, the door cases of points 1, 2, 6, 8 and 9, the stood-in weighing of point 5, and three of
  the four cases of the marks (the fourth holds that nothing is read where nothing moved, and is green on both). NOT RUN THERE: the
  hand-made cases of the wants, of the moved cards and of another size's names, which were written after or read what that head
  does not have.

## FOR THE CLOSE

- docs/content/wiring-census.json counts the files of src/domain and src/generators, and this lane adds one:
  src/domain/townEdit/crisisQuarrels.js. Take it again at the join by its own writer: `node scripts/wiring-census.mjs`. Its dry read
  on this lane moves the stamp alone, no row and no stamped hash.
- New files of the fifth turn: src/store/quarrelMarks.js, tests/store/quarrelMarks.test.js,
  tests/domain/townEdit/lastWeighingPowers.test.js. The registers that count files or readers move by them and are renewed at the
  close, as the others.

## WHAT STANDS (the fourth turn)

CLASS 1 (must), "a conflict keeps a power that has left the list": CURED, by the chair's word on R82.

- THE RULE, in one place: src/domain/townEdit/peaceEnds.js :: endAtPeace, asked once at every step's end by placesAnew.js, as it was
  for peace. A conflict with a party that is no power of the place ends there, in both its homes, with its note between the two powers
  and the wants that spoke of it (setQuarrel.js :: quarrelGone, the same way out as for peace). It ends by whatever change took the
  power off the list: nothing asks which step it was.
- NEVER ENDED: a conflict its maker chose by hand (setQuarrel.js :: isMakersQuarrel) or wrote words on. It keeps the power by its name
  alone, and no other line calls that power one of the place: nobody is a member of it, no row and no note between powers names it,
  and nobody speaks for it in the conflict's own line. Held by tests/domain/coherence/round2ConflictPeopleMakers.test.js.
- A POWER THAT ONLY GOES BY ANOTHER NAME IS NOT GONE: the step that renames it renames its conflicts (a maker's name, another size's
  name), so no party is off the list at the step's end.
- IT PASSES WITH THE SEAT where the lost party held the seat before the step and another power holds it now, if the matter is open to
  the two (setQuarrel.js :: quarrelPassed: the matter is among those the forge would open between them, or it is a matter any two
  powers may have; their pair is free) and the same two people stand for its two sides before and after (people/pointPeople.js). The
  new holder takes the old one's place; the issue, the stakes and the gravity stay; its sentence is written anew by the conflict's own
  writer. Else it ends.
- WHAT WENT WITH A POWER COMES BACK WITH IT: the record remembers such a conflict (`townPlaces.goneQuarrels`; its shape since the
  fifth turn stands above). It is printed on no page and is on no reader's face. When the power is a power of
  the place again, the conflict stands again as it stood and where it stood, or the one it passed into is the old one again: unless
  that one is the maker's by now or gone, the two powers quarrel by another hand, the issue is taken, or the other power is gone. So
  another ruler and the first one again leaves the conflicts as they were (tests/domain/townEdit/seatKept.test.js, untouched, green).
- A SETTLEMENT WITH NO SEED deals no want, so nothing ends there, as nothing ended there in peace: its conflicts stay as they stood.
- EVERY CONFLICT KEEPS ITS PEOPLE: nothing here moves a person; who stands for a side is read from the record when a page prints.
- A DRAW OF A BIRTH MOVES NOWHERE: nothing in the forge is touched. The wants that are dealt again are dealt on a stream of the step's
  own, as they were for peace.

THE MEMBERS, each:
- another ruler chosen (rulerChoose.js) and another government (governmentChoose.js), through choiceWeighed.js: cured at the step's end.
  The working still moves no conflict; the comment in choiceWeighed.js says what follows.
- houseWorking.js :: goesWithItsPower: it decides only for a conflict of the maker's own (the two places that ask it hold such
  conflicts alone). Its rule is the chair's word already: such a conflict stays, but for the reader's face and where a crisis ends and
  takes its powers along. Its comment says so now; no line of code in it moved.
- houseKept.js, an institution built again that brings back a kept conflict whose party is gone: closed by the step's end, which runs
  after it. In the sweep: an institution removed and built again.
- gonePowers.js: its "one exception" is struck from the comment; the file's code needed no change, since the end of the step follows it.
- Overview and Power, and the speakers' line: they print what the record holds, so they follow. No page was changed.
- tests/domain/townEdit/goneFromEveryLine.test.js: set to the new truth, the reason at the test. tests/domain/townEdit/rulerChoose.test.js,
  "no line of the record tells that it was chosen": it stands unchanged and green, for no party of its settlement's conflicts leaves.

THE SWEEPS (tests/domain/coherence, each file under a minute on this machine):
- round2ConflictPeople.test.js: births of every size, then another ruler, then another one after that. Red on the start commit.
- round2ConflictPeopleKinds.test.js: another government, a crisis in and out, an institution removed and built again, another size, an
  occupation in and out. Red on the start commit, by a want that spoke of a conflict which was gone (point 3 below).
- round2ConflictPeopleMakers.test.js: what stays for its maker's sake. Green on the start commit too: it guards what must not move.
- round2ConflictPeopleTowns.js: the births. THE BIRTHS take the forge's own settings (store/configSlice.js :: DEFAULT_CONFIG) with every
  dial left to chance. The button's own settings stand in a file of lane/r2-after-2026-12-25 that this lane was not to read; if they
  differ from these, the births here are not the button's.
- The door's own proof is asked in these sweeps of the conflicts, of what the record remembers and of the wants alone: see "still wrong".

## THE SECOND READER'S POINTS

1. (must) CURED. crisisQuarrels.js :: without: a conflict drawn later under a crisis over a matter of that crisis (the forge's own table
   of what a crisis opens, setQuarrel.js :: issuesOfCrisis) leaves with it, unless it is the maker's, stood before the crisis, or
   another crisis that stands opens the same matter. Held by hand, red without the cure. THE CASE NAMED (a crisis in, an institution
   in, the crisis out) stands as a sweep, and it only guards: in its settlements, and in a search over part of the catalogue, no
   institution drew such a conflict, so the door never met the rule.
2. (must) CURED. A conflict goes for want of a power only where that power leaves in this very step; the maker's conflict whose power
   was gone before the crisis came stays. Held by hand, red without the cure.
3. (must) CURED. houseCrisis.js :: applyCrisis lays the kept conflicts before the words the crisis left are dealt again, and a want
   that still speaks of a conflict which is gone is dealt again (not one in the maker's own words). The sweep: under every kind of
   crisis and after it, on every size, no want answers true to goalOfQuarrelGone. Red without the cure.
4. (must) CURED. placeChange.js lays its renamed pairs on what a crisis kept (crisisQuarrels.js :: quarrelsRenamed), and on what went
   with a power. One more thing the case needed: the working at another size names the same two powers the other way round, so a
   conflict is known in that file by its two powers, whichever is named first, and its issue. Case: a crisis in, the village made a
   town, the crisis out. Red without the cure.
5. (small) CURED. A crisis taken off from under later ones: each later one keeps its list with that crisis's part taken out. Cases by
   hand and through the door (three crises, the first taken off first, then the last, then the middle one). Red without the cure.
6. (small) NOT CURED, for the cure is not small. The verb follows the name where the forge writes the sentence. A name the maker gives
   an event is laid on every linked word by src/domain/editKit/wordsFollowNames.js, which is outside this lane's files, and it also
   passes over words the maker typed: a cure there would write another verb into a maker's own sentence. A cure at the print step
   would have to know the forge's sentences from the maker's on every page that prints them.

## ONE HELPER FOR THE VERB OF AN EVENT (B): DONE

isOrAre (src/domain/facts/shapingEvent.js) alone is asked. eventVerb and PLURAL_EVENT_NAMES are gone; tests/generators/eventVerb.test.js
asks isOrAre. The print step (historyShown.js :: NAMES_RE) sets "are" to "is" only where the event stands alone as the subject, never
after "and"; the compound sentence is a case of that test.

## LINES CHANGED IN FILES ANOTHER LANE HOLDS

- src/domain/townEdit/placeChange.js (r2-after): one call added in the loop over its renamed pairs, `quarrelsRenamed(settlement, name, now)`,
  and its import, set at the file's end so that no cited line moves.
- src/domain/display/historyShown.js (slips-place): the one constant NAMES_RE and the one `replace` that reads it (point B).
- src/domain/townEdit/houseWorking.js (r2-after): the comment over goesWithItsPower, two lines for two.
None else. door.js, placesAnew.js, namesStanding.js, src/copy/townPages.js, heldNames.js and WhatChanges.jsx are as they were.

## WHAT IS STILL WRONG, AND WHAT IS NEXT

- Point 6 above, left with its reason.
- Point 1's case through the door only guards (above).
- (Corrected in the fifth turn's part above: the door's own proof and a choice's list. The sweeps ask the proof of this class's ground
  alone.)
- OLDER, from the third turn, still open: with an insurgency standing, an occupation that comes and goes takes the speaker of the
  insurgency's own power away for good in the two smaller sizes it was seen in (the power stays).
- A conflict that ended for a power which never comes back stays in the record's memory. It is small, printed nowhere and on no
  reader's face; it is taken out when its power returns.

## TESTS SET TO THE NEW TRUTH, EACH WITH ITS REASON AT THE TEST

- tests/domain/townEdit/goneFromEveryLine.test.js, "the Elders and the Officials leave with the seat": it held that every conflict
  stood as it stood. Now: no conflict has a party that is off the list; a conflict between two powers that are still listed stands as
  it stood; one that passed has the new holder in the old one's place with the same issue, stakes and gravity; both homes alike.
No test was deleted, skipped or weakened.

## NEW SENTENCES FOR A READER

None. A step's list names two causes more, `power_gone` and `passed_with_seat`, and the person's want that follows a conflict under a
crisis, `quarrel_goal_follows`; no page prints a cause of the list. "What changes" tells an ended conflict and a new one in the
words it had.

## RED AND WHY

All on the merged tree (the joined lane merged a second time before these runs; no knot).

THEN THE JOINED LANE MOVED AGAIN and was merged a third time, with no knot. On that tree these were run once more: every file of
tests/domain/townEdit and tests/domain/coherence by name, the named tests below, the spies' fence, the walkers of the census of
streams, of the wiring census and of the readers of the record's shape, types, strict types, lint, the build and the boot smoke. All
as written here: green, but the two walkers named under 1 and 2, with the same failing tests. The comparison of all the walkers and
build tests, side by side with the joined lane's head, was made on the second merge's tree and not again on the third.

- tests/domain/townEdit and tests/domain/coherence, every file by name (110 files): green.
- The other named tests of what the turn touched, and tests/property/espionageRiderDormancyFence.test.js (14 files): green. The fence's
  number did not move.
- The walkers of tests/lint and the tests of tests/build by name, without the nine closed files (343 files): 52 files fail on this
  tree. Each was run on the joined lane's head too, and the failing names and the whole failure texts were compared. They are the same
  on both sides, but for three:
  1. tests/lint/proseWiringCensus.walker.test.js, two tests, RED ON THIS LANE ALONE. The census's stamp counts the files of src/domain
     and src/generators, and this lane holds one more: crisisQuarrels.js of the third turn, which the joined lane does not hold yet.
     The census's own dry read (`node scripts/wiring-census.mjs --dry`): no row moves and no stamped hash, the stamp alone. It is a
     recorded file, so it is not taken again on the lane: `node scripts/wiring-census.mjs` at the join.
  2. tests/lint/observedShapeReaders.walker.test.js, one test, red on both sides: one row more here. That is the third turn's read of
     the record's memory, as the third turn's record says; by the two counts this turn adds none.
  3. tests/lint/sovereigntyLightingContract.walker.test.js, one test, red on both sides: the estate's count of files is five more
     here, the files this lane adds.
  The rest are the joined tree's standing reds: the bundles, the golden records, the landing fixture and the registers that are
  renewed once, at the end, by the chair.
- tests/lint/entropyRootCensus.walker.test.js was red on this lane for an hour of the turn (two more places that open a stream); the
  three streams of peaceEnds.js are opened in one place now, by the same words, and the test is green.
- RECORDED GOLDENS AND VIEW MODELS MOVED BY THIS TURN: none. The cures act at a maker's step alone and no draw of a birth moved; the
  recorded files' tests fail with the same text on both sides.
- Types: no regression (the ceiling holds). Strict types: no regression. Lint: clean. The build: done.
  `node scripts/boot-smoke.mjs --dist dist`: PASS.

## THE PROOF, AND HOW TO RUN IT AGAIN

Every run by name, through the gate's own wrapper and never through a pipe:
`GATE_MUTEX_TIER=shared sh scripts/gate-mutex.sh --run -- npx vitest run --maxWorkers=2 <files>`.

- The class: tests/domain/coherence/round2ConflictPeople.test.js, round2ConflictPeopleKinds.test.js, round2ConflictPeopleMakers.test.js;
  tests/domain/townEdit/peaceEnds.test.js ("a conflict whose power is gone"), goneFromEveryLine.test.js, seatKept.test.js,
  rulerChoose.test.js, governmentChoose.test.js.
- The second reader's points: tests/domain/townEdit/crisisQuarrels.test.js.
- The verb: tests/generators/eventVerb.test.js, tests/domain/display/historyShown.test.js.
- Red on the start commit: copy the three sweep files and round2ConflictPeopleTowns.js into a second worktree at the commit the turn
  began on (the first merge of the joined lane), link node_modules, and run them there.
- Red without its cure: each cure was undone on its own in a scratch copy and its case seen red, then the file laid back: the rule of
  the later conflict, the rule of the power that leaves in this step, the wants, the names of another size, the lists of later crises,
  the return with the power, and the memory taken out when it is empty.
- All of tests/domain/townEdit and tests/domain/coherence by name; the walkers of tests/lint and the tests of tests/build by name, but
  the nine closed files; tests/property/espionageRiderDormancyFence.test.js; `node scripts/check-full-typecheck.mjs`;
  `node scripts/check-domain-strict.mjs`; `npx eslint` on the changed files; `npm run build`; `node scripts/boot-smoke.mjs --dist dist`.

CONFLICT PEOPLE END A SIXTH TIME: the head that holds the cures and the last merge is 25f2eb4081; the commit after it holds this record alone.
