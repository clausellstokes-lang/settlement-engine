# Slips, the economy list: the state of the lane

Lane: lane/slips-economy-2026-12-25, cut from lane/join-7-2026-12-25 at 83a364e4.
The work: the 74 pairs of docs/chair/2026-12-25/slips/economy.md. No pull request, by the order.
The joined copy is merged in at 148fa09c, which holds import-cures (45e8538559).

## What stands
The cures of all 74 numbers, each with its reason below. No draw was added, moved or taken away: the same seed gives the same people, institutions,
goods, powers and prices. No record is written: a line stored in an older settlement is said in today's words at the print step
(src/domain/display/linesResaid.js, read by townPrinted.js). What a maker wrote is never touched.

New files:
- src/domain/display/chainWorkers.js: who works a chain here, on what ground, and what comes of it. Every page that prints a chain reads it, through chainsOnPage.js.
- src/domain/display/exportPotentialShown.js: the note "half-finished" is not made of a good that is finished here.
- src/domain/display/linesResaid.js: the stored lines that are said otherwise.
- src/domain/display/wantOnPrices.js: a person's want on the prices of the day, moved out of priceLines.js. It and institutionSentenceNoun.js are pinned in
  vite.config.js beside what they read: left to the derivation, five chunks waited for one another and the built site did not start.
- src/domain/supply/broughtIn.js: whether a ware, or what it is made of, is on the list of imports.
- tests/domain/coherence/slipsEconomy.test.js: the sweep, 29 births of every size. Red on the start commit.
- tests/domain/coherence/slipsEconomyWords.test.js: one case for each fault.

