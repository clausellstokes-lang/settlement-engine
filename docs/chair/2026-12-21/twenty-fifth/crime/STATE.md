# CRIME 3: STATE (lane/crime-2026-12-21; CRIME 2 stopped at 48fd8bec; CRIME 3 seated 12:41 UTC 2026-12-21; CLOSED AT ITS CONTEXT LINE, written 15:40 UTC)

## BUILT, BY SHA
- UNIT 1, THE MEASURE: measure.mjs and MEASURE.md, eee7bb18. Headline sent to the chair.
- UNIT 2 (i), THE CAPTURE AS ONE PURE SUM: src/generators/economy/criminalCapture.js :: criminalCaptureOf, with tests/generators/criminalCapture.test.js (6 cases; red on the base for want of the module, green after). The commit after eee7bb18. READ BY NOTHING YET: no figure and no page moves. bd828af3.
- THE SECURITY MEASURE of (e): served.mjs and the table below (the commit after bd828af3). No src changed.

- UNIT 3 (CRIME 2), THE SECOND MEASURE (R1, R2): measure.mjs mode `second`, MEASURE.md section "THE SECOND MEASURE". No src changed. Headline sent to the chair.
- THE SECOND MEASURE'S FIGURES: K 6.11; no town reads 100 (most 89.3; the besieged city 87.9). At S 0 / 0.25 / 0.55: crime with no criminal house, middle 2 / 10.6 / 23.3; the safety word moves in 386 / 350 / 112 of 1,818. Pushed at 3a6594e2.
- UNIT 4 (CRIME 2), THE ROAD, THE BRAKES AND THE READING AS PURE RULES: src/generators/economy/criminalPower.js (crimePointsBoughtOf, watchLeavesOf, faithLeavesOf, crimeReadingOf with R1 and R2, orderAfterCrimeOf), with tests/generators/criminalPower.test.js (12 cases; red on the base for want of the module, green after), 57e15a90, pushed in 6f2725de. Every number is handed in; the file holds none. READ BY NOTHING YET: no figure and no page moves.

- UNIT 5 (CRIME 3), THE THIRD MEASURE: S at 0.55 ("as today"), the petty floor in EVERY town (the rulings of 09:15). measure.mjs `second <rows> third`; MEASURE.md section "THE THIRD MEASURE" (appended; earlier sections unchanged). No src changed. Table sent to the chair. Headline: no town reads 100 (most 89.3); the floor lifts 497 of 744 towns with a criminal house above the curve; the safety word moves in 112 of 1,818; the rung moves in 472 of 1,818 (469 of them with a criminal house).

- UNIT 6 (CRIME 3), R3's ONE FILE OF NAMED CONSTANTS: src/data/criminalPowerTuning.js :: CRIMINAL_POWER_TUNING (dial 1, ceiling 20 and step 5, watch 0.12 / 170, broken chain 0.5, faith 0.72 / 290, K 6.11, S 0.55, the cut of order 0.4, floor 2), each marked the owner's to strike; tests/generators/criminalPower.test.js gains one case (red for want of the file, green after: 13 of 13).

- STEP (ii) 1 (CRIME 3), THE OPENING READ BEFORE ANY CRISIS MULTIPLIER: src/generators/safetyProfile.js (baseShadowPercent from criminalPreStress, clamped 0 to 100; the lifts unchanged, one table); tests/generators/criminalOpening.test.js (3 cases; 2 red on the base, green after). Re-aim in the commit after it (below).

- STEP (ii) 2 (CRIME 3), THE TAKE NEVER ABOVE THE OPENING: HELD, A STOP UNDER tests/security, NOT PUSHED AS CODE. The cure and its test are crime/HELD-ii2-take.patch (git apply it): incomeShares.js :: criminalTakeOf (the opening times the pool of the live criminal houses, never above the opening; the reckoner holds the row at the take and drops it at none) and tests/generators/criminalTake.test.js (7 cases red on the base by 5, green after; plus 3 cases of step (ii) 3, red, its cure not written). With it RED: tests/security/ledgerLeakCriminalIncome.test.js (LL-12 r2-8279: the lawful shares served move, [31,19,14,13,9,8,6] to [31,20,14,14,9,6,6]; no hidden row served); tests/generators/incomeSharesCall.test.js (2: the criminal row keeps its share to the byte; the byte-equal powers case); tailDefecon5 R2 rows that pin row == capture (village-21, indebted-hamlet-2, city-19). Named to the chair 14:25 UTC with the question: may the security pin be re-aimed. Proposed smallest answer: re-aim the pin to the new figures; the row-equals-capture pins re-aimed to "row never above capture".

