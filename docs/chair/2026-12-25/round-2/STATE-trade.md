# Round 2, trade: the state of the lane

## STOPPED 07:24 UTC, 2026-12-26

All work on this release was ordered to stop. Nothing on this lane is half written. The lane was about to end a third time, and only its end line was not yet written.

Finished and proved
- The seventeen classes of trade.md: commit 0371a951ca, already in lane/join-7-2026-12-25.
- An import taken off that nobody felt, and the six points of the second reading: commit 57c77d148d.
- The three points of the third reading, the stricter sweep and the keeper's lines after a change: commit d9884cd4e5.
- lane/join-7-2026-12-25 at 096f81229c merged in: commit 11983dd69a. The commit that holds this section changes this page alone.
- Run on 11983dd69a: the tests that name a file touched for the third reading, tests/domain/coherence, tests/domain/townEdit, tests/domain/supply and the riders' fence. The strict types, the lint and the push hook are green on it.

Not run
- The build and the boot smoke were green before the third reading and were not run again on 11983dd69a. Advice: npm run build, then node scripts/boot-smoke.mjs --dist dist. Only src/domain/supply/goodsTownInputs.js and servicePrices.js changed in between, besides what the join brought.
- Births were last compared letter for letter with the join's head before the six points and the third reading, and were the same. All that the third reading changed in the source is read only once an import was taken off. The six points change what a page prints, not what is forged. Advice: compare once more.
- The other older tests that name a file touched by the six points (the page of Economics, the PDF, the edit page) were last run on eb4fe3ee43 with the small correction after it, not on 11983dd69a.

Half done, by file and line: nothing.

What would have come next, in this order
1. The end line "R2 TRADE END A THIRD TIME:". The page docs/chair/2026-12-26/reads/BOARD.md on lane/reads-2026-12-26 had this lane as WAITING.
2. The reading of 11983dd69a by the second chair, then slips-economy takes the lane in; it waits for this one and for r1-wealth.

Red, and why
- tests/lint/presumedThings.walker.test.js, tuningRegister.walker.test.js and ruinFilterRoster.walker.test.js are red on the join's head too. In presumedThings the first two arms count one more here: the first note of coherenceNotePrinted.js is worded anew, so its old row is stale and its new wording has none. The register is moved at the close, by the chair.
- What was red in the wider runs before is listed further down, under "What is red and why" and "The proof of the second kind". Two were not listed there: tests/lint/proseNumerics.test.js and tests/lint/observedShapeReaders.walker.test.js, both registers, red on the join's head too.

Open questions, with advice
- A market that only passes a good on bears no mark when that good's import is taken off; its line of the exports says "(stopped)". The order spoke of the market that deals in it. Advice: leave it, since no market is ever marked for goods, in a siege either, and it would be a new kind of mark.
- An import of which the settlement makes three quarters or more itself is taken off without a word. Advice: leave it, since an institution is called short by the same measure. A step dearer for every such line would say that something is short where it is not.
- Some settlements import what they make enough of (see "Left for the chair"). Advice: look at the choice of the imports at the forging, not at the prices.
- Tin and copper are one ware, so either label stands in for the other. Advice: leave it.

Words of the chair not on this lane yet: none. The six points and the three points are all in. The older order that a want be asked again at the end of a change belongs to r2-after.

Lane: lane/r2-trade-2026-12-25. The list is trade.md beside this file. No pull request, by the order.
Merged in: lane/r1-wealth-2026-12-25 (R1 WEALTH END), lane/slips-economy-2026-12-25 (its end a second time) and lane/join-7-2026-12-25 (with r1-ties in it). Where they met: both sides' words are kept, the wiring census and the state prose were made anew by their own scripts.

## What stands
All seventeen classes are cured. Each has a sweep that is red on the start commit and green here, over births of every size, births in a crisis and changed settlements: tests/domain/coherence/round2TradeBirths.test.js, round2TradeCrises.test.js, round2TradeChanged.test.js. What each class asks stands in tests/helpers/round2Trade.js; it names no module of the cure, so it reads an older commit as well. The rules of the shares, of the income lines and of a source that is gone stand in round2TradeIncomes.test.js and round2TradeGoods.test.js.

