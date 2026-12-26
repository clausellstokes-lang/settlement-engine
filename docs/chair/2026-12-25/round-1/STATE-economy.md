# Rounds 1 and 2, the economy lists: the state of the lane

## STOPPED 2026-12-26 07:24 UTC
The owner stopped all work. Everything of this lane is committed; there is no patch and no half-made merge. The last commit of the work itself is f3468513d8.

MERGED IN: lane/r1-wealth-2026-12-25 at 828e802fb3; lane/r2-trade-2026-12-25 at eb4fe3ee; lane/join-7-2026-12-25 at 9211ccf979. How their conflicts were settled stands under WHERE THE LANES MEET.
STILL TO COME: lane/join-7-2026-12-25 has moved on since (it stood at 096f81229c when this was written). A trial merge shows no conflict; it was not made.

FINISHED AND PROVED:
- The eleven points of the second reading, commit 85853c18: every new case was red on f313491ff7 and is green; types, strict types and lint were green in the push hook.
- The three merges (3e3e4c01, 268c56a5, 7e387287) and one cure after them (f3468513): types, strict types, lint, build and the start of the built site are green. All of tests/domain/coherence ran after the merges: two files were red,
  round2TradeGoods and round2WealthChanges, and both are green since f3468513.

HALF DONE: only the last wide run by name. Three of its six parts ended, over a little more than half of the named files (architecture, build, data, components, and a part of domain); the rest of domain, and generators, lint, pdf, property, security
and ui were not run after the merges. No red below was compared with the joined copy yet, so none may be called old or new.
- Red and not compared: tests/architecture/powerKindNameReads, tests/build/generationWorkerLazy (the size of the worker), tests/data/dossierStateProseProjection.contract, tests/data/sampleRecords (red on this lane before the merges too),
  tests/components/ crisisStoppedRows, dossierPhoneFloorAllViews, economicsFoodSentenceTrue, groveCircleSixSurfaces, magicAudience, magicMeasuresApart, pageCensus.walker, pdfCureIncomeMixServed,
  tests/domain/ bar3CorpusGuards, bar5SafetyLawBand, personRenameReachesSentences (red on this lane before the merges too), stateProseKernel, titleKeyDoor127, worldFactRederive, facts/finalRecordCensus, seat/ownLineHolds.
- tests/lint/factLayers.walker.test.js is red in four cases after the merges. It was red before them; whether the same rows are red was not looked at. tests/lib/suggestionWords is red on this lane before the merges too.
- A guess, not a finding: most of these hold counts or samples that move with the words and figures of the merged lanes. crisisStoppedRows is the one to look at first, since this lane set it to a new truth before.

NEXT, IN ORDER:
1. Run the red files above over the joined copy at 9211ccf979 in a second worktree and compare the failing names; then over the two lanes' ends for what the joined copy does not hold yet. Cure what is red here alone.
2. Run the named files that were not run: tests/generators, tests/lint, tests/pdf, tests/property, tests/security, tests/ui, tests/lib, and the rest of tests/domain. The riders' fence among them was unmoved before the merges and has not run since.
3. Bring in the newest joined copy. If docs/content/wiring-census.json is in conflict, take either side and make it anew: node scripts/wiring-census.mjs, then node scripts/generate-dossier-state-prose.mjs.
4. End with a commit "R1 ECONOMY END A SECOND TIME: ...".

OPEN QUESTIONS, with advice:
- The mood of the Overview reads the way in as it was dealt, not as the page says it today, so it may lean on a forge that stands still. Advice: leave it; a cure through moodOfPlace.js pulls the page's tables into the first page.
- An older save may still print "A few finished spearheads lie unsold on a workshop bench.", which the scene now says without "unsold". Advice: one row in linesResaid.js.
- A chain card that names no service keeps the crisis's mark of its institutions. Advice: keep it so.
THE CHAIR'S WORDS NOT ON THE LANE YET: none but the end commit's name above.

Lane: lane/slips-economy-2026-12-25. The lists: economy.md beside this file (fourteen classes) and docs/chair/2026-12-25/round-2/again-economy.md on
lane/r2-after-2026-12-25 (nine classes). What came before stands in docs/chair/2026-12-25/slips/STATE-economy.md. No pull request, by the order.
The joined copy is merged in at 666032f1, at be706a27f1 and once more at 9211ccf979, after lane/r1-wealth-2026-12-25 (828e802fb3) and lane/r2-trade-2026-12-25 (eb4fe3ee).

