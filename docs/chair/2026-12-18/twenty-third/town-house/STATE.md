# TOWN HOUSE 1: STATE

A builder of the twenty-third chair (session_01FE9mEubYxA8vXKc7fexbKy). Branch `lane/town-house-2026-12-18`, made at
`8093fd6356009c2da51f7ef6d8a0bc82bd659006` (the door's commit on `lane/town-people-2026-12-18`), with TOWN FIT 1's
closing commit `a387a07eed32c0cb201cf1f2f6c638045d51a3dd` taken by a plain merge (`442bb6869`, clean; none of its
files changed), on the chair's word of the seating message point 5 (4). Start file:
`docs/chair/2026-12-18/twenty-third/prompts/START-TOWN-HOUSE-1.txt` on `lane/chair-2026-11-08` at `bb9f9209bb69`
(sha256 `4fb92c70...d4d2`, matched). Domain work only: no page, no mark, no word on a screen.

## Pushes

1. (H0) THE MEASURE: this push. THE FLOOR IS NOT EMPTY: sent to the chair; the turn ends there (start file, (H0)).

## (H0) THE MEASURE (reading and running; no file of the product changed)

Command: `node docs/chair/2026-12-18/twenty-third/town-house/scripts/h0-floor.mjs <out.json> 120` (about 70 s). It
forges each town with the simulator's own entry, then forges it AGAIN with the same seed while a watcher that only
sets `ctx.institutions` HOLDS THE ROSTER from the step before the economy on (set to the record's own final roster,
and set back to it after every later step that changes the roster). So every part that reads the roster is worked
out again over the roster as the record holds it, by the simulator's own functions, in their order, on their own
streams. Towns: the fourteen of AMEND 1's scripts (`amend-m2-0` to `amend-m2-13`) and one forged town of each size
(`town-house-h0-<size>`), then a sample of 120 more (`town-house-h0-sample-<n>`, the six sizes in turn). Every town
forged twice was equal letter for letter.

### (a) The parts worked out from the institutions

"Draws" counts the draws each step makes on its own stream, per town over the fourteen (an onStep reader compares
the step's stream with a fresh one of the same label; draws on streams forked inside a step are not counted). "Taken
before" says whether the part is worked out before a later pass changes the roster ((M6) point 5): the faction
correlation pass and the coherence repair pass run AFTER the economy and the powers and add 0 to 2 institutions,
which carry `source: 'faction_boost'` or `source: 'coherence_repair'`.

| Part of the record | Worked out by (step :: function) | Draws on the step's stream | Taken before a later pass changed the roster |
|---|---|---|---|
| `economicState` | `generateEconomy` :: `economicGenerator.js :: generateEconomicState`; then `economyReconcilePass` (the final trade lists, the demand imports); then `generateNarratives` changes it in place | 3 to 12; 5 to 122 | YES: the economy reads the roster before the two late passes |
| `powerStructure` | `generatePower` :: `deriveFactionProfile` and the ruling structure; `neighbourFactions`; `powerEconomyReconcilePass`; then `assembleSettlement` changes it in place (labels at close, the density law, the seat's power) | 0; 0; 0 | YES, generatePower reads the roster before the two late passes |
| `availableServices`, `spatialLayout` | `economyReconcilePass` :: `servicesGenerator.js :: generateAvailableServices`, `spatialGenerator.js :: generateSpatialLayout` | 5 to 122 | they read the economy, which was taken before |
| `structuralViolations`, `structuralSuggestions` | `structuralValidationPass` :: `structuralValidator.js :: checkStructuralValidity` | 0 | no (reads the final roster) |
| `resourceAnalysis`, `economicViability`, `settlementReason` | `generateNarratives` :: `resourceGenerator.js :: generateResourceAnalysis`, `economicGenerator.js :: generateEconomicViability`, `narrativeGenerator.js :: generateSettlementReason` | 49 to 673 (the history's draws among them) | the viability reads the economy, which was taken before |
| `defenseProfile` | `assembleSettlement` :: `defenseGenerator.js :: generateDefenseProfile` | 2 (the step's) | no |
| `conflicts`, the crime lines | `assembleSettlement` :: `powerGenerator.js :: generateConflicts`, `safetyProfile.js :: settleCrimeLinesToSignal` | as above | read the powers |
| a crisis's cast and levers (`stress.cast`, `stressors.cast`) | `resolveCrisisCast` | 0 | no |
| `generationCoherenceReceipt` | the forge's own record of its repairs | none | it is a record of the forge, not a reading of the roster: HELD, never worked out again |

Read by the people (held by the editor, not re-worked): `npcs`, `relationships`, `prominentRelationship`,
`pressureSentence`, `arrivalScene`. A removal of one institution in the middle of the roster (a check of which parts
read the roster at all, the same fourteen towns, whole forge again) moved: services 14, powers 8, people and ties 12,
the receipt 11, viability 7, conflicts 7, the prominent tie 7, the pressure line 6, the economy 5, the layout 3, the
resource reading 3, the defence 1; the history, the crises, the structural notes, the reason and the arrival scene
moved in none.

### THE FLOOR (R1 needs it empty): NOT EMPTY

Over the 20 towns, the parts that move when an UNTOUCHED town is worked out again over its own roster:

| Town | Institution the late passes added | Parts that move |
|---|---|---|
| town/riverside/road (`amend-m2-4`) | Town walls (coherence_repair) | economicState (safetyProfile, foodSecurity); availableServices (9 of its lists); economicViability (summary, metrics); settlementReason; the receipt (judgments, repairs) |
| town/desert/crossroads (`amend-m2-6`) | Small hospital (faction_boost) | none |
| metropolis/hills/road (`amend-m2-11`) | Fighting pits (coherence_repair) | economicState (safetyProfile, foodSecurity); availableServices (9 lists); economicViability (metrics); the receipt |
| town/forged (`town-house-h0-town`) | Town walls, Street gang (coherence_repair) | economicState (safetyProfile, foodSecurity); availableServices (5 lists); economicViability (summary, metrics); the receipt |

The other 16 towns: nothing moves. THE SAMPLE OF 120: a late institution in 24 towns; a part moves in 13 of them
and in NO town without one (economy 12, services 12, viability 12, the receipt 13; powers, reason, history and the
people 1 each, all in one town).

WHY, by the code and the run: (1) the stored economy, and the services, safety words and viability read from it,
were worked out over the roster BEFORE the two late passes added their institutions; worked out again over the
roster as it stands, the late institution enters them (the walls enter the safety words; a service line of an
institution the change does not name appears). (2) The services step draws on one stream in roster order (5 to 122
draws), so one institution more or less moves the draws of the ones after it: in `amend-m2-4` a tavern's
"Short accommodation" appears with the walls. The same holds for any change of the roster, not only the floor: it is
named here because it decides how (H1) can hold R1. (3) The receipt differs only because a held roster that already
holds the repair needs no repair: it is the forge's record and is held as it is.

A SECOND READING, REFUTED: the forge's own two rosters rebuilt from the late marks (the roster less the marked
institutions until the late passes, whole from them on) moves MORE (21 of 120): the marks alone do not rebuild what
the economy saw (one cause found: an institution's `desc` is written after the economy).

### (b) Two institutions of one name

None in 320 forged towns (the 20, and 300 by `town-house-h0-dup-<n>`, the six sizes in turn), and no size block of
the catalogue lists a name on two shelves (run over `institutionalCatalog`). A forged town holds one institution of a
name. D2 and the proof's key stand.

### (c) Where an institution's name stands in stored words

Over the 20 towns, every string of the record outside `institutions` and the trace, by path (a field whose whole
value is a name; then names inside longer words, which include a few matches of a short name inside a word):

WHOLE VALUE: `npcs[].institution.key` 658; `npcs[].institution.family` 499 (the family often equals the name);
`economicState.activeChains[].processingInstitutions[]` 377; `availableServices.<list>[].institution` (all eleven
lists) 1,261; `npcs[].goal.intent.short/long.target.id` 300 (a goal aims at an institution by its name);
`economicState.tradeDependencies[].institution` 145; `economicState.activeChains[].dependency.institution` 76;
`spatialLayout.quarters[].landmarks[]` 62; `resourceAnalysis.gaps[].institution` 47; `npcs[].allegiance.house` 29;
`defenseProfile.institutions.<kind>[].name` 65; `stress.cast.levers[].institution` and the same in `stressors` 14
each; `resourceAnalysis.resourceChains[]` and `exploitation.*[].processingInstitutions[]` 14;
`generationCoherenceReceipt.repairs[].subject` 4; a few where a power or a chain carries the same word as an
institution (`npcs[].memberships[].power` 14, `powerStructure.*` 7, `activeChains[].resource/label` 9,
`resourceConditions[].label` 3).

INSIDE WORDS: `resourceAnalysis.gaps[].impact` 40; `spatialLayout.quarters[].landmarks[]` 14;
`availableServices.equipment[].name` 11; `powerStructure.factions[].desc` 8; `resourceAnalysis.imports.reasons.*`
about 34; `npcs[].goal.short/long` 8; `economicState.activeChains[].label/outputs` 7; `isolationSupport` and
`config._isolationSupport` evidence 3 each; the receipt's reasons 3; a power tie's narrative 2; a person's
presentation 2; one each in a conflict, the safety words, an income line and a viability issue.

## CHOICES MADE, FOR STRIKING

1. The floor is measured by the simulator's own forge run again with the roster held (a watcher that only sets the
   roster), not by calling each function alone: it runs every function in its order on its own stream, so a part
   that moves is a part the functions themselves move.

## FOR THE MERGER

Nothing yet: no file of the product changed. The fit's commit `a387a07eed32` came by a plain merge.

## FOR THE OWNER'S SIGNING

None.

## RESUME PLAN

A successor on another account starts here alone.
1. `git fetch origin lane/town-house-2026-12-18` and stand at its tip; `npm ci`.
2. Read COMMON (the twentieth's, with the twenty-first's, twenty-second's and twenty-third's beside it), this lane's
   start file and the chair's file `docs/chair/2026-12-18/twenty-third/CHAIR-HANDOFF-TWENTY-THIRD.md` on
   `lane/chair-2026-11-08` for entries after Z-10 that name TOWN HOUSE: the chair's ruling on how each moving part
   of the floor is held binds before any build.
3. Then (H1), (H2), (H3) as the start file and the seating message's point 5 give them.
