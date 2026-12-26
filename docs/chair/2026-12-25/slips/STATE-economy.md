# Slips, the economy list: the state of the lane

Lane: lane/slips-economy-2026-12-25, cut from lane/join-7-2026-12-25 at 83a364e4.
The work: the 74 pairs of docs/chair/2026-12-25/slips/economy.md. No pull request, by the order.
The joined copy is merged in at 148fa09c, which holds import-cures (45e8538559), and twice more since: d62a5540 and 3d721b8a. A second round followed, on dbfc1785, d969a7d9 and 8bc7919b, and a third, on 14e1cbe8 (both below). The last run stands on that one.

## What stands
An answer to each of the 74 numbers, below: cured, or left with its reason (13, 92, 140, 271, and a part of 60 and of 226). No draw was added, moved or taken away: the same seed gives the same people, institutions,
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
- 102, 190: cured. A harvest from a ground that is worked out has no card, a chain at work names no worked-out ground as its source, and no card names stone, furs or precious metals won from one. Where the card says that magic makes up for the ground, the harvest stands and the ground is named. chainWorkers.js.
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
- 213: cured in the second round: a line of ill care for the sick is told only where the page's own "Healing capacity" falls short. dailyLife.js.
- 219, 244: cured. The rule of 49; coin is struck at the mint. supplyLack.js, chainWorkers.js.
- 220: cured. Swords are hired from those who hire them out, not from the watch or the garrison; where the record files only the watch, the company that stands here is named. economicsCrisisMarks.js.
- 226: cured for the two cards of the number: each says its state, without a ground nobody there works. A chain that a place has only through a neighbour's institution still says no state: it is not run here. The counts over the cards still leave out such a chain, and one that is "Magically sustained": each says so on its own card, and a count of its own would be a new part. chainStateShown.js, chainWorkers.js.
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

## Second round
Asked by the chair after two readers had read the lane. The joined copy is merged in first, at dbfc1785, again at
d969a7d9, and a last time at 8bc7919b, with the list of who rules in.
1. Cured. A ware whose noun is counted has too few of it. The number stands beside the noun (wareNames.js, wareIsCounted); wareNames.test.js walks every ware.
2. Cured. One reader says how much of a worked-out ground magic gives back (magicReliance.js, groundHeldByMagic): the account of goods asks it, and so does
   the one reader of what a mine, a quarry or a peat cutter lacks (houseInputAtHand.js, diggingLackOf). Held whole: the chain is "Magically sustained" and
   the institution bears no mark. A part: the institution is short, and so is a chain that nobody else works in full. No magic: stopped, as before.
   The institution's card, its services, the prices, the resources, the exports, the scene and daily life read the same. On the way:
   - all that a mine or a quarry sells bears its mark, not only what the tables call dependent (crisisStoppedRow.js);
   - a stopped quarry sends no stone out (tradeListDisplay.js, one row of the makers of a good);
   - a peat cutter is short of peat, and no longer of reeds.
   A chain where somebody else works in full (a smithy beside the mine) still says "Running", over the note that magic makes up a part.
3. Cured. The line is told where the page's own word for healing is strained or worse; where it is adequate, the next kind of impression is told, by the
   same pick. The lines themselves are as they were before this lane.
4. Cured. An entry that is itself a good asks the imports about its own ware: "from outside" where an import names it, "Needs leather from outside" where one
   names what it is made of, "There is too little of it" where none does. What an entry is, is read by one leaf (supply/waresSold.js), which the price reads too.