1. An income whose trade has stopped. Cured: src/domain/display/incomesToday.js. The share is read by the one reading that prints the mark (economicsCrisisMarks.js). Stopped is nothing today; short, scarce or curtailed keeps a part; what is lost is shared out among the others. The stored shares do not move, so crime, powers, prosperity, prices and the treasury do not either. A place with no mark gets its own list back. A crisis that is lifted leaves nothing behind.
2. Goods sold from a source that is spent or failed. Cured: src/domain/supply/sourceGone.js, asked by tradeListDisplay.js for the exports and for what is made here.
3. Services sold away in a siege. Cured: src/domain/display/tradeToday.js. The row stays and bears its mark.
4. The pool of the contradicted story. Closed: generalStateProse.js, criticalIssuePoolKey.
5. The pools of one missing thing and of the complete catalogue. Closed: economyStateProse.js, serviceCatalogPoolKey. The kind is not named in a line.
6. Free food in a famine. Cured: crisisDependence.js, a dependence on food given away, on Alms, Hospitality, Pilgrim shelter and Poor relief.
7. Rents, tolls and duties on what is not there. Cured: src/domain/display/incomeLineOfPlace.js, asked of the houses that stand today.
8. The shadow trade called small. Cured: shadowEconomyPoolKey asks its place among the printed incomes.
9. A little more, for a third of the food. Cured: a fact, grows nearly all, from 85 of 100; below that a new line.
10. A monastery in the town taken for a patron outside it. Cured: settlementOriginProse.js, outlookShown.js, linesResaid.js for a settlement saved before.
11. Costly goods wanted by a poor or small place. Cured: demandProfile.js, a city, a metropolis, or a town that is Prosperous or Wealthy. No draw moves.
12. Rooms to let in a crisis that empties them. Cured: crisisServices.js, servicePrices.js, priceReasons.js.
13. One ware twice on a list. Cured: tradeListDisplay.js.
14. A market said to be open and not. Cured: one line of the annex.
15. A stopped house that speaks as an open one, and its keeper. Cured: saidLines.js, cardWords.js, cardsOf.js, titleSecretsPresentations.js, linesThatFit.js, and the fact, trade at a stand (tradeAtWork.js).
16. A want that names a bundle of goods, one of them made at home. Cured: needNotBroughtIn.js, goodsOfNeedBroughtIn, asked by goals.js. Only what the imports bring is named, a good inside a longer line too. Where nothing of the label comes in, the want is no candidate.
17. Imports of which too little comes. Cured: tradeToday.js. One word is said beside the good.

## What is more than words
- Shares of the incomes are told as of today, on the page, in the print and in the journal; the record keeps the shares of ordinary times.
- A trade that is only short keeps half, the part an institution without its trade works at already; in a famine it keeps what the food record says is left.
- Costly goods are wanted only where somebody can pay for them.
- Prices of rooms to let follow a crisis that empties the road, as the inn's do. Food still counts in the price of a room, and is no longer told as its reason: such a price stands with no reason beside it.
- A person whose want named only goods that nobody brings in wants something else.
- Four pools are closed and nothing takes their place: the contradicted story, one kind of service missing, the complete catalogue, the complete catalogue of a metropolis.
- Under a siege Market Taxes and Spellcasting Services bear the word curtailed. An older test held that a market inside the walls bears no mark.

## New sentences
1. "{settlement} eats a good deal more than the {good} and its lesser sources of food can give." (annex, FOOD SOURCES)
2. "The {access} at {settlement} is busy enough and the market is open." (annex, DS-ECO-1)
3. "Too little of it comes" and " (too little comes)" (tradeToday.js)
4. " (stopped)" and " (curtailed)" after an export (tradeToday.js)
5. "Ground rents on public buildings and house plots", "Ground rents on stalls and house plots", "Ground rents on house plots" (incomeLineOfPlace.js)
6. "Duties on goods sold at the market" (incomeLineOfPlace.js)
7. "Tolls on river traffic.", "Tolls on river traffic and dock fees.", "Tolls on river traffic and ferry rights." (incomeLineOfPlace.js)
8. "Offerings, and fees for burials." (incomeLineOfPlace.js)
9. "Offerings from pilgrims, and what they spend here on relics and other goods." (incomeLineOfPlace.js)
10. "the people of the country around it" (settlementOriginProse.js)
11. Four lines of DS-DEF-12 lose the words "a little" (annex, CAPACITY).

