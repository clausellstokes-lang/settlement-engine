# Round 3, lands: STATE

## STOPPED 07:25 UTC, 2026-12-26
Stopped on the chair's word, before the second half was done. This section is for somebody who knows nothing of the session. The lane is
`lane/r3-lands-2026-12-26`; the finds are in lands.md beside this file; how to work is docs/chair/2026-12-25/round-2/ORDER.md.

**Finished.** The list (lands.md): a77a2732cc. The cures named "cured" below: 013b3057ef, 4e48df82fd and 0cdfd81b57.
Proved so far: the unit tests of the three new leaves, the two sweep files green on this lane, and eslint on the changed files. Nothing more: see "Not run".

**Half done, by file.**
- Classes 5, 6, 8 and 11, on the People page. `src/data/placeLines.js` has the right rows for a person's secret and way of dealing (stream, woods, stolen
  ship's stores, "knows every family"), but no page asks that table about a person, so those lines still print as they were. The cure: in
  `src/domain/people/linesThatFit.js`, beside `withTheRiteOfThePlace`, a like step that says `secret.what`, `secret.stakes`, `presentation.impression` and
  `presentation.behaviour` through PLACE_LINES. It skips a maker's own words (`isMakersWords`) and a line they chose (`isChosen`). It is called in
  `withPeopleShown`. `src/domain/display/churchLinesElsewhere.js` holds `phrasesShownIn` with PLACE_LINES and needs to export a narrow reader of them.
- The stakes that go with those secrets speak of the stream too, and have no row yet. In `src/data/people/titleSecretsPresentations.js`: "The families and
  fishermen downstream can all see where it comes from", "Animals have sickened downstream, and their owners would not wait for the law", "The farmers
  downstream would want paying for their dead animals", "Families downstream have lost animals to it". Each needs a second saying for a desert.
- `tests/domain/coherence/round3Lands.test.js`: its helper `pagesOf` passes people's lines through the table, which the page does not. It is too kind there:
  green on it is NOT proof for people's lines. Read `withPeopleShown(s)` plainly instead, and it should go red until the step above stands.
- Class 8: "Merchants come from other lands, and letters of credit are taken." still prints where no road goes. It is put into plain words after the table is
  asked: cure it in `src/domain/display/institutionDescPlain.js`.
- Class 11: "Food is sold at the market, and meals are eaten together." has its own road, `foodwaysPrintSiblings.js`.
- Class 12: two tensions over officials' corruption still print in the smallest places.

**Next, in order.** 1. The people's step and the sweep. 2. The rest of 8, 11 and 12. 3. Class 15 (not begun): potions, reagents and ritual components in a world
without magic, where a good's name is printed (`goodNamesPrinted.js` and its callers). 4. Prove both sweep files red on 9211ccf979, each under a minute.
5. Merge lane/join-7-2026-12-25 again, and see whether the classes under G can be taken. 6. The whole proof of ORDER.md. 7. Print again at a birth and after a
change, before and after. 8. The commit "R3 LANDS END:", then the board.

**Not run.** The named tests of the touched files against the start commit; tests/domain/coherence and tests/domain/townEdit (a run was broken off part way,
with no failure up to there); the spies' fence; types, strict types, the whole lint and the build, apart from what the push hook runs; the boot smoke.
The sweeps have not been shown red on the start commit. Which goldens moved is not known: words are expected to move, and none was recorded again.

**Red, and why.** Nothing is known to be red. tests/domain/tailCrisisBatch3.test.js was set to the new words of class 20 on purpose.

**Open questions, each with my advice.**
- Class 7, marsh, woodland and grain fields among the resources of a desert: ending it stops a draw, which is more than words. Leave it to the owner; I would stop it.
- A partner settlement, caravans and a caravanserai where no road goes: leave them, tracks in a good season bear them.
- `src/pdf/sections/EconomicsTrade.jsx` was touched on one line, so that the book calls an income as the page does. The book is with three other lanes: if it
  meets their work, take theirs and lay that one call again.
- "The Merchants' Assembly ... hold because": the verb is chosen in `src/domain/seat`. After the join.

**Words of the chair not on the lane yet.** The nine closed test files stay closed to every tool, a search included. When the END is pushed, look at
docs/chair/2026-12-26/reads/BOARD.md on lane/reads-2026-12-26 until this lane's row says CLEARED, or SENT BACK with points to cure as classes; push nothing
while it says READING. The closing message has at most 30 lines: what is still wrong, then each class with its share before and after. Those shares belong
there and never on the lane. No pull request, no push to another lane, no forced push. No pull request was opened, and no reminder is set.