5. Done. chainsOnPage.test.js holds a list of the six chains that may be without a card, each with its reason, and asks nothing of the function under test.
6. Done. The scene and the page have one reader now, and the test leaves nothing out.
No draw moved and no stored field differs: 96 births with strong magic on worked-out ground are the same, field for field, before and after.
vite.config.js: waresSold.js is pinned beside goodsTownInputs.js, which it reads; without it the built site did not start.
tests/domain/dailyLifeOutsiderUnspokenRecent.test.js is set to the new truth of point 3: its own reckoning admits the healing lines only where the page's word falls short.
factLayers.js: tradeAtWork and importsAsPrinted now declare that they read the law's marker (_config).
Red at the end of this round. 221 test files that read what the round touched, and 18 files of closed lists, were run on the lane and on the joined copy at
d969a7d9: what is red here is red there, with the same message, so the round adds no red and moves no closed list. By name:
- tests/lint: presumptionClasses, presumedThings, samenessHideable, stablePickIds, proseComposed, proseCorpusBytes, proseWiringCensus, factLayers (READERS alone);
- tests/generators: tollNamePrintedEverywhere, selfVouchReceipt; tests/components: bar3ServicesRows, dailyLifePageEight; tests/pdf: tailExportsPdf2Batch2;
- tests/property: generatorGoldenMaster, espionageDormancyFence; tests/ui: safetyReaderBytes;
- tests/architecture/engineWorkerDomFree: it takes the word "document" in historyBesideItself.js for the browser's own.
After the last merge the tests that came in with it, those of the coherence, display, facts, daily life and architecture folders, and the closed lists were run on
the lane, 274 files, and each red file on the joined copy at 8bc7919b: the same names are red there, with the same messages. Four came in with that copy:
tests/architecture/powerKindNameReads, tests/generators/tailNarrativeRows, tests/generators/troubleHooksPools, tests/domain/display/historyBesideItself.
The build is made and the built site starts. The rider fence is green, and its number has not moved.

## Third round
Six points more, asked by the chair from one settlement that was read whole. Each is a class; the sweep is tests/domain/coherence/slipsEconomyClasses.test.js, over
more than sixty births forged as the Forge button forges them (every size, culture and crisis). It is red without the cure on every one of the six.
E1. The class: a thing is called leaned on, or one of the largest, because it is there and not because of its size.
   Where its members stood: the reliance on magic (its word, the Overview's line, the Magic tab's list and its economic role), the food lines "by spell or by prayer",
   the viability line's "magic supplies a share", and the income "one of the largest sources of public money" far down its list.
   Closed: magicReliance.js, LEANING_SHARE and foodLeansOnMagic: from a twentieth of the need on a place leans on what meets it; below that the note says that magic "adds a
   little", and nothing leans on it. An income is one of the largest among the first three (economicsCrisisMarks.js, bySize).
   Left: worldPulse/stressorGates.js counts any magic note on a chain when it weighs a crisis of magic in the realm. It moves the odds of a tick, and no page of a settlement.
E2. The class: a gap, a surplus or a shortfall is read as "more than nothing".
   THE THRESHOLD LIVES IN data/bandLadders.js, FOOD_SECURITY_CUTS.pressured (five parts in a hundred of the need): the food ladder's own first cut. Every page asks it
   through one leaf, src/domain/facts/foodGap.js. Two copies of it are gone (narrativeGenerator.js, generalStateProse.js).
   Who asks it: the food account, its sentence, its label on every page, the stores under a siege, the viability line, the outlook's hooks, the origin, the crisis notes, the
   daily fare, the marks of who sells food, the resilience lines, the printed book's heads. Pounds that are rounding are counted with what is brought in, so the account adds up.
   A small gap still counts where the ladder itself sets the place low, as it does for a place of few kinds of food: the label, the line "Short" and the sentence then all say
   so together. Where such a place is short of nothing, the sentence says why its label is not "Secure" (62).
   Asked of a settlement saved before too: nothing stored is moved. "Pressured" beside a stored "Secure" was the older answer to the same fault; the gap it answered is no gap now.
E3. The class: a chain is filed under an institution that cannot do the work, while the one that can stands here.
   Closed: chainWorkers.js, BY_NATURE: whose work each such chain is, read off the roster, in eighteen chains: dues and tolls by the road, the river or the harbour, storage, brewing, fishing, reeds,
   dates, maps, learning, alchemy, hospitals, garrisons, bows, pots, wine, cloth, remedies, the mountain pass. A stand-in is named only where none of them stands.
   The service economy's cards were read as well: each already names who does its work.
