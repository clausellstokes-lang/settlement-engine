# The sizes against the landed line 08bbea4e7 (PERSON-RENAME 2, the builds done by 16:08 and 16:09 UTC, tests/build 16:09-16:13 UTC, 2026-11-30)

`npm run build` in a second worktree at 08bbea4e7 and here at c87f10359's tree (code = 635c34cd9: K12-S7 on the merge 6d02bfe99); `tools/firstpaint.mjs` (vendorPdfLazy's own reader) and `tools/graph.mjs`.

| first paint (the entry's static closure, 8 files) | raw | gzip -9 | Brotli q11 |
|---|---|---|---|
| 08bbea4e7 (the line; = eff69dc72's, byte for byte) | 1,211,785 | 386,830 | 324,619 |
| **the tip** | **1,212,677 (+892)** | **387,377 (+547)** | **324,892 (+273)** |

- Per chunk: data +203, engine-core +5,653, index -4,964; the other five byte-equal (as at the split: K12-S6 and K12-S7 live in the lazy `coherence-lazy` chunk).
- The emitted graph: 614 chunks on both; 486 re-hash; the lazy `engine` chunk's static importers 48 / 48, the same set; `personRename.js` lands in `coherence-lazy` only.
- FIX-B2: `FIX_B2_PINS` is 12, unchanged; no pin added or moved (the K12-VITE row is a `FIRSTPAINT2_LAZY_DOMAIN` row, not a pin).
- tests/build (VERIFY_DIST=1): 13 failed | 621 passed | 6 skipped; the 13 by name EQUAL eff69dc72's (`tests-build-reds-tip.txt` vs `../merge124b/tests-build-reds-eff69dc72.txt`), all the line's. engineChunkLazy 33 of 33, customContentCharsetLazy 9 of 9, personRenameLazy 3 of 3, vendorPdfLazy 51 of 55 (its 4 reds are the line's first-paint budgets and engine-size row, red at eff69dc72 already).
