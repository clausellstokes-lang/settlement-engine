# Round 1, wealth: the state of the lane

Lane: lane/r1-wealth-2026-12-25, cut at 686072c3, with lane/join-7-2026-12-25 merged in four times, last at 5a4a0a8f3f. The list is wealth.md beside this file.
No pull request, by the order.

## For lane/r2-trade and lane/r2-road: when the incomes are reckoned
This cure STANDS, and is on this branch. The income rows are held against the finished exports by one step, generators/economy/settleIncomesToRecord.js. It is
called near the end of generateSettlementPipeline.js, after the prices, the powers and the crime are laid. A change made with the maker's kit works the
settlement by the same pipeline, so the step runs at a birth and again after every change. What it asks of a row is rowsThePageBearsOut in
generators/economy/incomeLineSiblings.js: a new rule for a row (a toll, a trade that has stopped) belongs there, and then holds at both times.

## Every class: cured (how, which file) or left (why)
1. Cured. Where a crisis has lowered prosperity the header's pool is chosen by the ordinary standing it prints beside itself (economyStateProse.js,
   lastingHeaderKey); the siege's own lines in the pool of a low rung stay with today. The lasting lines of DS-ECO-8 are not said there (new atom "lowered by
   crisis", home prosperityInCrisis.js, where the header's sentence is made); the other lines of the same rung speak of today.
2. Cured at the print, since draws and the famine read the order of the list. New leaf facts/foodByYield.js: the source that yields most first, in the
   order the harvest is reckoned by; fish that only comes in by trade is no source. The desk and the foodways line both read it, the line after what a
   famine or a siege has stopped is out of it. The stored copy of the line (culturalIdentity.foodways) is not printed where the food record has one.
3. Cured on the finished record (new: generators/economy/settleIncomesToRecord.js, after the last settler). Grain has a row of the rule now. The shares of the
   others are laid by the one reckoner. "Sold" is read as "stands among the exports", the reading of the rule beside it. The harvest's second sentence is
   not printed where a famine took the food (economicsCrisisMarks.js). An older settlement keeps its table of incomes: it is a figure of the record.
   The line "Grain from local fields, all sold here" has no row to stand on in a new settlement now, since an income asks for something sold elsewhere.
4. Cured at the print step, so an older settlement is said anew too (new: display/effectsOfToday.js, read by historyShown.js). Two members the list had
   missed are in it: the rules on the price of grain, and the first call on the grain sales.
5. Cured. The caravan road, tribute and the caravan ask for an income from passing trade (settlementQuickGuide.js, livingAgainstIncomes and
   scopeAgainstRule, after who rules is asked). The weekly
   market and the herding life were held to their facts already.
6. Cured. A class word gives way to the good of the ground the account of goods holds shortest (new: display/shortestGood.js, criticalImportRow.js); the
   tension over scarcity names the same good. A luxury by its own name meets the class word (tradeListDisplay.js and its copy in criticalImportBroughtIn.js).
7. Cured by marks on DS-DEF-12 and two sentences of DS-ECO-1.
8. Cured. The grade of the economy is said only where the income shares bear it out (economyStateProse.js, gradeFitsShares).
9. Cured. One word, the band of Economic survival, is read by all three: threatAssessment.js, marks on DS-ECO-8, npcStructure.js and its variants.
10. Cured by a mark: the two lines of a hidden trade ask that crime is no more than diffuse.
11. Cured. A chain counts as stalled only where its own card says "Short of" or "Stopped" (generalStateProse.js, generalDeskRead.js).
12. Cured at the print (tradeListDisplay.js, importsBesideTheRest): the two cures of the chair's word. Salt fish sold here meets the need for winter food.
   A good the maker took off the imports does not come back as the staple.
13. Cured: reworded.
14. Cured (settlePrices.js, goodsTownInputs.js): the finished account counts the months in store as a part of a year's use, as it counts every ware that can
   wait. The first account, which the shares, the crime and the powers read, is as it was, so none of them moves.
15. Cured (impairedListShown.js, read by validationOnPage.js too): the siege's line and its twin for a place cut off are counted off the marks. The guard's
   line on supplies cut off (safetyLineTruth.js) is written before the marks are made; it was looked for under the crises and did not appear, so it is as it was.
16. Cured (dailyLife.js): the lines for a place that is careful with plenty.
17. Cured at the print (serviceLinePrinted.js).

## Every new sentence, letter for letter (straight marks here, curly on the page)
1. "In an ordinary year {settlement} pays its way and has a little money left over." [the annex, DS-ECO-1, middle rungs]
2. "With a little money left over each year for people to argue about, {settlement} gets by on a {complexity}." [the same]
3. "{settlement} is poor, and the road to it is long and hard." [the annex, DS-ECO-1, low rung on a narrow approach]
4. "{settlement} grows only part of what it eats; the rest is brought in." [the annex, DS-ECO-9]
5. "Grain was kept in reserve by ordinance for some years after the shortage" [effectsOfToday.js]
6. "Every household put grain by for some years after the shortage" [effectsOfToday.js]
7. "Watch towers were manned and musters held for some years after the alarm" [effectsOfToday.js]
8. "A levy roster drawn up at the time still lies in the town archive" (or city, or metropolis) [effectsOfToday.js]
9. "Price ceilings were set on the affected goods for some years afterwards" [effectsOfToday.js]
10. "For some years the affected goods were shared out by agreement in lean seasons" [effectsOfToday.js]
11. "Its rules on the price of grain were kept for some years" [effectsOfToday.js]
12. "The families who signed it had first call on the grain sales for some years" [effectsOfToday.js]
13. "The siege has stopped or slowed these 9 institutions: A, B, C, D, E, F and 3 more." (one: "this institution") [impairedListShown.js]