## Every number: cured (how, which file) or left (why)
- 4: cured. The household works its own land and eats from it first; it no longer works "just enough". institutionalCatalog.js, institutionDescVariants.js, institutionDescColour.js.
- 5, 27, 39, 51: cured. "Enough to eat, or near enough" is not said where there is a surplus; another line of the same table takes its place. The annex, block DS-ECO-9.
- 6: cured. The tension speaks of those who buy from the place, not of a trade it lives on. historyData.js.
- 8: cured. "Workers afraid for their wages" became families who live by what is sold here; the voice "Wages late again." begins at a village. historyData.js, tensionSideMeanings.js, saidLines.js.
- 13: left. The flock is there and is kept; a dozen people eat and wear what it gives, and a thing eaten at home is on no list of goods sold.
- 26, 158, 240: cured. A place that sells grain of its own names its fields first in the food line; warehouses fill after the harvest only where grain is grown. foodways.js, the annex.
- 46, 71, 94: cured. The three drink lines and the lines like them say nothing of cheapness; the price below says it. institutionServices.js, serviceLinePrinted.js.
- 48: cured. "Some of the work". The annex, economy.
- 49, 91: cured. "Trade dependent" and "Needs X from outside" are said only where an import names the ware or what it is made of. supplyLack.js, supplyShown.js, priceReasons.js.
- 50, 86: cured. A tradition tied to a smaller income says "part", not "a good part". traditionDescriptionTable.js.
- 60: cured in its words ("the main income of a place this small" is gone). That rents are the only income is left: the other trades sell to neighbours and earn too little to be counted, and the table says what comes to the purse. economicState.js.
- 61, 132, 161: cured. exportPotentialShown.js.
- 62, 194, 221, 298: cured. The news is under the printer, the crier and whoever carries messages; where nobody does, it has no card. chainWorkers.js, tradeListDisplay.js.
- 63: cured. The hook speaks of an old route. historyData.js.
- 77, 173: cured. The line that supposes a supply from outside asks that it is brought in. The annex, economy.
- 85: cured. "Coin to spend", not "coin to spare". npcStructureVariants.js.
- 90, 133: cured. "The work done here earns all that it should": it speaks of the work that is done, not of what the land could give. outputInWords.js.
- 92: left. Honey is sold and fine wax is wanted: a place can have the first and too little of the second.
- 98: cured. The carts on the road out hold cloth, not wool. arrivalProse.js.
- 99: cured. Where trade is slow the keeper wants to keep the house going. wantOnPrices.js.
- 102, 190: cured. A harvest from a ground that is worked out has no card, a chain at work names no worked-out ground as its source, and no card names stone, furs or precious metals won from one. chainWorkers.js.
- 103: cured. Leather goods and kept food come from the butcher, the dairy and the leather trades; horses from the stables. chainWorkers.js.
- 134, 162: cured. The sentence says that some of the wool is sold raw, or that nobody works it. The annex, economy.
- 135, 239: cured. "Of the food raised here, X comes first" stands beside bread that is bought. The annex, economy.
- 136: cured. "Some of the trades". dossierViewModel.js.
- 137: cured. The same rule as 102.
- 138, 224: cured. A good of the ground that is made here and bought in as well carries the page's own star among the imports, "the land gives too little". economicsView.js, broughtIn.js.
- 139: cured. An entry that stands whole inside a longer one is not listed twice. tradeListDisplay.js.
- 140: left. The page says that gems lie near and never that they are dug, and it says so of every ground nobody works. A line that nobody works them would be a new row.
- 160: cured. Where none is brought in, the want is to find someone who brings it. wantOnPrices.js.
- 163, 193, 225, 242: cured. The powers around know what the ground is worth; that little of it stays is not said. The annex, economy, with outputInWords.js.
- 174, 282: cured. The mine-master sells ore "when there is any to sell". A mine that is worked out is stopped for lack of ore, and no chain runs through it where somebody else does the work. titleSecretsPresentations.js, supplyLack.js, chainWorkers.js.
- 191: cured. Where iron is in glut its carts are not late. priceLines.js.
- 213: cured. "Not much care" is not said where a house for the sick stands. outsiderImpressions.js.
- 219, 244: cured. The rule of 49; coin is struck at the mint. supplyLack.js, chainWorkers.js.
- 220: cured. Swords are hired from those who hire them out, not from the watch or the garrison; where the record files only the watch, the company that stands here is named. economicsCrisisMarks.js.
- 226: cured for the two cards of the number: each says its state, without a ground nobody there works. A chain that a place has only through a neighbour's institution still says no state: it is not run here. chainStateShown.js, chainWorkers.js.
- 241: cured. Where only the fulling mill is lacking, the line says that and no more. validationOnPage.js.
- 243: cured. The smelter's lines name no mine that sends it ore. institutionDescVariants.js, institutionalCatalog.js.
- 268: cured. No freshwater fish from the sea. chainWorkers.js.
- 269: cured. Goods only a mage can use are not on the imports of a place without one. tradeListDisplay.js.
- 270: cured. "The bank" is said only where one stands by name. generalStateProse.js, market.js.
- 271: left. The income table is the record's, and salt has no row in it; a row would be new.
- 283: cured. "Still have its bread" and "enough of it" are not said where food falls short. The annex, foodCulture.js.
- 286: cured. "Too little leather here." priceReasons.js.
- 287: cured. The fish market no longer says that the fish is carted in. institutionDescVariants.js.
- 288: cured. A reason that belongs to another ware of the shop is not laid on this one. priceReasons.js.
- 290: cured. The medicines are sold off, to no house that is lacking. titleSecretsPresentations.js.
- 297: cured. Where the seams are worked out the charcoal burner makes charcoal. chainWorkers.js.

