# K12-S13: the AI copy of the 263 beside the line, the last tip and the record (READER 124d's probe 21, unchanged)

Run at the tip's code (10eae9750f's src) through the real store by `tools/run-copy263.sh` (the reader's own test file, seeds and
analyzer from `origin/lane/reader-124d-2026-11-30` at 8520ef316), 17:03-17:09 UTC on 2026-12-01; every act taken for all 263
(263 / 263 / 263 / 263), both exits 0. The line's column and 83a2faaa2's are the reader's own runs
(`results/base-eff69dc72-copy263-analysis.json`, `results/tip-83a2faaa2-copy263-analysis.json` on the reader's branch; eff69dc72's
src is the line 08bbea4e7's). Acts, each from a fresh open of a narrated save whose copy is the born record: A the bracket dropped;
B dropped, then put back; C dropped, then "Odalric Venn"; D "Odalric Venn" at once.

| the AI copy, 263 people in 128 towns | the line | 83a2faaa2 | **the tip** | the record (tip) |
|---|---|---|---|---|
| leaves where the copy differs from the record, A / B / C / D | 1,007 / 558 / 1,499 / 1,007 | 0 / 10 / 154 / 164 | **0 / 0 / 0 / 0** | |
| the copy's card differs from the record's, A / B / C / D | 0 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | **0 / 0 / 0 / 0** | |
| the 158 goals keyed by id to the person under the new name, C / D | 158 / 0 | 10 / 0 | **158 / 158** | 158 / 158 |
| no-id leaves pointing at the namesake, A / B / C / D | 70 / 0 / 0 / 0 | 0 / 0 / 0 / 0 | **0 / 0 / 0 / 0** | 0 / 0 / 0 / 0 |
| stale under the old bracketed name after A / C | 127 / 0 | 77 / 77 | **77 / 77** | 77 / 77 |
| other entities' names moved (K12-S12's row), A / B / C / D | (not counted) | (probe 22: renamed) | **0 / 3 / 3 / 0** | 0 / 3 / 3 / 0 |
| byte for byte after the put-back (B) | 52 of 263 | 253 of 263 | **262 of 263** | 262 of 263 |

- **The 3 "other names moved" after B and C** are L2's three name keys (V dp-city-143, the plain Rong Xu's card and its edge's two
  keys, moved by the line's own join by name), in the record and the copy alike; they are the 1 person of the put-back's remainder
  (home by home: a name key 1, an edge that does not hold the person 2; the record's and the copy's identical).
- **The 77 stale, home by home** (record = copy): another person's secret 26, the prominent tie 24, an edge that also holds the
  namesake 16, the pressure sentence 9, Rong Xu's own two edges 2. Each under a name no one then holds; none points at a namesake.
- The 10 put-back goal leaves of 83a2faaa2 (the full name written where the generator printed the base) are gone: the copy takes the
  record's keyed-goal rule, which writes the base.
- The rows: `copy263-tip/analysis.json`; the raw rows `copy263-tip/copy263-{C,V}.jsonl.gz`.
