# Round 2, trade: the state of the lane

Lane: lane/r2-trade-2026-12-25. The list is trade.md beside this file. No pull request, by the order.
Merged in: lane/r1-wealth-2026-12-25 (the incomes are reckoned again on the finished record there), lane/slips-economy-2026-12-25 with its third round, and lane/join-7-2026-12-25 at 14e1cbe85d.

## What stands
All seventeen classes have a cure in the code, and each has a sweep that is red on the start commit and green here: tests/domain/coherence/round2TradeBirths.test.js, round2TradeCrises.test.js and round2TradeChanged.test.js, with what each class asks in tests/helpers/round2Trade.js. The rules of the shares, of the income lines and of a source that is gone stand in round2TradeIncomes.test.js and round2TradeGoods.test.js. The older tests of the touched files are being read against the start commit.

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
16. A want for goods that are brought in already. Cured: needNotBroughtIn.js, asked by goals.js.
17. Imports of which too little comes. Cured: tradeToday.js. One word is said beside the good.

## What is more than words
- Shares of the incomes are told as of today, on the page, in the print and in the journal; the record keeps the shares of ordinary times.
- A trade that is only short keeps half, the part an institution without its trade works at already; in a famine it keeps what the food record says is left.
- Costly goods are wanted only where somebody can pay for them.
- Prices of rooms to let follow a crisis that empties the road, and no longer the price of food.
- Three pools are closed and nothing takes their place.

## New sentences
- "{settlement} eats a good deal more than the {good} and its lesser sources of food can give." (annex, FOOD SOURCES)
- "The {access} at {settlement} is busy enough and the market is open." (annex, DS-ECO-1)
- "Too little of it comes" and " (too little comes)" (tradeToday.js)
- " (stopped)" and " (curtailed)" after an export (tradeToday.js)
- "Ground rents on public buildings and house plots", "Ground rents on stalls and house plots", "Ground rents on house plots" (incomeLineOfPlace.js)
- "Duties on goods sold at the market" (incomeLineOfPlace.js)
- "Tolls on river traffic.", "Tolls on river traffic and dock fees.", "Tolls on river traffic and ferry rights." (incomeLineOfPlace.js)
- "Offerings, and fees for burials." (incomeLineOfPlace.js)
- "Offerings from pilgrims, and what they spend here on relics and other goods." (incomeLineOfPlace.js)
- "the people of the country around it" (settlementOriginProse.js)
- Four lines of DS-DEF-12 lose the words "a little" (annex, CAPACITY).

## Files that other lanes hold
- tradeListDisplay.js, economicsCrisisMarks.js, crisisStoppedRow.js, linesResaid.js: r1-wealth and slips-economy.
- src/domain/voices, src/data/voices/saidLines.js: r1-voices. goals.js: r1-ties. linesThatFit.js, titleSecretsPresentations.js, linesSaidBefore.js: slips-people.

## What is next
The older tests of the touched files, lane/join-7-2026-12-25 if it moves again, then the proof.
A keeper's way of dealing and a want are dealt at a birth. After a change they are asked again by r2-after; what they presume is declared here (TITLE_LINE_DECLARATIONS, goodsOfNeedBroughtIn).

## How to run the proof
npx vitest run tests/domain/coherence tests/domain/townEdit
node scripts/wiring-census.mjs --check, then node scripts/generate-dossier-state-prose.mjs --check
sh scripts/gate-tail.sh npm run typecheck:ratchet, the same with typecheck:domain:strict and lint
npm run build, then node scripts/boot-smoke.mjs --dist dist
