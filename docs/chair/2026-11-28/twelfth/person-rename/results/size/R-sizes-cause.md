# K12-SIZE and K12-VITE: the person's rules lazy, and the five conditions (PERSON-RENAME 2, 14:45 UTC on 2026-11-30)

| first paint (entry closure, 8 files; tools/firstpaint.mjs = vendorPdfLazy's own reader) | raw | gzip -9 | Brotli q11 |
|---|---|---|---|
| eff69dc72 (124b's landing tip; src = the line 08bbea4e7's) | 1,211,785 | 386,830 | 324,619 |
| the merge 007f2c857 (before the split) | 1,213,458 (+1,673) | 387,576 (+746) | 325,419 (+800) |
| the split 15bf4757a WITHOUT the vite row | 1,213,741 (+1,956) | 387,771 (+941) | 325,393 (+774) |
| **the split WITH the row** | **1,212,677 (+892)** | **387,374 (+544)** | **325,026 (+407)** |

**Per chunk, with the row, against eff69dc72:**
- data +203: K12-S2's leaf exports (`personMention.js` prints through `qualifiedPossessiveOf`, `bareNameOf`, `laterMentionWords`, which `townRename.js` now reads);
- engine-core +5,653 and index -4,964: Rollup moves code between the two;
- the other five chunks are byte-equal.

**The five conditions (the twelfth chair's for 124b's row, 01:05 UTC; K12-VITE):**

1. **FIX-B2, counted.**
   - `personRename.js` has ONE static importer in src, `domain/factionRename.js`. The AI copy reaches it by a dynamic import (`store/aiSlice.js`).
   - With the row, both land in `coherence-lazy-*.js` (`graph-with-the-row.json`). Without it, personRename sits in eager `engine-core`.
   - No chunk gains a static import of the lazy `engine` chunk: its 48 static importers are the same set at eff69dc72, without the row and with it.
   - There are 614 chunks in each build. 468 re-hash between the two builds, and 486 against eff69dc72.
   - No importer lies outside personRename's chunk, so no manualChunks pin is needed.
2. **The row in the file's form.** It is appended on `factionRename.js`'s line of `FIRSTPAINT2_LAZY_DOMAIN`. The note at the file's foot gives why, the measure both ways, and `@guarded-by tests/build/engineChunkLazy.test.js` (and personRenameLazy, vendorPdfLazy).
3. **No cited address moves.** The repository cites `vite.config.js:<line>` at 23 lines (34 to 1138). The row edits line 452 in place, and the note is appended after the last line, so no line before the foot moves.
4. **The proof is the measure.**
   - The eager set with the row EQUALS eff69dc72's (`eager-*.txt`; without the row it holds one more member, `src/domain/personRename.js`).
   - The `data` chunk is byte-equal with and without the row. Its +203 against eff69dc72 is K12-S2's, named above.
   - tests/build (VERIFY_DIST=1) fails the same 13 by name as eff69dc72. engineChunkLazy (33 of 33), customContentCharsetLazy (9 of 9) and personRenameLazy (3 of 3) are among the passes.
   - The Brotli budget and the engine ceiling were red at eff69dc72 already. They are the line's.
5. **Its own commit:** the commit that adds this file.

**The figure against the chair's target:** +892 raw. That is inside the +1,000 signed at K12-SIZE, and 6 B over the +886 of K12-S1's tip.
