# K2-11 MEASURE: AFTER A RENAME, DOES A REGENERATION NAME THE TOWN BY ITS OLD NAME? (RENAME-TAIL, 01:57 UTC on 2026-11-29)

Tree: the line's source (d41511438; K5 touches no road here). Probe: `tools/k211-probe.test.js.txt`. Twelve births with
`config.customName` set as the DM sets it at creation (C's config "Fordwick", V's "Port Varn"; one of each size; seeds
`k211-<C|V>-<size>-0`), renamed Quillmarsh by `renameTownInRecord` (the writer every town rename goes through), then each
regeneration road run as the product runs it. Six births with NO custom name (`-g` seeds) for the last row. Results:
`results/k211.jsonl`. CONFIRMED by execution unless marked.

| after the rename | the record's custom name | what the regeneration names the town |
|---|---|---|
| `config.customName`, `_config.customName` | OLD, 12 of 12 (READER 124's find, reproduced) | - |
| a SECTION REROLL of people (`regenNPCsPipeline(record, record.config)`, as `settlementRegenAction.js` hands it) | - | the town's name in no leaf of the new parts, old or new (12 of 12): a reroll does not name the town |
| a SECTION REROLL of history (`regenHistoryPipeline`) | - | likewise 0 old, 0 new (12 of 12) |
| the Library's "Apply Saved Configuration & Regenerate" (`SettlementsPanel.jsx :: onLoad`: the form takes `settlement._config \|\| save.config`, then Generate) | the FORM's name field holds the OLD name (12 of 12) | a town named the OLD name (12 of 12) |
| THE DM LAYER's RE-DERIVATION (`editSlice.js :: applyRosterDecreesAtTick`, a canon tick that applies an add-decree: `rederive(live, storedConfigFor(...), layer)` then `carryForward`; run here with an empty layer, from `_config` and from the row's config) | - | THE OLD NAME (12 of 12), and the old name back in 4 to 10 stored leaves (the sentence homes regenerated) |
| the same re-derivation, a town with NO custom name, renamed | - | ITS BORN NAME (6 of 6: Chrissotopia, Athenaanthi, Rundfurt, Magnaium, Albavallis, Niederwiese) |

READING: the section rerolls are clean. Two roads bring the old name back: the Library's apply-and-regenerate (a NEW birth
from the saved config, named the old name: the DM's rename is lost on the town made from it) and the DM layer's re-derivation
(the SAME town re-generated at a canon tick: its name reverts). The second is NOT limited to a DM-named town: a re-derivation
draws a generated town's name again from its seed, so ANY renamed town reverts there. The ruled cure (the rename writes both
custom names WHERE THEY HOLD THE OLD NAME) cures the first road and the DM-named half of the second; the generated-name half
would need the rename to write `config.customName` and `_config.customName` always (the lifecycle re-founding's own rule,
`settlementLifecycleFirstClass.js:698`, "regen-surviving"; `assembleSettlement.js:131` says the name draw is consumed either
way, so a custom name moves no other draw: PLAUSIBLE, read). PLAUSIBLE, not executed end to end: the tick's binder through
`applyRosterDecreesAtTick` itself (the probe calls the two functions it calls, with an empty layer; the real tick adds the
newcomer's pins, which hold no name). The save row's `config` column (`storedConfigFor`'s first choice) is a THIRD home of the
custom name the rename does not write.