- STEP (iii) (CRIME 3), THE ROAD ON THE HUNDRED: incomeShares.js :: criminalTakeOf (the take as a pure reader; the reckoner does NOT hold the row at it, (ii) 2 being held); criminalPower.js :: criminalRoadOf (the capture with the take handed in, bought on the road, R6's reader of the settled record); weightPass.js :: layCriminalPower, laid after the income shares, not under a held power structure: the criminal power that does not hold the seat holds round(points); the other open powers share the rest by largest remainder; a hidden power keeps its figure. tests/generators/criminalRoad.test.js (4; red on the base: Skaldtun 7 where 20, Bregko 7 where 0 with the stored capture; green after with the take). Laid twice equals once (the three towns). The three towns on the road alone (no brakes yet): Skaldtun's criminal power 7 -> 17, Bregko 7 -> 7, Qaryatzamin none. Named run of 45 files: red only by base reds and the two weightPass re-aims below; the three security cases green.

- STEP (iv) a (CRIME 3), THE BRAKES AS A READER OF THE SETTLED RECORD (no write): criminalPower.js :: criminalBrakesOf (order before crime from defence's parts without its crime part; the watch on it, the guard's backed part not cutting, the garrison chain halving the cut; the faith; points; the reading by R1 and R2; order after by a share; R5's `{ part: 'own' }`). tests/generators/criminalBrakes.test.js (5; red for want of the reader, green after). It gives the third measure's figures on the three towns: crime 23.1 / 48.6 / 87.9, order 25 / 60 / 52.

- STEP (iv) b (CRIME 3), THE CRIMINAL POWER'S SHARE AFTER THE BRAKES: weightPass.js :: layCriminalPower lays round(criminalBrakesOf(town, own part).points); R5'S ONE SWITCH is src/data/criminalPowerTuning.js :: CRIME_READER_FROM_OWN_PART (true). tests/generators/criminalRoad.test.js re-aimed to the rule (own part, after the brakes; the bought points never below what remains). weightPass (i) and (iv) re-aimed in commits of their own.

- STEP (iv) b, ITS COHERENCE CURE (CRIME 3): (1) the rungs last (R6): after the road moves the powers, the hall's capture state is derived again by its one writer (narrativeGenerator.js :: withHallCapture, rederive), as the section regen derives it; cures tests/generators/regenDerivedState.test.js (2 cases red with (iv) b: fsr-6 and fsr-15 read 'none' on regen where the making kept 'adversarial'). (2) SEVERAL CRIMINAL POWERS share the road's points in their present proportions (largest remainder); cures handlerNotCrossed's third case ("the house Backs lines are the record's": Uaxachuitz's smuggling house lost its backing of the Thieves' Guild when the first criminal power took every point). Named run: handlerNotCrossed back to its two base reds.

- STEP (ii) 3 (CRIME 3), A STOPPED CRIMINAL HOUSE EARNS NOTHING: incomeShares.js :: criminalTakeOf leaves out a smuggling house under a siege or on a road cut off, and a criminal house whose chain is impaired or broken. tests/generators/criminalTakeStopped.test.js (5; 3 red before, green after). Read by the road only (the reckoner's hold is (ii) 2, held).

## THE CHAIR'S RULINGS SINCE THE MEASURE (each told to the owner as theirs to strike)
- R1, NO HARD TOP: the 0 to 100 crime reading is 100 x (1 - e^(-points / K)); K the one number, set so the middle town with a criminal house keeps today's middle reading. The besieged city must not read 100.
- R2, THE MAKER'S CRIME DIAL KEEPS ITS FORCE (pri.criminal): where no working criminal house stands, crime's strength is S x the dial's reading through the new brakes, never below the floor of 2. S is ONE named constant: "none" 0, "as today" 0.55, the chair's setting "a little" 0.25.
- THE CHAIR'S TWO RULINGS OF 09:15 UTC, FROM THE SECOND MEASURE (they change R2): (1) S STANDS AT 55 HUNDREDTHS ("as today"), not a quarter; "a little" and "none" stay the owner's words to change it. (2) THE PETTY FLOOR HOLDS IN EVERY TOWN, not only where no house works: crime's strength is the GREATER of the curve and S x the dial's reading through the brakes, never below 2, so a town with a criminal house never reads less crime than the same town without one. BUILT in criminalPower.js :: crimeReadingOf and its test (the test's S moved 0.25 to 0.55 and its case "where a criminal house works, the dial adds nothing" re-aimed to the ruling, same commit; the seat's own test of 57e15a90).
- THE SECOND MEASURE'S TABLES WERE MADE WITH THE FLOOR ONLY WHERE NO HOUSE WORKS (measure.mjs is not changed for ruling (2)); with the floor in every town, towns with a criminal house that read under S x dial x brakes would read higher than the tables show. Not measured again.
- R3: every number of the build stands in ONE file of named constants, each marked the owner's to strike (the ceiling and its step, the watch's and the faith's shares, K, S, the share by which crime cuts order, the floor, the dial).
- R4, BIRTHS: no base share is added; the lawful part of the capture is nought until a maker moves a slider.
- R5, WHAT A READER IS SERVED (held; the powers' line governs): no figure a reader's page is served moves with a lawful house's share to the criminal power. The order score and the safety word a reader is served are reckoned from the capture's own part alone (the criminal houses); the backed part reaches the maker's eyes only. Built at step (iv) behind ONE named switch, with a case ADDED under tests/security, red first. Joins nothing before the chair's reading and a second reader's.
- R6, THE KNOT: the proposed answer of RESUME PLAN line 6 stands.
- Players are shown nothing new; nothing new is drawn on a page; no new control. A red case under tests/security is a STOP for that step. Existing cases there are never changed; a case file may be ADDED, named in the push line.
- Figures moved by the ordered rule are re-aimed by name, each kind in a commit of its own. tests/property/generatorGoldenMaster.test.js is red on the base by every row and is NOT recorded again.

- CRIME 1's LATE PUSH (84757a36, STATE alone, after its named close 0fa6ff79) is taken by a plain merge; its notes are kept here: it proposed src/data/crimeSettings.js as R3's home and K fitted on the stored rows (done in the second measure); it noted the dial was NOT measured at its top and bottom (still not measured: the corpus is made with the dial at 50); and the chair's word of 08:36 (no line to the chair for a push).

## RED AND WHY
- RED BY (iv) b's CURE (52d5a9b1), NOT RE-AIMED, FOR STEP (vi): the criminal power's share falls, so the rung falls: tests/components/publicProseVeilInvariance.test.js (soak1k-3 reads adversarial, pinned equilibrium); tests/domain/display/criminalSwayReadsHall.test.js (r2r-town-31 adversarial, pinned equilibrium); tests/generators/captureBirthScale.test.js (criminal cities at equilibrium or above: 287, floor 300: A MEASURED FLOOR, NOT LOWERED BY THE SEAT; the chair's to rule); proseWiringCensus 12 where the base has 10 (two more: the fixture's cure; a captured ruling structure makes the state organs interested). Proposed: settle with step (vi) (the rungs read from the new sum), then re-aim the two rung pins by name; the floor is the chair's.
- Red on the base by the named run of step (iii), not this lane's: tests/components/handlerNotCrossed.test.jsx (2, Uaxachuitz), tests/lint/factLayers.walker.test.js (1), tests/lint/proseComposed.walker.test.js (1), tests/lint/proseNumerics.test.js (3), proseWiringCensus (10, as before).
- THE BASE RUN OF CRIME 3 (74 files naming safetyProfile.js, economy/economicState.js or blackMarketCapture, security and golden master left out), red on the base 1e254c6f: the 7 files CRIME 2 traced, and tests/copy/voiceMechanics.test.js (1), tests/domain/editWorldFactResources.test.js (A2, A6), tests/domain/worldFactRederive.test.js (A7): none names this lane's files; not re-aimed.
- tailDefecon5RecordCures R2, the two red on the base, READ: r2s-under_siege-metropolis-3 row 58 beside capture 45, r2r-city-19 row 25 beside capture 23: the base prints the criminal row ABOVE the shadow figure (the hold is lost after the weigher). Step (ii) 2 (the take never above the opening) is their cure. After step (ii) 1 r2r-city-19's capture reads 19 (row 21); its figure is re-aimed when step (ii) 2 settles the row.
- tests/lint/tuningRegister.walker.test.js: RED ON THE BASE (47728ef1) by 5 cases (the inventory exact; bare decimals; unregistered named constants; the six ceilings; units all-or-none), from others' files (src/generators/economy/incomeShares.js 0 -> 14 decimals, src/domain/voices/voicesTuning.js and more). With UNIT 6 ONE MORE CASE REDS, by design: "every measured table has a declared row" (CRIMINAL_POWER_TUNING is a new table, red by id until registered). NOT CURED: the refreeze ritual rewrites the whole inventory and would bank the base's other drift with it. PROPOSED SMALLEST ANSWER: at the join, the chair runs the ritual once (TUNING_INVENTORY_REFREEZE), the row landing draft; signing stays the owner's.
- Nothing red by name. Both files of step (i) are new; no standing file of src/ or tests/ is touched yet. Before one is touched, its named tests are run on the base and listed here.

- THE BASE RUN FOR STEP (ii), READ WHOLE (CRIME 2, 09:37 UTC, at 5c59a19d, before any standing file is touched; 40 named files: 33 green, 7 red). RED, and none names criminalPower.js or criminalCapture.js: tests/build/vendorPdfLazy.test.js (2 cases); tests/lint/proseWiringCensus.walker.test.js (10); tests/lint/partyPlacingLines.walker.test.js (3); tests/lint/chainPrintSites.walker.test.js (1); tests/joins/labelJoins.test.js (1); tests/lint/tradeListWriters.walker.test.js (1); tests/generators/tailDefecon5RecordCures.test.js (2: the criminal row of r2s-under_siege-metropolis-3 and of r2r-city-19, 45 and 23 expected). Not traced to this seat's order; not re-aimed. The list of the 40 is remade by: grep -rlE "safetyProfile\.js|economy/economicState\.js|blackMarketCapture" tests (leave out tests/security and the golden master). tests/property/generatorGoldenMaster.test.js is red on the base by every row (the chair's word) and is not recorded again.
- Pushed and green by name at 5c59a19d: tests/generators/criminalPower.test.js (12), with the hook's whole check at each push.

- THE 7 REDS TRACED (CRIME 2, after the chair's word of 10:13 UTC): the same seven files run at 9dfdb81e ("Join 27", the commit before this lane's first) are red by THE SAME 22 CASES. None is this lane's; all are the base's (the combined copy's at Join 27). By case:
  - tests/build/vendorPdfLazy.test.js: "every chains-half table stays out of the first-paint graph except the FP-G4 leaf"; "every consumer in the tree is declared, with the right eager flag, halves and door".
  - tests/lint/chainPrintSites.walker.test.js: "no file reads a chain's name or source outside the three lists".
  - tests/lint/tradeListWriters.walker.test.js: "no file writes a trade list outside the census".
  - tests/lint/partyPlacingLines.walker.test.js: "every span that names the party is EXEMPT or OWED"; "the EXEMPT list is exact"; "exact, as a multiset".
  - tests/joins/labelJoins.test.js: "no file gains a label-join site".
  - tests/lint/proseWiringCensus.walker.test.js: 10 cases (the table's join; the tiers; the relation rows; the draft over the shipped endpoints; every mapping row cited; the record-service lists; the stateOrgan column; the dry read; the committed census byte-identical; the committed census carries the column).
  - tests/generators/tailDefecon5RecordCures.test.js: "r2s-under_siege-metropolis-3: the criminal row is 45% (the capture), not 18%"; "r2r-city-19: the criminal row is 23% (the capture), not 11%". THESE TWO PIN THE CRIMINAL ROW that step (ii) moves: they are red BEFORE step (ii), so a move of them after it is not proof of anything; read their expected values before re-aiming.
- The chair's word of 10:13 UTC: take no account of any clock time; build in the smallest whole steps, each pushed at once; step (ii) in three sub-steps (the opening read before any crisis multiplier; the take never above the opening; a stopped criminal house earns nothing).

## THE DESIGN'S TWO RECORDS, WHERE THEY DIFFER (AB-5 point 4 rules)
- The powers' STATE adds, of a reader's page, that no line a reader sees moves with a lawful house's share to the criminal power; AB-5 says only that players are shown nothing new. Its line (1) (crime taken from order) is corrected by AB-5 (g): a multiplier.

## FOR STRIKING (old beside new, one line each; every number is in measure.mjs, PROTO)
- The dial: none today; recommended 1 (par at the first point). The criminal power first in 0 of 1,818 towns at 0.5, 0.75 and 1 (4 today).
- The opening: the shadow figure read from crime after its crisis multiplier, plus lifts; new: read before any crisis multiplier, plus the lifts (one table).
- The take: held at the shadow figure; new: the opening times the pool of the working criminal houses, never above it.
- A smuggling house under a siege or a closed road: works; new: earns nothing (the design's own case).
- The ceiling of the road: none; new: 20 points plus 5 a rung of prosperity.
- The watch's brake: 1 - (military dial - 50) / 170, floor 0.12, may lift crime; new: 1 - order / 170, floor 0.12, never lifts.
- The faith's brake: may lift crime up to 1.17; new: never above 1.
- A broken chain of the watch: none; new: the watch's cut is halved.
- No criminal house: crime at 0.55 of its reading; new: crime at its floor of 2 (order rises by 2 / 11 / 15 in 1,041 of 1,074 such towns).
- Points of the hundred to the 0 to 100 crime reading: none; new: times 11 (the middle criminal town keeps today's 57.5 at the dial of 1).
- Crime against order: 0.4 x crime points taken; new: order x (1 - 0.4 x crime / 100).

- R2 in the prototype (a gap closed with the smallest thing): where no criminal house works, the reading is the GREATER of the curve and S x dial x watch x faith (a town with stopped houses may still hold capture by a lawful line).

- R3's ONE FILE OF NAMED CONSTANTS IS NOT YET WRITTEN, AND WHY: tests/lint/tuningRegister.walker.test.js reds a new `*_TUNING` table by id until it is registered by the refreeze ritual (rows land draft; signing is the owner's), and holds a new file's bare decimals at nought. PROPOSED SMALLEST ANSWER: src/data/criminalPowerTuning.js :: CRIMINAL_POWER_TUNING (the twelve numbers of the test's T), registered as a draft table by the ritual in a commit of its own; until then the rules of criminalPower.js take the numbers as given and the test and measure.mjs hold them.

## SECURITY CLASS (the design's (e)): WHAT IS SERVED TODAY, MEASURED (served.mjs; 120 towns, 15 born with a criminal line)
| eye | criminal line | shadow figure | rung | lawful shares sum to 100 |
|---|---|---|---|---|
| a reader, the live share at rest | 0 of 15 | 0 | 0 | 15 |
| a reader, the frozen copy at rest | 0 of 15 | 0 | 0 | 15 |
| a reader, the capture reading opened by the maker | 3 of 15 | 15 | 0 | 12 |
| the maker's own record | 15 of 15 | 15 | 15 | 0 (they sum to 100 with the criminal line) |
- GUARANTEED TODAY, and to be kept by every step: at rest a reader's page is served no criminal line, no shadow figure and no rung; its lawful lines are shared anew over the lines it prints.
- The eye of a maker's share to a fellow maker is not measured to satisfaction by served.mjs (its row read as a reader's at rest); owed with step (ii).
- One finding of the design itself (not of today's code) was sent to the chair by message; it bears on steps (iii) and (iv) and is not written here.
- The cases that guard this: tests/security/ledgerLeakCriminalIncome.test.js (it pins two lists of shares), ledgerLeakCriminalIncomeRoads.test.jsx, incomeMixFollowsPrintedShares.test.js. Step (ii) will move born shares; a red there is a STOP for that step, named to the chair.

## SIGNED BY THE SEAT / TESTS RE-AIMED
- tests/generators/tailDefecon5RecordCures.test.js, R2 rows, by step (ii) 1 (the opening no longer carries the crisis multiplier): r2s-slave_revolt-metropolis-3 46 -> 39; KEEP r2r-village-21 13 -> 11; KEEP r2s-indebted-hamlet-2 20 -> 15. Commit of its own.
- tests/generators/weightPass.test.js (i), by step (iii) (the road laid after the weigher): CUT_OFF's powers, weighTown's figures but City-State Council 24 -> 23 and Thieves' Guild 6 -> 7. Commit of its own.
- tests/generators/weightPass.test.js (i), by step (iv) b (the points after the brakes, own part): City-State Council 23 -> 25, Military/Guard 14 -> 15, Thieves' Guild 7 -> 4. Commit of its own.
- tests/generators/weightPass.test.js (iv), signed by the seat, step (iv) b: the imports gain '../data/criminalPowerTuning.js'. Commit of its own.
- tests/generators/weightPass.test.js (iv), signed by the seat, (iv) b's cure: the imports gain './narrativeGenerator.js'. Commit of its own.
- tests/generators/weightPass.test.js (iv), signed by the seat (a list pin moved by exactly the import the change adds): the pass's imports gain './economy/criminalPower.js'. Commit of its own.

## NOT FOUND
- No lawful house that earns an income line backs the criminal power in any made town of the corpus: the lawful part of the capture is nought until a slider is moved.

## READINGS MADE IN STEP (i)
- The criminal house is the one detector's (domain/corruption.js :: isCriminalInstitution); the measure's prototype used the roster's list of names crime's strength reads today. The two differ in a few houses; the measure is not remade.
- The criminal power is the criminal powers that do not hold the seat (domain/people/allegiance.js :: criminalPowersOf).
- The take handed in replaces the stored criminal share; until step (ii) the stored share (the shadow figure) is what is counted.

## FOR A RULING (proposed answer built; the chair's to strike)
- SEVERAL CRIMINAL POWERS in one town (the design names one): they share the road's points in their present proportions. Old: one power, the first, took every point. New: shared.
- THE RUNG AFTER THE ROAD: the earlier readers of the making (the relations, the structural pass) read the hall state derived before the road; only the stored state is derived again. Step (vi) is where the rungs are read from the new sum whole.
- R5 READ WIDE: the Powers page serves the criminal power's share to a reader, so (iv) b lays that share from the criminal houses' own part (the switch), not the whole capture; the design's "one sum feeds the Powers page" holds for the maker's eyes only, which nothing draws yet. At birth the two are equal (R4: no backed part).

## CHOICES NOT BUILT
- A take that is a part of the opening even where every criminal house works (today's pool lets a few houses take it whole).
- A floor of crime in a town with no criminal house above 2.

## RESUME PLAN
0. CRIME 3's order (seats/SEAT-CRIME-3.txt on the record branch). DONE: (a) the third measure; R3's file; (ii) 1; (ii) 3 (in criminalTakeOf, read by the road); (iii); (iv) a; (iv) b and its cure. HELD: (ii) 2, the reckoner holding the row at the take (a STOP under tests/security; the chair's ruling asked 14:25 UTC). The patch HELD-ii2-take.patch now overlaps the tree: criminalTakeOf is already in incomeShares.js; what stays held is the reckoner's three edits (held = criminalTakeOf; the row at `held` and dropped at none; `gone` names it) and tests/generators/criminalTake.test.js. Apply by hand, not by git apply.
1. Read the seating message, COMMON-TWENTY-FIFTH, AB-5 point 4, then this STATE and MEASURE.md.
2. NEXT (iv) c: defence's crime part (src/generators/defenseGenerator.js, computeDefenseScores, near 246 and 418) as a SHARE CUT: the part's int = -(order so far x orderCut x crime / 100), with crime the reading of criminalBrakesOf (own part, R5's switch). KNOTS: criminalPower.js imports defenseGenerator.js (cycle if defence imports it back): hand the reading in (an option of computeDefenseScores) from the weight pass; the profile is re-derived from the record in four places (generateDefenseProfile, defencePartsOf, defenceWillHoldOf, defenceExactOf), so the reading must come from the record in all four, or the parts stop summing to readiness. Proposed: a pure reader of the reading over the settled record in a module defence may import (move criminalBrakesOf's order-before into defence, the rest stays pure), and weightPass lays defenseProfile again with it. A case ADDED under tests/security, red first, with a plant: a reader's order score and safety word do not move with a lawful house's share to the criminal power. Expect many pinned order scores to move: re-aim each by name, own commit.
3. Then (v) one crisis table (the crime multipliers of priorityHelpers.js 337 to 348 leave crime's reading; defence's table keeps its rows; measured for double counting first); (vi) the rungs read from the new sum (the hall state is already derived again after the road); (vii) an old town at its first edit (src/domain/townEdit/backsFeed.js is the precedent).
4. The measure: node docs/chair/2026-12-21/twenty-fifth/crime/measure.mjs run <file outside the tree> 100 14 (six minutes), then `second <file> third`. Never `report`.
5. Tests by name through sh scripts/gate-tail.sh; the named list is remade by: grep -rlE "weightPass|criminalPower|criminalCapture|incomeShares" tests (security and golden master out) plus the three security cases ledgerLeakCriminalIncome, ledgerLeakCriminalIncomeRoads, incomeMixFollowsPrintedShares. A broad grep on safetyProfile sweeps slow UI files: avoid.
6. Push: git push origin HEAD:refs/heads/lane/crime-2026-12-21 (four minutes, log to a file). No pull request. No line to the chair for a push.
7. NOT MEASURED: R2 with the dial at its top and bottom; the corpus after (iii) and (iv) b (the criminal power's share and the rung over all 1,818 towns).
