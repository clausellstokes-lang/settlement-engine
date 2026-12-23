# SAMPLES: STATE
Lane lane/samples-2026-12-23. Written 2026-12-23 12:37 UTC. The context of this seat began once with a summary; both pages were read again after it.
Figures are sealed (samples/sealed/); this file holds rules, files and row numbers alone. One row again, with all it says: node scripts/forge-sample/run.mjs --row N

## DONE
- The tool: plan, forging, changes, judges, proof of the judges, counts, figures, runner, merger (scripts/forge-sample/)
- Every judge caught its planted fault: node scripts/forge-sample/judgesProof.mjs
- The plan's cover: every value by row 1,000, every pair by row 10,000 except what the page keeps apart: node scripts/forge-sample/coverage.mjs
- 100 rows (0 to 99): whole, 96 s on 4 processes

## WHAT IS BROKEN (rows 0 to 99; the first ten rows of each)
Read at its cause:
- A forced service of a standing house is not offered: the later rolls (upkeep, demand, crime) do not read that it was forced. src/generators/services/serviceRollMaterialization.js
- A forced Shipyard does not stand where the trade route forbids it, and nothing says so: rows 12, 66. src/data/institutionalCatalog.js (its forbidden routes)
- Famine removed and added again is taken as done, moves many parts, and does not stand: row 10. src/domain/townEdit/houseCrisis.js
- Choosing a ruler drops a power out of the list; people's cards, quarrels and printed lines still name it, and other powers' shares move unlisted: src/domain/townEdit/rulerChoose.js
- Two empty lines in print: the note of a threat, and the note of the criminal structure. src/pdf/sections/DefenseSecurity.jsx
- Re-rolling the people leaves the prominent relationship pointing at people who are gone: src/store/settlementRegenAction.js
Not yet read at its cause, or perhaps the judge's reading:
- print: an empty line, Entry: rows 4, 10, 23, 27, 29, 32, 35, 38, 43, 48
- receipt: dramatic_tension, Dramatic pressure exists without an explanation. stress[]: rows 0, 8, 16, 20, 22, 30, 32, 36, 42, 44
- receipt: narrative_realization, Active stress has no realized explanatory prose. stress[]: rows 0, 8, 16, 20, 22, 30, 32, 36, 42, 44
- graph: NPC references a missing power faction. npcs[].memberships[].power: rows 2, 15, 18, 28, 34, 36, 43, 49, 56, 71
- delta: choose-ruler moves what it does not list, change powerStructure.factions[].power: rows 2, 15, 18, 28, 36, 49, 56, 71, 74, 81
- delta: choose-ruler moves what it does not list, remove powerStructure.factions[]: rows 2, 15, 18, 28, 36, 49, 56, 71, 74, 81
- asked: a forced service of a house that stands is not offered: rows 2, 28, 30, 40, 46, 62, 66, 76, 78, 84
- receipt: world_law_magic, Functional-magic claim in a world where magic does not function. powerStructure.factions[].desc: rows 8, 12, 20, 30, 31, 42, 66, 76, 90
- print: an empty line, PageChrome: rows 14, 24, 32, 48, 62, 66, 72, 73
- graph: Prominent relationship references a missing notable NPC. prominentRelationship.npc1: rows 2, 23, 33, 63, 82, 83, 92
- graph: Prominent relationship references a missing notable NPC. prominentRelationship.npc2: rows 2, 23, 33, 63, 82, 83, 92
- graph: A house carries more than one face. npcs[].institution: rows 20, 23, 43, 45, 80
- graph: Conflict references a missing power faction. conflicts[].parties[]: rows 18, 49, 69, 74, 81
- receipt: world_law_magic, Functional-magic claim in a world where magic does not function. npcs[].goal.short: rows 8, 12, 42, 66
- twice: an export beside its own longer name: rows 4, 38, 42, 62
- receipt: world_law_magic, Functional-magic claim in a world where magic does not function. npcs[].goal.long: rows 8, 30, 66
- asked: a forced institution does not stand (no reason said): rows 12, 66
- delta: choose-ruler moves what it does not list, add powerStructure.factions[]: rows 56, 91
- receipt: content_boundaries, Content falls outside the custom generated-theme profile. economicState.safetyProfile.crimeTypes[].desc: rows 36, 72
- receipt: content_boundaries, Content falls outside the custom generated-theme profile. economicState.safetyProfile.safetyLabel: rows 36, 72
- receipt: content_boundaries, Content falls outside the custom generated-theme profile. economicViability.issues[].description: rows 36, 72
- receipt: content_boundaries, Content falls outside the custom generated-theme profile. economicViability.issues[].message: rows 36, 72
- receipt: content_boundaries, Content falls outside the custom generated-theme profile. powerStructure.factions[].desc: rows 36, 72
- receipt: user_intent, Explicitly required institution is absent from the final roster. _config._institutionToggles: rows 12, 66
- trade: a good both sold and bought: rows 5, 14
- change: add-crisis did not do what it was asked: rows 10
- change: add-institution fails inside (kind_failed): rows 15
- change: remove-import fails inside (kind_failed): rows 15
- magic off: an institution of magic stands: rows 30
- print: a word twice in a row: rows 59
- receipt: content_boundaries, Content falls outside the custom generated-theme profile. institutions[].exclusionConditions[]: rows 30
- receipt: resource_truth, A chain prints a resource whose row refuses the town's access. economicState.activeChains[].resource: rows 14
- receipt: structural, A miller needs grain: either from local farmland or via market access. structural.dependency_violation: rows 56
- receipt: user_intent, Explicit stress premise is absent without an explained decline. _config.stressTypes: rows 10
- receipt: world_law_magic, Functional-magic claim in a world where magic does not function. economicState.customTradeLabels.imports[]: rows 64
- receipt: world_law_magic, Functional-magic claim in a world where magic does not function. economicState.primaryImports[]: rows 64
- receipt: world_law_magic, Maritime claim without coastal or ocean-going capability. economicState.customTradeLabels.exports[]: rows 94
- receipt: world_law_magic, Maritime claim without coastal or ocean-going capability. economicState.primaryExports[]: rows 94
- seat: nobody holds it and it is not said to stand empty: rows 0
- words: a word twice in a row: rows 59

## NOT FOUND
- A limit in the code on the size of a saved settlement. The size of each save is counted.

## NOT BUILT
- The maker's own words on a part (the editing page) as a kind of change
- The slider sweep; the comparison with the usage totals; the workflow for the large runs

## WHAT THE PAGE REFUSES TO COMBINE
- Listed by node scripts/forge-sample/coverage.mjs

## RESUME PLAN
1. The slider sweep (scripts/forge-sample/sweep.mjs): 0, 25, 50, 75, 100 at the same seeds
2. The 1,000: run.mjs --from 0 --to 999 --jobs 4 --out DIR --events; merge.mjs; seal.sh; push
3. The usage comparison on pglite from the events-*.jsonl of rows 0 to 9,999
4. The 10,000 in blocks; a stopped run goes on where it was
5. The workflow for the large runs, its shards sealed; then "SAMPLES READY FOR THE LARGE RUNS:" and stop
