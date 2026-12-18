# THE MEASURE OF THE KINDS TO COME (TOWN FIT 3)

The chair's order of 23:11 UTC and 23:21 UTC on 2026-12-18. Nothing under `src` is built or changed. The scripts are in
`scripts/` beside this file: `kinds-lib.mjs` (the working: the forge's own run from the record's settings, with a
watcher that sets the held parts back after each step, the approach of `houseWorking.js :: workTown` on
`lane/town-house-2026-12-18`, read by `git show`, unchanged), `k-crisis.mjs`, `k-steps.mjs`, `k-people.mjs`,
`k-readers.mjs` and `k-goods.mjs`. The fourteen towns: seeds `amend-m2-0` to `amend-m2-13`. Each script runs in under
ten seconds.

## CRISES

### (a) Where the record holds its crises

| Place | What it holds |
|---|---|
| `settlement.stress` and `settlement.stressors` | the one container, one object read twice (40 of 40 forged towns alias it; `assembleSettlement.js` 175 to 181): null, one entry, or a list |
| `config.stressType`, `config.stressTypes` | the types the forge confirmed (written by `resolveStress.js` 37 to 40 and `stressConfirmPass.js` 153 to 154 onto the effective settings, saved as `config`) |
| `config.intendedStressTypes` | the types chosen in the settings (`resolveStress.js` 41 to 47) |
| `config.selectedStresses`, `config.selectedStressesRandom` | the maker's choice at the forge |
| `config.stressorEdits.added`, `.resolved` | the record's own channel for an event's crisis (re-applied by `resolveStress.js` 126 to 185) |
| `activeConditions[]` | one condition per crisis, `promoteStressorsToConditions` (`conditionPromotion.js` 155) at `assembleSettlement.js` 508 |
| one entry | `type, label, icon, colour, summary, crisisHook, viabilityNote, historyColour` (and `direction` for a migration); `source: 'forced', forcedByConfig: true` on a chosen one; `cast` |
| `cast` | `nature, rank, roles[{role, kind, id, name, reason, temporary}], absent, stakes[{factionId, stake, reason}], levers[{institution, holderId, holderName}], ifNothingIsDone, playersSeeFirst, links` |

FIND K-1: the saved `config.stressTypes` holds the DRAWN crises too. A working from the record's settings enters mode 0
of `generateStress` and stamps them chosen: `config.intendedStressTypes` came back different in 4 of the 4 towns that
hold a crisis, with nothing changed. A working's `config` is never taken.

### (b) How the forge takes a crisis the maker picks

| Step | Function, file and line | Draws |
|---|---|---|
| the setting | `config.selectedStresses` with `selectedStressesRandom: false` (mode 2); `config.stressType` (mode 1); `config.stressTypes` (mode 0) | |
| the writer | `generateStress`, `stressGenerator.js` 306 to 335, one `buildStressEntry` (`stressGenerator.js` 43) per type | `rollStressSummary` (`stressNarrative.js` 60): one draw, wartime alone; a migration's direction is a constant |
| no choice (mode 3) | `stressGenerator.js` 337 to 370 | a shuffle (14), one per type past the gate of size, one more where two fire |
| the mark | `resolveStress.js` 61 to 74 (`source: 'forced'`) | none |
| the theme | `resolveStress.js` 189 to 235: a chosen crisis is kept | none |
| the confirm pass | `stressConfirmPass.js` 80 to 90: a chosen crisis is kept | for a drawn one only |
| the summary | `assembleSettlement.js` 204 to 245, the real name | none |
| the cast | `resolveCrisisCast.js`, `deriveCrisisCast` (`crisisCast.js` 1079), by `castHash` (`crisisCast.js` 505) | none; stand-ins minted only where the people are NOT held |
| the condition | `assembleSettlement.js` 508 | none |

### (c) Three workings on the fourteen towns (the roster, the people, the ties, the land held)

One more: a crisis `crisisFit` says fits, a different type a town (wartime left out, it draws). One fewer: the first held
crisis; on the 10 towns that hold none, the same town forged with the crisis chosen, then taken off.

