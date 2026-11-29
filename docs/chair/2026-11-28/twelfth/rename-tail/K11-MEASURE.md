# K11 MEASURE: A MAP-IMPORTED TOWN's TICK RE-DERIVES FROM THE RESOLVED CONFIG (RENAME-TAIL; written 05:14 UTC on 2026-11-29). MEASURE ONLY; NOTHING BUILT; NOT THE RENAME's

What is measured: the save row's `config` column, as a gallery MAP import writes it (`galleryImportMap.js:298`:
`scrubImportedConfig(sourceSettlement.config)`, the RESOLVED config, faith keys stripped), against a library save's column
(the record's raw `_config`). `editSlice.js :: storedConfigFor` prefers the column, so the DM layer's re-derivation at a tick
runs from it. `assembleSettlement.js:182`: the resolved config "is NEVER a valid generation input".

The run (`tools/k11-probe.test.js.txt`, `results/k11.jsonl`):
- the same born record, and the same staged add-decree, for both;
- one tick through the store (`applyRosterDecreesAtTick`, the store and the tick of `renameSurvivesRegeneration.test.js`);
- the two towns of that test, generated (Schwarzwalde) and DM-named (Fordwick);
- only the column differs.

CONFIRMED by execution.

| after one tick | library column (`_config`, 4 keys) | map-import column (resolved, 32 keys) |
|---|---|---|
| re-derived, newcomer minted | yes | yes |
| name, population, tier, culture, priorities | as born | as born (the same) |
| the stressor | "infiltrated", emergent | "infiltrated", now FORCED (`forced` set): the emergent stress echoed back in as a user-forced one, the case `assembleSettlement.js`'s comment and `settlementSlice.js :: DERIVED_CONFIG_KEYS` guard against |
| the record's `_config` (the raw input every later regeneration reads first) | 4 keys | 32 keys: the resolved choices pinned into the RAW config (`stressType`, `stressTypes`, `intendedStressTypes`, `tier`, the five priorities, `magicLevel`, `monsterThreat`, `terrainType`, the nearby resources, `_population`, `_isolationSupport`, `_magicTradeOnly`, ...) |
| top-level keys that differ between the two ticks | - | `stress`, `stressors`, `config`, `_config`, `simulationTrace`, `generationCoherenceReceipt` |

READING:
- On a map-imported town the first tick does two things at once. It makes an emergent stress a forced one, and it writes the resolved config into the record's raw `_config`.
- So from then on every road that reads `_config` first runs with the random settings pinned to their first roll: the Library's "Apply Saved Configuration & Regenerate", and any later tick.
- These are the two harms `assembleSettlement.js:182-193` names.
- PLAUSIBLE, read not run: the standalone gallery import writes `config: null`, so its tick takes the record's `_config` and is not affected.
- Nothing is built. The cure (the import writing `_config`, or the reader setting the resolved keys aside) is the chair's.
