# Round 1, wealth: the state of the lane

Lane: lane/r1-wealth-2026-12-25, cut at 686072c3, with lane/join-7-2026-12-25 merged in seven times, last at 483b509c11. The list is wealth.md beside this file.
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

## Round 2: every class met again, and wider: cured (how, which file) or left (why)
Every cure holds at a birth and after each kind of change, since it stands at the print or on the finished record, and a change works the settlement by the
same pipeline.
R2-1. Cured. New leaf display/incomeSoldAway.js: each income line that says a good is sold away (cloth, remedies, grain, timber, salt fish, dressed stone,
   the good asked for by name) is held against the exports, less what only passes through, and gives way to a line that claims the trade at home. The forge
   asks it (incomeLineSiblings.js, trueIncomeDesc), and so do the page, the printed dossier and the edit kit (economicsCrisisMarks.js), so an export taken
   off and an older settlement are answered too. The arrival scene: no good goes out under a siege (facts/goodExported.js); "none of it is going anywhere" asks
   that no cloth is exported, and the two others no longer speak of what goes out; the scene is written before the last goods join the exports, so it is
   asked once more after them (new: generators/narrative/streetAtFinalExports.js). The brewery sells across the region only where ale is exported.
R2-2. Cured. New facts `work held up` (more than a third of the institutions short or stopped) and `hands idle` (one institution stopped, or one ground given
   up whose hands are told as idle), both in facts/workHeldUp.js. The first is asked by outputInWords.js, five lines of DS-DEF-12, two of the economic score
   and two of the verdict in DS-GEN-3, and one of DS-ECO-1; the second by "keeps everyone in work".
R2-3. Cured. The same list, with the wants of the institutions that stand before the land's (facts/needNotBroughtIn.js, houseWantsOf; tradeListDisplay.js).
   Each part stands A to Z, by the owner's word of 2026-12-12 (criticalImportsShown.js). The fact `need not brought in` reads the same list, and so do the
   goals of the people: some of them now want the good that the page says is wanting. Their choices were made to follow that list, and move with it.
R2-4. Cured in the words. New fact `minor source failed` (facts/foodByYield.js); where it holds, the annex and the famine's note (new:
   display/failedSourceShown.js, read by validationOnPage.js and tensionDescriptionShown.js) say how much that source gave. The forge still names the source it
   named: to name another would move what the famine cuts. governanceNarrative.js and narrativeText.js give no share ("failed badly"), so they stand.
R2-5. Cured. New fact `theft for want` (facts/theftForWant.js): the row "Survival crime" as the crime page prints it. It is asked by seven lines of
   dailyLife/foodCulture.js, DS-ECO-8 POOR, DS-GEN-3 Secure and Surplus, one of the surplus lines, and the food account's own sentence (foodAccountShown.js).
R2-6. Cured by the chair's word, and two lines of foodCulture.js with it.
R2-7. "sold as its own, made nowhere": cured. Every good under Exports without the mark of passing through stands under "Produced locally" too, by its printed
   name (tradeListDisplay.js, withGoodsSoldAsOwn), and where the record had its own word for that ware the one name takes the other's place. By the births and
   the changes read, each such good is made by an institution, a chain or a ground, or was put on by the maker, so no mark of passing through was missing.
   The other direction: no good was named as made here while its own line says it only passes through, and none can be now. A service sold outward (legal,
   military, freight) is offered and not made, so it isn't named among what is produced; an export that names its wares ("Alchemical trade (potions,
   reagents)") is.

## Lines of other lanes that round 2 touches
- src/data/arrivalProse.js: three lines (the spearheads on the bench, the cloth worked behind a shutter: words taken out; the bolts in the shops: a mark).
- src/data/institutionDescVariants.js: the four sets of the brewery.
- the annex, DS-DEF-12: marks on five lines and one new line.
- vite.config.js: two names on the list of what rides beside factsOf.js, so that the first page gains nothing.
- src/domain/townEdit/houseGoods.js: one word (the row it compares is what the record makes, as before).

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
Round 2:
16. "Much of the work here is held up for want of iron and grain." (the two goods most of them lack, or one; "Much of the work here is held up." where no good
    is named) [outputInWords.js]
17. "{settlement} has food enough, but with no dependable road, river or port much of its work waits for goods." [the annex, DS-DEF-12, ample]
18. "Trade at {settlement} is strong as a rule, but much of its work is held up for want of goods." [the annex, DS-GEN-3, the economic score, strong]
19. "{settlement} can keep going, but much of its work waits for goods that do not reach it." [the annex, DS-GEN-3, viable]
20. "The {good} failed this year. It gives {settlement} only part of its food, but the loss is felt at every table." [the annex, DS-ECO-9, active famine]
21. "The fishing, which gives only part of the food here, failed this year." (or the livestock, or the hunting) [failedSourceShown.js]
22. "{settlement} feeds itself and has no money to spare. Some of what its work needs does not reach it." [the annex, DS-ECO-8, POOR]
23. "Between them, nearly every household is fed." [foodAccountShown.js]
24. "Grain from local fields, sold here. How much there is depends on the season." [incomeSoldAway.js]
25. "Local forest is cut, and the timber is sold here." [incomeSoldAway.js]
26. "Money from the sale of local honey here." (the good by its name) [incomeSoldAway.js]
27. "Brews ale and beer on a commercial scale for the taverns here. It uses a great deal of grain and employs many people." [institutionDescVariants.js]
28. "Brews ale and beer at commercial scale for the taverns here. It employs a lot of people and buys a lot of grain." [the same]
29. "Ale and beer, brewed in bulk for the taverns here. Many people work here, and it takes grain by the cartload." [the same]
Two that lost words: "A few finished spearheads lie on a workshop bench." and "Here and there someone works cloth behind a shutter in {settlement}."
[arrivalProse.js]