E4. The class: the figures over a list do not add up to the list.
   Members: the supply chains (no filter for "Magically sustained"; the service economy counted twice, once by its state and once by its kind) and the ties between people (no filter for a tie of
   any other kind). Closed: each card and each tie stands under one figure (economicsView.js, flowFilterOf; relationshipsView.js, "Other ties"). "Service economy" is a kind and not a state, and
   bears no figure of its own; the group's own heading does. The other counts of the pages were walked, head against groups, and add up.
E5. The class: the pools say bread, a loaf, flour, a crust and an oven for the daily food of a place that eats something else.
   Closed: src/domain/display/stapleSaid.js, at the page's last step (townPrinted.js), which the pages, the printed book and the journal all pass. It reads the stored staple (stapleOf.js,
   storedStapleOf): rice, maize, or simply food where the place lives on its fish, herds or game, or on two grains alike. Bread grain first, or no staple stored: nothing changes.
   What a maker typed stands. The bakers' own lines stand, since the bakers stand only where the staple has left them; a mill mills whatever grain there is.
   A place that husks or grinds at home is no longer told that it wants a mill and bakers (validationOnPage.js). The realm's receipts and news hold no one place's staple: they say food or grain.
   Millet, sorghum and teff are counted as bread grain by the engine's closed list of three, so their bread and flour stand.
E6. The class: a good is called late, short, held by one hand or cut off, while its price is the usual one and nobody is marked short of it.
   Closed: src/domain/display/wantingLines.js, asked by pricedText last: seventeen hooks of the outlook and two of a shortage. Each names its goods; it stands where one is dear or an
   institution is marked short of one, and elsewhere tells of the same trouble while the good still comes. A tension that names a critical resource asks the same. The collector of hooks
   asks it too, so a settlement saved before is said right.
E7. The class, asked after the six: a ground that is worked out still gives, so its ware is priced as plenty and whoever works it bears no mark. LOOKED UP HERE, AND CURED AFTER IT BY THE CHAIR'S WORD: the cure moves more than marks and prices.
   The cause: the recipes do ask whether the ground is worked out, and one that is wholly spent is held to a part of what a place of its size uses (goodsTownInputs.js, goodsPlanOf). The hole is the ground that
   is worked out and helped by magic in part (magicReliance.js, groundHeldByMagic, "part"): it counts as half a sound one, and half a mine or a pit is many times what a small place uses.
   The cure that was tried: hold such a ground to NUM.yields.half of the use, as a spent one is held to NUM.yields.spent. It does what was asked: the ware is bought, its price is no longer that of
   plenty, and whoever hangs on it is marked.
   What it moves beside: on living land (honey, hides, feathers) the lists of what is sold, since the forge settles them by the same account; on dug ground (salt, ore, stone, gems) no list, but where a mine or a
   quarry gains its mark the forge deals the aims of people there anew. Names, institutions, powers and counts stay. The chair has ruled since: cured for every ground, docs/chair/2026-12-25/round-1/STATE-economy.md.
No draw moved: no price, name, count or step differs for the same seed; the stored outlook hooks and crisis titles of a new birth follow the rules above.
Tests set to the new truth, each with its reason in the file:
- what is asked is new: slipsEconomyWords, pageCensusFindings, priceLines, generalStateProseDesk, foodCrisisHeadingReadsRecord, foodModelSingleWriter, foodMagicChannelPrint, bar4CorpusEcoKinds,
  bar3LabelWords2, dailyLifeFoodTileBand, displayEconCrisisMarks, displayEconShortWords, economicsFoodBalanceRowOneHome, historyTab, magicRoleFoodProvision, tonightSheetOnce, and the
  helpers corpusEcoKinds.js and tests/setup/storedWords.js;
- the same question asked of another settlement, since the old one has no gap or no want now: bar3Defecon2Lines, bar7DesksLines, bar8Scenes, close7FoodFact, corpusEcoTailGuards (one row), leftMarks,
  oppositeSentencePairs, tailCorpusDefGuards, tailCrisisIronHooks, tailDefecon5RecordCures, tailDefeconBatch3Lines, tailDefeconDisplayLines, viabilityRenderedPage, viabilityTruePage;
