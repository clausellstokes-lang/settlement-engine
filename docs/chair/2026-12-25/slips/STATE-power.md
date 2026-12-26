# SLIPS POWER: the state of the lane

Lane `lane/slips-power-2026-12-25`, cut from `lane/join-7-2026-12-25` at ccb8a3b1; that lane is merged in at dbfc1785, d969a7d9, 8bc7919b, 14e1cbe8 and d86fb4d2. The list is `power.md` beside this file (58 pairs).

## What stands
- ONE STATE OF THE SEAT: `src/domain/seat/seatState.js` (its share and the others', ahead, level or behind, who is at odds with it, whether people argue over who
  leads next, whether the rule is told as stable). The line that says why, the lines on the rule and the succession and a person's card read it.
- THE POWER PAGE'S LINES are struck where that state denies them: `src/domain/display/stateProse/seatLineDisqualifiers.js`, by the crime desk's own way.
  The atom `seat outranked` stays as it was: the forge deals a settlement's past by it, and three of 330 births moved when it read the shares.
- STORED LINES in new words: the forge writes them; a settlement saved before prints them so through `src/domain/display/linesSaidAnew.js` (from `townPrinted.js`
  and `churchLineShown`). The record is not rewritten, and a maker's words are left alone.
- A PERSON'S PLACE beside the rest of the record: `src/domain/people/cardPlaceShown.js`, at the birth's end and at print (`npcOnImportsOf`).
- THE HOUSES BEHIND A POWER: Institutions, the book and Power give one list (`powerSupport.js :: houseBacksOnPageOf`).
- NO DRAW MOVES: 330 births (40 of each size, 15 more of each under the crises) have the same people, houses, goods, figures and past, in the same order. Two
  things beside words follow the cures: the waverer of a crisis may be another person, and a trouble's hook may be another line of its table.

## The second round (2026-12-25)
Each point as its class: the rule that failed, where its members stand, how it is closed. ONE sweep for all: `tests/domain/coherence/slipsPowerSecond.test.js`, seventy-four births as the
Forge button sends them, a third under a chosen crisis; nineteen of its first twenty-one rules are red at 14e1cbe8, without the cure, and the last is red at d86fb4d2. The other two (a hall that stands stable and could be lost, and the
two lists of houses) met no birth of the sweep; settlements made for them hold them in `seatLineDisqualifiers.test.js` and `slipsPowerSaved.test.js`. What concerns a settlement saved before is held by
`slipsPowerSaved.test.js` beside it and by the test of each module.
- W1. CLASS: a power's own line says how big, how settled, how rich or poor it is, or that nobody leads it, and never asked its people, its institutions and its share. MEMBERS: twenty-two
  openings in `rulingStructure.js`, `militaryForceLine.js`, `claimStanding.js`, `majorPowers.js`, and two sentences of `stressFactions.js` ("no single leader", "nobody over them all") beside a
  person who stands first. CLOSED by one table, each line with what it needs: `src/domain/seat/ownLineHolds.js`, asked at the birth's end and at every change (`ownLines.js`) and where a page
  prints a description (`powerStrata.js :: powerDescShownOf`). A line that does not hold gives way to a ready line of the power's kind; no new line was needed there. A village's
  volunteers without order are left where a watch of the village is what stands.
- W2 and 8. CLASS: a line on who is stronger that reads another figure than the page prints. MEMBERS: the line that says why, the lines on the rule and the succession, the ruler's card. CLOSED in
  `seatState.js :: sharesOf`: the ruler's figure as printed, a crisis's part in it; and a group that leans on a power counts where its figure is above the ruler's (the Rebels, the New Faith),
  which the first round had left. "No other power here could take the seat" stays beside such a group, by the earlier ruling that a bloc is no power.
- 1. CLASS: one line of a row changed and the rest of the row left. The place, the limit and the want of a person were dealt as one row. MEMBERS: the rows of a smaller house in all six states of
  the trade. CLOSED: `cardPlaceShown.js :: cardRowShown` changes all three, at the birth and on every page, and a maker's list of limits for such a person offers none of a smaller house.
- 2 and 10. CLASS: a line that says that nobody has moved, or that the hall may fall, without asking for what its sister lines ask. MEMBERS: Critical line 3 (stable), Stable line 7, Holding lines 5
  and 6 (unrest, a rising). CLOSED by the marks in the corpus and by `seatLineDisqualifiers.js`; Critical has a fourth line for a stable rule, under an occupation too, so it is never empty.
