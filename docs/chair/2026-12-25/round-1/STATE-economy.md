# Rounds 1 and 2, the economy lists: the state of the lane

Lane: lane/slips-economy-2026-12-25. The lists: economy.md beside this file (fourteen classes) and docs/chair/2026-12-25/round-2/again-economy.md on
lane/r2-after-2026-12-25 (nine classes). What came before stands in docs/chair/2026-12-25/slips/STATE-economy.md. No pull request, by the order.
The joined copy is merged in at 666032f1.

## What stands
- THE WORKED-OUT GROUND: commit 3b53585ab7, by itself, so that it can be taken out alone. For lane/r2-trade-2026-12-25: this is the commit to wait for.
  The class: ground that is worked out still gave, where magic helped it in part, half of what a sound one gives, and half a mine or a field is far more than a place its size uses; and what a spent ground
  still gave counted as plenty where few ask for it. Closed for every ground, by the chair's word (b): such ground gives a part of the use and no more (goodsTownInputs.js, goodsPlanOf), and what it gives fills a
  want and never makes a surplus, in the price or for sale (goodsAccount.js, workGoods).
  Proof: tests/domain/coherence/round1EconomySpentGround.test.js, at a birth, after a ground is worked out by hand, and after the import of salt is taken off; red without the cure.
  The bound: 360 births laid beside the joined copy. Only settlements with worked-out ground differ, and there only marks, prices, the exports, the shares of two incomes, the lines that read these, and the aims that are
  dealt anew. No name, person, institution, power, number of people or rank moved, and no list of imports.
  Left as it is: a salt works lives on bought salt where its flats are gone, by the table of the owner's (houseInputAtHand.js, RUNS_ON_BOUGHT), and bears a mark once too little comes.

- THE FIRST BATCH OF BOTH LISTS (this commit). "R1" is economy.md, "R2" is again-economy.md. The sweep of all of them: tests/domain/coherence/round1EconomyMusts.test.js.
  - R2-1, incomes that say the work needs no trade: cured. A line that calls a good local asks for each good the work needs, by the marks of the account; coal is local only where a mine digs it
    (facts/hadHere.js, display/incomeLinesHad.js, read by economicsCrisisMarks.js). Else the plain line of the same income stands. No new words. Four plain lines moved house, from incomeLineSiblings.js to incomeOrdinaryLines.js.
  - R2-2, a trade shown at work that stands still: cured for the smith, the miller and the baker, in the arrival scene, the dawn work and the warnings to children. The scene keeps the beat it was dealt and takes its twin;
    no draw moves (arrivalScene.js, sceneOnTheAccount; saved settlements at the print step, display/sceneTradesShown.js). A ware that no longer comes at all is not dear: it is gone, and the hook says so (priceLines.js, wantingLines.js).
  - R2-3, a chain stopped by a crisis while its services go on: cured. No bare crisis is said any more; the card takes the mark of the services it names, or none (chainUnderCrisis.js, supplyShown.js, crisisStoppedRow.js).
  - R2-7, the word Export: cured on the chip alone (display/exportedShown.js; EconomicsTab.jsx, SupplyChainsPanel.jsx).
  - R1-12 and R2-9, the income a chain feeds: cured by a declared table (data/chainIncomes.js). A chain without a row there says nothing.
  - R1-1, a deposit shown because a house stands: at a birth the class no longer occurs, by the import marks of the third round. The rule is held for a settlement that was changed (houseInputAtHand.js, impliedGroundsOnPage).
  - R1-4 and R2-8, the wrong lack as a reason: cured. "Too few hands" is said only where no house makes the ware; else the first input that is short or bought. Wooden ware is counted as furniture is (goodsAccount.js, servicePrices.js,
    serviceKinds.js). Refuted part: "more of them than needed" with one house does not occur; it already asks for two.
  - R1-11, care of foundlings: cured, it has no price (serviceKinds.js).
  - R1-13, a market's daily life under a siege: cured by the excludes their neighbours carry; one line of the annex reworded. Left: "It is kept at the weekly market", which speaks of the year's custom and not of today.
- The order of the chair names three classes as first (the number of people held from the record, the share of an income that hears its trade has stopped, the made and sold goods of a source that is spent, cut off or failed). None of the
  three stands under those numbers in the two economy lists; the last two belong to lane/r2-trade-2026-12-25. Nothing was done for them here beyond the worked-out ground.

## Files that other lanes hold, and what was changed there
None of incomeShares.js, goodsAccount.js's sale of goods, crisisDependence.js, crisisServices.js, tradeListDisplay.js, foodBalance.js, townEdit/door.js, institutionDescShown.js or defenseDisplay.js.
- incomeLineSiblings.js: four texts moved to incomeOrdinaryLines.js and are given on from there.
- goodsAccount.js: pushesOfWare (the reason), nothing of what is made or sold.
- arrivalProse.js: what the smith's, the miller's and the baker's beats ask for, and their twins.

## New sentences (the numbers go on from the first record)
63. The forges are cold, and nobody is hammering. (arrivalProse.js)
64. The forge is cold, and a half-made blade lies on the anvil. (arrivalProse.js)
65. The ovens are cold, and there is no smell of bread on the road in. (arrivalProse.js)
66. Nobody has baked here this morning. (arrivalProse.js)
67. The mill close by stands still today. (arrivalProse.js)
68. Nobody is baking in {name} today. (arrivalProse.js)
69. Few carts of grain go by today, and few ovens are lit. (arrivalProse.js)
70. The ovens are cold, and the doorsteps have been swept clean. (arrivalProse.js)
71. There is no iron left here, and nothing gets mended. Somebody must find a carter who will bring some. (wantingLines.js)
72. There is no timber left here, and nothing gets built. Somebody must find a carter who will bring some. (wantingLines.js)
73. No grain comes in from outside any more. Somebody must find a carter who will bring some. (wantingLines.js)
74. With the siege closing the road, {settlement}'s market has nobody to sell to but the town's own people, when it is held at all. (the annex, general; reworded)
75. Curtailed by the revolt. (crisisStoppedRow.js)
76. Curtailed by the occupiers. (crisisStoppedRow.js)

## Tests set to the new truth
- tests/domain/facts/textOf.test.js: the number of beats, for the new twins.
- tests/generators/bar4ScenePresumption.test.js: the smith's, the miller's and the baker's beats ask for the trade at work, no longer for the house alone.
- tests/lint/chainPrintSites.walker.test.js: one row out, for a site that is gone.
- tests/lint/partyPlacingLines.walker.test.js and tests/lint/siegeLines.walker.test.js: the counts shrink with the market lines that no longer stand under a siege.
- tests/domain/supply/priceReasons.test.js: the reason of a bakery is its lack, not its hands.
- tests/pdf/leftPdfReadsTheTabs.test.jsx: the chip reads the printed exports.

## What this lane moves in the chair's own registers
- The register of presumed things and the third phase of the sameness test: the new lines stand in them with other words. Both were red on the joined copy, and only their lists differ.

## What is next
R1: 2, 3, 5, 6, 7, 8, 9, 10, 14. R2: 4, 5, 6. Then the fault in docs/chair/2026-12-25/slips/FORGE-AND-PRINT.md, the joined copy once more, and the wide run by name.

## What is red, and why
Beside the joined copy, no test is newly red. tests/lint/factLayers.walker.test.js is red with the same lines on the joined copy.
Green: the sweeps, tests/domain/coherence, tests/domain/supply, the riders' fence (its number did not move), types, strict types, build and start.
