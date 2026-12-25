# Old reds: the files directly in tests/domain

Lane lane/old-reds-domain-2026-12-25, cut from lane/join-7-2026-12-25 at 073c3e9ae5; the join's dbfc17851b is merged in. The list is domain.md beside this file.
No pull request, by the order. Tests alone are changed, but for the two real faults below.

- The first run of the whole list on the lane (13:26 to 13:50 UTC): 127 red of 1023 in 56 files.
- The last run, on 8941a6daea with the join's dbfc17851b in it: 12 red of 1023, all twelve under "For the close"; the other 52 files are green.
  The spies' dormancy fence is green, 9 of 9, its number unmoved. Types, strict types and lint are green by the push hook on the same commit.
- Finished. Next is the close's: the eight files below, and real fault 3.
- How to run the proof again: npx vitest run --maxWorkers=4 $(grep '^## ' docs/chair/2026-12-25/old-reds/domain.md | sed 's/## //')
- What is red on purpose and why: "For the close" below, and nothing else.

## Real faults

Cured, each in a commit of its own, no new word in either:

1. 4d706b187b. A wartime settlement in a legitimacy crisis was called loyal: r2s-wartime-town-0 (Medri Nebri), -city-14 and -city-34, 3 of 240 wartime births. The
   ruler's place cuts the legitimacy after the pressure line is written, and the line was not asked again. src/generators/narrativeGenerator.js ::
   settlePressureToLegitimacy, one call in generateSettlementPipeline.js. No draw; of 470 births compared whole, these three move, by that line alone.
   Found by bar6ScenesGoods.
   Before: "Medri Nebri is losing people and resources to a war it had no say in. Conscription has taken some of its skilled hands. The Noble Council signed a
   requisition order last week that it cannot afford and could not refuse. The settlement is loyal, but it is running thin."
   After, the pool's own next row: "What Medri Nebri sees of the war is demands, for men, for timber and for coin, and none of them can be refused. Medri Nebri is losing
   people and resources it will not get back, and most people here will never see the front."
2. 9f19f10954. The head of a cathedral stayed in their twenties where the culture says "the senior priest" or "the senior priestess" for the dean: 15 of some 114000
   people (r2r-town-90, r2r-town-160). src/generators/people/yearsForOffice.js reads the title through the door (CULTURE-TRUE 127). Only physical.age of those people
   moves (mid-twenties to mid-forties), which no page prints. Found by titleKeyDoor127.

Left, with what it needs:

