# Import cures: the state of the lane

Lane: lane/import-cures-2026-12-25, cut from lane/import-cut-2026-12-24 at d221dec7.
The work: eight cures of what a second reader found in "an import taken off is felt".

## What stands
1. Services that cannot be done without a ware (src/data/serviceInputs.js :: SERVICE_NEEDS; src/domain/supply/servicePrices.js :: linesOf,
   partEquipped, goesOnWithout; settlePrices.js :: goesOnHere; supplyMarks.js :: supplyMarksOf; display/crisisStoppedRow.js :: supplyOfRow).
   Each service has its own need where its kind holds both sorts. With none of the ware here it costs three times the usual and names the ware.
   An institution of which something still goes on is "Short of ...". One of which nothing goes on is "Stopped for lack of ...", and the page of
   Services then shows that mark on each of its entries and no price. The line of supply it works keeps its true state either way, so no income,
   no crime and no garrison moves by the softer mark. A besieged institution with nothing left to work with says "Stopped for lack of ..." in place
   of "Curtailed by the siege." (crisisStoppedRow.js :: rowStoppedBy). The reason after a price names the root of the lack as
   before, or the ware itself where the institution's mark names it.
   goodsAccount.js holds beside each ware what whoever is not first gets of it (`given`): people warm their houses before a smith gets charcoal.
2. The sentence of consequence on a chain's card (display/chainNeedShown.js, goodsTownInputs.js :: bringsWareOf): by wares and not by words, and
   none at a stopped institution.
3. Lines that name one ware (goodsTownInputs.js :: struckLines, waresBroughtBy; townEdit/houseWorking.js hands the imports the record holds). For every
   label, a culture's or not: a ware is cut only when no line left on the imports brings it, only the line the maker takes off leaves, and both
   orders end the same. A line that cuts nothing moves nothing but itself, the shares of income included.
4. A person's wish to buy at a fair price is said over at print (display/priceLines.js :: wantOnPrices, npcInteriorityRead.js :: npcGoalShownOf).
5. The income sentences on bought fish and timber (economy/incomeLineSiblings.js :: trueIncomeDesc).
6. The words, below.
7. The shares of income do not follow the order of the removals (townEdit/houseGoods.js): the good just taken off was still counted among the
   goods that pass, so the shares were worked on one good too many, and which one it was followed the order.
8. Hooks that speak of a ware's carts being late stand as they are.

## Decided on the way (each can be struck)
- Needs its ware: money changing, coin, bullion, loans, investment, letters of credit (precious metals; the letters
  paper too); a loan of grain (grain); insurance, permits and licences that are written, way-bills, forged papers, a written answer (paper);
  horses for hire, relay, parcels and dispatch (horses and fodder); a stable's board (fodder); beasts for sale (livestock); work in wood,
  stone, reeds, iron, cloth, leather, clay and glass (its own material, and fire at a forge); teleportation (reagents); a poured bath and a
  baker's oven (fuel); salting (salt, and meat or fish).
- Goes on without it: mooring, storing, loading; training and healing a customer's beast; grooming a horse; weighing and testing a customer's
  coin or metal; a strongbox, a deposit, safekeeping; bringing investors together; reading a document; searching an archive of maps; advice on a road; fulling, tanning
  and grinding what the customer brings; mending clothes and splicing rope; restringing a bow; looking over a roof; a guild's mark of quality;
  a ship's clearance; a ruling of the faith; a market's stalls and tolls; an appraisal.
- Where a poor road or a besieged harbour still brings a little, a service whose price does not count its ware is dearer by what is missing.
- A culture's own word that names two goods is read as the first it is wanted for when it is taken off.
- "Paper materials" is paper.
- Of what is made from a ware in one step, only flour, cut stone and sawn timber are taken for the ware itself: tools do not serve a smith who
  asks for iron. A smith who can take the ore is served by the ore. No word is matched, but for wool in "Quality wool cloth".
- The income sentence on timber leaves only where timber itself was taken off: some small places are born with it while their short list of
  imports has no room for the timber, and no birth in calm times may move.

## New sentences for a reader
1. "Exports are what a settlement makes beyond its own needs; imports are what it lacks and brings in." (the Compendium, Economy, Exports and imports;
   it stood as "what it lacks and must bring in")
2. "An import you take off no longer comes, and an export you take off is no longer sold." (the Compendium, Economy, Goods and services, the end)
3. "Take off an import, and what is made from it costs three times as much or is not sold, unless it can be had another way." (the Guide, on
   changing institutions, trade goods, resources and crises); it is true for grain too now
