# ROUND 2, CONFLICT PEOPLE: STATE (lane/conflict-people-2026-12-25, its fourth turn; lane/join-7-2026-12-25 merged three times, each before a proof)

The order: docs/chair/2026-12-25/round-2/ORDER.md and conflict-people.md on lane/r2-after-2026-12-25 (read there, not merged), and
the chair's message of the fourth turn. The lane's own record of all four turns: docs/chair/2026-12-25/conflict-people/STATE.md.

## WHAT STANDS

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
- WHAT WENT WITH A POWER COMES BACK WITH IT: the record remembers such a conflict (`townPlaces.goneQuarrels`: the power, the conflict
  as it stood, its place, and what it passed into). It is printed on no page and is on no reader's face. When the power is a power of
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
- OLDER, NOT THIS LANE'S FILES, seen on the start commit alike: the door's own proof (tests/helpers/townEditProof.js) finds differences
  that the step's list does not hold when another ruler or another government is chosen on a settlement of the smallest size born
  with the forge's own settings: a person's role, and the names of who governs, of the government and of the seat. The sweeps here
  ask the proof of this class's ground alone for that reason. For door.js and the two choices: r2-after's.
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
