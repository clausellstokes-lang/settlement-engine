# S-E-3-b ON THE SURVEY's JOIN: EVERY PRINTED SIDE TRUE ON THE FINAL RECORD (measured 2026-11-29, 06:24 to 06:51 UTC; filed 16:45 UTC)

**The tree.** The join at 16870c52a (FINAL's 6c277c089 and the line's 45e4e1f93 merged on SURVEY-TABLE's b232f0dfc), run on a `git archive` of that commit.

**The instrument.** TABLE's `tools/se3-run.mjs.txt` and `tools/se3.census.jsx.txt`, plan `tools/se3-plan.json`, with the paths pointed at the archive. It took 3 workers and about 26 minutes.
- Each of the 1,800 towns is born, stamped, and rendered through `OutputContainer` as the owner sees it.
- Every printed note's declared atoms are answered on the final record (`deskFactsOf`).

**THE RESULT (CONFIRMED: executed; 1,800 of 1,800 tests passed):**
- Pages: 1,800 (C 900, V 900).
- Printed notes: 3,456,658. Unanswerable (context atoms): 1,726.
- **Refused on the final record: 1 note, on 1 page.**
  - The page is V dp-hamlet-84.
  - The note is `historyData:HISTORY_DESC_SIBLINGS#0`, drawn at birth, refused on `guild`.
  - Its text: "After years of disputed grain prices, the major farming families and the guilds negotiated a formal compact…"
  - This is the page clash census's own `guild` row (guild 1 on the join).
- **Outside the census's own rows: 0**, as the twelfth chair's ruling S-E-3-b expected.

**Against the earlier measures:**
- TABLE's tip alone: 55 on 50 (`S-E-3-MEASURE.md`).
- The reader's scratch join of 436129b01 and 3e182ebc9: 9 on 5. Eight of those were the stress lines, which FINAL's S-E-3-a (7cef7df5d) cured; the ninth was this guild row.
- The reader's later scratch join: 1 on 1 (V dp-hamlet-84). This measure agrees exactly.

**NEXT: S-E-3-c.** The property is held at its floor by a page-clash-census row (or a walker on its fixed sample), recorded at this measure. It may only fall. It is built by the census's own door at the join.
