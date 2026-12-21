# CRIME 1: STATE (lane/crime-2026-12-21, cut at 9dfdb81e17; written 2026-12-21 09:04 UTC)

## BUILT, BY SHA
- UNIT 1, THE MEASURE: measure.mjs and MEASURE.md, eee7bb18. Headline sent to the chair.
- UNIT 2 (i), THE CAPTURE AS ONE PURE SUM: src/generators/economy/criminalCapture.js :: criminalCaptureOf, with tests/generators/criminalCapture.test.js (6 cases; red on the base for want of the module, green after). The commit after eee7bb18. READ BY NOTHING YET: no figure and no page moves. bd828af3.
- THE SECURITY MEASURE of (e): served.mjs and the table below (the commit after bd828af3). No src changed.

## RED AND WHY
- Nothing red by name. Both files of step (i) are new; no standing file of src/ or tests/ is touched yet. Before one is touched, its named tests are run on the base and listed here.

## THE DESIGN'S TWO RECORDS, WHERE THEY DIFFER (AB-5 point 4 rules)
- The powers' STATE adds, of a reader's page, that no line a reader sees moves with a lawful house's share to the criminal power; AB-5 says only that players are shown nothing new. Its line (1) (crime taken from order) is corrected by AB-5 (g): a multiplier.

## THE CHAIR'S RULINGS OF 08:36, 08:56 AND 09:01 UTC: RECEIVED AFTER THIS SEAT REACHED ITS LINE; NONE IS BUILT YET
- 08:36: no line to the chair for a push; messages only for a stop under tests/security or a guarded path, or a question that blocks every step left.
- R1, NO HARD TOP: crime as defence and the safety word hold it is a curve that nears 100 and never reaches it, one number, set so the middle town that lists a criminal power reads near today's middle; the besieged city must not read 100. NOT DONE: the prototype still multiplies by 11 and cuts at 100 (the besieged city reads 100). Proposed: crime = 100 x (1 - e^(-points / n)), n fitted on the stored rows at report time (no new run is needed: afterOf in measure.mjs).
- R2 with the correction of 09:01, THE MAKER'S DIAL (pri.criminal) KEEPS ITS FORCE: WHAT THE PROTOTYPE DOES WITH IT: the dial reaches the opening (the opening is read from the crime reading before the crisis multiplier, which holds pri.criminal), and through it the take, where a criminal house stands; WHERE NONE STANDS THE DIAL HAS LOST ITS FORCE (crime sits at the floor of 2 whatever the dial). TO BUILD: one named constant, the share of the dial's crime a town with no criminal house keeps (0 reads "none", 0.55 "as today"), set at the smallest value at which the dial at its top still moves the safety ladder's word in a town with no criminal house. NOT DONE, NOT MEASURED: it needs towns made with the dial at its top and its bottom (config.priorities; see getPriorities in priorityHelpers.js), a new table beside the old in MEASURE.md.
- R3, EVERY NUMBER IN ONE FILE of named constants, each marked the owner's to strike: NOT DONE. Step (i) holds no number of its own (it reads INCOME_SHARE_SETTINGS). Proposed home: src/data/crimeSettings.js, made at step (ii).
- R4, BIRTHS: no base share of a lawful house to the criminal power is added. KEPT: nothing was added.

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
- None.

## NOT FOUND
- No lawful house that earns an income line backs the criminal power in any made town of the corpus: the lawful part of the capture is nought until a slider is moved.

## READINGS MADE IN STEP (i)
- The criminal house is the one detector's (domain/corruption.js :: isCriminalInstitution); the measure's prototype used the roster's list of names crime's strength reads today. The two differ in a few houses; the measure is not remade.
- The criminal power is the criminal powers that do not hold the seat (domain/people/allegiance.js :: criminalPowersOf).
- The take handed in replaces the stored criminal share; until step (ii) the stored share (the shadow figure) is what is counted.

## CHOICES NOT BUILT
- A take that is a part of the opening even where every criminal house works (today's pool lets a few houses take it whole).
- A floor of crime in a town with no criminal house above 2.

## RESUME PLAN
1. Read the seating message (the chair's record), COMMON-TWENTY-FIFTH, AB-5 point 4, then MEASURE.md here.
2. Rows of the measure are remade by: node docs/chair/2026-12-21/twenty-fifth/crime/measure.mjs run <file outside the tree> 100 14 (five minutes), then report.
3. DONE: the security measure of (e), above. Remade by: node docs/chair/2026-12-21/twenty-fifth/crime/served.mjs 40.
4. FIRST the chair's rulings above: R1 and R2 in measure.mjs (PROTO and afterOf), the new table beside the old in MEASURE.md; R3's file with step (ii). THEN step (ii): the opening and the take. safetyProfile.js near 690 (the base read before the crisis multiplier), economicState.js 339 to 365 and incomeShares.js (the criminal row from the take, not held at the shadow figure); the take never above the opening; a stopped criminal house earns nothing. Red first; run the named tests of each touched file on the base first and list the reds here.
5. Step (iii): the road, the dial in one named constant at 1, marked the owner's to strike; (iv) the brakes as multipliers and defenseGenerator.js near 418; (v) one crisis table; (vi) the rungs; (vii) an old town at its first edit (backsFeed.js is the precedent).
6. THE KNOT OF (iii) and (iv): getInstFlags (priorityHelpers.js) knows only the config and the roster, and crime's new strength needs the made record (income, backing, the order score). Proposed smallest answer: a new reader of the settled record gives crime's strength; the making lays it in one fixed order (order before crime, crime, order after crime, the safety ratio, the rungs) in the pass that already lays the income shares last (weightPass.js).
7. Each step pushed alone by git push origin HEAD:refs/heads/lane/crime-2026-12-21, one line to the chair a push. No pull request.