- 3. CLASS: a reader knows a line by today's words, and a settlement saved before holds the older ones. MEMBERS: the ruler's lines of five kinds of power. CLOSED: `seatedRoster.js :: holderLineIn` knows
  both; the page strikes such a line on a power that does not rule as well.
- 4. CLASS: "near" with one bound. MEMBERS: the card's word; the tie "about as strong as" has had both bounds. CLOSED: up to a fifth above the ruler is near, beyond it the card says stronger.
- 5. CLASS: a cure laid at the birth and the editing door alone. MEMBERS: 24, 129, 231, and by the search 96 and 120 (a stored crisis with one person on both sides). CLOSED where each is
  printed: `powerDescShownOf`, `tieLineShown.js`, `crisisCast.js :: effectiveCastOf`. Every other cure of the first round is read at print already.
- 6. CLASS: a line that claims calm, plenty, peace, steady trade or idle hands, kept from a crisis and not from a trouble of today; every settlement has such a trouble. MEMBERS: twenty-one lines of
  `npcStructure.js`, `npcStructureVariants.js` and `cardPlaceShown.js`; on the Power page "the hall is settled", "nothing is pulling against", "nobody talks of replacing", "nobody disputes it",
  "crime has little hold"; the charity that "keeps the poor quiet" in a tie. CLOSED: the cards' lines are said so that they hold beside any trouble, and stored ones print so
  (`linesSaidAnew.js`); the Power page's are struck where people question the rule (an heir, a right, a hold, a rising) or where crime or bribery is a trouble, with one new line for that state.
- 7. CLASS: a pattern that asks for a word and not for who does it. MEMBERS: `SMALLER_HOUSE` alone in this lane's files; it caught the head of any power besides, a group that leans on a trade too.
  CLOSED: only a person who runs or keeps a smaller house, and only the first of a trade's own power.
- 9. CLASS: two lists of one thing, each worked out by itself. MEMBERS: the houses behind a power and the powers behind a house, in a place born before the law of the governments under a crisis.
  CLOSED: one list, `houseBacksOnPageOf`; the Power page's is the same one turned round. The sweep checks both ways.
- 11. CLASS: a reworded issue has two texts, and whoever looks it up asks by one. MEMBERS: every issue with an older text, in the kinds of conflict, the ready texts, the maker's page, and
  `houseWorking.js`, which took a conflict saved under an old text for one its maker had made. CLOSED: `readyLines/quarrels.js :: issueAsNow`, one table of the two texts that a test holds to the forge's. The same for a person's limits (`personAttribute.js`).
- 12. CLASS: the search reads the stored line where the page prints another. MEMBERS: ties, limits, powers, troubles, and every other text with a line said anew. CLOSED: `dossierSearch.js` says each text
  as the page does before it is searched.
- THE BUILD. CLASS: a module that a generator reads rides `engine-shared-lazy`, and when it reads a module pinned to `coherence-lazy` the two chunks wait for each other and the built site does not
  start. MEMBERS: `seat/ownLineHolds.js` alone; the commits 270e81b7, 813f7c3d and d84c1be1 of this lane carry the fault, so none of them is to be built. CLOSED: it is pinned beside
  `powerStrata.js` (`vite.config.js`), the built site boots, and `tests/architecture/engineCoreLazyEdge.test.js` has a case that sees the class from the source, without a build.
