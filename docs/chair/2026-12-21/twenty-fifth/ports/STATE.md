# PORTS 1: STATE (lane/ports-2026-12-21)

Seat of the twenty-fifth chair. Base `lane/words-base-2026-12-21` at 7d322e6ac9b0323df414b41bdc564c7ddb589a20.

## RESUME PLAN
1. Read `seats/SEAT-PORTS-1.txt` and the common page on the record lane, then this page.
2. Built: (a) to (f) and (d2), below. Nothing is open. Nothing joins before the owner has seen the three towns.
3. Every unit is done and its tests are read against the base. The reds are under TESTS. Stored test towns are recorded on no lane.

## BUILT
- ddbd405c15 (b): the resources step reads the terrain the route gives, on the random and on the manual road, through
  `terrainHelpers.js :: getResourceTerrain`. Red first: 23 of the 28 cases of the two new files red without the rule.
- 3df7f72264 (d2), the chair's ruling on Q1: `foodLand.js` reads `alpine_pasture` where it reads `grazing_land`, on its two lines and
  nowhere else. Red first: 2 of the 5 cases of `alpinePastureFeeds.test.js` red without it.
- 5e9852efe4 (c): the form's list and notes (`ConfigurationPanel.jsx`: the import, the terrain line, the Random note).

## (a) CENSUS
Callers of `getCompatibleResources`, and the terrain each hands in:
- `steps/resolveResources.js`, random and manual road: before, the terrain drawn or chosen, else none; now `getResourceTerrain`.
- `ConfigurationPanel.jsx`: before, the terrain chosen, else none; now `getResourceTerrain`.
- `worldPulse/resourceDynamicsKernel.js`: the record's `terrainType`. Right already.
- `worldPulse/steadingTopography.js`: the steading's own terrain. Right already.
- `edit/pools.js` (`worldFact.resources`): reads `world.terrain` and `world.tradeRoute`; the edit shell hands the settlement,
  whose terrain is in its config. Not changed (CHOICES NOT BUILT).