## What stands
- THE WORKED-OUT GROUND: commit 3b53585ab7, by itself, so that it can be taken out alone. For lane/r2-trade-2026-12-25: this is the commit to wait for.
  The class: ground that is worked out still gave, where magic helped it in part, half of what a sound one gives, and half a mine or a field is far more than a place its size uses; and what a spent ground
  still gave counted as plenty where few ask for it. Closed for every ground, by the chair's word (b): such ground gives a part of the use and no more (goodsTownInputs.js, goodsPlanOf), and what it gives fills a
  want and never makes a surplus, in the price or for sale (goodsAccount.js, workGoods).
  Proof: tests/domain/coherence/round1EconomySpentGround.test.js, at a birth, after a ground is worked out by hand, and after the import of salt is taken off; red without the cure.
  The bound: 360 births laid beside the joined copy. Only settlements with worked-out ground differ, and there only marks, prices, the exports, the shares of two incomes, the lines that read these, and the aims that are
  dealt anew. No name, person, institution, power, number of people or rank moved, and no list of imports. (Among births outside these 360, one is known whose rank is a step lower by it.)
  Left as it is: a salt works lives on bought salt where its flats are gone, by the table of the owner's (houseInputAtHand.js, RUNS_ON_BOUGHT), and bears a mark once too little comes.

- THE SECOND READING (2026-12-26): eleven points the chair's readers found in the two batches, each cured as a class, each with a case that is red on f313491ff7. The points on R1-3, R1-7, R2-1, R2-2 and R2-3 below are
  set right by it; where a line below and this part differ, this part holds.
  - 1 and 2 (R2-2): a true line of the way in gave way to its resting twin under any crisis, and "short" counted like "stopped". Now the scene asks for the trade marks alone (arrivalScene.js, sceneOnTheAccount), and the
    lines on smiths, mills and ovens keep in the record what was dealt. The page says each by the state of its trade, from the marks beside the institutions: at work, the line itself; every one short, the softer line that
    already stood; every one stopped, the line that says so (display/sceneTradesShown.js, the one table). The eight twins that stood in arrivalProse.js are taken out of it, so the draw is again what it was before the first batch.
  - 3 (R2-3): every chain card is asked, not only those of services. "Stopped" stands only where every service the card names is stopped, and no mark of a crisis where all of them go on (chainUnderCrisis.js, kindAsNamed; the
    word its institutions give goes the same way, supplyShown.js). A card that names no service keeps its mark.
  - 4 and 9: the hammering of blades, the sacks of flour and the smell of an oven have their rows; the turning stones at the mill ask that a mill works (childWarnings.js). The sweep asks every line that shows one of the three trades.
  - 5 (R1-3): a good is asked about under the account's own name too, so a struck good does not come back by it (groundGatherers.js, settleTradeLists.js), and lists already saved are said right. Its place on the list stays empty.
  - 6: the line on two trades says both only where both rest, and else the words of the one that does.
  - 7 (R2-1): the lines on timber and stone ask for the wood, the saw and the quarry (incomeLinesHad.js). Their constants live in incomeOrdinaryLines.js with the others.
  - 8: a good is gone only where nobody works on with a little of it (wantingLines.js).
  - 10 (R1-3, R1-7): an institution of the maker's own is known by the word of its trade, wherever that stands in its name (GATHERER_WORDS in groundGatherers.js). A first word like "public" or "great" opens nothing any more.
  - 11 (R1-3): where nothing else is sold, a person's line is said without the good (saleNamed.js).
- WHERE THE LANES MEET (2026-12-26), each settled by the chair's word:
  - The imports of which too little comes are asked of the one reader of the marks (tradeToday.js, importsTooFew; facts/accountMarks.js), so a good that the place plainly has is lacked by nobody.
  - An income's line asks the exports first (incomeSoldAway.js) and the goods after (incomeLinesHad.js). Raw wool sold is not cloth sold. The constants stand in incomeOrdinaryLines.js alone; the lines on the sale of grain and on
    potions stay in incomeSoldAway.js.
  - A ground that a famine failed gives no meat and no ore for the marks (facts/plainlyHad.js). The table of the foods' grounds moved to a leaf of its own, data/foodSourceGrounds.js, for the marks' reader may not import the trades.
  - The price of a room: food is never its reason (lane/r2-trade), and what the ground plainly gives is none either (this lane). In a ware's price both stand: what its makers here lack, and what an import taken off adds.
  - linesResaid.js: the test before the table carries the words of every lane; each row of the table was asked against it.
  - A brewery with one tavern and no ale among the exports said "here" twice where two cures met: cured in data/placeLines.js. "To be drunk here" is the word of lane/slips-place, and no sentence is new.
  - Work held up (facts/workHeldUp.js) counts a mine or a quarry with nothing left to dig, as its page tells it.
  - The spearheads on the bench are no longer "unsold", by the word of lane/r1-wealth; the page's table follows it.