- a fixture or a name that follows the new rule: chainCardNoHouse, economicsTabFlow, foodWordEverySurface, oneWordEverywhere, sections.smoke, tailExportsPdf2Batch2.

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
38. "Too little {ware} here." and, for a noun that is counted, "Too few {ware} here." [priceReasons.js]
39. "Food costs more here." [priceReasons.js]
40. The three drink lines and the rough stone and plain plates lines of institutionServices.js, without "Cheap.", "cheap" and "cheaply", and nothing added.
41. "Wool is woven here, and there is no fulling mill for the cloth." [validationOnPage.js]
42. "The carters who bring the iron want guards before they set out again, and will not say what they saw on the road." [wantingLines.js, and so on to 54]
43. "The men who bring the timber found something where it is cut, and will not say what."
44. "There is iron enough for now, and those who hold the walls want to know how much." and the same with "timber"
45. "The iron carts still come through the war, and the armies have begun to ask the carters where they are bound."
46. "The builders have timber enough for now, and want somebody to find out who else would sell it to them."
47. "Something is killing the forest the timber comes from, and there is still enough of it for now. Somebody must go and see what is in those woods."
48. "Nearly all the grain from outside comes in by one importer, who has begun to ask for favours. The locals are arguing over whether to find a second."
49. "Bandits watch the road that the food carts use, and the town has posted a bounty for clearing it. Carters say they look like families who have fled somewhere worse."
50. "A town upstream talks of damming the river, which would leave the grain boats in low water."
51. "Ships lie off the harbour mouth, an enemy's or pirates', and have stopped nobody yet."
52. "There was a poor harvest somewhere else, and those who bring the grain in are waiting to see what comes of it."
53. "A store of goods is being kept off the market on purpose"
54. "Someone means to destroy the other supply route, so that goods grow scarce"
55. "There is talk that {good} will run short, and some have begun to put a little by." [tensionDescriptionShown.js]
56. "Those putting by what they can" and "Those who fear they will go without" [linesResaid.js]
57. "What is grown here covers each day's food, with little put by against a bad year." [foodAccountShown.js, the end of the line]
58. "Duties on goods sold in each district." [economicsCrisisMarks.js]
59. "Other ties" [relationshipsView.js]
60. The lines of stapleSaid.js, each a line of a pool in another food: "rice", "maize" or "food" for bread, "milled rice" or "maize meal" for flour, "a bowl of rice", "a maize cake" or "a meal"
    for a loaf, "a hearth" for an oven, and the whole phrases of its first table.
61. The realm's lines with "food", "grain" or "cook" for "bread", "barley" and "baker": commercialReceiptPools.js, warReceiptPools.js, heraldDeeds.js, magicSubstitution.js, newsVoice.js,
    the two pools of rumours and factionRelationshipUpdate.js.
62. "What is grown here covers each day's food, though it is of few kinds." and, where the stores are low, "though it is of few kinds and little is put by against a bad year."
    [foodAccountShown.js]

## Neighbours cured by the same cures
- A quarry, a hunting ground or a vein that is worked out gives no stone, no furs and no precious metals on a card, though its institutions work on with goods that are bought.
- "Needs grain from outside" on a room to let is "Food costs more here."
- A chain that a worked-out mine is filed under names who else does the work.

## What is next
Nothing of the list is open for this lane. For the chair: the banked lists below, and the recorded settlements.

## What is red, and why
### After the third round
Measured by name, the joined copy 14e1cbe8 against this lane: 817 test files (every one that reads a file touched here, the walkers of tests/lint, tests/architecture), and each file red here run again on both.
Green there and red here, a list the chair closes, not edited here:
- tests/lint/tuningRegister.walker.test.js, four cases: the rows DEFICIT_FRACTION_FROM (generalStateProse.js) and MEANINGFUL_FOOD_GAP (narrativeGenerator.js) speak of two constants that are gone; the one
  threshold took their place. The two registers, .tuning-inventory.json and .tuning-register.json, lose both rows at the close. magicReliance.js has one named constant more (LEANING_SHARE).
