# STATE, SEAT GOODS 2, 2026-12-24 (the twenty-sixth chair)

## REPORT
1. Both halves of part B are built and pushed on lane/goods-2-2026-12-24: the rolls first, then the marks, each a commit of its own.
2. ROLLS: every service is rolled on its own key (src/generators/services/serviceRolls.js :: keyedRoll); nothing is drawn from the running stream.
3. PROOF: for each of the fifteen crises, on every size, adding it moves only services whose own bound it moves, and taking it out gives them back.
4. One exception, there before me and not mine: a crisis that swaps the government's house while a saved settlement is worked (FOR THE CHAIR 1).
5. The rolls move nothing else in a settlement but its services, and now and then the line of a person that names one.
6. MARKS: rooms and stables are curtailed by a siege; ten more services are stopped by it; the revolt and the occupiers stop theirs.
7. Mark and missing price ask one table: crisisStoppedRow.js :: serviceStopped(settlement, row) is the reader for the price row (GOODS 3).
8. The new marks stand only where hasGoodsAccount answers yes; a settlement saved before keeps its marks letter for letter.
9. Whether a trade is at work kept a copy of the page's stop of a house; it follows the new marks (src/domain/facts/tradeAtWork.js).
10. TESTS: my own two files green; sixteen files re-aimed, listed below; every red still standing in what I ran stands on my base too.
11. No stored recording was made again; those my rolls move are listed. espionageRiderDormancyFence: green, run once at the end.
12. The security files named are red in four cases on my base as well, on the same words; I changed none of it.

## WHERE EACH THING STANDS
- 269d306d3 the rolls, their test (tests/generators/serviceRolls.test.js), the two scripts beside this file
- e6ca51092, 582f6a8c4, d9ee87a02 the tests re-aimed
- 79305456b the marks, their test (tests/domain/serviceStopMarks.test.js)
- 033002190 trade at work reads the same stop
- 428f8f491, 6de9466a6, 7c06b84e1 what the source walkers asked of my own files (an anchored absence, a row in the register of tests, one read each)
- 9f79d12df the clean town of the taste's pair
- scripts here: crisisMoves.mjs [seeds] [part] [parts] counts what each crisis moves; entriesBySize.mjs [seeds] [part] [parts] counts the entries by
  size (run it on both sides of 269d306d3)

## RE-AIMED (file; old, new; cause, but where said: the old town no longer rolls the row the case reads)
- tests/components/bar2ServicesRows.test.jsx: r2s-under_siege-city-0 to -5; r2r-thorp-50 to -30
- tests/components/bar3ServicesRows.test.jsx: r2r-town-3 to -98; r2r-village-21 to -380
- tests/components/crisisStoppedRows.test.jsx: r2s-under_siege-city-1 to -6 (the inns); r2s-famine-hamlet-0 to -2; r2r-city-78 to -20;
  r2s-under_siege-thorp-1 to -4 (the rite); r2r-thorp-50 to -30; r2r-village-26 to -200
- tests/domain/bar4MarkPromise.test.js: r2r-village-11 to -1 (twice); r2s-under_siege-metropolis-0 to -1 (the escort)
- tests/generators/faultsNeed.test.js: r2r-metropolis-160 to -201
- tests/pdf/pdfCureServicesVenture.test.jsx: pdfcure-town-13 to -516, with its rows and counts
- tests/pdf/tailExportsPdf2Batch2.test.jsx: E17/house, r2s-under_siege-town-6 to -2
- tests/data/w2FixData5Rows.test.js: rr2s-thorp-calm-rand-1 to -31; tests/data/w2FixData6Rows.test.js: r2r-village-15 to -0
- tests/domain/tailDisplayCivic4BatchA.test.js: r2r-town-6 to -10; tests/generators/fenceWordOfMouthTavern.test.js: r2r-town-15 to -830
- tests/generators/defenceTwinLines.test.js: soak1k-27 to -21
- tests/lint/institutionTable.walker.test.js: the count of service rows over its thirty settlements, measured again
- tests/fixtures/tasteTowns.js and tests/lint/proseTasteInterested.walker.test.js: the clean town rate-3-0 to rate-3-1, by the fixture's own rule
  (rate-3-0's Town hall no longer rolls the tax service, so nobody keeps its treasury)
- tests/ui/servicesBillProves.test.jsx: the count of services of its city, measured again

## FOR THE CHAIR
1. THE SWAPPED HOUSE. Where a saved settlement is worked with a crisis that gives the government another house (seen with succession_void on a village
   and a city), the roster is held but powerEconomyReconcilePass.js :: governTheBirth / fitTheHouse swaps the house inside the working, so the
   services become the other house's and don't come back when the crisis is taken out. The core's files: no swap in a working would cure it.
2. FOR GOODS 3: a stopped row has no price: ask serviceStopped(settlement, row, crises?). It is true as well for the two rows whose own words say
   the stop and that take no mark (Coaching inn, Horse change; Carriers' guild, Freight haulage).
3. THE DAY A BIRTH IS MINTED WITH PRICES one more case turns red and is right to: tests/pdf/tailExportsPdf2Batch2.test.jsx, E17/pill, whose
   "Accommodation (stopped)" becomes "(curtailed)". Tried on a copy with the marks on for every settlement, over the 43 files that name them.
4. RECORDINGS MY ROLLS MOVE (all red on my base already; none made again): tests/fixtures/generator-golden-master.json,
   generator-golden-master-lit.json, dossier-prose-manifest-golden.json; tests/ui/dossierWordsHold.base.json; the towns of
   tests/design/organicHousesTowns.test.jsx; the constants of tests/property/espionageDormancyFence.test.js (the driven corpus: the owner's
   window), tests/generators/generationForkCensus.test.js and tests/lib/instantWorld/mundaneRealmAcceptance.test.js.
5. RED ON MY BASE bb8bf78ebc AND NOT IN YOUR LIST: tests/components/crisisStoppedRows.test.jsx (3: the toll shares, r2r-town-11, r2s-under_siege-town-6),
   displayEconCrisisMarks (2), bar3LabelWords3, leftChainCards; tests/generators/faultsWatch (4), bar4ScenePresumption;
   tests/domain/supplyStoryLaw (2), bar6CrimeOneReading; the four of tests/security (readersFace.pglite, readersFaceHides.pglite,
   readersFaceTwoPages, readersFaceWhole2); and those of 4.
6. tradeAtWork.js stands in the first paint on my base already (tests/architecture/factHomesLazy.test.js, red there); until that is cured
   crisisServices.js and serviceKinds.js ride with it.
7. SETTLED ONCE AT THE END, moved by me: tuningRegister (the dependents of FORTUNE_LAW_TUNING); tests/lint/observedShapeReaders.walker.test.js
   (red on my base) lists one stale row more, crisisStoppedRow.js / storedName: the read stands, the scan no longer resolves it.
8. RED ON MY BASE AMONG THE SOURCE WALKERS, for files not mine: negativeAssertionAnchor (guardLineShips, houseAbsorb), mutationCoverageManifest
   (crisisServices, crisisWants), proseFamilyContract (stops before its cases), sovereigntyLightingContract (the count of files).
9. Under a revolt the slave market's own card on Institutions takes no mark: its rows do. The order names the rows alone.

## LEFT, AND WHY
- The whole test suite was not run: run were every file that names the marks, reads availableServices or holds a recording, and the source walkers
  (tests/lint, tests/architecture), each red held against my base.