## Merged in
lane/join-7-2026-12-25 at 096f81229c, and lane/slips-people-2026-12-25 at cbde799d4d, which holds nearly every other lane at work (this lane's first cure stands
on its lines in `src/domain/voices/roots.js`).

## For the lanes that wait
`src/domain/facts/placeAtFirst.js :: atItsFirstPlace(settlement)` hands back the settlement by the size, the land and the road it had at first, for whoever
reads the past. Where nobody changed the place it is the same object.

## The classes
1. Cured. `src/domain/voices/roots.js :: composeRoots`: who came is asked of the first place, how they came of today's.
2. Cured. `src/domain/traditions/genesis.js`: the feasts are drawn by the first place; what a motif needs is asked of today's. A culture's word that opens the
   element's own name gives way to the next.
3. Cured. `src/domain/facts/houseInputAtHand.js :: neverHeldGroundsUsed`: a ground is told as spent only where the first road was cut off too.
4. Cured. `src/domain/display/historyOnTheLand.js`, read by `historyShown.js`: founding, first trial, old events and tensions fit the land of today.
5. Half cured: `roots.js` and the history are; the people's lines are not (above).
6. Half cured: `src/data/placeLines.js` for houses, services and hooks; the people's lines are not.
7. Left, for the owner.
8. Half cured: `placeLines.js`; the line on foreign merchants is not.
9. Cured. `src/domain/display/economicsCrisisMarks.js :: incomeNameShown` and `incomeDisplayName.js`, used by the Economics page, saidOnPages.js and the book.
10. Cured. `economicsCrisisMarks.js :: harvestLineShown`: the sentence stands from a third of the income up.
11. Half cured: `placeLines.js`, `gatheringPlaces.js`, `dawnWork.js`; the people's lines and the food line are not.
12. Half cured: marks in the corpus, `tradeListDeclarations.js :: VESSEL_TIMBER_WANTED`; two tensions are not.
13. Cured. `src/data/dailyLife/dawnWork.js`: the guard by turns needs a paid watch.
14. Cured. The new fact "older than memory" (`src/domain/facts/olderThanMemory.js`), asked by `placeLines.js`.
15. Not begun.
16. Cured in the main: `roots.js :: isAVisitor`, `defenseDisplay.js :: whatTheyWard`. Left: a healing chain served only by a house of worship, seldom met.
17. Cured. `src/components/new/tabs/economicsView.js`: the head counts as the filters do. A chain in transit counts as active in both.
18. Cured. `src/data/npcData.js`: two more kinds of wrong are held against the temperaments that deny them.
19. Cured. `src/domain/display/defenseDisplay.js`: the gang note.
20. Cured. The corpus line of DS-ECO-12, `crisisHooks.js`, `historyShown.js`. The verb after "Assembly" waits for the join.
21 to 29. Not begun: after the join.