The one home of a route's terrain: `getTerrainType`, read by resolveConfig, assembleInstitutions, economyReconcilePass,
generateNarratives. Every later step reads the record's `terrainType`.
Others that read `config.terrainOverride` alone (empty on such a town): `aiLayer.js` line 133 (the narrator's terrain),
`new/dailyLifeLogic.js` line 91 (fields that print on no page), `facts/houseInputAtHand.js` and `facts/supplyStory.js` (each
also asks for the port route, so a port is answered). `structuralFingerprint.js` reads `terrainType` first.

THE COUNT. Sixty of each route (twenty villages, twenty towns, twenty cities), the form's own starting choices, before and after:

| Route | One of its own land's | Another land's | Two resources or fewer |
|---|---|---|---|
| Port | 0, 60 | 0, 0 | 60, 0 |
| River | 0, 60 | 0, 0 | 0, 0 |
| Mountain pass | 0, 60 | 0, 0 | 0, 0 |

(28 passes held the Mountain Pass itself before; the row counts pasture, timber and mineral springs.)

## THE SAME TO THE BYTE (the whole record, before and after)
- Road, crossroads, isolated, random route: 60 of 60 each.
- Terrain by hand, 15 of 15 each: port with coastal, riverside, plains; river with riverside, plains; pass with mountain,
  desert; road with coastal, mountain.
- A hand-chosen list on road, crossroads, isolated: 9 of 9 each.

## (d) WHAT IT MOVES (sums over the sixty of each route, before and after)

| | Port | River | Mountain pass |
|---|---|---|---|
| Resources | 71, 274 | 301, 313 | 298, 329 |
| Exports | 489, 683 | 597, 673 | 548, 630 |
| Towns with no export | 6, 0 | 1, 0 | 3, 3 |
| Income lines | 387, 411 | 406, 427 | 355, 378 |
| Supply chains, all | 630, 845 | 1068, 1112 | 790, 794 |
| Chains running or operational | 259, 363 | 518, 515 | 482, 429 |
| Chains vulnerable | 255, 353 | 303, 368 | 235, 308 |
| Chains impaired | 8, 24 | 97, 86 | 65, 54 |
| Institutions | 2277, 2308 | 2336, 2316 | 2158, 2174 |
| Prosperity word, towns up, down | 3, 0 | 2, 2 | 3, 5 |
| Food word, towns up, down | 0, 0 | 0, 0 | 1, 10 |

- Name, population and crisis are the same in all 180.
- Ports: a fish or sea income line in 31 before, 55 after; salted fish sold by 41 (0); a salt works in 43 (0); a mill in 4 (18).
- Rivers: river fish sold by 23 (0); milled flour by 37 (14).
- Passes: live sheep sold by 32 (0); mineral salts by 37 (0); grain fields near 11 (26).

## (d2) ALPINE PASTURE FEEDS THE HERDS (the table under (d) was taken before it)
Sixty towns whose Mountain terrain was chosen by hand (thirty on the pass route, thirty on a road), before and after this one line:

| | Better | Worse | The same |
|---|---|---|---|
| Food word | 4 | 0 | 56 |
| Food shortfall | 5 | 0 | 55 |
| Food resilience | 25 | 0 | 35 |
| Prosperity word | 0 | 0 | 60 |

The sixty passes, before the lane and now:

| | Better | Worse | The same |
|---|---|---|---|
| Food word | 2 | 4 (was 10) | 54 |
| Food shortfall | 6 | 7 | 47 |
| Prosperity word | 4 (was 3) | 4 (was 5) | 52 |

- 25 of the sixty by hand moved at all, and 29 of the sixty passes. Every one holds alpine pasture that is not spent. No
  roster of houses and no resource moved.
- The same to the byte, 15 of 15 each: port with coastal; river with riverside; road with plains, hills, desert; isolated with
  forest; pass with desert, hills; and port, river, road, crossroads, isolated with the terrain left to the route.
- A town whose route is left to chance and whose land is DRAWN as mountain moves the same way: 2 of 30.
- What lowers the four passes: two (village-4, city-9) lost their grain fields or grow less, and hunger takes a step off; two
  (town-4, city-11) lost the iron, jewel and craft houses that lived on ores they no longer hold (trade houses 17 to 13, and
  34 to 30). They live from a mountain's goods now; no fault was found.

## QUESTIONS SENT
- Q1: answered by the chair, BUILD IT. Built as (d2).

## CHOICES NOT BUILT
- The narrator's terrain on such a town. The edit pool's terrain. `getDefaultResources` has no row for the pass (a
  manual town with no list at all takes the road's).

## FOR STRIKING
- With the terrain now known, the by-hand note of a desert or mountain resource on these three routes reads "Only available in
  desert terrain"; before, "Requires desert terrain override". It is the note a chosen terrain already gives.
- The route left on Random rules nothing out in the list, since the draw may land anywhere; a chosen terrain still does.

## (f) THREE TOWNS FOR THE OWNER (`pictures/`, old above new, 390 and 1280; the page's fixed bars are hidden in them)
1. All three are made with the form's own starting choices, a size and a route; old and new share one seed.
2. The port, CuilCeibh, a town of 443. It had one resource, the ancient ruins.
3. It now has fishing grounds, salt flats, a deep harbour, coastal timber, the ruins and a spent ley line node.
4. It sold three things and none came from the sea. It sells twelve, with salted fish, fish oil and sea salt first.
5. The river village, Ioannozeugma, 209 people. It had grain, hot springs, a spent quarry and a grove, and bought salted fish.
6. It now has the river's fish beside its grain, springs and quarry, and sells fish instead of buying it.
7. The pass, Praesidiumentum, a town of 1,164. It had grain, a grove, woodland, iron, gems and precious metals, four of them spent.
8. It now has mineral springs, alpine pasture, the pass itself, a quarry and spent grain fields.
9. It sells thirteen things where it sold eight: wool, sheep, tolls, mineral salts. It has lost its iron and its weapons trade.
10. It is also a step poorer: its prosperity reads Moderate where it read Comfortable. The port and the village keep their words.
The pass's food lines, old above new:
- OLD: Secure; grows 1,878 of the 2,328 pounds it needs a day and brings in 450; 6.1 months laid by; no food of its own named.
- NEW: Secure; the same pounds grown, needed and brought in; 6 months laid by; "What it puts on the table itself is meat and milk
  from the herds."

## SIGNED BY THE SEAT (each a re-aim to a town that carries the same premise; the line it checks is the same)
- 678e0531ce `coherenceAgreeCures`: agree7-mp-village-4, now village-6. Village-4 rolls pasture and timber and no pass.
- 9f39b1eb32 `houseOfWorkEarns`: rr2s-thorp-calm-port-1, now port-11. Port-1 now earns by a fish line of its own.
- 9dafb0a3db `incomeLinesSayTheRecord`: rr2s-town-indebted-port-1, now port-2. Port-1 now has a fish market.
- 28b51651f9 `pressureCommodityNoun`: rr2s-town-indebted-port-1, now port-96. Port-1 now sells salted fish first.
- 8a1a0e0df8 `institutionBudgetRouteRequired`: joins-subsumption-9, now 3. Of 0 to 59 the premise stands on 3, 15, 46, 49, 50.
- 0590fe1b80 `voicesPlaceGrounds`, THE MIX: thirty hamlets, now sixty; the floor of a quarter is unmoved. The thirty stood on the
  floor on the base (5 dislikes of 20) and fell under it (5 of 22). Over 150 hamlets: 32 of 101 before, 31 of 107 now.
- d0c1d262d2 `economicsGoodsPillsBorneOut`: rr3w-village-famine-river-1, now river-0; rr3-town-under_siege-port-1, now port-26.
  The old two are dealt their water's own resources and no longer export the goods the case follows.
- 8279e47993 `arrivalIndebtedDistrictTwin`: rr3-village-indebted-port-0, now port-41, with its scene. Port-0 now has a fish
  market, so its merchant district stands. The file stays red on rr3x-village-indebted-road-2, as on the base.

## (e) STORED TEST TOWNS
- `goldenMasterCorpus.js`, 609 rows: none shifts by (b). 73 shift by (d2), every one a mountain row: fourteen each of the thorps,
  hamlets, villages, towns and cities on mountain with the road, golden-master-v3; and of the towns, germanic, one on mountain
  with the mountain pass and two on mountain with the route left to chance. Not recorded. The metropolises do not shift.
- `w0WriterAgreement.test.js`: its table of corpus rows with no food source shifts by (d2). Not recorded.
- `espionageDormancyFence.test.js`, THE DRIVEN GOLDEN (one figure over 360 towns): its 90 port rows shift (six sizes, fifteen
  each), since its ports name no terrain. The figure is red on the base too, from earlier moves; left red.
  Of its road, isolated and crossroads rows, 18 of each were compared and none shifts.
- `heraldKnowledgeDeskGolden.test.js`: its one stored figure shifts (red on the base too); left red.
- `statecraftExposureBand.test.js`, not a stored town: spy scandals over twenty years 75, on the base 70, its ceiling 57. Red on
  the base too; left as it is.

## TESTS
- The two new files pass, 28 cases. The list run by name: every test file that names one of the three routes with a birth, or the files changed.
- Red on the base and red the same way now (not this lane's), by file: domainGeneratorsBoundary, dossierLabelCase,
  generatorPresentationTranslation, layeredConfigurationPanel, phoneChromeFloor.census, birthKindsLaw, dossierSearchWords
  (domain), editWorldFactResources, factionRename, faultsBirth, inlandScopePhrases, supplyStoryLaw, hookThemeDraws,
  pipelinePinnedMode, rosterFinalUnderHeldRoster, terrainPoolsDryRoles, rawColorLiteral, siteCoherenceRatchet,
  goldenViewModel, legitimacyChips, espionageDormancyFence, engineChunkLazy, deepCraftKillList, restoredSubsections,
  traditionDescription, traditionDescriptionSharedPage (security, on the base too), powerEconomyFreshness, generationForkCensus.
- voicesPlaceGrounds: five cases pass the limit of 20 seconds on this machine, 33 to 38 seconds on the base and 35 to 39 now, run
  alone. With a longer limit all eight pass now; on the base only THE MIX was run so, and it passed.
- Those reds print the same message on both sides, but for THE DRIVEN GOLDEN above and generationForkCensus's A4, not run on
  the base (it reads the stored corpus at 147 rows where 63 are declared, as its other base reds do).
- Also red on the base, the same: engineServiceStoreParity, generation, locksEngine, institutionPageInPlace, presumedThings.
- `tests/security`: dossierSearchWords (c) timed out once with the machine loaded and passes alone. No other case moved.
- The second list, 107 files. Red on the base too, with the same message but for the three named under (e) and the twin above:
  governmentNameTwinPage127, magicMeasuresApart, officeOneWord127, defencePrinted, faceHonorificsHolder,
  gapLineReadsChainLeaf, tensionCause, livingContentPromiseBytes, recordInvariants, townCartographyCalibration,
  arrivalIndebtedDistrictTwin, blocLineSharedPower, generationCertificationSoak, hookTruthAtBirth,
  institutionBudgetPromise, goalSentencesOnceInTown, proseWiringCensus, heraldKnowledgeDeskGolden,
  statecraftExposureBand, safetyReaderBytes, defenseForceCardNoProvenance, arrivalConversionBurialCount,
  headOfItsPowerRow, sourceCitationIntegrity
- NOT RUN TO ITS END: editCorpusRatchet, stopped after 56 minutes on a loaded machine and not run on the base. Its births are
  rows of the stored corpus, of which none shifted by (b); 73 shift since, by (d2).
- NOT RUN: generatorGoldenMaster and dossierProseManifest; the stored corpus was compared old with new instead, row by row.
- After (d2), 98 files run by name: those that read the food land, the food sources, alpine pasture or the stored corpus. The
  three files of this lane's own rules pass, 28 cases with voicesPlaceGrounds at the longer limit.
- Red both before (d2) and after it, with the same message:
  arrivalFishKeyDeclared, chooserRecordPathRegistry, close7Mirror, editWorldFactResources, engineBundleReplay,
  faultsBirth, faultsNeed, hookTruthAtBirth, institutionRename, labelJoins, livingContentPromiseBytes,
  nameHeldThroughAssembly, pipelinePinnedMode, powerEconomyFreshness, powerWordBandOfStoredShare, proseComposed,
  proseWiringCensus, r3c9ReaderLinesTrue, recordInvariants, recordMerge, representatives, rosterFinalUnderHeldRoster,
  tailDefeconCatalogueCommodities, traditionDescriptionSharedPage, tuningRegister
- `w0WriterAgreement`, a stored table of the corpus rows with no food source (fourteen): it finds 13 now and found 16 before (d2).
  Red before it too. It is one of the stored rows under (e), so it is left red.

## RED, NOT SORTED
- Stopped at fifteen minutes with no answer, and not compared: mergeLadderHeldKeys, pipelinePinnedChoosers, dmLayerGoldenIsolation.
- Not run after (d2): editCorpusRatchet, generationForkCensus, generatorGoldenMaster, dossierProseManifest. All read the stored
  corpus, of which 73 rows shift.
- Files that draw their towns' routes by chance and may draw mountain land were not searched for after (d2): 2 of 30 such towns moved.
