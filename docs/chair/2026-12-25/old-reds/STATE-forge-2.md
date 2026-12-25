# STATE: old reds, forge-2

Lane lane/old-reds-forge-2-2026-12-25, cut from lane/join-7-2026-12-25. The list is forge-2.md beside this file.

How to run the proof again: `npx vitest run <the files of the list>` in parts side by side, three to four workers in all.
The town families: `r2r-<size>-<n>` and `r2s-<crisis>-<size>-<n>` are born as `tests/components/pageCensusWalk.shared.mjs` says,
`soak1k-<n>` as `scripts/audit/soak-review/corpus.mjs` says. "The lowest" is the lowest n that shows the case.

## Real faults

### Cured

1. A person whom a crisis brings (the outsiders' agent, the investigator) informed "for the thieves' guild" in places that have none.
   Every other card has had that line set to the place's own underworld since 2026-11-13; the people of a crisis were made on a road of
   their own that left it out. Places: r2s-infiltrated-town-6, r2s-infiltrated-thorp-8, r2r-town-72, r2r-town-80, and 10 more of 350.
   Before: "On the payroll of the thieves' guild, and tells it what they hear" (r2s-infiltrated-town-6: no guild there).
   After: "On the payroll of the local underworld, and tells it what they hear"; where there is no crime at all (thorp-8)
   "On the payroll of a powerful outside interest, and tells it what they hear". Both are words the forge had already.
   Where another card holds that secret already (r2r-town-80), the agent takes the next secret of its pool.
   File: src/generators/people/crisisPeople.js. Nothing else in those records moves (compared whole, seven places).
   Guard: tests/generators/rosterUnderworldNoName.test.js, case A4.

2. An event whose name is plural took a singular verb: "The Plague Years is why this place looks as it does, and little here is as it was
   before" (r2r-city-15 and seven more of 720), "The Plague Years is the one event people here still date things by" (r2s-monster_pressure-hamlet-0),
   "The Plague Years is still present in living memory" (ten of 720).
   After: "The Plague Years are why this place looks as it does ...", "The Plague Years are the one event ...", "The Plague Years are still
   present in living memory." One rule, src/domain/facts/shapingEvent.js (isOrAre); the readers know both numbers, for settlements saved before.
   Guard: tests/generators/pluralEventVerb.test.js (new).

3. A village gave up its outlying ground with "a mill standing idle" while its mill runs and its flour is listed as made there (r2s-monster_pressure-village-3,
   and four towns of 40: r2s-monster_pressure-town-7, 19, 26, 28). It was cured once, on 2026-11-14, by reading the exports for flour; no place sells flour
   since the account of goods settles the lists (1a13ff4fbe), so the old line came back. It reads now what is made there.
   Before: "Hajar al-Qibli has given up its outlying ground (fields left unworked, a mill standing idle) so that the able-bodied can hold what is left."
   After: "... (fields left unworked, a mill kept turning for its buyers) so that the able-bodied can hold what is left." The words are the forge's own.
   File: src/generators/narrativeGenerator.js, genPressureDetail. Guard: tailNarrativeRows, rows 00708 and B4.
4. After a reroll of the people the powers kept the points which the unity of the OLD people had given them, and the record forgot that it had given any.
   fsr-29: the ruling merchants stood at 31, a full forging of the same people gives 29; seven of 60 rerolled places were off, and the next change of such a
   settlement laid a second unity on top of the first. The reroll takes the old points off now and lays the new ones, by the functions a birth uses.
   60 of 60 rerolled places hold the shares, the words and the remembered points of a full forging. No birth moves.
   File: src/generators/generateSettlementPipeline.js, regenNPCsPipeline. Guard: regenDerivedState, the new case on unity.

No new word stands on any page by these four.

### Left

1. THE SAFE LINE OF A CITY SAYS THE SAME TWO SENTENCES TOO OFTEN. safetyDescSpread, "city", stays red: "With a working court, organized crime treads carefully."
   and "The walls keep most trouble outside." stand in 33 of 150 cities (hxd-city-0..149), and the bar is 22 (15 of a hundred). Since safety counts the houses
   of order (1943778443) more than a fifth of the cities are Safe, and these two notes of src/generators/safetyProfile.js (the Safe branch, courtNote and wallNote) are
   the only ones of that line that are not drawn from a pool. The cure is two small pools beside SAFE_RISK in src/data/safetyDescLines.js, the line of today at
   the head of each. It is not done here: tests/generators/safeBandWallNoteGate.test.js (green, on nobody's list) asks the walls sentence word for word of every
   Safe city with a gate and would have to follow, and the words want the chair's yes. Words that would do:
   court: "There is a working court, and thieves know it." / "Anyone caught stealing goes before the court."
   walls: "Little trouble from outside gets past the walls." / "The walls see to most of what comes from outside."
2. The plural verb of cure 2 on the Power page: "The Plague Years is within living memory at Hamaxrion; having come through it, people there ..." (r2r-town-39,
   r2r-hamlet-52). File: src/domain/display/governanceAccount.js, where the lines of src/data/fortuneMeritLines.js are filled. The pool's words are pinned letter
   for letter by tests/domain/fortuneMeritSentence.test.js, which is on nobody's list and green. The cure is one line: where isOrAre(event) is "are",
   "{event} is" becomes "{event} are" and "through it" "through them".

## For the close

All of these are red by a record alone. In a throwaway copy the golden manifest was recorded anew and the counts were set to what is measured, and every other
claim of the four pin files held, so nothing else hides in them. Do it once, when the forge stands.

| File | Case | What is recorded, and by what |
| --- | --- | --- |
| pipelinePinnedChoosers | A1 | tests/fixtures/generator-golden-master.json, by the golden door (tests/helpers/goldenRecordDoor.js); every row of it moved |
| pipelinePinnedChoosers | A6 | the controls' counts in the test, over the golden corpus: written through 33 -> 36, refused 1 -> 0 (its message list empty), the power's 48 -> 30. The claims proper (nothing written through by the member) hold |
| pipelinePinnedMode | A1, A2, A5 | the golden manifest alone |
| powerEconomyFreshness | A1 | the control's counts: overwritten 52 -> 50, refused 5 -> 7 (57 rows in all, as before) |
| powerEconomyFreshness | A3, A6 | the control's counts: 29 -> 40 and 26 -> 34 |
| powerEconomyFreshness | A4 | the golden manifest alone |
| powerEconomyFreshness | A5 | the count of places that open a stream: src/domain 49 -> 52, src 72 -> 76. New: townEdit/crisisCastsAnew.js, houseAdd.js, peaceEnds.js, and generators/computeActiveChains.js (the roll of a passing trade), one each; every one names its own stream |
| rosterFinalUnderHeldRoster | A1 | the golden manifest alone |
| x46NpcBand | sixty seeds | tests/fixtures/x46-npc-band-dark-digests.json, 60 of 60 moved, as every birth has since 2026-12-23. It is the case's last claim, nothing stands behind it |
| troubleHooksPools | arm 1c | tests/fixtures/trouble-hooks-pools.snapshot.json. Read row by row: every kind has as many rows, in the same order, with the same needs and excludes; 33 texts were reworded by the pass of 2026-12-25 (6b022ba5f5, 7060e7a6a9). Its script reads TROUBLE_HOOKS, which holds the templates' lines by index since 337a33621e: write it from troubleHookPool (src/generators/history/troubleHooksOf.js) |

The registers of presuming lines (tests/lint/presumedThings, presumptionClasses) were read before and after the first three cures: the same rows, none new, none stale by them.

The proof: the list on the join at d969a7d97a: 14 red cases, the 13 of this section and "Left" 1; the spies' fence green, its number unmoved; types, strict types and
lint green in the push hook. 121 neighbour files of the cures were run too: what is red in them stands on other lists, and the four closest were compared with the join's own
head case by case and are the same. The build has no ring among its chunks and the first page keeps its budget; three size ceilings (the worker, the engine, the data) are over
by far on the whole release.

## Findings of a lesser kind

- generationCoherence.js knows the peace's iron hooks by their first words alone; the sentence as it is said on the prices ("Iron costs at least double this season ...",
  since b6e5e3277d) is not in its set, so that self-check does not see it. No page is touched by it.
- No place of 1,000 births without a smith pays double for iron, no hamlet of 1,700 soak births holds a dated tension, and no city of 330 is Dangerous: three lines are
  read elsewhere now, each said at its row.
- A mentor is never tied back to front any more (800 towns and villages), since ties follow places; the law is read on counsel and favour.

## Two readings

- siegeUnderground: "the rung never falls" under a siege held for the named towns alone. Over 80 pairs it rises in 27, stays in 52 and falls in one
  (siege1-town-2: in peace the lord answers to the guild, under the siege another heads the hall). Read as a moved sample, not as a fault.
- "a mill kept turning for its buyers": nobody outside buys the flour; the mill's buyers are read as the people of the place. The words were kept.

## The table

R real fault, S the sample moved, W the words or the page were changed by a decision, N a record alone, T time or load. All files stand in tests/generators.

| File | Case | Kind | What was done |
| --- | --- | --- | --- |
| pdfCureCrimeGovtWaypoint | both waypoint cases | W | Moderate -> Unsafe: safety counts the houses of order (1943778443), this hamlet has none |
| pipelinePinnedChoosers | A1, A6 | N | see For the close |
| pipelinePinnedMode | A1, A2, A5 | N | see For the close |
| powerEconomyFreshness | A1, A3, A4, A5, A6 | N | see For the close |
| powerEconomyFreshness | econ-power-freshness-875 | S | 875 -> 706, the first where the economy still moves between the two steps; it turns the other way |
| powersReadTheRosterP31 | r2s-succession_void-metropolis-12 | green | settled by the join before this lane began (ad14f51f55) |
| projectionAgreement | each member's subject is live | W | the peace's iron events are looked for in the words that print now (b6e5e3277d) |
| prosperityStanding | four cases | S | one pin of thirteen, hamlet-2 (c2b45fb3c5) |
| regenDerivedState | the whole power structure | R | cured, Real faults 4 |
| regenDerivedState | not vacuous | S | fsr-6 -> fsr-3; and a new case on the unity |
| rosterFinalUnderHeldRoster | A1 | N | see For the close |
| rosterUnderworldNoName | A3 | S, and R beside it | r2r-town-26 -> 140; its guild town held no guild (Real faults 1) -> r2r-city-56; a new case A4 |
| rulerPlaceLaw | the pass is called once | W | the relation rows are read by powersAtTheEnd (1eff59dd96) |
| safetyDescSpread | city: the bar | R | left, red |
| safetyDescSpread | canonical at zero | S | one further birth, hxd-city-0 with two dials set, for the kind no birth of 430 shows |
| safetyForceLines | RED-FIRST #104 | S | calm-port-0 -> 45; the line has six siblings now |
| seatDecidedAfterTheLastEconomy | an occupier holds the seat | W | the title takes the form of the one who holds the seat (625a1c4eb4) |
| selfVouchReceipt | soak1k-176 | S | 176 -> 67 |
| servicesSeverityPlaceholder | the lawless recourse service | S | sev-city-203 -> sev-village-59 |
| siegeUnderground | the rung never falls | S | town-2 -> town-6; see Two readings |
| stapleMillBakersByBread | THE RULE, six births | S | measured again in a scratch tree that withdraws nothing; the rule holds in all; insurgency-metropolis-3 -> 1 |
| stapleWithheldPageReads | K9 | W | without grain a withheld mill is no source (197d80e2f6); beside grain a new row, r2s-wartime-city-68 |
| stapleWithheldTraceLine | politically_fractured-city-3 | S | its Bakers come from the roster step; the cascade's second witness is plague_onset-city-3 |
| stewardNoteReadsWhole | #565 | S | rand-9 -> 49 |
| stressFactionsClaimWhatTheRecordHolds | two rows | S | wartime-metropolis-3 -> 17, r2r-city-31 -> 199 |
| stressLateReRead | RIVAL, NEVER | S | the lowest of each family again |
| supplyAtSeam | nine births | W | the goods sold are final where the prices are laid, passing wares last (1a13ff4fbe, c2b45fb3c5, 6abc3e4ae6): the whole input is asked there, all but the goods sold at the old seam |
| tailCrisisIronHooks | no FALSE words | W | a price is said on the settlement's own prices (b6e5e3277d), and iron in plenty is said so (f9eed3ae9b); four rows re-keyed or re-aimed, the twin read on a made price |
| tailDefecon5RecordCures | four rows of R3 | S | both homes still print one figure (7277e8227d, 83840ab7b7) |
| tailDefeconExportSide | five cases | W and S | the pairs are read where the table's gate stands, the finished list beside it (1a13ff4fbe); eight rows re-keyed |
| tailDefeconMadeListTableRows | KEEP | S | metropolis-19 -> 25 |
| tailDefeconMadeListWhole | GONE_A, KEEP_A | S | four rows, each lowest where the good is listed once the rule is lifted |
| tailDefeconSafetyLines | #16568, two rows | S | hamlet-54 -> 60, city-9 -> town-14 |
| tailDefeconServiceLines | the hire service | S | city-7 -> 9 |
| tailDisplayCivic3V3 | CURED, r2r-town-9 | S | the same town, the line it reads now |
| tailNarrativeRows | nine cases | S, W, and R beside it | nineteen rows by the lowest seed; three in the new words (6b022ba5f5, 5645ad2bd6); 00708 was Real faults 3 |
| tailTies2Batch1 | three cases | S | a tie follows its people's places (7b38d8bb43) |
| tailTies3Batch1 | KEEP (a), NOT (b) | S | town-2 -> 4; thorp-1 -> 3, hamlet-4 -> 9, town-113 -> 31 |
| tailTies4Batch1 | INSTEAD | S | city-6 -> 35 |
| tailTies4Batch2 | both cases | S, one W | fifteen rows by the lowest seed; the counted coin in its new words (2c1170d55a) |
| tailTies4Batch3 | both cases | S | hamlet-32 -> 11, town-17 -> 16 |
| tensionTemplateDeclaration | D-1b, eight of the 61 | S | five births; 24 carries another tension |
| terrainPoolsHookLines | soak1k-921 and 17 | S | 17 -> 23 |
| timberHookForestHeld | the guard towns | S | city-26 -> 6 |
| timberManagedFelling | r2r-city-38 | S | 38 -> 9 |
| tollNamePrintedEverywhere | five cases | S | city-8 stands at a crossroads now -> 35; metropolis-8 has two goals |
| troubleHooksPools | arm 1c | N | see For the close |
| truceRowAndOneDominant | two towns | S | town-114 -> 3, famine-town-34 -> 2 |
| warContractsSecretProsperity | two cases | S | city-0 -> 2, city-6 -> 0 (16d4381ac3) |
| weightPass | (i), (ii) | S | the figures of the two forged places measured again; the rule holds |
| x46NpcBand | sixty seeds | N | see For the close |