## New sentences, letter for letter, with their place
1. src/data/placeLines.js: "buying stolen goods at night"
2. src/data/placeLines.js: "knows what every household in the area has been buying"
3. src/data/placeLines.js: "Buys fish at the back door, and never asks where it came from"
4. src/data/placeLines.js: "Keeps the best of what comes in for their own family by telling the others that there was none"
5. src/data/placeLines.js: "The timber carts are a month late"
6. src/data/placeLines.js: "Pours the dye vats out on open ground at night, and the ground there has turned red and blue"
7. src/data/placeLines.js: "Lets the tanning pits drain where they should not, and the ground there has turned foul"
8. src/data/placeLines.js: "Talks about the trade, but not about the workers."
9. src/data/placeLines.js: "Easy to talk to, mostly about where the hunting has been best."
10. src/data/placeLines.js: "so that it lasts"
11. src/data/placeLines.js: "here, and comes out hard-wearing"
12. src/data/placeLines.js: "so that it wears well"
13. src/data/placeLines.js: "The woodland here is managed so that it can be felled every year"
14. src/data/placeLines.js: "Empties the tannery's waste on open ground after dark"
15. src/data/placeLines.js: "poison the ground below the smelter"
16. src/data/placeLines.js: "with oxen"
17. src/data/placeLines.js: "driven by oxen,"
18. src/data/placeLines.js: "Ox power turns"
19. src/data/placeLines.js: "Powered by oxen"
20. src/data/placeLines.js: "Oxen drive the saw"
21. src/data/placeLines.js: "Planks cut at one of the larger mills."
22. src/data/placeLines.js: "Says little to people from outside the camp."
23. src/data/placeLines.js: "before saying anything about the camp."
24. src/data/placeLines.js: "Glad of company at the camp, with a pot"
25. src/data/placeLines.js: "Watchful of strangers."
26. src/data/placeLines.js: "Asks your business here before anything else."
27. src/data/placeLines.js: "a pot on the fire and stories of the trade."
28. src/data/placeLines.js: "Can tell you about any path near here."
29. src/data/placeLines.js: "Guides people across country who do not want to be found"
30. src/data/placeLines.js: "Cuts timber in someone else's woods and carts it off at night"
31. src/data/placeLines.js: "Something is left on the path outside at each new moon."
32. src/data/placeLines.js: "destroyed a store to make the goods scarce"
33. src/data/placeLines.js: "means to destroy a store, so that goods grow scarce"
34. src/data/placeLines.js: "The biggest trading days of the year, with the few merchants who come."
35. src/data/placeLines.js: "A market held once a year, for the people here and the few merchants who come."
36. src/data/placeLines.js: "Few merchants come, and letters of credit are taken."
37. src/data/placeLines.js: "In $1's taverns they drink to"
38. src/data/placeLines.js: "Speaks gently, and remembers every child they brought into the world."
39. src/data/placeLines.js: "Knows the regulars by the bread they buy, and talks while serving."
40. src/data/placeLines.js: "and the smiths buy the metal"
41. src/data/placeLines.js: "Local ore feeds the smithies, so metalwork here does not depend on the trade route."
42. src/data/placeLines.js: "Food is sold at the market, and families eat together."
43. src/data/placeLines.js: "Two families have been feuding over a boundary marker since the first years here."
44. src/data/placeLines.js: "The same family has led this place since the founding."
45. src/data/placeLines.js: "the land and the duties owed on it"
46. src/data/placeLines.js: "are full, so"
47. src/data/placeLines.js: "are full, so"
48. src/data/placeLines.js: "Houses of more than one floor, each in its own yard."
49. src/data/placeLines.js: "Houses of several storeys, set round yards. The poor rent by the room."
50. src/data/placeLines.js: "Houses of several storeys, packed close round their yards, with suburbs all about."
51. src/domain/display/historyOnTheLand.js, the reason of a founding: "grew from a small settlement"
52. same file, the first trial: "storms that destroyed the first houses"
53. same: "raids by armed bands"
54. same: "disease brought in from outside"
55. same: "rival claimants to the land"
56. same: "poor early harvests"
57. same: "bandits"
58. same file, the old events: "the lower districts"
59. same: "the merchants' quarter"
60. same: "the low ground"
61. same: "wooden buildings and merchant stalls"
62. same: "the regional capital"
63. same: "the overland trade"
64. src/domain/display/historyShown.js: "a great trade house that outgrew every rival in the region"
65. same: "royal decree, with the crown's money behind it"
66. same: "the soil here bore a crop"
67. docs/content/RECEIPT_POOLS_DOSSIER_STATE.md, DS-ECO-12, the critical import a house needs, line 8: "{settlement}'s work needs {good} from outside, because the country around the place cannot supply enough."
68. src/domain/display/defenseDisplay.js, the gang note: "A gang wants money from the businesses on some of the streets, and they pay to be left alone."
69. same, what a hedge wizard who visits wards: "small spells only, and only on the days of a visit."
70. same, what a hedge wizard who lives here wards: "small spells only, and no match for a trained mage."
71. src/domain/crisis/crisisHooks.js: "the target is [the house]"
One row of placeLines.js takes a sentence out and puts none in its place.

## For the owner
Each of these is more than words, or than asking a fact again:
- The fact "older than memory" is new: a founding more than sixty years back.
- `roots.js :: chiefPowersOf`: the largest powers are found by their share, so an origin does not turn when the order of the powers does. It moves how a few
  people's origins are told on a page; the record is the same.
- "Most people here live by it" stands only from a third of the income up; the third is my figure.
- The new kinds of wrong in `src/data/npcData.js` move a few people's words at a birth, and no draw.
- Class 7 is left for their word.
