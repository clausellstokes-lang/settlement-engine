# SLIPS POWER: the state of the lane

Lane `lane/slips-power-2026-12-25`, cut from `lane/join-7-2026-12-25` at ccb8a3b1; that lane is merged in at dbfc1785 and again at d969a7d9. The list is `power.md` beside this file (58 pairs).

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

## What is next
Nothing of this order is left open. The joining takes the recorded settlements, the shrinking lists and the engine bundle.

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
- The New Faith and the like are groups that lean on a power: one may weigh more than the ruler while the line that says why counts powers alone. The rule and
  succession lines no longer say that nobody is stronger beside it.

- A maker's own list of a settlement's houses, and the examples in `src/data/samples`, are as they were.
- A crisis of a settlement saved before may still name one person as the one who stirs it and as one who wavers: its cast is stored, and only the words are said anew.

## What is red and why
Of the tests nearest to the files (some 600 files run by name against dbfc1785 and, before it, d62a5540), nothing is red that is not red there by the same name.
- The recorded settlements move by the cured words, and are not recorded again: `generator-golden-master.json`, `dossier-prose-manifest-golden.json`, the snapshot of
  `goldenViewModel`. That only words moved is shown by the 330 births above, field by field.
- The lists that only shrink are not touched. The words above move rows of `presumptionClasses.register.json` and `presumedThings.widened.register.json` where they quote an old line.
- Set to the new truth, with the reason in the file: `houseNameCells.data.js`, `samenessHideable.houseReadings.json` (four rows), `trouble-hooks-pools.snapshot.json` (two lines), and the cases that quoted
  an old line. `docs/content/wiring-census.json` is taken anew, as the prose's own door asks.
- `supabase/functions/_shared/engineBundle.js` is built from the forge; it is for the joining to build again.

- The build stands and boots; the first page's limit holds. Two limits of late parts are over, here and at dbfc1785 alike (`vendorPdfLazy.test.js`: the engine's part and the
  data's); this lane adds 366 bytes to the data's.
- The spies' fence is green, its number as it was. Types, strict types and lint are green by the push hook.
- The twelve settlements of the list were forged again on the merged tree, their pages printed and the place of each number read; Mossgate and Black Crag were read by their records and lines.

- After the second merge (d969a7d9) six files met: both sides' words are kept in each, and the prose and its census were built anew. The folder `tests/domain/coherence`, the spies'
  fence and the tests of the touched files were run again (77 files): ten cases are red, in `proseWiringCensus.walker` and `dossierProseManifest`, the same ten as on that lane alone.
  The 330 births were compared with that lane again, field by field: nothing but words differs, and in four of them the waverer of a crisis.

## How to run the proof again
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
