# SIEGE 1: STATE

Lane `lane/siege-2026-12-22`, cut from cb1d721e76. The chair: session_01FbPLbfh7dQQL1Kuspv9seL.

## BUILT, by sha
- 6652f9def7: A to C, the rule. Under a siege every criminal house works at least as in peace and a smuggling house
  works more (`SMUGGLING_TUNING.siegeWork` 1.25); on a road cut off a smuggling house works a part (`cutRoadWork` 0.5);
  the siege no longer halves the criminal power (see WHAT WAS FOUND). Case: `tests/generators/siegeUnderground.test.js`
  (4 of 4 red on the base, green after).

## THE MEASURE (240 places, each forged in peace, under a siege, and on a road cut off)
- Before: `MEASURE-BEFORE.txt`. After: `MEASURE-AFTER.txt`. The tool: `measure.mjs`.
- (1) to (5) hold in 240 of 240. Before: the take fell in 7, smugglers earned nothing in 6 of 71, the criminal power's
  share fell to nothing or below peace in 6 of 103, the rung fell in 2.
- Peace: the records of all 240 places are byte for byte the same before and after (one digest, d56e3269de86902c).
- (6) people in the criminals' pay, all 240: peace 408, siege before 574, siege after 574. One place reads one fewer
  than in peace (siege1-city-39, 7 to 6): a contract killer now stands there, the cast is another one, and each
  person's roll is their own.

## WHAT WAS FOUND
- The older rule in `criminalTakeOf` was one of two causes. The other: `power/stressFactions.js` halves every power
  whose name holds "guild" under a siege, and the criminal power is stored as "Thieves' Guild". Halved, it fell under
  the bar at which it seats its own house, so a gang or a smugglers' house of peace did not stand under the siege.
- `WORKS_IN_EVERY_STATE` needed no change: no criminal house of the catalogue is stopped by a siege in `workingOf`.

## THE TESTS RE-AIMED BY THE SEAT, each a commit of its own
- `tests/generators/criminalTakeStopped.test.js`: a smuggling house under a siege 0 to 40; on a road cut off 0 to 20.
- `tests/generators/criminalTake.test.js`: the same two, no line to 40 and no line to 20.

## RED WITHOUT THIS LANE'S CHANGE, left
- `tests/generators/weightPass.test.js` (i): red on cb1d721e76 with the same message.
- `tests/property/generatorGoldenMaster.test.js`: both cases (609 places read, 525 stored).

## FOR STRIKING
- (the words: being built)

## CHOICES NOT BUILT
- (none yet)

## RESUME PLAN
1. Units A, B and C stand. The chair's word on the tip was sent.
2. D, the words: `safetyLineTruth.js:244-261`, `safetyProfile.js:535, 715-716, 760, 991`,
   `stressInstitutionEffects.js:135-145`, `crisisDependence.js` (smuggling rows GOODS to NONE),
   `conflictIssues.js:51`, `liarLines.js:265`.
3. E, tests under `tests/security` that name them: a red one is a stop, named to the chair.
4. F, the pictures: a town with a smugglers' house, a city, a metropolis; Economics, Power, Crisis at 1280, old above new.
5. G, the stored reference towns that move: named here.
