# BIRTHS: STATE (BIRTHS 1)

Seat: BIRTHS 1, a builder of the twenty-fifth chair (session_01FbPLbfh7dQQL1Kuspv9seL). Seating message:
`docs/chair/2026-12-21/twenty-fifth/seats/SEAT-BIRTHS-1.txt` on the record branch at `de6fc4f2`. Lane
`lane/births-2026-12-21`, cut from `lane/fifth-join-2026-12-13` at `9dfdb81e176e7555b9c8b749e53b877ba3c72d84` (join 27).
ORDER: a town made from now on is born with the simpler base names in its record; units (a) to (f) of the seating
message, in order; then one line to the chair.

## (a) THE MEASURE (2026-12-21, on the base)
- WHERE A READER IS TAUGHT THE SIMPLER NAMES: `src/data/basePowerNames.js` (the closed list; `bornNameOf`, the readers'
  door; `basePowerNameAtBirth`; `oldNamesOf`; `isBasePower`), read by 19 files: `generators/power/factionCategories.js`,
  `factionStanding.js`, `stressFactions.js`, `governanceNarrative.js`, `rulerKin.js`, `conflicts.js`,
  `generators/people/mintTitles.js`, `generators/factionDynamics.js`, `npcGenerator.js`, `historyGenerator.js`,
  `historyTemplate.js`, `history/historyEventStrands.js`, `narrativeGenerator.js`, `density/applyDensityLaw.js`,
  `domain/factionArchetypes.js`, `domain/facts/guild.js`, `domain/facts/powerKind.js`,
  `domain/people/stressPowerFaces.js`, `domain/summary/settlementQuickGuide.js` (POWER LAW 5, `9727a6a7f`).
- WHERE A TOWN'S POWERS ARE NAMED AT ITS MAKING: `src/generators/power/rulingStructure.js :: generatePowerStructure`,
  eight literals ('Merchant Guilds', 'Manor Household', 'Landed Gentry', 'Noble Houses', 'Noble Families',
  'Religious Authorities', 'Craft Guilds', 'Arcane Orders') and the military row's declared label
  (`textOf(MILITARY_GUARD_LABEL)`, `data/factionLabelSiblings.js`: "Military/Guard" or its twin "Military Party").
  POWER LAW 5's held patch for them: `docs/chair/2026-12-19/twenty-fourth/power-law/POWER-LAW-5-BIRTHS-HELD.patch`
  (applies clean on the base).
- A STORED TOWN is never born again on a read: a rename is written by `domain/factionRename.js` alone; opening runs
  the migration chain and the normaliser, neither of which names a power.
