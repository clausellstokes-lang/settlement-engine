# MEMBERS 1 STATE (2026-12-21 05:47 UTC)

LANE: lane/powers-members-2026-12-21, made at fed27035b (the tip of lane/powers-economy-2026-12-21)

MEASURED (seed, power, members before the base at b81a15f6 / at fed27035 / after the cure)
- pl-occupied-town-13 (27 people), Occupation Authority: 2 / 25 / 2
- c24-town-5 (17 people), Merchant oligarchy, the ruler: 4 / 16 / 4
- c24 village, town and city, seeds 0 to 7 (24 towns): every power's count after the cure equals the count before the base

BUILT (by sha: see the commits' subjects on this lane, in order)
- the red case: tests/generators/people/castMembersBeforeBase.test.js (4 of 5 red on fed27035, 5 green after the cure)
- the cure: houseOwnBacksOf in src/domain/dossier/powerSupport.js, read by castPowers.js, addPerson.js (two sites), houseCrisis.js, rulerKin.js and by nothing else
- the roster walker's row for houseCrisis.js names the function it now hands the roster to

THE TESTS RE-AIMED (file, old, new, cause)
- tests/lint/ruinFilterRoster.walker.test.js: the HANDS ON row of src/domain/townEdit/houseCrisis.js, fn houseBacksOf, now fn houseOwnBacksOf; the file calls the new reading

PINS NOT MOVED, AND WHY
- tests/generators/people/castPowers.test.js (the Church Council case, the I-5 oracle) and tests/domain/dossier/powerSupport.test.js (the merchant council case) call houseBacksOf themselves, which the cure does not change: green before and after, no figure moved
- tests/domain/crisisCast.test.js, tests/domain/townEdit/addPerson.test.js, tests/generators/people/stressPowersFaced.test.js, tests/ui/powerRegisterProves.test.jsx, tests/components/powerTabSupport.test.jsx: green after the cure, unchanged

RED AND WHY (run by name: the 78 test files that name the changed files)
- red on fed27035 and after the cure, by the same cases, none traced to this ruling (sent to the chair): tests/architecture/powerKindNameReads.test.js, tests/build/vendorPdfLazy.test.js, tests/components/createAdvancedCensus.test.jsx, tests/components/handlerNotCrossed.test.jsx, tests/domain/governmentNameClassifiers127.test.js, tests/domain/titleKeyDoor127.test.js, tests/domain/worldFactRederive.test.js, tests/generators/people/goalSentencesOnceInTown.test.js, tests/generators/people/mintedLordKeepsLines.test.js, tests/generators/people/representatives.test.js, tests/generators/people/seatKeeperContender.test.js, tests/generators/pipelinePinnedMode.test.js, tests/generators/x46NpcBand.test.js, tests/lib/instantWorld/mundaneRealmAcceptance.test.js, tests/lint/observedShapeReaders.walker.test.js, tests/lint/presumedThings.walker.test.js, tests/pdf/restoredSubsections.test.js, tests/property/generatorGoldenMaster.test.js
- red on fed27035, green after the cure: goalSentencesOnceInTown's thorp case

FOR STRIKING
- the order's red case names the occupied town's ruling power; that town's ruler (Town Council) held 9 members before and after the base, so the case pins the whole table there (the occupiers at 2) and a second town under one ruling kind (c24-town-5) for the ruling power

THE ONE FACT (order point 4): sent to the chair by message; nothing built

CHOICES NOT BUILT
- castPowers.test.js's Church Council case re-aimed to read houseOwnBacksOf at its figures before the base

NOT FOUND: nothing

RESUME PLAN
1. Fetch origin lane/powers-members-2026-12-21; npm ci.
2. The cure is whole: one reading, four readers. Build nothing more unless the chair orders it.
3. If the chair rules the Church Council case moves: in tests/generators/people/castPowers.test.js read houseOwnBacksOf in that case, figures as before 607fa3b9c, a commit of its own.
4. Rerun by name through scripts/gate-tail.sh: castMembersBeforeBase, castPowers, houseCrisis, addPerson, ruinFilterRoster.walker.
5. Push by git push origin HEAD:refs/heads/lane/powers-members-2026-12-21; one line to the chair with the sha.
