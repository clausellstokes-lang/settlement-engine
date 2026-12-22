# SIEGE 1: STATE (a cornered market grows)

Lane `lane/siege-2026-12-22`, cut from cb1d721e76. The chair: session_01FbPLbfh7dQQL1Kuspv9seL. THE LIST IS BUILT, A to G.

## BUILT, by sha
- 6652f9def7: A to C, the rule. Under a siege every criminal house works at least as in peace and a smuggling house
  works more (`SMUGGLING_TUNING.siegeWork` 1.25 in `src/data/criminalPowerTuning.js`); on a road cut off a smuggling
  house works a part (`cutRoadWork` 0.5); a siege no longer halves the criminal power. Case:
  `tests/generators/siegeUnderground.test.js` (red on the base first).
- 1a16265613: D, three sentences and the older law's comment, each pin with its sentence.
- 2c7987ab3c: D, no smuggling house, service, chain or line is marked "Stopped by the siege.": 421 rows read over the
  240 besieged places, none marked.
- 96a6ee8660: HELD FOR READER 4, the chair's named re-aim: `smugglingHookUnderSiege` and its table leave the source;
  the two smuggling lines stand as drawn; `SAVED_SIEGE_HOOKS` keeps the two siege sentences of saved towns looked for in
  225, none fewer. No migration changes. Its four files under tests/security are green.
- 94a20400a7 and the last commit: F, the pictures.
- The commit "the walker's two lines": the smuggling house is read by the crime home's one reader
  (`crimeSignal.js :: namesSmugglingHouse`), and a banked line of `stressFactions.js` stands letter for letter again.
- The commit "openly", by the chair's YES: six general siege sentences no longer say that nothing at all comes in. The four of
  the generated prose are written in `docs/content/RECEIPT_POOLS_DOSSIER_STATE.md`, each with its row of WORD_CORRECTIONS,
  and generated; one of them (DS-GEN-7) was found beside the named ones. The walker's banked row of the cover line moves with
  its words, the same thing named.
- The commit before it: THE WIRING CENSUS TAKEN AGAIN by its own tool. It was stale on the base against three desk files and
  the prose generator refuses to run over a stale one. AT THE JOIN it is taken again, never merged by hand.
- THE ENGINE'S BUNDLE (`supabase/functions/_shared/engineBundle.js`) IS LEFT TO THE JOIN: not rebuilt here.

## THE MEASURE (240 places, each forged in peace, under a siege and on a road cut off; taken at 6652f9def7)
- `measure.mjs`; before `MEASURE-BEFORE.txt`, after `MEASURE-AFTER.txt`.
- Points (1) to (5) hold in 240 of 240. Before: the take fell in 7; smugglers earned nothing in 6 of 71; the criminal
  power's share fell in 6 of 103; the rung fell in 2; smugglers of peace did not stand under the siege in 3 of 74.
- Peace is byte for byte the same in all 240 (one digest before and after).
- (6) people in the criminals' pay, all 240 together: peace 408, siege before 574, siege after 574. One place reads one
  fewer than in peace (siege1-city-39, 7 to 6): a contract killer now stands there, so the cast is another one.
- On a road cut off: 6 of 76 smuggling places earned nothing before, none after.

## WHAT WAS FOUND
- Two causes, not one. Beside the rule in `criminalTakeOf`, `power/stressFactions.js` halved every power whose name holds
  "guild" under a siege, and the criminal power is stored as "Thieves' Guild". Halved, it fell under the bar at which it
  seats its own house, so a gang or a smugglers' house of peace did not stand under the siege.
- `WORKS_IN_EVERY_STATE` needed no change: no criminal house of the catalogue is stopped by a siege in `workingOf`.

## THE SENTENCES, OLD BESIDE NEW, for the owner
| where | old | new |
|---|---|---|
| Defence, the crime "Smuggling", a place with walls | The siege has shut the roads, so what contraband is already inside is hoarded and sold dear by those who know the patrol schedules. | The siege has shut the roads, so goods come in over the walls by night, and the smugglers ask a high price for them. |
| the same, a place without walls | (the same old line) | The siege has shut the roads, so goods come in past the besiegers by night, and the smugglers ask a high price for them. |
| Economics, Shadow economy | With the siege closed round the place, what goods are left change hands in back rooms and after dark, at whatever the holder asks. | With the siege closed round the place, goods come in by night and change hands in back rooms, at whatever the holder asks. |
| a person's secret, famine with a siege | Laid in a cellar of {food} before the siege closed the roads, and is selling it at triple the official price after dark | Is having {food} brought in past the besiegers by night, and is selling it at triple the official price after dark |
| a plot hook | The smugglers have gone quiet since the siege closed the roads, and someone wants to know what their last load was. | The smuggling network is moving something unusual this week, not the normal contraband. Someone wants to know what it is before it arrives. (the ordinary line) |
| a plot hook | The last smuggled load before the siege went missing, and the people who paid for it are asking questions. | A smuggled load went missing on the way in, and the people who paid for it are asking questions. (the ordinary line) |
| Economics, food (DS-ECO-9) | ..., and with the roads cut by the siege nothing comes in to make up the difference. | ..., and with the roads cut by the siege nothing comes in openly to make up the difference. |
| Economics, work (DS-GEN-18) | ..., and since the siege nothing comes in from outside. | ..., and since the siege nothing comes in openly from outside. |
| Economics, work (DS-GEN-18) | ..., and since the siege nothing has come in; what is left is being made to last. | ..., and since the siege nothing has come in openly; what is left is being made to last. |
| a market under a siege (DS-GEN-7) | ..., because nothing has come in since the siege began. | ..., because nothing has come in openly since the siege began. |
| Crisis, the cover | ..., and nothing goes in or out without their leave. | ..., and nothing goes in or out openly without their leave. |
| Crisis, the overview | Nothing comes into {name} and nothing leaves; ... | Nothing comes into {name} or leaves it openly; ... |
| the mark on smuggling houses, services, chains, lines | Stopped by the siege. | (no mark) |