3. A wealthy place in a crisis can have no line on its standing tile. The Economics page prints "Wealthy" and no sentence where the place is in a crisis, holds less than
   three months of stores, owes nothing, has money laid by, and lacks a gate or a market: r2s-succession_void-hamlet-20 (Yangdao), r2s-infiltrated-village-8 and -33,
   r2s-succession_void-village-14, -28, -30 and -33: 7 of 6600 births. docs/content/RECEIPT_POOLS_DOSSIER_STATE.md, DS-ECO-8 WEALTHY: v3 is not told in a crisis, v1 needs
   the stores, v2 the gate and the market, v4 and v5 the other two states. One line more fills it, at the end of the pool:
   6. [street . crisis: any . stores: < 3 . no place debt . no nothing laid by] (the points are the receipt's own middle points)
   {settlement} has plenty of money, whatever else is wrong there.
   Not built: npm run gen:dossier-prose refuses until the wiring census is taken again (it is stale against src/domain/display/stateProse/economyStateProse.js on this
   tree already), and that record is the close's. No test of the list is red for it.

The question about viabilityTruePage: NO, a prosperous thorp with nothing laid by has no empty tile today. Of 6600 births 76 thorps, hamlets and villages are Prosperous with
nothing laid by, and each prints a line. The four named towns were empty because they are not prosperous any more.

Two readings, left as the page is:

- dz-village-7 (Furtbeck, besieged) prints "The village keeps people under arms for its defence." beside "It has no money to meet trouble, so each misfortune goes unmended
  ...". It pays a watch and has nothing left for new trouble, so both are true. The pair was on watch in oppositeSentencePairs and had met nowhere; it is named there now
  by its seed and its cause. Whoever reads it as opposite gives DS-DEF-2 Economic Survival: CRITICAL v2 the mark "no watch".
- "CHAIN: food trades failing" (DS-DEF-2) is told by almost no birth any more: 2 of some 6600, both besieged cities, since ea2fd379b6. No fault seen; the pool is all but asleep.

## Assertions whose shape changed, each by a decision

- crisisRenameCascade: a renamed power leaves no stale name, but for the government's own name, which 518aa7d08d leaves be.
- dailyLifeOutsiderUnspokenRecent: the conditions whose lines tell of another thing are not asked, the rule of 7277e8227d.
- nobodySpeaksLine: somebody FIRST on the page, by 7b38d8bb43 (nobody leads two powers).
- oppositeSentencePairs: "no pair meets" is now "no pair meets but Furtbeck's", named by seed and cause, so any other pair is red, and so is Furtbeck's going.

## For the close

| File | What records it | What moves, and why that is right |
|---|---|---|
| composeStateProse (2) | the two numbers in the file: variants 3192 to 3205; the cells of DECLARED_APART, 285 to 349 | +13 lines, all by c1fb5f3bfa (lines of its own for a siege: defence 5, economy 4, general 4), counted commit by commit |
| stateProseKernel (2) | the two lists of groups by n in the file | the same thirteen lines: pools of 5 are 50 (46), of 6 39 (40), of 7 34 (33), of 10 5 (6), of 11 4 (3) |
| bar5SafetyLawBand (1) | two numbers in the file, the second hidden behind the first: 28 to 26 (own-crime cap) and 6 to 4 (quiet floor) | fewer of the 720 are Unsafe by their own crime, fewer quiet ones fall under strained; every place is read one by one before the counts, and holds. With both numbers set in a scratch copy the whole file is green |
| mergeLadderHeldKeys (1) | the number in the file: 40 to 32 | the quarrels come from people at odds since 8dc9096ffd, so fewer trials rebuild a citation; the arms on the held keys are green. With 32 set in a scratch copy the whole file is green |
| editWorldFactResources (2) | the six digests in the file, by its own plant | the plant was made on the merged tree: the step without its EM-B2b2 block and the live step give the same nine digests, fresh and dormant alike |
| worldFactRederive (1) | tests/fixtures/generator-golden-master.json, through its signed door | case A7: the golden is stale by the day's changes. With the golden replaced by the fresh birth in a scratch copy the case is green: a re-derivation without an edit is still the birth |
| intentAtlasSoakDistiller (1) | node scripts/distill-intent-atlas.mjs | the new distillate has the same keys; only evidence.cellsKept (93 to 88) and the list of cells move |
| townCartographyCalibration (2) | the calibration manifest, through its own door | the frozen rows of the towns that moved: counts alone; no row dark, none not ok, no stacked building live. Door: UPDATE_CARTOGRAPHY_CALIBRATION=1 npx vitest run tests/domain/townCartographyCalibration.test.js |

## The table

R real fault 2, S sample moved 106, W words or ground changed by a decision 9, N a recorded number 12, T time or load 0, G green already when the lane first ran it, by the join 6: 135. A case with two causes counts by its first.
Most S moves come from ea2fd379b6 (what a place sells and buys), 63a3c7d1b1 (a power's figure), befb22eda6 (ranks, harvest) and 8dc9096ffd (quarrels from people at odds); each test says its own at the line.

| File | Case | Kind | What was done |
|---|---|---|---|
| bar3Defecon2Lines | kept in hand, no crime wave | S | thorp-2 -> thorp-26 |
| bar3Defecon2Lines | no timber import | S | metropolis-33 -> -45 |
| bar3DefeconLines | the food gap of a besieged town | S | same town, 1978 lbs (40%) -> 2560 lbs (52%) |
| bar4CorpusDefKinds | D1 fires on a live threat | S | rand-23 -> -62 |
| bar4PeopleKinds | warm and cold ties | S | village-109 -> -1, infiltrated town-183 -> -11 |
| bar4PeopleKinds | the namer names | S | same hamlet-52, the named is Bergsvein now |
| bar4SafetyKinds | F1 F2 F3 | G | no change |
| bar5LawBandFloor | controls keep their band | S | town-148 -> town-17 with its order planted at nothing |
| bar5LawBandFloor | own crime caps the band | S | city-11 -> -9 |
| bar5SafetyLawBand | LB2, the 720 | N | see above |
| bar6CrimeOneReading | the positive controls | S | metropolis rand-36 -> -2, village rand-24 -> -31 |
| bar6EconStateShown | the positive control | S | thorp-0 -> -11, thorp-24 -> thorp-4 with no imports listed (planted) |
| bar6EconStateShown | the wide read, no exports | S | famine rand-28 -> r2s-famine-thorp-14 |
| bar6ScenesGoods | no instance in any of the 720 | R | real fault 1 |
| bar6SeamEcon | the scarce harvest | S | rand-38 -> -66 |
| bar6SeamEcon | half-way iron | S | same town-63, its two exports planted as a settlement forged before |
| bar7DesksLines | entrepot goods as imports | G | no change |
| bar7OrderUnderTheLaw | (d) the old families | S | conversion village-4 -> -0, famine rand-10 -> -38 |
| bar7OrderUnderTheLaw | (g) a hook only | S | famine rand-10 -> -1 |
| close7FoodFact | Secure, metropolis | S | C dp-metropolis-3 -> -1 |
| close7FoodFact | Secure, town | S | C dp-town-27 -> -17 |
| close7FoodFact | Pressured, metropolis | S | V dp-metropolis-57 -> -7 |
| close7FoodFact | Pressured, the visitor hamlet | S | dm24-hamlet-1 -> V dp-hamlet-78, the same config |
| close7FoodFact | secure over adequate | S | C dp-thorp-2 -> dp-village-0 |
| close7FoodFact | G6 #8 | S | C dp-city-73 -> -5 |
| close7Mirror | C hamlet, Famine | S | -171 -> -224 |
| close7Mirror | V hamlet, Famine | S | -100 -> -25 |
| close7Mirror | V hamlet, Dawn Work | S | -100 -> -25 |
| composeStateProse | the corpus loads | N | see above |
| composeStateProse | the cell arm | N | see above |
| corpusEcoTailGuards | entrepot, mill elsewhere | S | thorp-11 -> -1 |
| corpusEcoTailGuards | entrepot, farm rents | S | thorp-11 -> -22 |
| corpusEcoTailGuards | entrepot, plague | S | hamlet-0 -> -17 |
| corpusEcoTailGuards | none, occupied 0 | S | occupied-village-0 -> occupied-hamlet-0 |
| corpusEcoTailGuards | none, occupied 1 | S | occupied-village-1 -> occupied-hamlet-1 |
| corpusEcoTailGuards | critical import, monsters | S | same thorp-3, it prints v7 (was v3) |
| corpusEcoTailGuards | comfortable, no food | S | metropolis-8 -> -1 |
| corpusEcoTailGuards | none v3 | S | hamlet-4 -> -24 |
| corpusEcoTailGuards | unexploited v2 | S | occupied-hamlet-33 -> r2r-hamlet-7 |
| corpusEcoTailGuards | critical import v3 | S | recently_betrayed-thorp-0 -> famine-thorp-4 |
| corpusEcoTailGuards | one source v2 | S | village-5 -> -15 |
| corpusEcoTailGuards | comfortable v3 | S | metropolis-10 -> -43 |
| corpusEcoTailGuards | unworked v1 | S | thorp-22 -> -21 |
| crisisRenameCascade | every power renamed | W | 518aa7d08d; the government's own name is held aside |
| crisisRenameCascade | the service label | S | soak1k-65 -> -101 |
| dailyLifeOffice | a Headman's Authority | S | dp-hamlet-5 -> -6 |
| dailyLifeOutsiderUnspokenRecent | recent | W | 7277e8227d; conditions a crisis leaves at the birth with lines of another thing are not asked |
| defenseEveryBandHasItsLine | Economic Survival, named towns | S | famine-village-78 -> -103 |
| defensePostureAgainstItsFacts | short of supply | S | made records of the same shape, no birth stands so now; the pool words of 5fd064a791 |
| defensePostureAgainstItsFacts | the strong pool at peace | S | rand-6 -> -28 |
| defenseSupplyUnderACrisis | at peace | S | rand-15 -> -8 |
| editWorldFactResources | A2 | N | see above |
| editWorldFactResources | A6 | N | see above |
| famineStoresOneRounding | three granaries | S | soak1k-1582, -1445, -1678 -> -1492, -2212, -3076 |
| faultsDesks | negative | S | thorp-73 -> -8, city-41 -> -9 |
| faultsDesks | the three towns | S | the same two |
| generalStateProseDesk | R7, the worked example | S | dp-thorp-28 -> -105 |
| generalStateProseDesk | the notable connection | S | a thorp beside the four sizes (84e9ec1682: it stands wherever two are tied) |
| humanizeEngineTokens | every route token | W | ba0c6a795f; the table is in data/worldFactOptions.js |
| intentAtlasSoakDistiller | byte for byte | N | see above |
| lastVariety | each new line prints | S | hamlet rand-152 -> -340 |
| lastVariety | three or more admitted | S | hamlet-20 -> -1, thorp-73 -> -8 |
| mergeLadderHeldKeys | A3 | N | see above |
| nobodySpeaksLine | somebody on the page | W | 7b38d8bb43; nobody who is FIRST on the page |
| oppositeSentencePairs | ARM 1 | S | the matcher read half an "If" clause as a sentence (cured in the helper); one watched pair met, named (two readings); the failing food trades planted |
| personRenameReachesSentences | the file itself | S | the tie's other end restored; dp-thorp-644 -> -135, words of 2c1170d55a; the bracketed possessive told |
| powerProseNameInSentences | r2r-city-22 | S | next town of the same rule |
| powerProseNameInSentences | r2r-hamlet-18 | S | the same |
| powerProseNameInSentences | fractured-metropolis-77 | S | the same |
| powerProseNameInSentences | wartime-metropolis-2 | S | -> -1 |
| r3c8ReaderLinesTrue | L01 | S | siege metropolis-3 -> -5 |
| r3c9ReaderLinesTrue | n15 | S | rand-4 -> -31, city-16 -> -22 |
| r3c9ReaderLinesTrue | n240 | S | metropolis-60 -> -6 |
| religionLegitimacyFactionKey | the weak elected seat | S | 17 and 57 -> 18 and 56 (63a3c7d1b1) |
| serviceStopMarks | the mark on the page | W | cdd74740c5; marks.wordOf, the same word |
| stateProseKernel | append-safe by n | N | see above |
| stateProseKernel | uniform by n | N | see above |
| storedTitleHonorific127 | F3, the closed list | W | 625a1c4eb4; a plain row, seat/titleAsHeld.js |
| tailCorpusDefGuards | STRONG v8 | S | town-16 -> -2 |
| tailCorpusDefGuards | Safe v2 | S | town-4 -> -16 |
| tailCorpusDefGuards | Very Safe v3 | S | town-6 -> -9 |
| tailCrisisBatch1 | each FALSE pair | W | 6b022ba5f5, two faith lines; monster thorp-1 -> -8 |
| tailCrisisBatch2 | KEEP | S | town-17 -> -82 |
| tailCrisisBatch2 | FALSE | W | 6b022ba5f5, seven frames; village-21 -> -27 |
| tailCrisisBatch3 | FALSE | S | indebted thorp-1 -> -0, city-30 -> -2 |
| tailCrisisBatch4 | FALSE | S | famine town-5 -> -1, metropolis-61 -> -34, city-8 with another rival |
| tailCrisisBatch7 | rows 1-4 | G | no change |
| tailCrisisBatch7 | rows 5-8 | G | no change |
| tailCrisisBatch7 | KEEP | G | no change |
| tailCrisisBatch8 | famine, Landed Bloc | S | city-89 -> -3 |
| tailCrisisBatch8 | siege, Nobility | G | re-aimed on the join |
| tailCrisisBatch8 | siege, the noble bloc | S | metropolis-2 -> -0 |
| tailCrisisBatch8 | plague, Administrative Circle | S | metropolis-1 -> -4 |
| tailCrisisBatch8 | plague, the seat | S | metropolis-48 -> -0, The Governing Council |
| tailCrisisBatch8 | revolt | S | metropolis-0 -> -6, The Free Alliance |
| tailDefeconDisplayLines | #00585 | S | thorp-27 -> -9 |
| tailDisplayCivic2Batch1 | the threat rows | S | city-10 -> -11 |
| tailDisplayCivic3V1 | CURED | S | city-44 -> -7 (and its words), town-145 -> hamlet-18, metropolis-39 -> fractured-metropolis-2 |
| tailDisplayCivic4BatchB | KEPT | S | city-107 -> -184; words of ddf88cd57e |
| tailDisplayCivic4BatchB | CURED | W | ddf88cd57e; the whole sentence as it prints now |
| tailDisplayCivicBatch3 | the truce rows | S | metropolis-8 -> -10, city-72 -> -30 |
| titleKeyDoor127 | THE GUARD | R | real fault 2; and three plain rows, each read at its line |
| tonightConcreteFirst | an abstract goal | S | same town, the goal planted (98f7df3cd5: every seat of a crisis wants something plain) |
| townCartographyCalibration | W2 | N | see above |
| townCartographyCalibration | W8 | N | see above |
| viabilityRenderedPage | thorp-203 | S | soak1k-842, C dp-metropolis-14, V dp-village-94, and three with the tension planted |
| viabilityRenderedPage | thorp-23 | S | soak1k-842, C dp-metropolis-14, V dp-village-94, and three with the tension planted |
| viabilityRenderedPage | thorp-244 | S | soak1k-842, C dp-metropolis-14, V dp-village-94, and three with the tension planted |
| viabilityRenderedPage | thorp-41 | S | soak1k-842, C dp-metropolis-14, V dp-village-94, and three with the tension planted |
| viabilityRenderedPage | thorp-6 | S | soak1k-842, C dp-metropolis-14, V dp-village-94, and three with the tension planted |
| viabilityRenderedPage | soak1k-326 | S | soak1k-842, C dp-metropolis-14, V dp-village-94, and three with the tension planted |
| viabilitySelfSufficientDraw | dp-hamlet-56 | S | -> -29 |
| viabilitySelfSufficientDraw | dp-hamlet-82 | S | -> -23 |
| viabilitySelfSufficientDraw | soak1k-132 | S | -> -97 |
| viabilityTruePage | yearly surplus, four | S | each the lowest of its size that owes |
| viabilityTruePage | the edge | S | thorp-24 -> -13 |
| viabilityTruePage | outside debt, thorp-264 | S | -> dp-town-52 |
| viabilityTruePage | old Debt Crisis | S | thorp-4 -> hamlet-138, town-99 -> -6 |
| viabilityTruePage | outside debt, village-295 | S | -> dp-city-27 |
| viabilityTruePage | U2-b C thorp-18 | S | re-measured, exclusions out and in |
| viabilityTruePage | U2-b C thorp-5 | S | the same |
| viabilityTruePage | U2-b V thorp-11 | S | the same |
| viabilityTruePage | U2-b V thorp-39 | S | the same |
| viabilityTruePage | U2-b WEALTHY#1 | S | V dp-town-6 -> -70 |
| viabilityTruePage | U2 C thorp-17 | S | lowest place where the line is drawn with its cure off |
| viabilityTruePage | U2 C thorp-5 | S | the same |
| viabilityTruePage | U2 C town-141 #3 | S | the same |
| viabilityTruePage | U2 C town-141 #7 | S | the same |
| viabilityTruePage | S-B-4 C3 #4 | S | thorp-0 -> village-13 |
| viabilityTruePage | S-B-4 C3 #5 | S | thorp-6 -> -34 |
| viabilityTruePage | S-B-4 COMFORTABLE#5 | S | village-9 -> city-9 |
| viabilityTruePage | S-B-4 MODERATE#5 | S | thorp-29 -> -34 |
| viabilityTruePage | S-B2 the edge | S | thorp-24 -> -13 |
| viabilityTruePage | S-B2 the empty tiles | S | V dp-thorp-107 -> -68, V dp-village-6 -> -27, V dp-city-2 -> V dp-hamlet-9 |
| worldFactRederive | A7 | N | see above |
