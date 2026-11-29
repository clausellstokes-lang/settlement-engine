# K6 MEASURE: WHERE AN ID-LESS RECORD CAN REACH A TOWN's RENAME, AND WHEN ITS ID IS FIRST STORED (RENAME-TAIL, 01:47 UTC on 2026-11-29)

Tree: `lane/stack-124c-rename-tail-2026-11-29` (the line d41511438 + K5's test commit; no source change touches these roads).
Probe: `tools/k6-probe.test.js.txt` (vitest, jsdom, local mode: the real `lib/saves.js` over localStorage, the real
settlement slice, `renameSettlement` as the product calls it). Three C births (dp-thorp-0, dp-hamlet-1, dp-village-2), each
made LEGACY (`id`, `_seed`, `_config`, `config._seed` deleted). Results: `results/k6.jsonl`. Every count CONFIRMED by execution.

| road | id in memory when the rename runs | stored when | after the rename and a reload |
|---|---|---|---|
| born record (generation) | yes, `idFromSeed(_seed)` (3 of 3; M1-id 10 of 10) | with the record | kept |
| L: a legacy LOCAL save (`saves.save` -> `saves.list`) | yes, `contentId` under the OLD name (3 of 3) | NOT at save, NOT at load (0 of 3): at the rename's OWN write | id kept, Daily Life kept (3 of 3) |
| C: a legacy CLOUD row (`admitSupabaseSavedSettlementRows`) | yes (3 of 3) | (as L: PLAUSIBLE, the write path is `persistSaveUpdate`) | - |
| J: the JSON import (`validateAccountImport` -> `prepareSettlementEntry`) | yes, contentId(old) in the prepared entry (3 of 3) | at the import's own save (PLAUSIBLE) | - |
| D: the persisted anonymous DRAFT (`persistMerge.js :: mergePersistedState`) | NO: adopted raw, not normalized (3 of 3) | - | (a born draft carries its id and `_seed`; only a draft written by a build before ids, or hand-edited, is id-less, and a draft lives a day: `anonDraftExpired`) |
| F: a HAND-BUILT FIXTURE (the raw record put in the store) | NO (3 of 3) | - | the id is `contentId(NEW)`, Daily Life re-deals (3 of 3): READER 124's case |

THE ROADS THAT REACH A RENAME WITH NO ID: D (a raw persisted draft, through the unsaved branch `settlementPendingEdits.js:348`)
and F (a fixture, or any state write that bypasses the load paths). Every LOAD road normalizes first, and the rename's own write
then stores the id minted under the old name. THE ID IS FIRST STORED: at the first write of the row after a load (for a legacy
town that never changed, the rename itself), never at the load.

A NOTE FOR THE RULED CURE (the rename stores the id the record derives BEFORE the name changes): on D and F the page BEFORE the
rename keyed on the fallback (`pickKeyOf`: the name for Daily Life), not on an id, so the cure does not keep that page; it keeps
every page AFTER the rename (the stored id is the one every later normalize would have minted before the rename). The four writers
of a town's rename all go through `domain/townRename.js :: renameTownInRecord`, so the cure is one place.