## THE PICTURES, `pictures/`, old beside new, each at 1280 and twice the density, OLD in the picture, three lines at the foot
| place | in peace | siege, old rule | siege, new rule |
|---|---|---|---|
| siege1-town-10 (MainistirCoch, a smuggling operation) | 20 | 0 | 34 |
| siege1-city-20 (Severoci, a smuggling network) | 8 | 0 | 28 |
| siege1-metropolis-4 (KilScairt) | 8 | 28 | 28 |
- Taken before the commit "openly", so the NEW side still reads "nothing comes in from outside" once on Economics.
- Economics, Services, Power and Crisis of each. The metropolis's figures were right already; what changes there is the
  marks and the words. Its Services picture is cut under the first groups: the page is taller than the browser paints at
  that density, and nothing below differs by this lane's change. Tools: `pictures.mjs`, `join.py`.

## G. THE STORED REFERENCE TOWNS
- None moves: all 609 configurations of `tests/helpers/goldenMasterCorpus.js` forge the same bytes on the base and on this
  lane (none is besieged). Nothing recorded again.

## THE TESTS RE-AIMED BY THE SEAT, each a commit of its own but the two sentence pins
- `criminalTakeStopped.test.js`: a smuggling house under a siege 0 to 40; on a road cut off 0 to 20.
- `criminalTake.test.js`: the same two, no line to 40, no line to 20.
- `bar3LabelWords2.test.jsx`: two besieged smuggling cards, "impaired" to their working word.
- `bar6CrimeOneReading.test.js` C8633: the smuggling network's mark, "Stopped by the siege." to none.
- `standingReadsTheRivalItRead.test.js`: r2s-under_siege-town-3 goes to the kept lines, its pair is town-58 (the guild there
  no longer stands below its seat).
- `tailDisplayCivic4BatchB.test.js`: r2s-under_siege-metropolis-0 goes to the kept lines (the hook as drawn).
- `faultsWatch.test.js`: the Garrison Bloc's city is -4 in place of -31 (its second claimant is another one now).
- with their sentences: `tailDefeconSafetyLines.test.js` (two rows), `stressSecretDeclared.test.js` (one).

## RED, NOT SORTED (cases this lane met and did not trace to its order; most were seen red on the base as well)
- `weightPass.test.js` (i); `generatorGoldenMaster.test.js` (609 read, 525 stored)
- `standingReadsTheRivalItRead.test.js`: r2s-under_siege-town-0, r2s-religious_conversion-metropolis-19, KEEP r2r-town-8
- `powersReadTheRosterP31.test.js` (4), `relationLinesSayTheRecord.test.js` or its neighbours (3: "a baker says ...")
- `tailDefeconSafetyLines.test.js`: #02876, #14654; `crisisStoppedRows.test.jsx`: S5, S8; `bar3ServicesRows.test.jsx`: REWORDED
- `faultsWatch.test.js`: the courthouse's NEGATIVE, plague_onset-town-0; `faultsNeed.test.js` (2); `supplyStoryLaw.test.js` BR8
- `birthKindsLaw.test.js` arm 1 (r2r-town-28); `journalMarksCrisisRows.test.js` (4)
- `tests/lint`: presumptionClasses (2), styleLaw (1), presumedThings (4), economyReadModelCoverage (1), factLayers READERS,
  vocabularyTotality and proseWiringCensus (11); `tests/copy/voiceMechanics.test.js` (1)

- met with the last commit: `proseCorpusBytes` (3), `dossierStateProseProjection.contract` (1), `declarationRegisters` (1),
  `wiringCensusDeclared` or `proseWaveGate` (a few), `tailCrisisBatch2.test.js` KEEP (1 of 9)

## FOR STRIKING
- `siegeWork` 1.25 and `cutRoadWork` 0.5 are the seat's figures; the take is capped at the opening as before, so 1.25
  shows only where a smuggling house stands nearly alone and small.
- A criminal house whose chain is broken earns nothing in peace as before; under a siege no broken chain stops one.

## CHOICES NOT BUILT, for the chair
- `liarLines.js` LIE.smuggling.3 is still not drawn under a siege: one of its four lines speaks of carts on the road.

## RESUME PLAN
1. Nothing is left to build. READER 4 reads 96a6ee8660. The join rebuilds the engine's bundle.