## Where it stands
All seventeen classes are cured; the lane is at its end. On the joined tree the sweeps, tests/domain/coherence, the spies' fence, the types, the strict
types, the linter, the build and the boot smoke pass.

Round 2: its seven classes are cured, and lane/join-7-2026-12-25 is merged in once more. The sweeps of both rounds run over births and over settlements that
were changed once, by every kind of change of the maker's kit. The figure of the kept grain in class 14 of round 1 stands as the chair's word laid it: a
place whose stores last half a year is still marked short of grain, and not stopped.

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

- Round 2, against round 1's end, at births and after changes: prosperity, its ordinary standing, the breadth of the economy, the powers, the incomes and
  their shares, prices, marks and the lists of trade stand still. What moves is words: the brewery's description, an income line that said a good is sold
  away, a line of the way in, and the goals of people whose good now stands on the list of wants (with whom or what such a goal is about).
- The settlements of src/data/samples were forged before; their files are not touched.

## Closed lists this lane moves (for the chair to close)
- presumedThings: one more literal, impairedListShown.js "The siege has stopped or slowed ".
- presumptionClasses: one more, settlementQuickGuide.js ", living on endowments and the caravan road" (words that are taken out, not said).
- tuningRegister: a named number each in tradeListDisplay.js (STAPLE_FROM, the twentieth of class 12) and impairedListShown.js (how many are named); the
  dependents of the two tables in facts/keep.js.
- The counts of the corpus (one line more in DS-ECO-1 and one in DS-ECO-8) and its bytes: proseCorpusBytes, proseComposed, proseEntryContradiction,
  composeStateProse, stateProseKernel, the shift register of dossierStateProseProjection.
- Closed here, since their own tests ask for it: undeclaredLines.register.json (a count that fell) and the pins of proseWiringCensus that were green.

- Round 2: presumedThings, three lines of the brewery and two of the income lines, which now stand in display/incomeSoldAway.js; presumptionClasses, the
  same income lines there (their old rows under generators/economy/incomeLineSiblings.js are idle now). proseWiringCensus: two pins closed here.
- src/data/dossierStateProse and docs/content/wiring-census.json are made anew.

## What is red, and why
Every red among the near tests stands under the same test name on the join lane, or on the commit this round began from. The lane has none of its own. The
files (under tests/), on the last merge:
- architecture: powerKindNameReads.
- build: generationWorkerLazy; and with a build at hand, two ceilings of vendorPdfLazy.
- components: dossierPhoneFloorAllViews, economicsFoodSentenceTrue, economicsImpactOnce, economicsNeedSentence.
- data: dossierStateProseProjection.contract, sampleRecords.
- domain: bar5SafetyLawBand, composeStateProse, editWorldFactResources, people/wantsThatFit, tailCrisisBatch2, townEdit/seatKept, worldFactRederive.
- generators: generationCertificationCorpus, generationForkCensus, institutionBudgetPromise, nameHeldThroughAssembly, rosterFinalUnderHeldRoster,
  tailNarrativeRows, x46NpcBand.
- lint: appVoice, builderModeName, defenceFactReaders, domainAnyCastBaseline, factLayers, generationForkRegistry.contract, ledgerCitationIntegrity,
  mutationCoverageManifest, newsHeadlineContract, newsVoiceContract, noLegacyFactionReaders, observedShapeReaders, oneSpelling, pageClashCensus, poolDominance,
  presumedThings, presumptionClasses, proseComposed, proseCorpusBytes, proseDrawnAnchors, proseEntryContradiction, proseFamilyContract, proseMoveGrammar,
  proseNumerics, proseWaveGate, proseWiringCensus, samenessCensus, samenessHideable, seedLoopTotality, seedNeverRendered, settlementMapSurfaceAllowlist,
  siteCoherenceRatchet, sourceCitationIntegrity, sovereigntyLightingContract, spBandFamilies, stablePickIds, styleLaw, styleShorthandLonghand, tuningRegister,
  writerReach.
- property: dossierProseManifest, editCorpusRatchet, espionageDormancyFence, generatorGoldenMaster and its lit twin, dmLayerGoldenIsolation.
- security: enginePostedLists (the bundle of the engine is older than what the functions ask of it), and build/engineTownChange for the same reason.
- ui: aboutTown, dossierWordsHold, economicsLedgerProves, safetyReaderBytes.
Tests set to the new truth carry the words "ROUND 1, wealth" or "ROUND 2, wealth", or a date line beside the change.

## Left, with a reason
- An older settlement keeps its stored table of incomes, so an income nothing bears out can still stand on it: it is a figure, and a stored one.
- Round 2, class 4: the forge still names the source a famine failed from the first word of its list; only the words say how much it gave.
- Round 2, class 7: a service sold outward is not named among what is produced here. To name it there too is one word in tradeListDisplay.js.
- Class 12: where the list is cut to its length, a lesser good that is brought in is not on it. By the chair's word that is no fault.
- The word for the breadth of the economy stays as it was made, though an income may have left after it: the capacities are reckoned from it.

## How to run the proof again
npx vitest run tests/domain/coherence/round1Wealth.test.js tests/domain/coherence/round1WealthIncomes.test.js tests/domain/coherence/round1WealthWords.test.js
npx vitest run tests/domain/coherence/round2Wealth.test.js tests/domain/coherence/round2WealthChanges.test.js
The checks themselves are in tests/helpers/round1Wealth.js and tests/helpers/round2Wealth.js (CHECKS, one a class; CHANGES, one a kind of change). On the start commit every sweep of round1Wealth.test.js is red.