## Lines changed in files that other lanes hold
- tradeListDisplay.js (r1-wealth): exportsAsPrinted and localProductionAsPrinted ask sourceGoneHere; namedOnce; both helpers stand at the foot.
- economicsCrisisMarks.js, crisisStoppedRow.js, linesResaid.js (r1-wealth, slips-economy): the mark of a trade that is stopped for a want; the incomes a siege curtails; three old lines said over.
- settlementQuickGuide.js (r1-wealth): passingTradeEarns asks for a siege.
- src/domain/voices/cardWords.js, cardsOf.js, voicePlan.js and src/data/voices/saidLines.js (r1-voices): the state of the house is handed to its pool.
- src/generators/people/goals.js (r1-ties): one call, goodsBroughtIn.
- src/domain/people/linesThatFit.js, src/data/people/titleSecretsPresentations.js, linesSaidBefore.js (slips-people): dealingThatFits, and the rows that exclude a trade at a stand.
- src/domain/facts/factVocabulary.js, factsOf.js, factLayers.js: two facts, grows nearly all and trade at a stand.

## Left, and why
- A want is dealt at a birth. A changed settlement keeps it until r2-after asks it again at the end of a change; what it presumes is declared here (goodsOfNeedBroughtIn). A way of dealing and a secret that tell of work are asked anew wherever a page prints them, after a change too (linesThatFit.js :: dealingThatFits), and the sweep of the changed settlements holds it (class 15).
- The narrative that is asked of the model (supabase/functions/generate-narrative/prompts.ts) is handed the stored shares of the first three incomes, not those of today. That function is deployed by the owner's hand, so it is left.
- The reading of the faith (faithReading.js) and the choice of a ruler (seatCircumstances.js) weigh the stored shares, by the chair's word that nothing but the share moves.