14. "Cannot pay for all the repairs and relief that people are asking for." [npcStructure.js, a constraint of the seat; an older save through linesResaid.js]
15. "{settlement} pays for food before anything else." [the annex, DS-ECO-8, POOR, while people go hungry: there the pool was down to one line]

## Where it stands
All seventeen classes are cured; the lane is at its end. On the joined tree the sweeps, tests/domain/coherence, the spies' fence, the types, the strict
types, the linter, the build and the boot smoke pass.

## What moves in the record, and the proof
- The pages of settlements born from the same seeds, start commit with the join lane against this lane, over births of every size, calm and under each
  crisis: prosperity, its ordinary standing, the breadth of the economy, the powers and their figures stand still; the income shares sum to a hundred, the
  criminal share stands still, and no income is new. Outside a siege nothing else of the record moves but words: the lines of a yearly fair (a luxury is no
  longer unmet), the stored foodways line, the constraint of a seat with little money, and one goal that named the unmet luxury.
- Under a siege the chair's word of class 14 moves the marks and prices of grain, flour, bread and ale, the chains that stand on them, and the prices of
  the services that use them.
- Recorded settlements that move by it, none of them recorded again: generator-golden-master.json and its lit twin, dossier-prose-manifest-golden.json,
  goldenViewModel's snapshot, and what is made from them (engineBundleReplay, x46NpcBand, powerEconomyFreshness, dmLayerGoldenIsolation, worldFactRederive,
  the driven hash of espionageDormancyFence, safetyReaderBytes). All of these were red before this lane.
- tests/property/espionageRiderDormancyFence.test.js: green, its number as it was.

## Closed lists this lane moves (for the chair to close)
- presumedThings: one more literal, impairedListShown.js "The siege has stopped or slowed ".
- presumptionClasses: one more, settlementQuickGuide.js ", living on endowments and the caravan road" (words that are taken out, not said).
- tuningRegister: a named number each in tradeListDisplay.js (STAPLE_FROM, the twentieth of class 12) and impairedListShown.js (how many are named); the
  dependents of the two tables in facts/keep.js.
- The counts of the corpus (one line more in DS-ECO-1 and one in DS-ECO-8) and its bytes: proseCorpusBytes, proseComposed, proseEntryContradiction,
  composeStateProse, stateProseKernel, the shift register of dossierStateProseProjection.
- Closed here, since their own tests ask for it: undeclaredLines.register.json (a count that fell) and the pins of proseWiringCensus that were green.

## What is red, and why
Every red among the near tests stands on the start commit with the join lane merged in, under the same test name. The lane has none of its own. The files (under tests/):
- architecture: engineWorkerDomFree, powerKindNameReads.
- build: engineBundleReplay.
- components: cultureTrueGrid.owner, dossierPhoneFloorAllViews, pdfCureIncomeMixServed.
- copy: landingProseGrounding.
- data: dossierStateProseProjection.contract.
- design: organicHousesTowns, organicPeopleTowns.
- domain: bar5SafetyLawBand, bar6CultureLines, composeStateProse, corpusCureGuards, editWorldFactResources, powerSuccessionUnrest, stateProseKernel,
  tailCrisisBatch2, titleKeyDoor127, worldFactRederive.
- generators: economicStructure, generationCertificationCorpus, generationForkCensus, institutionBudgetPromise, powerEconomyFreshness,
  safetyDescSpread, tailTies3Batch1, troubleHooksPools, x46NpcBand.
- lint: defenceFactReaders, factLayers, generationForkRegistry.contract, pageClashCensus, presumedThings, presumptionClasses, proseComposed, proseCorpusBytes, proseDrawnAnchors,
  proseEntryContradiction, proseFamilyContract, proseMoveGrammar, proseNumerics, proseWaveGate, proseWiringCensus, samenessCensus, samenessHideable,
  stablePickIds, tuningRegister, writerReach.
- pdf: goldenViewModel, tailExportsPdf2Batch2.
- property: dmLayerGoldenIsolation, dossierProseManifest, espionageDormancyFence, generatorGoldenMaster, generatorGoldenMasterLit,
  heraldKnowledgeDeskGolden.
- security: searchResultsAsPage.
- ui: safetyReaderBytes.
Tests set to the new truth carry the words "ROUND 1, wealth" or a date line beside the change.

## Left, with a reason
- An older settlement keeps its stored table of incomes, so an income nothing bears out can still stand on it: it is a figure, and a stored one.
- Class 12: where the list is cut to its length, a lesser good that is brought in is not on it. By the chair's word that is no fault.
- The word for the breadth of the economy stays as it was made, though an income may have left after it: the capacities are reckoned from it.

## How to run the proof again
npx vitest run tests/domain/coherence/round1Wealth.test.js tests/domain/coherence/round1WealthIncomes.test.js tests/domain/coherence/round1WealthWords.test.js
The checks themselves are in tests/helpers/round1Wealth.js (CHECKS, one a class). On the start commit every sweep of round1Wealth.test.js is red.
