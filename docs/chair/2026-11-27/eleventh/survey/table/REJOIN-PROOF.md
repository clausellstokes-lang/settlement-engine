# THE SURVEY'S RE-JOIN ONTO THE LINE AT 8b450f0a5 (POINT 124c): ITS PROOFS (SURVEY-TABLE, 2026-11-30)

The twelfth chair's word of 02:24 UTC: re-join ONCE. Every figure here is CONFIRMED by execution.

**The merge (8253c6264).** A plain merge of `lane/join-2026-11-14` at 8b450f0a5 into the join at df4a0d3b9. There are three conflicts,
all of them registers, and each is re-taken by its own door. Every figure is the sum of the two sides, and no shrink-only register is
raised.

| register | the line's move | the join's move | on the re-join, by its door |
|---|---|---|---|
| wiring census | producerIndexFiles +2, three stamps | 1,480 | 1,482 and the line's stamps; 861 pools, 169 relation rows (8253c6264) |
| observed-shape | 2206 → 2208 (+2) | 2206 → 2197 (−9) | **2199** = 2206 + 2 − 9, `--write` under the line's detector; the bank is 85 reads across 58 addresses; the plain check is exit 0 (a79c25783) |
| lighting census | files +7, credited +7, titles +50, suiteTitles +29 | files 3862, parked 512, credited 3350, titles 32307, suiteTitles 8991 | files **3869**, parked 512, credited **3357**, titles **32357**, suiteTitles **9020**; walker 34/34 (0b087188f) |

ruinFilterRoster auto-merged: the line's `normalizeSettlement.js` → `settlementId.js` row, with the count pin unmoved. Every generator
re-ran with no diff.

## The proofs

- **`tests/lint`, each file alone (02:30 to 02:49 UTC):** 236 files, 3 red. All three are red on 8b450f0a5 too, and they are the same
  failing tests:
  - `proseComposed` (the shipped corpus reading);
  - `proseCorpusBytes` (RAW exact and the gzip band);
  - `siteCoherenceRatchet` (C1).
- **The store walker:** `tests/store/operationRegistry.walker.test.js`, 24 of 24.
- **The nine files of the 19, each alone:** all green (64, 51, 137, 73, 25, 9, 39, 2, 16).
- **`tests/build` under `VERIFY_DIST=1`, on a fresh dist of each tree:** each has 13 red and 609 passed, the same 13 on both.

## The survey's sizes against the owner's signature (chair ae335d482)

**THE SIZES, the new line 8b450f0a5 against the re-join:**

| figure | the line | the re-join | delta | signed |
|---|---|---|---|---|
| first-paint static closure, raw | 1,205,148 B | 1,205,770 B | +622 | +628 (held) |
| first-paint gzip | 384,604 B | 384,763 B | **+159** | +148: **GROWS by 11** |
| first-paint Brotli | 323,001 B | 322,918 B | **−83** | −104: **GROWS by 21** |
| proseCorpusBytes, raw | | | +4,173 | +4,173 (held; the line moved no leaf) |
| composeStateProse variants | | 3,192 | | 3,192 (held) |
| engine chunk (not signed) | 937,184 B | 937,894 B | +710 | (+710 at the first join) |
| generation worker (not signed) | 2,744,285 B | 2,746,240 B | +1,955 | (+1,955 at the first join) |

**Named for the owner.** The first-paint gzip and Brotli deltas grow against the signature, by 11 B and 21 B. The survey's own bytes
did not move between the two joins: no leaf and no first-paint source of the survey's changed. So this is how the same added bytes
compress beside the line's 124c changes. That is PLAUSIBLE, not measured file by file.