## Recorded files and registers that moved
Not recorded again, by the order. Settlements forged on the start commit and here differ in these places alone: the goods a power wants and the imports named for them (class 11), the prices and reasons of rooms to let (class 12), the words of the settlement's reason (class 10), the goods named in a want, and another want where none of them comes in, which the closing look at the wants deals (class 16; no draw moves), a way of dealing beside a stopped forge (class 15), the reckoned marks of the record itself.
- Red before and still red, with other values: tests/property/generatorGoldenMaster.test.js, tests/property/espionageDormancyFence.test.js (the driven corpus), tests/generators/rosterFinalUnderHeldRoster.test.js, tests/domain/worldFactRederive.test.js.
- tests/property/espionageRiderDormancyFence.test.js: its number stands.
- Undeclared lines: incomeLineOfPlace.js, "Duties on goods sold at the market", "tolls on river traffic", "Offerings from pilgrims, and what they spend here on relics and other goods." Each is printed only after the roster was asked.
- Named figures: incomesToday.js, one (the first three incomes); growsMoreThanEats.js, one (85, the chair's word); STATE_FACTORS of weightWorking.js has one more reader. The ceiling of named constants goes up by two.
- Layers of the facts: incomesToday.js, one line, which asks for the title Market Taxes.
- Measured anew in their own tests, each with its reason: proseWiringCensus.walker, ruinFilterRoster.walker, institutionLabelSeam.census, dossierStateProseProjection.contract.

## What is red and why
Nothing is red by this lane. Each file below was run on its own, here and on the start commit with the same three lanes merged in and without this lane's commits; it is red in both, by the same names.
- The recorded values and the bytes of a page, which the chair closes at the end: generatorGoldenMaster, espionageDormancyFence, rosterFinalUnderHeldRoster, worldFactRederive, generationForkCensus, dossierWordsHold, safetyReaderBytes, dossierPhoneFloorAllViews, aboutTown, pageClashCensus.
- The registers and counts: presumedThings, presumptionClasses, tuningRegister, factLayers, defenceFactReaders, samenessCensus, samenessHideable, proseDrawnAnchors, proseWaveGate, proseWiringCensus (three counts), dossierStateProseProjection (the shift register), stateProseKernel, powerKindNameReads, titleKeyDoor127, cultureTrueGrid.
- Tests of a fixed settlement that other lanes moved: economicsFoodSentenceTrue, economicsImpactOnce, economicsNeedSentence, economicsLedgerProves, wantsThatFit, powerSuccessionUnrest, tailCrisisBatch2, safetyDescSpread, troubleHooksPools, bar5SafetyLawBand.

## The proof as it was run
On the merged tree: the five files of this lane's sweeps, tests/domain/coherence and tests/domain/townEdit, the riders' fence, every older test that names a touched file and was ever red here, and the tests the merges brought, each on its own. The other older tests that name a touched file were run once before the last merges, and so were generatorGoldenMaster, espionageDormancyFence and bar5SafetyLawBand, in both trees. After the last two commits of join-7 the sweeps, the riders' fence and the tests those commits touch were run again. The build and the boot check pass. The types, the strict types and the lint run in the hook of the push.

## How to run the proof
npx vitest run tests/domain/coherence tests/domain/townEdit
npx vitest run tests/property/espionageRiderDormancyFence.test.js
node scripts/wiring-census.mjs --check, then node scripts/generate-dossier-state-prose.mjs --check
sh scripts/gate-tail.sh npm run typecheck:ratchet, the same with typecheck:domain:strict and lint
npm run build, then node scripts/boot-smoke.mjs --dist dist

# After the second reader: six points

1. The note on a siege no longer speaks of the incomes of before, since the page prints today's shares. One reading, coherenceNotePrinted.js, says every note of its kinds on the Overview, in the PDF and in the journal (pdf/lib/format.js :: noteText). What somebody wrote for a note stands as written.
2. "one of the largest sources of public money" is said only of an income among the first three as printed today, and of none that brings nothing in. economicsCrisisMarks.js :: bySize is handed the printed rows by the tab, the PDF and the edit page (printedWords.js).
3. A ware with a ground of its own and a stuff it is made of is gone only where both are: meat comes of the herds and of the hunt. "Game meat" names the hunt, and goes with the hunting ground alone. Cured in sourceGone.js; the sweep walks the whole table for such wares.
4. A ground that a famine failed loses only the food that failed and what is made of it: a floodplain whose grain failed keeps its herds, and a grain field its flax. A ground that is worked out loses all it gave, as before.
5. A saved reason that loses its patron names the two sources left without a comma (linesResaid.js).
6. Left: a settlement saved before keeps the costly imports it was forged with. Class 11 is cured at the forging alone, and the imports of a record are the maker's to take off.

New sentence 13: "The settlement is under siege. Little or no trade gets through now." (coherenceNotePrinted.js)

Rows of the sweep: two under class 1 in tests/helpers/round2Trade.js, the rest in round2TradeGoods.test.js and round2TradeIncomes.test.js, all red on the join's head and green here. The sweep's own reading of a ground that a famine failed follows point 4.

Register that moved: presumedThings, one row. The first note of coherenceNotePrinted.js stood there undeclared under its old wording and stands there now under its new one.

# The second kind: an import taken off that nobody felt

An import that its maker takes off, with nobody else bringing it, now runs down the line as in a siege: the ware stands at three times its price, every institution that works with it is short or stopped, and its goods and services follow. Nothing moves at a birth: a settlement is read this way only once a line was taken off its lists. No row, no heading, no kind of mark and no draw is new.

## Why nobody felt it, as kinds
1. What households make for themselves counted as made here though they had nothing to make it of: looms without wool or flax, candles without tallow, sawn timber without a wood. Cured in goodsAccount.js :: sidesOf (`unmade`): a household makes only of a stuff that is here or still comes, and gathers only what a ground here gives. A fire is gathered anywhere, as before.
2. An institution whose product the settlement never asks of the account was never asked what it lacks: a tailor or a dyer in a village, a brewery whose grain is gone. Cured in supplyMarks.js :: lacksOf.
3. A ware that nobody of that size uses had no price at all, so it could not be missed. Taken off, it now has one. Cured in goodsAccount.js :: workGoods (`nowhere`).
4. Words that name no ware. Read only for the line that is itself taken off, in goodsTownInputs.js :: STRUCK_WARES: "Luxury materials" as gemstones, "Preserved provisions" as salted fish, "Spices and rare aromatics" as incense, and copper, tin and the metals for bronze as one ware. Such words, where they stand, excuse no ware taken off beside them: gemstones are missed though "Luxury materials" still comes in. The labels of the bronze metals alone stand in for each other.
5. A price that stood on the same word before and after, because the cart had cost as much as the want. Where less than three quarters of a ware is left and some of it came before, it is now dearer by a word at least, and nothing is ever cheaper for a line taken off. Cured in goodsAccount.js :: dearerCut.
6. A butcher was excused by the meat of his own woods though the settlement was short of meat too. Now only where there is enough of it.

7. A label that joins several goods counted as the first of them alone, so "Millet and dried fish" taken off beside other grain cost nobody the fish. Now it is every ware it names, less what another line still brings (goodsTownInputs.js :: struckByLabel, NAMES_SEVERAL).
8. The two services that can't be done without tin or copper asked for the ware by the word their price is worked from, which is iron. They ask for the ware itself (servicePrices.js :: linesCut).

## What passes through
A good that only passes through marks no institution. Where that very good was taken off the imports, its line of the exports bears the word a siege gives it, "(stopped)" (tradeToday.js :: exportToday), its label asked whole before its parts (goodsTownInputs.js :: namesTakenOff). A finished ware that passed before and is not itself taken off goes on passing, as the older order has it. The market that deals in it bears no mark: no market is ever marked for goods, in a siege either, and a mark there would be a new kind.

## What is more than words
- Tin and copper are a new ware of the account, `copper`, printed "copper and tin". It holds no amount: nobody is counted as using it, so it has no price and no mark until a line that names it is taken off. The institution that misses it is the specialized metalworkers (serviceInputs.js :: HOUSE_NEEDS_STRUCK), with the services "Alloy production" and "Precision metalwork". Its price can then be read by the facts, as every other.
- In a siege nothing came in before, so taking an import off adds nothing there. The page says what it said.

## New word
12. "copper and tin" (wareNames.js), in the sentences that stood before: "Short of copper and tin."

## What is felt by nothing, by kind
Each kind stands with its reason in tests/helpers/round2TradeImports.js :: UNFELT, or the sweep works the reason out itself.
- A service: "Warehousing and logistics services".
- Money: "Capital".
- Words for every good at once: "Bulk raw materials and agricultural goods".
- The thieves' own trade: "Stolen silver".
- A want of one power that no institution works with and nobody else buys: "Rune-worthy bone and antler".
- Luxury goods where no fine shop stands: "Luxury textiles and exotic goods".
- A ware that another line brings: "Paper" beside "Paper materials".
- A ware of which the settlement makes three quarters or more of what it uses: "Flour" in a thorp whose households mill their own. An institution is marked short below that same measure and not above it.
- A ware that was at the last step of the prices before: "Salt" where hardly any came.
- A ware that a siege had shut out before: "Mail and iron fittings" in a besieged town.

## Left for the chair
- Some settlements buy what they make enough of themselves: flour where every household mills its own, pottery, furs, dressed stone and tools beside their own makers. Taking such a line off is rightly silent. That the line stands on the list at all is a figure of the birth, so it is left.
- "Copper" and "Lead and tin" are one ware here, so where both stand, the other still brings it.

## Tests that said the opposite
Two in importCures.test.js and one in importTakenOff.test.js held that luxury materials, preserved provisions and a ware nobody uses move nothing. They now hold what follows for each, and that the same words still name no ware before a line is taken off.

## Sweep of the second kind
tests/domain/coherence/round2TradeImportsSmall, round2TradeImportsTowns, round2TradeImportsCities and round2TradeImportsMetropolises.test.js. Red on the commit before this work, green here. After the third reading it asks more than that anything got worse: where nothing of a ware is left it stands at three times its price, where too little is made here it is a word dearer at least, every house that works with it and has nothing else is marked, every service of such a house that can't be done without it stands at three times its price, and a removal that the door refuses is a fault. So asked it was red on the commit before for the two services that work tin and for the gemstones excused by luxury materials.

## Lines changed in files that others hold
factVocabulary.js: one word, copper, in the list of priced wares.

## The proof of the second kind
lane/join-7-2026-12-25 was merged in before the last run; its head already holds the first part of this lane. Every test file that names a touched file was run, with tests/domain/coherence, tests/domain/townEdit and the riders' fence, whose number stands. What is red is red on the join's head without this work too, by the same names and with the same messages: they are the files listed above under "What is red and why". Settlements forged on the join's head and here are the same letter for letter. The build, the boot smoke, the types, the strict types and the lint are green.
tests/generators/tailNarrativeRows.test.js expected the old words of class 10 in three rows, the carts from the country and the patron. It now expects the words that print, the people of the country around it and the two sources that stand.
After the six points the same was run once more, with the join's later head merged in: the files that name what was touched, tests/domain/coherence, tests/domain/townEdit and tests/domain/supply. Nothing is red that is not red on the join's head, but for the one count of presumedThings named above, and tests/build/generationWorkerLazy.test.js, which measures the size of a finished build and was only asked where one stood: it is far over its ceiling, which the chair moves.
