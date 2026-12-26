# Round 1, wealth: the state of the lane

## STOPPED 2026-12-26 07:35 UTC
For somebody who knows nothing of the session that worked here. The lane is lane/r1-wealth-2026-12-25. It cures pages of a settlement that deny each other on
money, food, incomes and the two trade lists. It was stopped by the chair's word in the middle of the last proof, not of the work.

Finished and proved
- Rounds 1 and 2 (the seventeen classes and the seven), with their near tests, types, linter, build and boot smoke: commit 828e802f.
- Round 3 (the chair's seven points after a change): code in 79a6cf45, merged with lane/join-7-2026-12-25 at 9211ccf9 in f9755e91, tests and this record in
  the commit that carries this section. Points 1 to 6 are cured, point 7 is left with its reason; see "The third round" below. Both sweeps are green, the
  wider probe over births and over every kind of change found nothing wrong, and no figure of a birth moved. The type ratchet, the strict types and the linter
  were green on it, before the last edit of src/domain/facts/factLayers.js (one row of a table) and of the pool table.

Half done
- The near tests of round 3: about two thirds were run. Not run: the rest, the build, the boot smoke, tests/build/supplyTablesLazy.test.js,
  tests/architecture/engineCoreLazyEdge.test.js, and tests/property/espionageRiderDormancyFence.test.js (its number must never move) after round 3.
- One test is red by this lane: tests/generators/needListOnce.test.js, line 30. It asks that the list of wants is worked out once in a deal of goals. Since
  round 3 src/generators/people/goals.js asks two lists (landNeeds and needList, near line 348), so the reader runs twice.
  Advice: either build the full list from the land's list in one walk, or set the test to two with a line that says why.

Next, in order
1. The point above.
2. Read these reds against the join (same test, same name); they were met in the last run and not yet compared: tests/domain/bar3CorpusGuards.test.js
   (DS-DEF-2, CHAIN: food trades failing, line 4), tests/domain/facts/finalRecordCensus.test.js (NOT VACUOUS), tests/components/pdfCureIncomeMixServed.test.jsx,
   tests/security/servedStaleAddresses.pglite.test.jsx, tests/pdf/goldenViewModel.test.js (its snapshot is known to move, its second test is not known).
3. The tests not run, listed above, one or two workers at a time (three filled the memory once).
4. Merge lane/join-7-2026-12-25 if it has moved. The one conflict met so far is docs/content/wiring-census.json: take either side, then run
   node scripts/wiring-census.mjs, npm run -s gen:dossier-prose, and node scripts/wiring-census.mjs again.
5. The closing commit of round 3 was to begin "R1 WEALTH END A THIRD TIME:". Nothing is cleared for the join until then.

Red, and why
- The one of this lane above, and the five not yet compared.
- Every other red met in the last run is in the list under "What is red, and why", or was red on the join in the same words: components/crisisStoppedRows,
  docs/brandAndStyle, lint/ruinFilterRoster. In lint/factLayers two names were this lane's; they are green since the last edit, and two older ones stay.

Open questions, with advice
- May a person's goals be said anew after a change of the trade? They can speak of buying a good the page now lists as wanting. Advice: lay the words-only
  pass of goals.js over the change as well, and touch no goal whose good did not change sides. It needs the chair's word.
- The way in is dealt anew as a whole when an institution is put in, so a sentence about another trade can change with it. Advice: leave it, as the chair's
  order was to do as a change of goods does; the finer way is to keep each sentence that still holds.
- Point 7: advice is to leave it until births may move.

Words of the chair that bind this lane and stand nowhere else on it
- Words are cured, not figures; no draw moves; no new row, heading or feature; what a maker wrote stands. A crisis taken away takes all it brought; an import
  taken off without a substitute is felt downstream, as in a siege; one small change never rewrites a page it does not touch.
- Marks, prices, chains and goods belong to lane slips-economy. src/data/powerSays, display/powerSays.js, src/components/map and src/data/samples are left
  alone. No golden is recorded again and no closed list is edited here; this file names what the lane moves.
- No pull request, no push to another lane, never forced. No test is deleted, skipped or weakened.
- Neither opened nor run by this lane, by order: tests/edgeFunctions autoReloadLifetime, autoReloadWebhookRace, checkoutAsyncPaymentFailure, sessionGateCensus,
  edgeClientIp; tests/lint/negativeAssertionAnchor.walker; tests/security edgeLogRedaction, migrations100to102AccessGates.pglite; tests/docs/abuse-model-paths.

Lane: lane/r1-wealth-2026-12-25, cut at 686072c3, with lane/join-7-2026-12-25 merged in nine times, last at 9211ccf9. The list is wealth.md beside this file.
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
A cure that stands at the print holds at a birth and after each kind of change. One that stands on the finished record holds after a change only where the
door carries its part: a change does work the settlement by the same pipeline, but it takes over the parts its own kind lists, and no others. Which parts
those are, and what became of the rest, stands under "The third round" below.
R2-1. Cured. New leaf display/incomeSoldAway.js: each income line that says a good is sold away (cloth, remedies, grain, timber, salt fish, dressed stone,
   the good asked for by name) is held against the exports, less what only passes through, and gives way to a line that claims the trade at home. The forge
   asks it (incomeLineSiblings.js, trueIncomeDesc), and so do the page, the printed dossier and the edit kit (economicsCrisisMarks.js), so an export taken
   off and an older settlement are answered too. The arrival scene: no good goes out under a siege (facts/goodExported.js); "none of it is going anywhere" asks
   that no cloth is exported, and the two others no longer speak of what goes out; the scene is written before the last goods join the exports, so it is
   asked once more where it is printed (display/streetBesideExports.js, round 3; the step of the forge that did it is gone). The brewery sells across the region only where ale is exported.
R2-2. Cured. New facts `work held up` (more than a third of the institutions short or stopped) and `hands idle` (one institution stopped, or one ground given
   up whose hands are told as idle), both in facts/workHeldUp.js. The first is asked by outputInWords.js, five lines of DS-DEF-12, two of the economic score
   and two of the verdict in DS-GEN-3, and one of DS-ECO-1; the second by "keeps everyone in work".
R2-3. Cured. The same list, with the wants of the institutions that stand before the land's (facts/needNotBroughtIn.js, houseWantsOf; tradeListDisplay.js).
   Each part stands A to Z, by the owner's word of 2026-12-12 (criticalImportsShown.js). The fact `need not brought in` reads the same list, and so do the
   goals of the people: some of them now want the good that the page says is wanting. In words only, since round 3 (see the answer there).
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

## The third round: what the door carries, and the seven points
THE CLASS. A change works the settlement by the forge's pipeline, but the door takes over only the parts its kind lists. Every part the cures of this lane
write, held against the four lists (WORKED_PARTS for an institution, GOODS_PARTS for a good, CRISIS_PARTS for a crisis, PLACE_PARTS for size, road and land):
- economicState (incomes and their lines, marks, prices, the lists of trade), resourceAnalysis, economicViability, powerStructure, defenseProfile,
  availableServices: on all four lists.
- arrivalScene: it was on three, and not on the one for an institution. It is on all four now, since the other three begin with that one.
- an institution's description (institutions, desc): on none. It needs none: the door reads every description again at the end of each change
  (houseLinesAnew.js). That reader knew a line only in the size's own noun, so a brewery put into a hamlet kept the catalogue's line; it knows both now.
- the foodways line (culturalIdentity.foodways): on PLACE_PARTS alone. The page reads the food record instead of the stored line, so nothing false is
  printed after the other changes.
- the tensions and the events of the history: on none. The cures of them stand at the print (tensionDescriptionShown.js, effectsOfToday.js).
- a person's goals and the constraint on a person's seat: on none, and the door leaves people as they are, save those a crisis stirred. See "Left".
1. Cured (townEdit/houseWorking.js). The way in is taken over with a change to the institutions. One that its maker wrote stays, under every kind of change,
   and where the change is taken back the first scene comes back. The forge deals the scene anew as a whole, so another sentence of it than the one about the
   trade can change as well, as it does after a change to the goods.
2. Cured (display/impairedListShown.js): stressEffectsShown asks failedSourceShown itself, so the Outlook, the printed dossier and the journal say it alike.
3. Cured. The line of an income (economicsCrisisMarks.js, soldAwayHere) and the way in (new: display/streetBesideExports.js, asked by arrivalSceneShown.js)
   are held at the print against the exports as printed, less what only passes through. The forge's own call keeps the stored list. The step of the forge that
   asked the scene once more (streetAtFinalExports.js) is gone, since the page asks. In facts/goodExported.js a good that only passes through counts as gone
   out only where a chain that works here makes it.
4. Cured (facts/goodExported.js): cloth is cloth, textiles and linen, as the income line reads it.
5. Cured (data/institutionDescVariants.js): each set of the brewery has a last twin that claims the brewing alone. The class was wider than the four: two more
   lines of the brewery name the taverns, and have a set now. Of several twins the first that holds speaks (facts/drawDeclared.js, resolveSibling). The comment
   on births that export ale is put right.
6. Cured by the mark `no theft for want`.
7. Left. The mark of the bakers is the same one at a birth and after a change: a settlement born under a siege and a famine together prints it beside a store
   too. To put it right would move those births.
Also cured, met by the wider sweep: "keeps everyone in work" stood beside a peat cutter with nothing left to dig, whose mark is made at the print and is not
among the stored ones (facts/workHeldUp.js asks diggingLackOf now).

THE QUESTION: does a draw at a birth move because of the new list of wants? It did, as round 2 left it: some goals became a goal about something else. It does
not now, by a comparison of the same births before this lane and after it. The draw asks the list of what the land lacks, as before this lane
(needNotBroughtIn.js, landNeedsOf). After the draw, a goal that takes for granted a supply of a good the page lists as wanting is said as a want of it, with
the same person, the same institution and the same aim; a few more name the good by the list's own word. No other goal moves. The count was asked for in this
file and is left out by the later word on figures.

## Lines of other lanes that round 3 touches
- src/domain/townEdit/houseWorking.js (the list and the maker's scene), houseCrisis.js, placeChange.js, houseGoods.js (the scene named once, not in each list),
  houseLinesAnew.js (the catalogue's own line is known).
- src/domain/facts/drawDeclared.js: one function, for a set with several twins.
- src/generators/people/goals.js: which list the draw asks, and the pass over the words after it.
- src/generators/generateSettlementPipeline.js: one call taken out.
- the annex, Economic Survival STRONG: one mark.
- src/domain/facts/factLayers.js and tests/lint/factLayers.poolTable.json: `work held up` stands at layer 4 with what it reads, and one pool of DS-DEF-12 above it.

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
27. "Brews ale and beer on a commercial scale for the taverns. It uses a great deal of grain and employs many people." [institutionDescVariants.js]
28. "Brews ale and beer at commercial scale for the taverns. It employs a lot of people and buys a lot of grain." [the same]
29. "Ale and beer, brewed in bulk for the taverns. Many people work here, and it takes grain by the cartload." [the same]
Round 3:
30. "Brews ale and beer on a commercial scale. It uses a great deal of grain and employs many people." [institutionDescVariants.js]
31. "Brews ale and beer at commercial scale. It employs a lot of people and buys a lot of grain." [the same]
32. "Ale and beer, brewed in bulk. Many people work here, and it takes grain by the cartload." [the same]
33. "Ale and beer brewed at commercial scale. It eats grain and hires hands in quantity." [the same]
34. "A brewery working at commercial scale. Few in the town buy more grain or employ more hands." [the same; the size's own noun is said, as in every line]
Two that lost words: "A few finished spearheads lie on a workshop bench." and "Here and there someone works cloth behind a shutter in {settlement}."
[arrivalProse.js]

## Where it stands
All seventeen classes are cured. On the joined tree the sweeps, tests/domain/coherence, the spies' fence, the types, the strict
types, the linter, the build and the boot smoke pass.

Round 2: its seven classes are cured, and lane/join-7-2026-12-25 is merged in once more. The sweeps of both rounds run over births and over settlements that
were changed once, by every kind of change of the maker's kit; since round 3 also by an institution put in, and by
every tavern taken off. The figure of the kept grain in class 14 of round 1 stands as the chair's word laid it: a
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
- Round 3: presumedThings, sentence 34 (a brewery named on the brewery's own card). No other closed list moves by it.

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
- Round 3, point 7: the mark "Stopped for lack of flour" beside a store that lasts some months, under a siege and a famine together (see there).
- A person's goal stands as it was dealt when an import is taken off, a road is cut or a siege is laid or lifted: it can speak of buying a good that the page
  now lists as wanting, or of wanting one that comes in again. No list of the door carries people, before this lane or since; to deal them again would rewrite
  people a change does not touch. The words-only pass of round 3 could be laid over a change as well, if the chair wants it.
- An older settlement keeps its stored table of incomes, so an income nothing bears out can still stand on it: it is a figure, and a stored one.
- Round 2, class 4: the forge still names the source a famine failed from the first word of its list; only the words say how much it gave.
- Round 2, class 7: a service sold outward is not named among what is produced here. To name it there too is one word in tradeListDisplay.js.
- Class 12: where the list is cut to its length, a lesser good that is brought in is not on it. By the chair's word that is no fault.
- The word for the breadth of the economy stays as it was made, though an income may have left after it: the capacities are reckoned from it.

## How to run the proof again
npx vitest run tests/domain/coherence/round1Wealth.test.js tests/domain/coherence/round1WealthIncomes.test.js tests/domain/coherence/round1WealthWords.test.js
npx vitest run tests/domain/coherence/round2Wealth.test.js tests/domain/coherence/round2WealthChanges.test.js
The checks themselves are in tests/helpers/round1Wealth.js and tests/helpers/round2Wealth.js (CHECKS, one a class; CHANGES, one a kind of change). On the start commit every sweep of round1Wealth.test.js is red.