## Every new sentence, letter for letter (straight marks here, curly on the page)
Where it stands is in brackets.
1. "Others want {settlement} for what it controls." [the annex, economy]
2. "The powers around {settlement} know what its ground is worth." [the annex, economy]
3. "{settlement} sells some of its {resource} raw and leaves the rest of the work to others." [the annex, economy]
4. "{settlement} sends some of its {resource} out unfinished." [the annex, economy]
5. "{settlement} could do more with its {resource} than it does, and sells none of it beyond the town now." [the annex, economy]
6. "A bad season for the {good} is felt at every table in {settlement}. Of the food raised here, the {good} comes first." [the annex, economy]
7. "Some of the work in {settlement}'s workshops begins with unloading a cart." [the annex, economy]
8. "The work done here earns all that it should." [outputInWords.js]
9. "The work done here earns nearly all that it should." [outputInWords.js]
10. "Some of {town}'s trades run on {goods} brought in from elsewhere; if that supply stopped, they would stop with it." [dossierViewModel.js, and the same with "goods"]
11. "There is coin to spend, but every new cost has to be argued for before those who pay it." [npcStructureVariants.js]
12. "An old trade route could be reopened, but someone with power prefers it stay closed" [historyData.js]
13. "Bolts of cloth fill the carts waiting on the road out." [arrivalProse.js]
14. "Bolts of cloth are stacked in the shops, and none of it is going anywhere." [arrivalProse.js]
15. "Payments in kind or coin from tenant farmers." [economicState.js]
16. "Part of it goes into the public purse." [economicState.js, the end of the mages' guild line]
17. "Part of what {town} takes in comes from {income}." [traditionDescriptionTable.js]
18. "{Income} {brings} {town} money too." [traditionDescriptionTable.js]
19. "{Town} makes part of its living from {income}." [traditionDescriptionTable.js]
20. "Sells ore by the cart when there is any to sell, and hires by the week." [titleSecretsPresentations.js]
21. "Has kept ore back from the tally, and sold it to a smelter elsewhere" [titleSecretsPresentations.js]
22. "Sells off the hospital's medicines and treats the poor with cheaper ones" [titleSecretsPresentations.js]
23. "Some here say that the people who buy from this place are going elsewhere, and others say it is only rumour" [historyData.js; the frame "Some here say" is the table's own, for every tension of that kind]
24. "The siege cut off the trade there was, and people are arguing about who should bear the loss" [historyData.js]
25. "Families who live by what is sold here" [historyData.js]
26. "Every household works its own land, and eats from it first." [institutionalCatalog.js]
27. "Each family tills a small holding, and fills its own table first." [institutionDescVariants.js]
28. "Each household farms its own land, and feeds itself first." [institutionDescVariants.js]
29. "Salted, smoked and dried fish are sold by weight whenever fish can be had, and inspected for rot." [institutionDescVariants.js]
30. "selling salt fish and dried fish by the barrel whenever fish can be had, each checked for rot." [institutionDescVariants.js, the end of the line]
31. "whenever fish can be had, barrels of salt fish are weighed out and inspected before sale." [institutionDescVariants.js, the end of the line]
32. "Charcoal furnaces reduce raw ore to refined metal, and the smithy buys the metal." [institutionDescVariants.js]
33. "Takes crude ore and refines it over charcoal fire into metal the smith can work." [institutionDescVariants.js]
34. "Local flocks provide raw wool, and some of it is worked into cloth here." [incomeLineSiblings.js]
35. "Carts of iron keep coming, and there is more of it here than anyone will buy. The carters want their pay all the same." [priceLines.js]
36. "Keep {house} going until trade picks up, and put something by." [wantOnPrices.js]
37. "Find someone who will bring {good} here, and buy it in bulk." [wantOnPrices.js]
38. "Too little {ware} here." [priceReasons.js]
39. "Food costs more here." [priceReasons.js]
40. The three drink lines and the rough stone and plain plates lines of institutionServices.js, without "Cheap.", "cheap" and "cheaply", and nothing added.
41. "Wool is woven here, and there is no fulling mill for the cloth." [validationOnPage.js]

## What is next
1. The named tests of every touched file against the start commit; tests whose ground was changed on purpose are set to the new truth.
2. The spies' fence, types, strict types, lint, the build, the boot smoke.
3. The list's settlements forged and read once more.

## What is red, and why
Being measured now, against the start commit. The shrink-only lists and the recorded settlements are not edited here.

## How to run the proof again
- npx vitest run tests/domain/coherence/slipsEconomy.test.js tests/domain/coherence/slipsEconomyWords.test.js
- The pages: docs/chair/2026-12-25/slips/FORGE-AND-PRINT.md.
