# K12-S6: the 263-person census by the ids, at 44e3207b8's src (= 6d02bfe99's src), 15:28-15:31 UTC 2026-11-30

READER 124d's probe 14 and analyzer, as on its branch at a1ebec058 (`tools/zz_r124d_unbracket.test.js.txt`, `tools/analyze-unbracket2.mjs.txt`), unchanged; its seed lists (61 C, 67 V towns); plans `rename-tail/tools/plans/plan-{C,V}.json`. Both runs exit 0. Rows: `unbracket-tip-{C,V}.jsonl.gz`; the analyzer's output: `unbracket-analysis2-tip-44e3207b8.json`.

| 263 bracketed people, 128 towns | the reader at f8f6258c3 | **K12-S6 (44e3207b8)** |
|---|---|---|
| the drop: sentences under the old bracketed name, of 999 | 2 | **2** |
| other people's edge sentences / goals moved: by the drop, the put-back, a second rename | 0 / 0, all three | **0 / 0, all three** |
| the put-back: byte for byte | 16 | **223** |
| the put-back: the person's own 1,001 edge sentences under the bracketed name again / left under the bare base | 52 / 949 (246 people) | **985 / 16 (8 people)** |
| a second rename: the person's own 1,008 edge sentences under the old bracketed name / the bare base / the new name | 2 / 949 / 50 | **2 / 16 / 983** |
| of those under the bare base, on an edge that holds the person and NO namesake | 933 | **0** |
| a second rename: the 158 goals keyed to the person, under the new name | 158 | **158** |
| the namesake's goals and possessive moved by the second rename | 0 | **0** |

- **The 16 (named, for the ids point):** 8 people in 4 towns, each sentence on an edge whose `from`/`to` hold the person AND the namesake (e.g. C dp-hamlet-139: "Fang Sun (the stable keeper) taught Fang Sun everything ..."). By the ruling, nothing moves there.
- **The 40 put-backs not byte for byte (78 leaves; the probe lists 70 of them by home):** npcs[].secret.what 20, secret.stakes 6, pressureSentence 8, prominentRelationship (phrasing 7, full 5, tension 5), the 16 namesake-edge sentences (description 8, tension 8), and V dp-city-143's L2 (the card's name and the edge's two name keys, 3). Every one is an unkeyed text outside an edge, or an edge holding a namesake: rule 3 holds them. COUNTED, not promised.