4. "People here go short of part of the food they need each day. None is brought in, and the settlement has to share out what it grows." (Economics, the
   sentences on the state of the economy, where grain was taken off; "much of" in place of "part of" where the gap is large)
5. "Stopped for lack of grapes.", "Short of grapes.", "Short of luxury goods." (the marks and the reasons after a price; two new words for a ware)
6. "Holds the seat while money is short." (an NPC's position, what is left of a longer sentence; point 5 of the second turn)
7. "[place] grows less than it eats, and no food comes in by trade to make up the difference." and "[place]'s own land does not grow enough, and no food
   reaches it from outside." (the Outlook and the Overview's verdict, where grain was taken off; they stand for "little food")
8. "Stopped for lack of iron: Blacksmiths (3-10), Smelter" and "No longer stopped for lack of iron: Blacksmiths (3-10), Smelter" ("What changes", under
   Institutions; the words are those of each mark)

## Known, and left
- An institution whose recipe does not name a ware has no mark for it, though one of its services costs three times as much for want of it: a
  pawnbroker's loans, a council's licences, an inn's change of horses. The marks have always said what an institution needs for its own work, and
  the lack behind a service beside is in the price.
- A good keeps the price of its ware, so that Economics and Services agree: a smith short of charcoal may ask three times as much for a repair and
  less for a tool, of which others are brought in.
- Old, and outside this order: goods put back in another order after a crisis or another change came in between can leave an income sentence, a share
  or the order of a list otherwise than one change at a time would; a guild of alchemists that its maker renames can read "stopped" where it read "short".
- As in a birth: in a siege an entry can say "Curtailed by the siege." beside "triple. Short of iron.", and in a famine a bakery with no flour keeps
  "Scarce in the famine." unless its maker took food off the imports. To say the lack there would move the pages of births.
- "Luxury materials", "Copper", "Lead and tin", "Preserved provisions" and "Spices and rare aromatics" name no ware of the account: taken off they move
  nothing but their own line.
- Where part of a ware is still made or dug here, what needs it is dearer by what is missing, and not three times as much: a smith beside a smelter
  that still has ore, a fair that still has some livestock.
- The committed bundle of the engine is not built anew in a lane.

## The second turn (on lane/join-7-2026-12-25)
Where an older line above says otherwise, this section holds.
1. Grain. "Grain", "Bulk grain" and "Grain and produce" taken off take what is brought in out of the food account (goodsTownInputs.js :: grainTakenOff;
   generators/foodGenerator.js, importCoverage; goodsAccount.js, the grain and what is milled, baked and brewed of it). What the place grows stays, but for a
   pound by rounding. Fodder goes with it unless a line of its own brings it. Flour, bread and ale come no further from outside than before. What came in is
   kept beside the food record as `importCut`, for the account of goods alone. Food made by magic still fills what it can of a larger gap, by the old rule.
   No line, hook or warning about a grain trade that is gone is written (economy/foodBalance.js, stateProse/economyStateProse.js :: foodLine). Where no great
   road leads, the older hook of a place cut off from food can appear ("No food can be bought in from outside now, ...").
   No sentence of a chain, of the outlook or of the dependencies names a good that was taken off (goodsTownInputs.js :: namesTakenOff).
2. The potter. A good whose own making takes what its institution lacks is short of it, or not sold (servicePrices.js :: linesCut). The table of goods is
   asked, so the same holds for every good of that shape.
3. A war and an outbreak, which only curtail, give way to the lack at an institution that is stopped for want of a ware, and at an entry whose own price says
   triple for want of a good (crisisStoppedRow.js :: rowStoppedBy, dearForWant). In a siege it stays as it was. The famine keeps its "Scarce in the famine.",
   but where the maker took food off the imports: there a bakery says "Stopped for lack of flour.".
4. Iron tools or weapons on the imports are no iron: the income says "Metal is smelted or worked here." (incomeLineSiblings.js :: trueIncomeDesc).
5. People (npcInteriorityRead.js :: npcOnImportsOf): a constraint that names a good nothing brings in is left out at print, and of a position the half that
   names it. The card stays as it is stored, and the line comes back with the good. The page where a maker writes the line still shows the stored words.
6. Putting back, corrected. A good put back while others stay off, with no other kind of change in between, is worked from the settlement as it was before
   the first of them, and is what taking off only the others gives, letter for letter (houseGoods.js :: othersStillOff; door.js, `anew`). It takes
   longer the more goods are still off. Where a crisis or another change came in between, the older rule holds, with what stands under "Known, and left".
7. Grapes are what wine and vinegar are made of, once they are taken off. In a birth they are counted nowhere and never listed (goodsTable.js, `ofCut` and
   `beneath`).
8. "Repair and refit" and "Dry dock" need iron and rope too, once the maker took one of them off; in a birth, a siege among them, timber as before.
   A river boat's repair needs timber alone (serviceInputs.js :: SERVICE_NEEDS_STRUCK).
9. The reason beside a good names the ware its institution's mark names (servicePrices.js :: asMarked), only where an import was taken off.
10. Decisions changed: "Apprenticeship" does not stop for want of yew; "Deposit accounts" and "Safekeeping" need no precious metals; "Hide processing" is
   short of hides. By this the price of "Deposit accounts" in some besieged and cut-off births is the usual one again. No other birth moves.
11. Arrival. A line that shows salt, or a barrel of ale, as it is unloaded gives way to another of the same pool once that ware is off; no other line of the
   scene moves (narrative/arrivalScene.js :: UNLOADED).
12. "Luxury textiles and exotic goods" (and the line "Luxury goods"): on Services three entries come from them, "High-end retail" and "Exotic imports" at the
   luxury goods quarter and "Exotic goods" at the annual fair. With no such line left they cost three times the usual, "Short of luxury goods."
   Nothing else on Services, and no institution's own need, reads them.
13. What passes through: cured on the joined copy (tests/domain/townEdit/importCuresPassing.test.js holds it).

## The third turn (on lane/join-7-2026-12-25 at 148fa09c)
Where an older line above says otherwise, this section holds. What passes through was cured on the joined copy; nothing waits for a join any more.
1. No line says that food is bought or comes in where none does. The pools mark such lines "food brought in" (docs/content/RECEIPT_POOLS_DOSSIER_STATE.md, the food
   tile and the rung "Deficit"; new vocabulary in facts/factVocabulary.js, read by facts/foodBroughtIn.js from the food record's own pounds). The census and the leaf
   are made again. In births it moves that one false sentence of the food tile, in small places no food reaches, and nothing else.
2. A ware of the passing table that is made here has its makers in the table's own row (display/tradeListDisplay.js :: everyMakerShort). When every one of them
   stands still it leaves the exports and the yields of its card, also beside a brewer who works on; nothing else is named in its place, and the card says
   "Short of grapes" and no longer "Trade dependent". The older note that grapes "stay as they are" is struck.
3. The card of a trade that stood on a bought ware stays when its maker takes that ware off, and says what is lacking (tradeListDisplay.js :: chainStandingOf;
   chainsOnPage.js :: takenOffFrom): salt at a salt works, furs beside a hunter's lodge, wine beside a brewer. No row is added by it.
4. What was taken off is asked by its wares (crisisStoppedRow.js :: importsTakenOff, by struckLines), no longer by the words of the label. "Bulk grain and
   foodstuffs" off while "Grain" still comes cuts nothing, the fodder included, which it did cut before.
5. The outlook says that no food comes, and not "little", where grain was taken off (dossierViewModel.js :: deriveViability).
6. A person's position is read through npcOnImportsOf in the panel of one entry (SettlementWorkbench.jsx) and in what the narrator is handed
   (aiGrounding.js). npcProfile.js keeps the stored words; no page prints them.

7. Without substitution. Where one line of a recipe takes either of several wares, a stand-in for the one that was taken off counts only where the settlement has it:
   its own ground gives it, somebody here makes it of what is here or is listed, or a line that still stands on the imports names it (goodsAccount.js :: sidesOf,
   `absent`; goodsTownInputs.js :: serving, asked by the account, the marks and the prices). The rule holds for the lines that ask for the ware that is off, and no
   price of the stand-in moves by it. Where the two are the same stuff a step apart (ore and iron, timber and sawn timber), the one that is not here goes with
   the other. A butcher with game of his own ground works on without livestock. tests/domain/townEdit/importPairs.test.js asks it of every pair that comes up.
8. "What changes" names under "Institutions" every institution that goes short or stops, and every one that lacks nothing any more, one line for each mark
   (townPages/followsTold.js :: lacksTold). One whose mark a crisis takes the place of is told by neither.

## What is next
Nothing of the order is open.

## What is red, and why
Nothing by this lane. Red at the start commit of the third turn or of the first too, by the same names of tests; none was weakened. (Only the
tests that name a file this lane changed, and the walkers that read files, were run.) Three books were brought up to what this lane changed: the ids of the
two new lines of the Outlook (stablePickIds.baseline.json), the one read of a stored name in "What changes" (institutionLabelSeam.census.test.js, with its
reason) and the bytes of the lines on food (.prose-byte-baseline.json). What is still red in the last two is older.
- tests/architecture/printedTradeListsRoute.test.js
- tests/build/domainGeneratorsBoundary.test.js
- tests/components/bar3LabelWords3.test.jsx
- tests/components/bar3ServicesRows.test.jsx
- tests/components/createAdvancedCensus.test.jsx
- tests/components/crisisStoppedRows.test.jsx
- tests/components/displayEconCrisisMarks.test.jsx
- tests/components/economicsImportsAreArrivals.test.jsx
- tests/components/economyPostureShown.test.js
- tests/components/goalNotCrossed.test.jsx
- tests/components/handlerNotCrossed.test.jsx
- tests/components/historyTab.test.jsx
- tests/components/leftChainCards.test.jsx
- tests/components/npcCardAllegianceHandler.test.jsx
- tests/components/pageCensus.walker.test.jsx
- tests/components/pdfCureRoutes3.test.jsx
- tests/components/pdfCureStampServedExports.test.js
- tests/components/publicProseVeilInvariance.test.js
- tests/components/publicProseVeilOnce.test.js
- tests/copy/voiceMechanics.test.js
- tests/data/dossierStateProseProjection.contract.test.js
- tests/data/w2FixData12Rows.test.js
- tests/design/organicPeopleTowns.test.jsx
- tests/domain/bar3DefeconLines.test.js
- tests/domain/bar4CorpusDefKinds.test.js
- tests/domain/bar6CrimeOneReading.test.js
- tests/domain/bar6EconStateShown.test.js
- tests/domain/bar6ScenesGoods.test.js
- tests/domain/bar6SeamEcon.test.js
- tests/domain/close7FoodFact.test.js
- tests/domain/close7Mirror.test.js
- tests/domain/composeStateProse.test.js
- tests/domain/corpusCureGuards.test.js
- tests/domain/dailyLifeOffice.test.js
- tests/domain/dailyLifeOutsiderUnspokenRecent.test.js
- tests/domain/display/goodNamesPrinted.test.js
- tests/domain/display/houseNameCallers.scan.test.js
- tests/domain/display/priceListNames.test.js
- tests/domain/display/tensionCause.test.js
- tests/domain/facts/census2dTables.test.js
- tests/domain/facts/census2eTables.test.js
- tests/domain/facts/census2fColour.test.js
- tests/domain/facts/seatOutranked.test.js
- tests/domain/famineStoresOneRounding.test.js
- tests/domain/faultsDesks.test.js
- tests/domain/generalStateProseDesk.test.js
- tests/domain/lastVariety.test.js
- tests/domain/oppositeSentencePairs.test.js
- tests/domain/people/hallDecidesUnderOccupation.test.js
- tests/domain/people/hallLineReadsCrime.test.js
- tests/domain/powerProseNameInSentences.test.js
- tests/domain/rumors/rumourNames.test.js
- tests/domain/seat/rulerBornChosenSent.test.js
- tests/domain/serviceStopMarks.test.js
- tests/domain/stateProseKernel.test.js
- tests/domain/tailCorpusDefGuards.test.js
- tests/domain/tailDefeconDisplayLines.test.js
- tests/domain/titleKeyDoor127.test.js
- tests/domain/townEdit/addPersonOverlay.test.js
- tests/domain/townEdit/personAttributeConstraint.test.js
- tests/domain/townEdit/seatKept.test.js
- tests/domain/townEdit/setQuarrel.test.js
- tests/domain/viabilityRenderedPage.test.jsx
- tests/domain/viabilitySelfSufficientDraw.test.js
- tests/domain/viabilityTruePage.test.js
- tests/domain/voices/voicePlan.test.js
- tests/domain/worldFactRederive.test.js
- tests/edgeFunctions/aiGroundingBundle.freshness.test.js
- tests/generators/bar2PayAndGrain.test.js
- tests/generators/bar3PowersLines.test.js
- tests/generators/bar8Income.test.js
- tests/generators/bar8Scenes.test.js
- tests/generators/blocLineSharedPower.test.js
- tests/generators/coherenceAgreeCures.test.js
- tests/generators/faultsRows.test.js
- tests/generators/faultsWatch.test.js
- tests/generators/foodShareOneHome.test.js
- tests/generators/generationForkCensus.test.js
- tests/generators/goodsExcludeHolds.test.js
- tests/generators/houseOfWorkEarns.test.js
- tests/generators/incomeLinesSayTheRecord.test.js
- tests/generators/prosperityStanding.test.js
- tests/generators/safetyDescSpread.test.js
- tests/generators/stapleWithheldPageReads.test.js
- tests/generators/stressLateReRead.test.js
- tests/generators/terrainPoolsHookLines.test.js
- tests/generators/timberHookForestHeld.test.js
- tests/generators/timberManagedFelling.test.js
- tests/generators/tollNamePrintedEverywhere.test.js
- tests/generators/troubleHooksPools.test.js
- tests/generators/weightPass.test.js
- tests/joins/labelJoins.test.js
- tests/lint/appVoice.walker.test.js
- tests/lint/arcaneClassifierCensus.walker.test.js
- tests/lint/barePopulationComparison.walker.test.js
- tests/lint/builderModeName.walker.test.js
- tests/lint/clampPrimitiveBaseline.test.js
- tests/lint/contractTestAntiVacuity.walker.test.js
- tests/lint/deepCloneHotPath.test.js
- tests/lint/defenceFactReaders.walker.test.js
- tests/lint/domainAnyCastBaseline.test.js
- tests/lint/economyReadModelCoverage.walker.test.js
- tests/lint/editDeclarations.walker.test.js
- tests/lint/entropyRootCensus.walker.test.js
- tests/lint/exportTokenCoverage.test.js
- tests/lint/factLayers.walker.test.js
- tests/lint/generationForkRegistry.contract.test.js
- tests/lint/governmentNeverAPower.walker.test.js
- tests/lint/heldKeyWriterCensus.walker.test.js
- tests/lint/houseDescReader.walker.test.js
- tests/lint/institutionLabelSeam.census.test.js
- tests/lint/ledgerCitationIntegrity.test.js
- tests/lint/mutationCoverageManifest.test.js
- tests/lint/nameListColumns.walker.test.js
- tests/lint/noGreenWords.test.js
- tests/lint/noLegacyFactionReaders.walker.test.js
- tests/lint/observedShapeReaders.walker.test.js
- tests/lint/oneList.walker.test.js
- tests/lint/oneSpelling.walker.test.js
- tests/lint/pageClashCensus.walker.test.js
- tests/lint/poolDominance.walker.test.js
- tests/lint/presumedThings.walker.test.js
- tests/lint/presumptionClasses.walker.test.js
- tests/lint/priceLines.walker.test.js
- tests/lint/proseComposed.walker.test.js
- tests/lint/proseCorpusBytes.test.js
- tests/lint/proseDrawnAnchors.walker.test.js
- tests/lint/proseEntryContradiction.walker.test.js
- tests/lint/proseNumerics.test.js
- tests/lint/proseWaveGate.walker.test.js
- tests/lint/proseWiringCensus.walker.test.js
- tests/lint/ruinFilterRoster.walker.test.js
- tests/lint/samenessHideable.walker.test.js
- tests/lint/seedLoopTotality.walker.test.js
- tests/lint/serviceCategoryRegistration.walker.test.js
- tests/lint/siteCoherenceRatchet.test.js
- tests/lint/sourceCitationIntegrity.walker.test.js
- tests/lint/sovereigntyLightingContract.walker.test.js
- tests/lint/spBandFamilies.walker.test.js
- tests/lint/styleLaw.walker.test.js
- tests/lint/styleShorthandLonghand.walker.test.js
- tests/lint/testRatchet.test.js
- tests/lint/tradeListWriters.walker.test.js
- tests/lint/tuningRegister.walker.test.js
- tests/lint/usageCodes.walker.test.js
- tests/lint/wiringCensusDeclared.walker.test.js
- tests/lint/writerReach.walker.test.js
- tests/pdf/chainStateThreeSurfaces.test.jsx
- tests/pdf/goldenViewModel.test.js
- tests/property/dossierProseManifest.test.js
- tests/security/houseDescEyeClosed.test.jsx
- tests/security/houseDescReadCensus.test.js
- tests/security/readersFace.pglite.test.js
- tests/ui/curlyMark.test.jsx
- tests/ui/defenseTabFlow.test.js
- tests/ui/dossier.smoke.test.jsx
- tests/ui/dossierWordsHold.test.jsx
- tests/ui/suggestionTallyTownPages.test.jsx
- tests/ui/whatChangesPages.test.jsx
- of tests/build: the committed bundle of the engine, the size of the worker, the landing page's fixture

## How to run the proof again
npx vitest run tests/domain/facts/foodBroughtIn.test.js tests/domain/townEdit/importCures.test.js tests/domain/townEdit/importTakenOff.test.js tests/domain/townEdit/importCuresPassing.test.js tests/domain/townEdit/importPairs.test.js tests/ui/whatChangesFollows.test.js tests/domain/supply tests/data/goodsTable.test.js
