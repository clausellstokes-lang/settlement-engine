# RUN 11 on lane/run-11-2026-12-23: STATE

## REPORT
- The list: 81 red cases in 39 files. 75 are green, 6 stay red, all named under LEFT.
- Causes: 81215189b0 (every major power for every settlement) for most; 59e25f41d9 (a crisis raises a power of its own); 12c018d093, 51275a65a2 and ea521f2beb for a few.
- No letter of a forged settlement is changed: 144 births under two laws are byte for byte the same.
- One leaf moved whole: src/generators/power/stabilityUnderLegitimacy.js, out of rulingStructure.js.
- For the chair: four faults of the forge and one stored reference whose day is over.
- goalSentencesOnceInTown: its reference is now read in one case; six of its eight reds went green by that move, not by a cure.

## RE-AIMED, BY CAUSE (old -> new)
The ties, c18d73d477 (81215189b0, 59e25f41d9, 12c018d093); every old and new seed stands in a dated comment in the file:
- bar2People2Trade, bar2PeopleTies, bar3People2Rows, bar3PeopleTies, blocLineSharedPower, tailTiesBatch1, tailTies2Batch1.

A crisis raises a power of its own (59e25f41d9), commit 0704aeb9fa:
- famineFrameStore: "food is power in" -> "whoever holds the food in"; the lone power reads the older law.
- pressureRowsRead: fewer than two powers in a famine reads the older law.
- prosperityStanding: famine-town-0, 1.6 -> 1.4 months.
- rosterDuplicateDraws: 950 -> 960, then 998 by 81215189b0.
- claimRungsCommanding: r2s-famine-town-15 -> 10 (searched with the settling of claims taken out in a scratch copy).
- stressLateReRead: the rival lost in a resize reads the older law; r2r-metropolis-26 and 51 change places by 81215189b0.

The step's name (51275a65a2), commit ac95bd6709:
- rulerPlaceLaw: keepOneDominant -> wordsAtFinalShares.

The spelling (ea521f2beb), commit ffaef11ac9, and one line of 291791b5e1:
- tailDefeconSafetyLines: organisation -> organization; its absence row asked for a word no longer written and now asks for today's.
- tailNarrativeRows: "merchants recognising" -> "merchants recognizing".