Red there already, with rows more here:
- presumedThings and presumptionClasses: the tables of wantingLines.js and stapleSaid.js, which hold lines of other files beside what stands for them, and the reworded lines of newsVoice.js, rumorPhrasePools.js,
  commercialReceiptPools.js, warReceiptPools.js and heraldDeeds.js.
- writerReach: the mix of the stored staple has a reader now.
- magicAudience, generationForkCensus, dossierWordsHold and espionageDormancyFence say another figure than before; the last is not the riders' fence.
- One row of tailExportsPdf2Batch2 (the coal of a hamlet) is red on the joined copy in the same words.
tests/property/espionageRiderDormancyFence.test.js is green, and its number has not moved. The types stand at their ceilings; the site builds and boots.
The same births on the joined copy and here were compared field by field, 240 of them, of every size: what differs is the outlook's hooks, the heading and the note of a crisis over food, and the line that counts the
hooks. No name, institution, price, mark, list, power or step differs.
### After the first two rounds
Measured by name, the start commit against this lane: every test file that reads a file touched here, 560 of them, and after that each file that was red here and
green there, run again on the lane.
- Green there and red here, all of them lists the chair closes, none edited here:
  - tests/lint/presumptionClasses.walker.test.js and tests/lint/presumedThings.walker.test.js: the reworded lines leave their old rows and stand undeclared under new
    words, in historyData.js, incomeLineSiblings.js, economicState.js, institutionDescVariants.js and titleSecretsPresentations.js; the table of old and new lines in
    linesResaid.js is counted as well, though it draws nothing. goalSecretRefusals.js reads one hit fewer than its count.
  - tests/lint/samenessHideable.walker.test.js, phase 3 rule 2: the two smelter lines no longer need a mine, and the ore line and the medicines line have new words.
  - tests/lint/stablePickIds.walker.test.js: viability DG2 and DN2, and traditionDescription ECON.lesser.1, .2 and .3, reworded in place.
- Red there already, with a row more or a figure moved here:
  - tests/lint/factLayers.walker.test.js: one line of chainWorkers.js and one of tradeListDisplay.js, readers that are not on the list.
  - tests/lint/proseCorpusBytes.test.js: economy.generated.js and general.generated.js grew by their marks.
  - tests/lint/proseComposed.walker.test.js: the four COMMERCE pools read one field more.
  - tests/lint/priceLines.walker.test.js: the new rows are the joined search's, none is this lane's.
- Every other red of those files stands on the start commit too, or comes with the joined copy (goodNamesPrinted, whatChangesPages, the figures of writerReach).
- Three byte ceilings of the built site are over on the start commit too: the generation worker, the engine and data-lazy.
- tests/property/espionageRiderDormancyFence.test.js is green, and its number has not moved.
  The other fence, tests/property/espionageDormancyFence.test.js, is red on the start commit already.
- Edited here because they follow the words: four ledgers of docs/census/declarations, S7-TABLE.txt and venal-betrayal-rows.closed-list.txt of
  docs/chair/2026-11-20, one row gone from the list in siegeLines.walker.test.js, and the counts of proseWiringCensus.walker.test.js, each with its reason.

## The recorded settlements
Not recorded again. generator-golden-master.json, generator-golden-master-lit.json, dossier-prose-manifest-golden.json and the snapshot of goldenViewModel.test.js
differ on every row they hold on the start commit already, with the same test names red there and here.
What this lane moves in a record is words alone: the same births forged on the joined copy and on this lane, 344 of them, of every size, calm and in fifteen crises,
were compared field by field. The fields that differ are sentences: the arrival scene, the lines of services, of institutions and of incomes, the food line, a
tension's sentence and its sides, a hook of an old event, and a person's constraint, want, manner and secret. No name, count, list, price, power or step of any
draw differs.

## How to run the proof again
- npx vitest run tests/domain/coherence/slipsEconomy.test.js tests/domain/coherence/slipsEconomyWords.test.js
  (the first is the sweep: under a minute, red on the start commit when copied there)
- npm run build, then node scripts/boot-smoke.mjs --dist dist
- The pages: docs/chair/2026-12-25/slips/FORGE-AND-PRINT.md. The numbers above were read there again, on the list's own settlements.
