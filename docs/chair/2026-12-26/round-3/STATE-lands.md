# Round 3, lands: STATE

## STOPPED 08:47 UTC, 2026-12-26
The work was paused on the owner's order until the site is open. Nothing of this lane goes into the release; it is kept whole and is taken up from here.
This is not the end of the lane: there is no commit "R3 LANDS END:", and no reader has read it. The code stands at 1be73cd3; only this page came after it.
The finds are in lands.md beside this file; how to work is docs/chair/2026-12-25/round-2/ORDER.md. No pull request was opened and no reminder is set.

**Done.** Every class but 7, the food line of 11, and 21 to 29 (see "The classes"). In this last stretch: a person's lines by the land, the road and the size
(`src/domain/people/linesThatFit.js :: withTheWordsOfThePlace`), the great fair where no road goes, the bribes in a thorp, and class 15 on the site and in the
VTT journal. lane/join-7-2026-12-25 is merged at 30e4285e.

**Proved.**
- Types, strict types and lint, by the push hook at 1be73cd3.
- The three sweeps, green: `npx vitest run tests/domain/coherence/round3Lands.test.js tests/domain/coherence/round3LandsChanged.test.js
  tests/domain/coherence/round3LandsNoMagic.test.js`. The first two are red on 9211ccf979. The third is red on 4190ad41, the commit before its cure, because
  its table and its new words are missing there; 9211ccf979 lacks the module it reads the pages by.
- The spies' fence, green, its number unmoved.
- The tests that import the changed files, but for those named under "Not run": green, except three.

**Red.**
1. tests/ui/oneWordEverywhere.test.jsx: "Brews ale and beer on a commercial scale to be drunk here here." A word said twice, by the row on "for the taverns" in
   `src/data/placeLines.js`. This one is a fault on a page, and small to cure.
2. tests/domain/compendium/compendiumEngineRows.test.js: the names under "Costs more" of the plague have another order and another member.
3. tests/ui/economicsLedgerProves.test.jsx, "THE ARITHMETIC": it cannot read a line.
The first two were red on this lane at 8f8e8670, before this stretch, and are green on lane/join-7-2026-12-25 at b2d019e5: they are this lane's, or came with
a lane merged into it; which one was not traced. The third is red on the joined copy too.

**Half done.** Class 15 in the book (next section).

**Not run.** The whole of tests/domain/coherence and tests/domain/townEdit (a run was broken off, with no result); the tests that import
`EconomicsTab.jsx`, `ResourcesTab.jsx`, `TownAddingPage.jsx` or `journalPages.js` and none of the other changed files; the build; the boot smoke. Which goldens moved is not known; none was recorded again.

**Next, in order.** Cure red 1 and trace red 2. Run what was not run. Merge the joined copy. Then the end line and the board.

**Open, for the owner.** Class 7: marsh, woodland and grain fields in a desert. Ending it stops a draw, which is more than words.

## For the print's lane (src/pdf is theirs, and was not touched for class 15)
The book still names a magical good in a world without magic. The cure is one word at each place: hand `settlement` to `goodNamePrinted` as its second
argument in `EconomicsTrade.jsx` (three places), `SupplyChainFlow.jsx`, `ResourcesProduction.jsx`, `Cover.jsx` and `lib/viewModelBodySlices.js`.

## Left for after the opening
- Class 7: marshland, woodland and grain fields among the resources of a desert. Ending it stops a draw: the owner's.
- Class 11: "Food is sold at the market, and meals are eaten together." of a city, whose own road is `src/data/foodwaysPrintSiblings.js`: a word that could be better.
- Class 16: a healing chain served only by a house of worship, seldom met.
- Classes 21 to 29: the join asks them.
- A great fair where no road goes, under a siege: "in other years" merchants come from other lands. Two rare things at once.
- The page that adds an export or an import lists magical goods in a world without magic, in red with the reason for exports: the list of everything that is not offered.
- A maker's own good named, letter for letter, "Potions" or "Ritual components" in a world without magic: made in the place itself, it would print as the remedy. Nobody is likely to choose it.
- A partner settlement, caravans and a caravanserai where no road goes: tracks in a good season bear them.