| Part | as held vs the record (nothing changed) | one more | one fewer |
|---|---|---|---|
| `economicState` | 2 | 14 | 14 |
| `powerStructure` | 0 | 14 | 14 |
| `history` | 0 | 14 | 14 |
| `stress`, `stressors`, `activeConditions` | 0 | 14 | 14 |
| `config` (`stressType`, `stressTypes`) | 4 (K-1) | 14 | 14 |
| `defenseProfile` | 0 | 13 | 13 |
| `arrivalScene`, `pressureSentence` | 0 | 12 | 14 |
| `availableServices` | 2 | 11 | 9 |
| `conflicts` | 0 | 9 | 9 |
| `economicViability` | 2 | 7 | 7 |
| `prominentRelationship` | 0 | 6 | 8 |
| `settlementReason` | 1 | 3 | 4 |
| `culturalIdentity`, `coherenceNotes` | 0 | 1 | 2 |
| `institutions` (`desc`, a siege's twin) | 0 | 7 of 14 with a siege added (`k-crisis` first run) | |
| `npcs`, `relationships` | 1 | 0 (held) | 0 (held) |

Distinct fields (two keys deep) that differ: 83 for one more, 78 for one fewer. Under `economicState`: `incomeSources`,
`compound`, `safetyProfile`, `foodSecurity` 14; `situationDesc`, `necessityImports` 13; `prosperity`, `primaryExports`,
`primaryImports` 11; `factionWants` 9; `tradeDependencies`, `activeChains` 8. Under `powerStructure`: `factions`,
`publicLegitimacy`, `factionRelationships` 14; `stability`, `recentConflict` 13; `conflicts` 10. Under `history`:
`currentTensions` 14, `founding` 13, `legacyAnnotations` 12, `historicalEvents`, `eventsTimeline`,
`historicalCharacter` 11.

THE STEP THAT FIRST WRITES EACH DIFFERENCE (`k-steps.mjs crisis`, towns): `resolveStress` 14; `generateEconomy` 14
(`economicState.js` 637, `stressArr`); `generatePower` 14 (`rulingStructure.js` 671, `applyStressEventFactions`);
`generateNarratives` 14 (`historyGenerator.js` 386); `economyReconcilePass` 11 (services); `assembleSettlement` 14;
`resolveCrisisCast` 14; `factionCorrelationPass` 1 (`_rosterChangedAfterEconomy`: the power's pull asked for an
institution; the held roster stopped it). EVERY STEP THAT WRITES A DIFFERENCE READS THE CRISIS; no part differs whose
step does not (each step's stream is its own fork, `pipeline.js`).

NOT TAKEN BY THE HOUSE'S WORKING (`WORKED_PARTS` of `houseWorking.js`) AND MOVED BY A CRISIS: `history`, `stress`,
`stressors`, `activeConditions`, `arrivalScene`, `pressureSentence`, `prominentRelationship`, `culturalIdentity`,
`coherenceNotes`, `institutions[].desc`, `config`.

### (d) What a crisis writes on people and on institutions

ON THE CRISIS ENTRY: the cast (roles, levers, stakes, absent) by `deriveCrisisCast`, no draw. With the people held: roles
1 to 4 and levers 0 to 6 a town; `absent` 1 in 4 towns of 14 (a role no held person can take; no stand-in minted).

ON PEOPLE, BY THE FORGE (`k-people.mjs`: the people dealt again, the roster and land held, one crisis more; people
changed of the people dealt, all towns): `plotHooks` 415, `goal` 286, `secret` 159, `structuralPosition` 44,
`activeConstraint` 44, `settlementCondition` 40, `presentation` 38, `memberships` 28, `importance` 23,
`structuralRank` 19, `allegiance` 4, `influence` 3, `power` 3, `stressNote` 1; persons added or gone 12 (4 towns +2,
1 town +1, 1 town -1: a crisis's power and its faces). Most is the step's own stream moving; the writers that read the
crisis: `goals.js` 319 (`STRESS_GOAL_OVERRIDES`, `SIEGE_GOALS`); `npcGenerator.js` 161 to 170 (the mix of roles);
`factionLeaderSecret.js` 103; `rareSecrets.js` 45 (`STRESS_INSTITUTION_EFFECTS`); `ties.js` 116 and 216;
`representatives.js` 321 (the hook line); `castPowers.js` 227, 290, 339 (a claimant's or an appointee's face);
`stressFactions.js` 59 (`applyStressEventFactions`: a crisis's own power); `resolveCrisisCast.js` (a stand-in, only
where the people are not held).

ON PEOPLE, BY A WORKING THAT HOLDS THEM: nothing (0 fields in 14 towns, both ways). One fewer leaves: a stand-in that
served only the removed crisis 1 of 4 towns; people whose goal, secret or hook names it 3 of 4 towns (1, 3, 8 people);
ties that name it 1 of 4.

ON INSTITUTIONS: `desc` alone, by the late re-read (`assembleSettlement.js` 108, `institutionDescVariants.js`): a
siege's twin, 7 of 14 towns; no other field (`k-people.mjs`: 0).

## GOODS

### (a) Who reads the lists after they are written (`k-readers.mjs`, a watcher on the two lists; towns)

INSIDE THE WRITER, after `economicState.js` 764 and 774 (read before any maker's good joins): 815
`deriveEarlyTradeOwnership`; 822 `keepRowsThePageBearsOut` (which income rows stand); 824 `trueIncomeDesc` (the income
lines' words); 875 to 878 `deriveEconomicComplexity` (the count of exports). Prosperity (825) reads the income rows kept.

AFTER THE STEP:

| Step | Reader, file and line | Writes |
|---|---|---|
| `economyReconcilePass` | `economyReconcilePass.js` 90, 93, 97, 177, 185, 196 | the lists themselves (folding, the powers' wants, the grain line) |
| `generatePopulation` | `tradeCommodity.js` 63 (the first export) | a person's line |
| `generateNarratives` | `historyGenerator.js` 78; `tradeCommodity.js` 63 | history |
| `generateNarratives` | `resourceGenerator.js` 484, 748, 797, 908, 922 to 923 | imports born at birth; `resourceAnalysis.gaps` |
| `generateNarratives` | `fishBoughtIn.js` 33; `houseInputAtHand.js` 273, 349; `supplyStory.js` 334, 337; `canonicalAccessors.js` 88 | facts, sentences |
| `generateNarratives` | `viability.js` 420 (fewer than four exports) | a warning |
| `assembleSettlement` | `arrivalScene.js` 342 | the arrival scene |
| `assembleSettlement` | `houseInputAtHand.js` 273, 349, 660, 706, 763; `fishTradeTwinLines.js` 34; `supplyStory.js` 337; `canonicalAccessors.js` 56, 88 | sentences of a house's input |
| `resolveCrisisCast` (1 town, the receipt rebuilt) | `generationCoherence.js` 139, 479, 528; `foodWordsFindings.js` 94, 108; `generationReceiptJudgments.js` 253; `recordBatteryFindings.js` 51 | the receipt's findings |
| the pages | 66 files under `src/domain`, 3 under `src/components`, 1 under `src/lib` | |

### (b) The step after which each list is final

`primaryExports`: after `generateEconomy`, 14 of 14 (`economyReconcilePass` re-folds it, no change in 14).
`primaryImports`: after `generateEconomy` 3, `economyReconcilePass` 3, `generateNarratives` 8
(`resourceGenerator.js` 908 to 924).

THE RECORD'S OWN CHANNEL FOR A MAKER'S GOOD EXISTS: `config.customTradeGoods { exports, imports, transit, removed }`
(written by `ADD_TRADE_GOOD` and `REMOVE_TRADE_GOOD`, `mutateWorld.js` 786 to 811), applied by
`applyCustomTradeGoodsConfig` (`generateEconomy.js` 64) at `generateEconomy.js` 376 and again by `finalizeTradeLists`
(`economyReconcilePass.js` 83, called at 193 and 367); the labels it adds go into `economicState.customTradeLabels`.
FIND K-2: its last re-apply is in `economyReconcilePass`, BEFORE `generateNarratives`: a removed import came back in 2
of 12 towns (both by `resourceGenerator.js` 908 to 924). An authored export also meets `reconcileTradeLists`
(`economyReconcilePass.js` 96) after the re-apply: lost in 0 of 9. THE SET-BACK POINT FOR BOTH LISTS: after
`generateNarratives`.

### (c) One good added, one removed, on each of the fourteen towns, through `config.customTradeGoods`

| Change | Towns | Holds at the end | Parts that differ (towns) |
|---|---|---|---|
| a fitting export added (`goodFit`) | 9 (5 towns have no fitting export) | 9 | `economicState.primaryExports`, `economicState.customTradeLabels`, `config.customTradeGoods`: 9; nothing else |
| a fitting import added (`importFit`) | 12 | 12 | `economicState.primaryImports`, `customTradeLabels`, `config`: 12; nothing else |
| the first export removed | 12 | 12 | the list, `config`: 12; `history.founding` 1; `arrivalScene` 1 |
| the first import removed | 12 | 10 (K-2) | the list, `config`: 12; `resourceAnalysis.gaps` 1 |

`k-steps.mjs export|import`: the first differences are `resolveConfig` (config), `generateEconomy` (the list,
`customTradeLabels`), `generatePower` (`powerIntent`, the run's own key, not saved), `assembleSettlement`. THE INCOMES,
PROSPERITY, THE DEPENDENCIES AND THE COMPLEXITY ARE NOT WORKED FROM A MAKER'S GOOD: they are read inside the writer
before the good joins.

## THE DOOR: A PROPOSAL IN CODES (for the chair's ruling; nothing built)

New thing kinds for `delta.js :: THING_KINDS`: `crisis` by `id` (its type key); `good` by `name` (its label). Every
kind refuses with the door's own `no_settlement`, `canon_locked`, `bad_change`, `unknown_kind`, `kind_failed`,
`bad_delta`, `bad_left`. No kind refuses a misfit: the fit's reasons travel to the page, never to the door.

| Kind | Its refusals | Lines of what changed (op thing field: cause) | Lines of what is left (thing: cause) |
|---|---|---|---|
| `add-crisis {type}` | `unknown_crisis`, `crisis_held`, `no_seed` | add crisis: `added`; add part `activeConditions`: `condition_of_crisis`; change crisis `cast`: `cast_drawn`; change part `economicState`, `powerStructure`, `defenseProfile`, `availableServices`, `economicViability`, `conflicts`, `pressureSentence`, `arrivalScene`, `prominentRelationship`, `settlementReason` (field by field): `crisis_worked`; change institution `desc`: `desc_under_crisis`; change part `config` `stressTypes`: `crisis_listed` | crisis: `role_empty` (each absent role); person: `not_redealt` (a goal, secret or hook a forge would deal); power: `power_not_raised` (a crisis's own power a forge would raise, with its faces); part `history`: `history_held`; part `institutions`: `roster_pull_held` |
| `remove-crisis {type}` | `unknown_crisis`, `crisis_not_held`, `no_seed` | remove crisis: `removed`; remove part `activeConditions`: `condition_of_crisis`; change parts as above: `crisis_worked`; change part `config` `stressTypes`: `crisis_listed` | person: `stand_in_left`; person: `words_name_removed`; tie: `words_name_removed`; crisis: `returns_on_forge` (with `crisesHeld`'s return code); `makers_words_on_removed`; `hide_on_removed` |
| `add-export {label}` | `bad_good`, `good_held` | change part `economicState` `primaryExports`: `added_by_maker`; change part `economicState` `customTradeLabels`: `marked_makers`; change part `config` `customTradeGoods`: `maker_good` | good: `beyond_cap`; good: `folded_under`; part `economicState`: `not_in_income` |
| `remove-export {label}` | `bad_good`, `good_not_held` | change part `economicState` `primaryExports`: `removed_by_maker`; change part `config` `customTradeGoods`: `maker_good`; change part `history`, `arrivalScene` (where they name it): `export_worked` | part `economicState`: `income_still_names` (an income row or line the writer kept for it) |
| `add-import {label}` | `bad_good`, `good_held` | change part `economicState` `primaryImports`: `added_by_maker`; `customTradeLabels`: `marked_makers`; `config` `customTradeGoods`: `maker_good` | good: `folded_under` |
| `remove-import {label}` | `bad_good`, `good_not_held` | change part `economicState` `primaryImports`: `removed_by_maker`; `config` `customTradeGoods`: `maker_good`; change part `resourceAnalysis` `gaps`: `import_worked` | good: `returns_by_birth` (until the set-back point moves after `generateNarratives`, K-2) |

Two findings were measured and are named above, K-1 and K-2. No finding about what a reader's page could give away.