- EVENTS WITH A PLURAL NAME. CLASS: the page prints the Plague Years and the Heresy Trials by a name of one (`historyShown.js`, the place's own cure), and the verb after the name stayed one of many.
  MEMBERS: the line on what lives in memory and the settlement's character; every other line that names an event reads the shown name, so the reason of a standing on Power says "The Plague is" and
  "through it" as it stands. CLOSED in `historyShown.js :: spelled`, name and verb together; no line needed `isOrAre`.
Left, with the reason:
- `conflicts.js :: carryBornQuarrels` compares causes by their stored text, so a conflict saved under an old text could stand beside its new one after a forging again; that file is not this lane's.
- "Trade is brisk, and the coffers fill steadily" (`economy/prosperity.js`) may stand beside a dispute over trade in the quick guide; the line and its readers are the economy's.

## What is next
The list of round 1 and the classes met again in round 2: `docs/chair/2026-12-25/round-1/STATE-power.md`. Nothing of this order is left open. The joining takes the recorded settlements, the shrinking lists and the engine bundle.

## Each number
Cured, with the place:
- 12, 41 the tie names who governs, no offices (`factionDynamics.js`). 19 the small ring's own line says nothing of being tolerated (`claimStanding.js`, `rulingStructure.js`, `majorPowers.js`).
- 22 no generations (`governmentGrid.js`). 23 few paid hands (`npcStructureVariants.js`). 148, 201, 266 no "hereditary"; 126, 265 no "last word" (`seatedRoster.js`, `claimStanding.js`).
- 24 "worth buying" is said only above half of the first, and a line of little say goes there (`factionStanding.js`, `ownLines.js`); 231 by the same reading (`clergyLines.js`).
- 53, 84, 200 and 54 the wants name no power (`goalFamilies.js`). 58 (`factionDynamics.js`). 66, 67, 80, 126, 154, 183, 212, 230, 267 (`seatLineDisqualifiers.js`).
- 79 (`outsiderImpressions.js`). 81, 104 the two hooks (`historyData.js`). 96, 120 (`crisisCast.js`, `castApart.js`). 97, 131 (`powerSupport.js`). 119 (`institutionalCatalog.js`).
- 127 a power near the ruler's strength is said to be so on the card (`cardStandingRead.js`). 128 (`rumorLines.js`), 129 no vote against a power one is bound to (`factionDynamics.js`).
- 146 (`narrativeText.js`). 147, 184 (`governmentWhyLines.js`, `whyThisGovernment.js`). 155 the folk's line names no lord (`linesSaidAnew.js`: the stored words are the server's too, migration 254).
- 156, 232, 233 (`cardPlaceShown.js`). 165 (`dmPowerLines.js`). 176 the issue is told so that a hidden ring can have it (`conflictIssues.js`, its id as before).
- 185, 263, 264, 281, 296 the calm lines and two limits in words that hold beside a trouble (`npcStructureVariants.js`, `npcStructure.js`).
- 187, 249 the hall is no governor's (`houseNamesByCulture.js`; the old names stay among a withheld house's names). 228, 229 (`legitimacyHeld.js`, `historyKindNames.js`).
- 234 the guild rules nobody (`defenseDisplay.js`). 255 a quarrel names no friend (`hookNames.js`). 260 (`widenedTieLines.js`).
- Beside the list: "The guilds are a power" where no guild stands (`RECEIPT_POOLS_DOSSIER_STATE.md`, one row of the corrections' table).

Left:
- 34 who speaks for a power in a conflict is the work of `conflicts.js`, which this lane leaves alone. A person may sit in two powers and speak for one.

- A maker's own list of a settlement's houses, and the examples in `src/data/samples`, are as they were.

## What is red and why
Of the tests nearest to the files (783 files with those of `tests/architecture`, run by name against d86fb4d2, and those of `tests/build` against 14e1cbe8; the name of each red case and its message compared), nothing is red that
is not red there by the same name. `powerKindNameReads.test.js`, red there, is green here: three joins by a power's name are listed.
- The recorded settlements move by the cured words, and are not recorded again: `generator-golden-master.json`, `dossier-prose-manifest-golden.json`, the snapshot of
  `goldenViewModel`. That only words moved is shown by the 330 births above, field by field.
- The lists that only shrink are not touched. The words above move rows of `presumptionClasses.register.json` and `presumedThings.widened.register.json` where they quote an old line;
  the second round adds seven and eleven such lines to the two counts, all of them old texts kept so that a settlement saved before is read (`quarrels.js`, `seatedRoster.js`, `linesSaidAnew.js`).
- Set to the new truth, with the reason in the file: `houseNameCells.data.js`, `samenessHideable.houseReadings.json` (four rows), `trouble-hooks-pools.snapshot.json` (two lines), and the cases that quoted
  an old line. `docs/content/wiring-census.json` is taken anew, as the prose's own door asks.
- `supabase/functions/_shared/engineBundle.js` is built from the forge; it is for the joining to build again.

- The build stands and boots; the first page's limit holds. Three limits of late parts are over, here and at 14e1cbe8 alike (`vendorPdfLazy.test.js`: the engine's part and the
  data's; `generationWorkerLazy.test.js`); the second round adds 913 bytes to the data's and 698 to the engine's.
- The spies' fence is green, its number as it was. Types, strict types and lint are green by the push hook.
- The twelve settlements of the list were forged again on the merged tree, their pages printed and the place of each number read; Mossgate and Black Crag were read by their records and lines.

- After the second merge (d969a7d9) six files met: both sides' words are kept in each, and the prose and its census were built anew. The folder `tests/domain/coherence`, the spies'
  fence and the tests of the touched files were run again (77 files): ten cases are red, in `proseWiringCensus.walker` and `dossierProseManifest`, the same ten as on that lane alone.
  The 330 births were compared with that lane again, field by field: nothing but words differs, and in four of them the waverer of a crisis.

- The second round on the merged tree: the 330 births compared with 14e1cbe8 and with d86fb4d2 field by field differ in words, and in the reason why a government rules in four of them; the sweep's rules hold over all of them,
  and over the same 330 forged at 14e1cbe8 and only opened here. The pages of twelve were printed, forged on each side.

## How to run the proof again
- The second round: `npx vitest run tests/domain/coherence/slipsPowerSecond.test.js tests/domain/coherence/slipsPowerSaved.test.js tests/domain/seat/ownLineHolds.test.js
  tests/domain/display/tieLineShown.test.js`, half a minute.
- `npx vitest run tests/domain/coherence/slipsPower.test.js`: forty-two births, forty pairs, about 15 seconds. On the start commit 38 of the pairs are red; 79 and 267 have no
  town in the sweep, and their own tests hold them (`linesSaidAnew.test.js`, `seatLineDisqualifiers.test.js`).
- Beside it: `tests/domain/seat/seatState.test.js`, `tests/domain/display/stateProse/seatLineDisqualifiers.test.js`, `tests/domain/display/linesSaidAnew.test.js`,
  `tests/domain/people/cardPlaceShown.test.js`, `tests/domain/crisis/castApart.test.js`.
- The settlements of the list: FORGE-AND-PRINT.md beside this file.

## Every new sentence
Power, "Rule and succession":
1. The hall at {settlement} stays with {faction} for now, though the strongest power there is another.
2. A stronger power than {faction} stands at {settlement}, but the hall has not changed hands so far.
3. People at {settlement} argue over who will lead next, but the hall is still with {faction}.
4. The argument at {settlement} is over who will lead next. Nobody has moved against the present {seat}.
Power, "How it is governed":
5. The {seat} at {settlement} settles small matters at once. Large ones wait until other powers agree.
6. Small matters are settled at {settlement} in one visit to the hall. Anything larger takes longer.
7. People who work at a trade run {settlement}, and prices and wages come first with them.
Power, the line that says why (after "because"):
8. {rival} {are} too strong to ignore
9. no power here is strong enough to rule alone
Power, a power's card and the head:
10. The people who hold land here also hold the seat; land and rents come before other business.
11. Noble families with land and old privileges; active in local politics.
12. Ordinary residents trusted with the common business, whatever their trade.
13. A local protection operation; its people know the ground better than anyone sent after them.
14. One family owns the land, and its head rules everyone who lives on it.
Power, the ties, and the clerk's inference:
15. The Manor still has its titles, but the Elders have taken most of its power. (With merchants above it: but merchant money and the Elders have taken; in a settlement saved before: those who govern have taken.)
16. Nobody else here can make what the Artisans make, so the merchants pay their price.
17. Organized Crime works against the Officials and has not got the better of them.
Power, a conflict:
18. What outsiders are told about the place
People, their place:
19. Holds the seat, and deals with whatever comes to its door.
20. Commands those under arms, and sees that the walls are manned.
21. Commands those under arms, who watch the market crowds among their other duties.
22. Commands those under arms in a large place, where much of the work is small quarrels.
23. Keeps those under arms ready for when they are needed.
24. Commands those under arms; the work is the rounds, the roll and the pay.
25. Leads a squad on routine work.
26. Leads the faith, and sees to its weddings, feast days and burials.
27. Leads the faith, and knows who comes to pray and who has stopped coming.
28. Heads the casters, with ordinary charms and wards to make.
29. Heads the casters, whose place is secure and whose spells are wanted.
30. Heads the casters, whose spells are in demand but whose word counts for little beyond them.
31. Heads the leading house in the trade, with a secure hold on it and a real say.
32. Heads the leading house in the trade, though its word counts for little beyond the trade.
33. Speaks for the whole trade, and still has a house to run.
34. Speaks for the trade when those who govern want an answer.
35. Is the one the others in the trade turn to when something must be decided.
36. Runs one house in the trade, and the others ask its opinion first.
37. Answers for the trade when somebody in it has done wrong.
38. Settles most of the arguments in the trade.
39. Knows every house in the trade, and what each of them owes.
40. Speaks first when the trade meets.
41. Takes the complaints of the trade to those who govern.
People, their limits, wants and standing:
42. Nothing large is done here until enough of the council agrees.
43. Has few paid hands, so nothing large is done unless the neighbours are willing.
44. Has few paid hands to make its word stick, and must win people back one household at a time.
45. Doing the work well earns thanks, and seldom anything more.
46. Cannot keep more under arms than the place can feed.
47. Find out who {below} has been meeting in private.
48. Let people see {above} get something wrong.
49. close to the ruling power in strength
Ties between people:
50. In most quarrels here, {one} and {other} are on the same side, and they seldom need to ask.
Overview, Daily life, History, Plot hooks, Rumours, Crisis:
51. Those who make and sell things are a power at {settlement}, and anyone trading at its market reckons with them.
52. Getting anything done here means winning over several sides.
53. The {event} changed who has a say here, and every household still tells it the way its own side remembers it
54. Right to rule (the name of the tension)
55. Someone who hopes to lead next wants an errand done quietly before people choose
56. One of the watch is on the payroll of the criminal network
57. {power} will not let {otherPower} come out ahead in anything.
58. a member of a power that lives by trade, with the seat itself in dispute
Institutions, Defence:
59. An elected council would answer to more people. (the second sentence of the town council)
60. The town's notables gather, unelected, and settle its common business by consensus. (its second sentence is gone)
61. Chance thieves leave alone whoever pays it, and it has a hand in a good deal else.
62. Government house, Government palace (the town hall and the city hall in the Arabic tradition); Meeting hall, Great hall (in the steppe's)
63. The great hall of the city. (the city hall's line in the steppe's tradition)
The second round. Power, "Rule and succession", "Stability", a power's card, the ties:
64. {counterpart} has the strength to take the hall at {settlement}, but for now the rule of {faction} goes on quietly.
65. {faction} holds the hall at {settlement} and its orders are carried out, whatever people argue about among themselves.
66. It is growing fast, and those who speak for it do not yet agree on what to ask for.
67. Small groups of people who already knew one another; few of them know who is in the others.
68. The money of the Merchants pays for the charity of Religion, and the charity helps the poor through a bad week. (its second half)
People, their place:
69. Holds the seat, with the council beside it and something new to settle at every meeting.
70. Holds the seat in a place where there is money to be had, and is asked for some of it every day.
71. Holds the seat, and people bring their business to it.
72. Holds an office with the same work to do every day.
73. Holds a post under the council, with a daily round to keep.
74. Holds a post of the seat, with work enough and coin for it.
75. Commands those under arms, and has to keep them sharp.
76. Runs a smaller house in the trade, and knows its customers by name.
77. Heads the leading house in the trade, and has a hand in most of the business done.
78. Heads the leading house in the trade, and has a real say here. (in the place of 31)
79. Heads the casters, whose spells are wanted here. (in the place of 29)
80. Heads the casters, in a place where people can afford to pay for spellwork.
81. Holds a place in a crew that must be careful about who is watching.
People, their limits:
82. Few will pay to mend a thing before it breaks.
83. Has to argue for every extra hand, though the place could afford it.
84. Finds it hard to argue for paying hired companies. (the joined lane's wording, taken)
85. Discipline slips whenever the drill does.
86. There is custom enough here, but others have the pick of it.
87. Those who come to pray do not always do as they are told.
88. Keeping {house} in repair takes alms, and alms come slowly.
89. Those who give the most also want a say.
90. Every complaint about the trade is brought to them first.
91. Cannot promise anything for the trade until the others in it agree.
92. What one house in the trade does badly is blamed on all of them.
93. Must keep the others in the trade content, or lose the right to speak for them.
People, their wants and standing:
94. Settle the two worst quarrels in the trade before they spread.
95. Find out which house in the trade has been giving short measure.
96. Get every house in the trade to put its name to the same rules.
97. Have the trade speak with one voice when prices are next argued over.
98. stronger than the ruling power
