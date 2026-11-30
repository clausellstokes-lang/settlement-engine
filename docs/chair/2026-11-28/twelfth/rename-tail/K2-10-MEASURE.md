# K2-10 MEASURE: RENAMES COMMITTED TOGETHER, AND THE AI COPY, ON THE LINE (RENAME-TAIL, 01:49 UTC on 2026-11-29)

Tree: the line d41511438 (+ K5's test commit; no source change). Probe: `tools/k210-probe.test.js.txt`: the real settlement
slice and AI slice in one store, a saved active town with a narrative (aiSettlement and aiDailyLife naming the town, the first two
powers and the first two people), the renames staged by `queueEdit` and committed by ONE `commitPendingEdits`, as the Change Dock
does; then the saved `aiData` and the session copy read. `lib/saves.js` mocked (the write is not what is measured). Births C
dp-thorp-0, dp-hamlet-1, dp-village-2 (a case is skipped where the town has no second power or person). Results: `results/k210.jsonl`.
Every count CONFIRMED by execution; "lost" = the record has the new name, the saved aiData and the session copy keep the old one.

| committed together | towns | the record | the AI copy (saved = session) |
|---|---|---|---|
| town alone | 3 | new | new (3 of 3) |
| power alone | 3 | new | new (3 of 3) |
| PERSON alone | 3 | new | OLD (3 of 3): `renameNpcImpl` never calls `applyCosmeticRename` |
| town + town | 3 | new | OLD (3 of 3): both lost (C dp-thorp-0's Harrowmere case) |
| power0 + power1 | 1 | new, new | new, new (1 of 1) |
| power0 + power0 (renamed twice) | 3 | new | new (3 of 3) |
| person0 + person1 | 2 | new, new | OLD, OLD (2 of 2) |
| town + power / power + town | 3 + 3 | new, new | the FIRST lost, the second lands (6 of 6) |
| town + person / person + town | 3 + 3 | new, new | the town lands, the person OLD (6 of 6: the person's own gap) |
| person + power / power + person | 3 + 3 | new, new | the power lands, the person OLD (6 of 6) |

READING: two POWER renames committed together land both here (node; the power writer is awaited and its cascade module is
cached); a TOWN rename and any other rename that reaches the AI copy lose the first (the town's `applyCosmeticRename` awaits two
lazy imports after reading the saved row, so the next writer reads the same stale row; in a browser the chunks load over the
network, so the power + power case may lose too: PLAUSIBLE, not executed). Separately, A PERSON's rename through the store never
reaches the AI copy at all (single or paired; the library lane's `SettlementsPanel.jsx` does call it). The ruled cure (one place;
the renames of one save reach the AI copy in order, each reading what the one before wrote) would cover the town and power arms;
the person's arm is a missing call, for the chair to rule in or out of the same unit.