Every major power for every settlement (81215189b0):
- 138e51c45d: tailTies4Batch2 (city 80 -> 49 and 97, 16 -> 146, 7 -> 46, 52 -> 234, 13 -> 72 and 220, metropolis 13 -> 47, town 295 -> 44, insurgency city 6 -> 81, famine city 347 -> 119, KEEP metropolis 12 -> 25, city 16 -> 0; three rows change the house, since no town of the family draws the line on the old one); tailTies3Batch1 (hamlets 57, 9 and 2 read the older law, hamlet 24 joins for today); headOfItsPowerRow (port-3 -> port-31); npcStructureBody (town-55 -> village-179; one row reads both laws).
- 882aea5d11: npcCrimeSignalWriters (255 -> 86); historyCrimeWaveSignal (134 -> 102); pdfCureCrimeGovtWaypoint (both laws); bar8People (hamlet-20 -> 58; the crossed network reads the older law, since none of 400 cities crosses one today; its guard reads both laws); faultsWatch (siege city 2 -> 1, wartime city 40 -> 51); bar8Income (wartime city 33 -> 0).
- 291791b5e1: tailNarrativeRows (town-426 -> hamlet-72, indebted metropolis 0 -> 12; the two-power line and the lone power read the older law, beside today's line); bar3PlacesRows (wartime city 3 -> 0, thorp 38 -> 46; the sabotage hook reads both laws); pdfCureMentorElderFirst (metropolis-3 joins the corpus).
- ea965e785a: laterStepsOneSeat (beside the government every raised power stands; the older roll keeps its band); seatDecidedAfterTheLastEconomy (R128 to R132: no council of the crisis in front; the standing government rules under its own name and the houses' answers are written; the Manor is listed and not in the seat); seatKeeperContender (five small births, named, where the keeper stands alone in a power, the rule of domain/seat/rulerOfOnePower.js); fortuneLawSafety (village-0 and village-1 out, thorp-1 and dials-hamlet-0 in); tollNamePrintedEverywhere (metropolis-8, 2 -> 1); goalsNoRepeatedWording (the marks counted by the wording, not by the place in the cast).

A leaf and two test files, no town moved:
- e39165e100 and 3b8bc4e740: powerStructure (2). stabilityUnderLegitimacy moved whole to power/stabilityUnderLegitimacy.js; no line of the file that a document cites has moved. (The first commit moved the climate rung instead; that left six citations past the end of the file, so the second puts it back.)
- 751be809c2: goalSentencesOnceInTown. The assertions on the stored reference moved whole from the six size arms into the reference's own case; none is dropped.
- 0d1119e751: nameRowsLatin. Red on the hosted run alone, by its time limit as I read it; one check a name in place of one a pair, 7.4 s -> 0.8 s here.

## CURED ON THE SITE
- (none)

## FOR THE CHAIR (faults of the forge, nothing changed)
1. A council's tie under one ruler. src/generators/people/ties.js:149 hands the tie draw the government's name alone, so "High Guildmaster", "Warrior King" or "Merchant Governor" is read as a council though the stored seat says one person rules. 183 of 1,020 one-ruler towns print a council or a vote. Older than R126. Smallest cure: hand the seat's stored verdicts beside the name.
2. The insurgency's summary is written before the last move of the powers' shares, so "a strong power" stands where none is left, or the other way about (5 of 12 insurgency metropolises; r2r-metropolis-108, 174, 200). Smallest cure: read the stress entries once more after wordsAtFinalShares in generateSettlementPipeline.js.
3. The seat's stored reason says "alone" where other powers stand (60 of 150 small places): applyDensityLaw.js adds the raised powers after the reason is decided. The page already hides it. Smallest cure: ask the reason again after the raise.
4. A power with nobody in it and no line to say so: 80 in the small towns of stressPowersFaced, mostly Religion in thorps and hamlets, one hamlet with ten people. The Power page shows the row with no word about its people. Smallest cure: a declared line for a power without a speaker (a page's line, the words are the owner's), or one membership dealt from the nearest house.
5. The reference of goalSentencesOnceInTown (goal hashes of d3937c3f8) is read on 126 towns of 300, under its floor of 264. Three merges moved births under every law: births (d0a27cabb5), ties (9af6cb786e) and the names by people (3d8c3ae687). An earlier chair ruled that the file is never recorded again, so I did not. Smallest cure: retire the reference and ask the same rule of the birth itself: a goal with no mark of a repeat or a refusal is the line its card drew.
6. Not my files: tests/domain/bar3DefeconLines.test.js and tests/helpers/pageLaws/law9.mjs still look for "organisation" where the pool writes "organization" (ea521f2beb).

## LEFT AND WHY (6 cases)
- tailTiesBatch1, the NOT case: one row, r2s-famine-town-1. Fault 1.
- stressLateReRead, the guard: one row, r2s-insurgency-metropolis-5. Fault 2.
- seatAloneOnTheList, 150 small places. Fault 3.
- people/stressPowersFaced, the first case. Fault 4.
- people/goalSentencesOnceInTown, the two cases of the reference. Point 5.

## CHECKED
- The 39 files by name: 6 red cases, those under LEFT. lane/quills-3-2026-12-22 had not moved from f829cd2ad8.
- All of tests/lint, with labelJoins and pipelinePinnedChoosers: 86 red cases, the same 86 as on the base. The walkers that read src/generators/power ran again after 3b8bc4e740: none new.
- powerEconomyFreshness (2 cases) is red on the base too and is on no list I hold.