- THE FIRST BATCH OF BOTH LISTS (commit 920f1f764f). "R1" is economy.md, "R2" is again-economy.md. The sweep of all of them: tests/domain/coherence/round1EconomyMusts.test.js.
  - R2-1, incomes that say the work needs no trade: cured. A line that calls a good local asks for each good the work needs, by the marks of the account; coal is local only where a mine digs it
    (facts/hadHere.js, display/incomeLinesHad.js, read by economicsCrisisMarks.js). Else the plain line of the same income stands. No new words. Four plain lines moved house, from incomeLineSiblings.js to incomeOrdinaryLines.js.
  - R2-2, a trade shown at work that stands still: cured for the smith, the miller and the baker, in the arrival scene, the dawn work and the warnings to children. The scene keeps the beat it was dealt;
    no draw moves (said at the print step, display/sceneTradesShown.js; see the second reading). A ware that no longer comes at all is not dear: it is gone, and the hook says so (priceLines.js, wantingLines.js).
  - R2-3, a chain stopped by a crisis while its services go on: cured. No bare crisis is said any more; the card takes the mark of the services it names, or none, on every chain since the second reading (chainUnderCrisis.js, supplyShown.js, crisisStoppedRow.js).
  - R2-7, the word Export: cured on the chip alone (display/exportedShown.js; EconomicsTab.jsx, SupplyChainsPanel.jsx).
  - R1-12 and R2-9, the income a chain feeds: cured by a declared table (data/chainIncomes.js). A chain without a row there says nothing.
  - R1-1, a deposit shown because a house stands: at a birth the class no longer occurs, by the import marks of the third round. The rule is held for a settlement that was changed (houseInputAtHand.js, impliedGroundsOnPage).
  - R1-4 and R2-8, the wrong lack as a reason: cured. "Too few hands" is said only where no house makes the ware; else the first input that is short or bought. Wooden ware is counted as furniture is (goodsAccount.js, servicePrices.js,
    serviceKinds.js). Refuted part: "more of them than needed" with one house does not occur; it already asks for two.
  - R1-11, care of foundlings: cured, it has no price (serviceKinds.js).
  - R1-13, a market's daily life under a siege: cured by the excludes their neighbours carry; one line of the annex reworded. Left: "It is kept at the weekly market", which speaks of the year's custom and not of today.