## Merged in
lane/join-7-2026-12-25 at 30e4285e, and lane/slips-people-2026-12-25 at cbde799d4d, which holds nearly every other lane at work (this lane's first cure stands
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
5. Cured. `roots.js`, the history, and `linesThatFit.js :: withTheWordsOfThePlace` for a person's lines.
6. Cured. `src/data/placeLines.js` for houses, services and hooks, and the same for a person's lines.
7. Left, for the owner.
8. Cured. `placeLines.js`, the great fair by the words the house's line is stored in.
9. Cured. `src/domain/display/economicsCrisisMarks.js :: incomeNameShown` and `incomeDisplayName.js`, used by the Economics page, saidOnPages.js and the book.
10. Cured. `economicsCrisisMarks.js :: harvestLineShown`: the sentence stands from a third of the income up.
11. Cured but for the food line (left): `placeLines.js`, `gatheringPlaces.js`, `dawnWork.js`.
12. Cured. Marks in the corpus, `tradeListDeclarations.js :: VESSEL_TIMBER_WANTED`, and the tension over bribes in `placeLines.js`.
13. Cured. `src/data/dailyLife/dawnWork.js`: the guard by turns needs a paid watch.
14. Cured. The new fact "older than memory" (`src/domain/facts/olderThanMemory.js`), asked by `placeLines.js`.
15. Cured on the site and in the VTT journal: `goodNamesPrinted.js :: GOOD_NAMES_WITHOUT_MAGIC`, `placeLines.js`. The book waits for the print's lane (above).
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
72. src/data/placeLines.js: "Everybody who passes can see where it comes from"
73. src/data/placeLines.js: "Animals have sickened nearby, and their owners would not wait for the law"
74. src/data/placeLines.js: "The people nearby would want paying for their dead animals"
75. src/data/placeLines.js: "Families nearby have lost animals to it"
76. src/data/placeLines.js: "Few merchants come, and letters of credit are honoured."
77. src/data/placeLines.js: "Few traders attend, and credit by letter is taken."
78. src/data/placeLines.js: "Some of the leading households are resisting questions about bribes that have come to light" (and "resisted", "had")
79. src/data/placeLines.js: "There is proof that some of those in charge took bribes, and the ones named" (and "was", "had taken")
80. src/data/placeLines.js: "It has come out that bribes were taken here, but those in power are refusing to look into it" (and "had", "were")
81. src/data/placeLines.js: "Remedies and alchemical wares."
82. src/data/placeLines.js: "Sells remedies and alchemical goods."
83. src/data/placeLines.js: "A shop of alchemical wares and remedies,"
84. src/data/placeLines.js: "Reagents and remedies."
85. src/data/placeLines.js: "Herbal remedies, made and sold by the local alchemist."
86. src/data/placeLines.js: "Remedies, sold only"
87. src/domain/display/goodNamesPrinted.js, names of goods: "Sacred herbs", "Remedies and tinctures", "Alchemical trade (remedies, reagents)", "Reagents", "Remedies", "draughts", "remedies"
One row of placeLines.js takes a sentence out and puts none in its place.

## For the owner
Each of these is more than words, or than asking a fact again:
- The fact "older than memory" is new: a founding more than sixty years back.
- `roots.js :: chiefPowersOf`: the largest powers are found by their share, so an origin does not turn when the order of the powers does. It moves how a few
  people's origins are told on a page; the record is the same.
- "Most people here live by it" stands only from a third of the income up; the third is my figure.
- The new kinds of wrong in `src/data/npcData.js` move a few people's words at a birth, and no draw.
- Class 7 is left for their word.