- THE DOSSIER'S ONE SEARCH (`domain/dossier/dossierSearch.js`), probed on four seeded births: on the base an old town
  is NOT found by a simpler name ("Religion", "Mages", "Nobility", "Manor" find nothing); with the births patch a new
  town loses its common words ("craftsman" no longer finds the artisans' power in a city, "trader" no longer finds the
  merchants' power: their own words are "Craft guilds" and "Merchant guilds"). Unit (e) closes both.
- TESTS THAT NAME AN OLD NAME OR `rulingStructure`: 269 files outside `tests/security`; 3 under `tests/security`
  (`ledgerLeak`, `ledgerLeakCriminalIncome`, `gallerySanitizer.pglite`).

## RED ON THE BASE BEFORE ANYTHING WAS TOUCHED
(the 269 files run by name on `9dfdb81e`, 12:55 to 13:23 UTC)
- run: 269 files, 3,765 cases, 55 red in 30 files, one more a whole file (three workers; read from a file; each case by name in `BASE-RED.txt` beside this file, its non-ASCII letters written plain). By file, the count of red cases:
  - `tests/build/vendorPdfLazy.test.js` 2
  - `tests/components/bar2ServicesRows.test.jsx` 1
  - `tests/components/handlerNotCrossed.test.jsx` 2
  - `tests/components/tailDisplayCivicBatch2.test.jsx` 1
  - `tests/domain/governmentNameClassifiers127.test.js` 1
  - `tests/domain/mergeLadderHeldKeys.test.js` 4
  - `tests/domain/tonightOwnGoal.test.js` 1
  - `tests/domain/voices/voicePlan.test.js` 1
  - `tests/generators/bar3People2Rows.test.js` 1
  - `tests/generators/bar8People.test.js` 1
  - `tests/generators/blocLineSharedPower.test.js` 1
  - `tests/generators/conflictRelationsTwin.test.js` 1
  - `tests/generators/generationForkCensus.test.js` 2
  - `tests/generators/hookThemeDraws.test.js` 1
  - `tests/generators/people/npcConstraintPools.test.js` 1
  - `tests/generators/people/seatKeeperContender.test.js` 1
  - `tests/generators/pipelinePinnedChoosers.test.js` 2
  - `tests/generators/power/bar2PeoplePowers.test.js` 3
  - `tests/generators/powerEconomyFreshness.test.js` 2
  - `tests/generators/powerStructure.test.js` 2
  - `tests/generators/powersReadTheRosterP31.test.js` 2
  - `tests/joins/labelJoins.test.js` 1
  - `tests/lib/instantWorld/mundaneRealmAcceptance.test.js` 1
  - `tests/lint/newsHeadlineContract.walker.test.js` 1
  - `tests/lint/proseNumerics.test.js` 3
  - `tests/lint/proseWiringCensus.walker.test.js` 10
  - `tests/pdf/restoredSubsections.test.js` 1
  - `tests/property/editCorpusRatchet.test.js` 4
  - `tests/property/espionageDormancyFence.test.js` 1
  - `tests/property/generatorGoldenMaster.test.js` 1

## BUILT, by sha
- (b) RED FIRST, the cases (this commit; red on the base as named under RED AND WHY):
  - `tests/generators/basePowerNamesAtBirth.test.js` (POWER LAW 5's held case, taken whole): a born record holds no
    old base name, every new name is met with its old name's category, none twice. RED on the base (2 of 3).
  - `tests/domain/basePowerNamesBornBefore.test.js`: the four towns stored before, opened through the migration chain
    and the normaliser, keep every power's name and gain no new name; a maker's own name on a town stored before is
    kept (GREEN on the base, a guard); a maker's old base name on a town born now is kept (RED on the base: a town
    born now holds no "Religion").

- (c) THE BIRTH (this commit): `src/generators/power/rulingStructure.js`, POWER LAW 5's held patch whole: the eight
  literals write "Merchants", "Manor", "Gentry", "Nobility" (city and metropolis), "Religion", "Artisans", "Mages";
  the military row writes "Military" in place of the declared label (its table `data/factionLabelSiblings.js` untouched,
  for a town born before). The (b) cases and the two POWER LAW 5 cases green by name (22 of 22).

## RED AND WHY
- the tests the births move: unit (d), not yet run on the tip.

## TESTS RE-AIMED (file, old, new, cause)
(none yet)

## FOR STRIKING
(none yet)

## NOT FOUND
(none yet)

## NOT BUILT (CHOICES NOT BUILT)
(none yet)

## RESUME PLAN
1. Fetch `lane/births-2026-12-21`; read this file, the seating message, `COMMON-TWENTY-FIFTH.md`.
2. Next unit is the first of (b) to (f) not listed under BUILT.
4. (d): run the 269 files of the base run on the tip (list: the files of `BASE-RED.txt` plus every test file that names an
   old base name or `rulingStructure`); a red new beside BASE-RED.txt is re-aimed to the SAME power's simpler name, a
   commit per kind of re-aim, listed below; a red not traced to the births: one line to the chair.
5. (e): the dossier search names a base power by both its born name and its counterpart; cases old town and new town.
6. (f): `src/components/townPages/powersPageOpen.js` stays false; a line to the chair that the list is done.