- THE SECOND BATCH OF BOTH LISTS. The sweep of all of them: tests/domain/coherence/round1EconomyGoods.test.js.
  - R1-2, a house that digs its own goods: cured. Three sayings that speak of a delivery are kept from whoever digs or grows (saidLines.js); the quarry master's two lines reworded, and the older ones are said anew at
    the print step (linesResaid.js); a mine or a quarry that is dug out loses "worked whenever ... can be had" from its line (institutionDescShown.js). The mine captain's line was right already.
  - R1-3, goods sold off a ground that nobody gathers: cured by a table of who wins them (data/groundGatherers.js, facts/gatheredHere.js), at the last settling of the lists (settleTradeLists.js, goodsAtSeam.js), on every
    printed list, and in a person's line of an older save (display/saleNamed.js). The place on the list stays empty: nothing begins to be sold for it. Refuted part: wood, wool, herbs, honey, reeds, dates and camels are what
    households bring home, by the account's own rule, and stay.
  - R1-5, one alchemist for a whole quarter: cured (incomeLinesHad.js, incomeLineSiblings.js).
  - R1-6, half-way work: cured (validationOnPage.js, exportPotentialShown.js). A material that nobody digs or works is told as such; timber that ends as a ship, a barrel or a carved bowl is finished; one line of the annex names its resource.
  - R1-7, outputs whoever works the chain: cured by the goods' own table of makers (tradeListDisplay.js). Left: "short" does not take a ware off "Produced locally". A house that is short works on with less, by the rule of the
    third round; only one that has stopped makes none.
  - R1-8, the mildest mark of all the houses: cured (supplyShown.js, display/madeOf.js). Only a maker of the card's goods makes the chain run, and of its lacks only what goes into those goods is told.
  - R1-9, a mark that never reaches what the house sells: cured (crisisStoppedRow.js, display/madeOf.js). The service takes its house's words whole. A fuller wants no dyes (supplyMarks.js), and fulled cloth is priced as cloth (serviceKinds.js).
  - R1-10, a ware filed under the first house: cured for brick and for the hired sword, after every roll and with none moved (serviceRollMaterialization.js); a house's only service stays its own. Left: rope at a chandler, who sells it,
    and the names that two houses give alike. A saved settlement keeps the row it has until it is changed.
  - R1-14, export potential: cured (exportPotentialShown.js). No food where too little is grown; no note where a house of the chain is marked.
  - R2-4, the spent ground still running: cured in the words (display/spentGroundSaid.js). A chain whose raw good is brought in now is "Trade dependent"; the grazing on a bare common is "Short of pasture". Where the card prints a note
    of magic, the note stands. No price moved.
  - R2-5, a lack that is none: cured in the marks as the pages read them (facts/plainlyHad.js, accountMarks.js, supplyLack.js, priceReasons.js). No figure moved, no row is new.
  - R2-6, brewing: cured. After a change a workshop's chain stays while its house stands and has its raw good (supply/chainHeld.js, computeActiveChains.js, houseWorking.js); a birth opens none by it. A brewery says that it sells
    across the region only where ale or beer is among the exports.
  - The bound of R1-3 at a birth: 360 births laid beside the first batch. Only the exports, the lines that read them, and the shares of a few incomes that are weighed by the exports differ. No name, person, house or number moved.
- The page of forging and printing (docs/chair/2026-12-25/slips/FORGE-AND-PRINT.md): its second script keeps the settlement's own id.
- The order of the chair names three classes as first (the number of people held from the record, the share of an income that hears its trade has stopped, the made and sold goods of a source that is spent, cut off or failed). None of the
  three stands under those numbers in the two economy lists; the last two belong to lane/r2-trade-2026-12-25. Nothing was done for them here beyond the worked-out ground.

## Files that other lanes hold, and what was changed there
None of incomeShares.js, goodsAccount.js's sale of goods, crisisDependence.js, crisisServices.js, foodBalance.js, townEdit/door.js or defenseDisplay.js.
- tradeListDisplay.js: rows of the table of makers, one line in each of three functions, two imports.
- institutionDescShown.js: its two last returns go through one function more (asWorking).
- incomeLineSiblings.js: twelve texts moved to incomeOrdinaryLines.js and are given on from there.
- goodsAccount.js: pushesOfWare (the reason), nothing of what is made or sold.
- arrivalProse.js: nothing any more; it stands as on the joined copy.

## New sentences (the numbers go on from the first record)
63. The forges are cold, and nobody is hammering. (sceneTradesShown.js)
64. The forge is cold, and a half-made blade lies on the anvil. (sceneTradesShown.js)
65. The ovens are cold, and there is no smell of bread on the road in. (sceneTradesShown.js)
66. Nobody has baked here this morning. (sceneTradesShown.js)
67. The mill close by stands still today. (sceneTradesShown.js)
68. Nobody is baking in {name} today. (sceneTradesShown.js)
69. Few carts of grain go by today, and few ovens are lit. (sceneTradesShown.js)
70. The ovens are cold, and the doorsteps have been swept clean. (sceneTradesShown.js)
71. There is no iron left here, and nothing gets mended. Somebody must find a carter who will bring some. (wantingLines.js)
72. There is no timber left here, and nothing gets built. Somebody must find a carter who will bring some. (wantingLines.js)
73. No grain comes in from outside any more. Somebody must find a carter who will bring some. (wantingLines.js)
74. With the siege closing the road, {settlement}'s market has nobody to sell to but the town's own people, when it is held at all. (the annex, general; reworded)
75. Curtailed by the revolt. (crisisStoppedRow.js)
76. Curtailed by the occupiers. (crisisStoppedRow.js)
77. Sells by the block and the cart when there is any to sell, with half paid before cutting begins. (titleSecretsPresentations.js; reworded)
78. Watches the quarry face more than the visitor. (titleSecretsPresentations.js; reworded)
79. The town takes the easy half of the work on its {resource}, and sells it on to whoever will do the hard half. (the annex, economy; reworded)

80. Holds the seat in a place that has little to sell. (saleNamed.js)
81. Runs a smaller house behind the leading one. (saleNamed.js)
82. Heads the leading house in the trade. (saleNamed.js)
83. Holds the seat while money is short. (saleNamed.js)
84. The best of the trade is already spoken for. (saleNamed.js)
85. Lives on trade, and would be the first to feel it if trade fell. (saleNamed.js)

## Tests set to the new truth
- tests/domain/facts/textOf.test.js: as on the joined copy again, for the twins are no beats of the draw.
- tests/domain/coherence/round2TradeGoods.test.js (of lane/r2-trade): the smiths of the example stand in the settlement, since a mark speaks for an institution that stands.
- tests/ui/oneWordEverywhere.test.jsx: the brewery's line with one tavern and no ale sold, by both lanes' rules.
- tests/domain/bar5ChainsLaw3.test.js: a card whose every named service goes on bears no crisis mark, whichever institution sells it (the second reading, 3).
- tests/domain/coherence/round1EconomyMusts.test.js: iron or timber is gone only where nobody works on with a little (the second reading, 8).
- tests/generators/bar4ScenePresumption.test.js: two keys more of the trade at work, for mills and for ovens.
- tests/lint/chainPrintSites.walker.test.js: one row out, for a site that is gone.
- tests/lint/siegeLines.walker.test.js: the count shrinks with the market lines that no longer stand under a siege.
- tests/domain/supply/priceReasons.test.js: the reason of a bakery is its lack, not its hands.
- tests/pdf/leftPdfReadsTheTabs.test.jsx: the chip reads the printed exports.
- tests/ui/supplySaidOnce.test.jsx: the lack laid by hand is charcoal, since ore under a smithy is had.
- tests/domain/bar6SeamEcon.test.js: the sibling that still prints is another good, since nobody there works the grove.
- tests/components/crisisStoppedRows.test.jsx: the brick is told in the brickmaker's own words.
- tests/components/economicsChainYieldLabel.test.jsx: a besieged town joins the sample at the second reading, since a chain stands still only where every service it names does; and before it one settlement; the one card that stood still named planks and barrels that nobody there makes.
- tests/components/pdfCureRoutes3.test.jsx: the same question asked of a town with weavers and no dyer.
- tests/domain/corpusEcoTailGuards.test.js: one row stands at another city; the worked-out ground made the first a step poorer.
- tests/domain/display/exportedRawGoodIsWorked.test.js: the wood of a grove is laid on the exports by hand, since a birth without keepers sells none.
- tests/generators/foundryExportsFishTrade.test.js and tests/pdf/tailExportsPdf2Batch2.test.jsx: one settlement each, for goods that nobody made there.
- tests/design/organicSectionList.test.jsx: the thorp of the drawings sold only relics that nobody digs, so its page has one section less.

## What this lane moves in the chair's own registers
- The register of presumed things and the third phase of the sameness test: the new lines, and the lines that moved house, stand in them with other words. Both were red on the joined copy, and only their lists differ.
- The register of the classes of presumption, for the same lines; the ratchet of the observed shapes: two new files read economicState.supplyMarks, which the forge does write; the count of the estate's files. All red on the joined copy too.
- src/domain/goods.schema.js: two rows for two new files that read the resources.
- The register of the annex's wiring (docs/content/wiring-census.json) is made anew.

## What is next
The eleven points of the second reading are done. The two lanes and the joined copy are in. Nothing is open on this lane but what "Left" names above.

## What is red, and why
The wide run by name, over the joined copy as it is merged in here: no test is red here that is green there. What is red here is red there too; the last runs went over every file that was red, and over tests/domain/coherence,
tests/domain/supply, tests/domain/display, tests/domain/townEdit and the riders' fence, whose number did not move. The registers and goldens that are red on both and hold other lines or another sum here:
- tests/lint: presumedThings, presumptionClasses, samenessHideable, observedShapeReaders, sovereigntyLightingContract (the count of files).
- tests/property/espionageDormancyFence.test.js: the driven golden of births (not the riders' fence).
- tests/ui/aboutTown.test.jsx: the drawing of the Economics page.
Green: the two sweeps, types, strict types, build and start.
