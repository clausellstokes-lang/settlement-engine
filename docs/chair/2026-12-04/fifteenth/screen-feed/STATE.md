# SCREEN-FEED state (SCREEN-FEED 2, seated by the sixteenth chair)

Branch `lane/screen-feed-2026-12-05`. Started at d138b6bcf615 (cut from cc0d8157). Every hour below is from `date -u`.
The guarantee: every feed a players' audience reads is read as a file made for players reads it, through
`src/domain/display/playersFeedAtRest.js` over the campaign's member records; the owner's faces never read it.

## Step 0 (2026-12-05 23:58 UTC): CONFIRMED as handed over
The screen test green 4 of 4 on the WIP tree; `tests/security/playerExportFeedAtRest.test.js` red 3 of 3.

## Built
1. THE EXPORT CURE (`src/lib/worldExport.js :: buildWorldExport`), the 'player' variant only: each chronicle slot's
   headlines of the realm snapshot go through the leaf over the member records. The owner's export does not read the leaf.
   - The export test's real-campaign arm planted every hidden name on ONE tick; the snapshot keeps at most twelve lines a
     tick, so the owner's side lost names (`missing`, not a players' fault). The plant now puts each name on its own tick
     after the campaign's. No matcher touched.
   - Byte-equality, CONFIRMED (executed, sha256 at cc0d8157 and at this tree, identical): the owner's export, the DM
     letter (with and without member records handed in) and the owner's book, on one campaign of five births at ticks
     0, 4 and 8 (91 feed entries at the end). Hash harness in scratch, not committed.
   - Export test: arms 1 and 3 green; arm 2 (real campaigns) red on `found` with 0 hits in the realm snapshot. A finding
     on content outside the feed was sent to the chair by message; ruling awaited on the arm's scope.
2. THE ABSOLUTE ASSERTION (`tests/security/playerFilesAtRest.test.js`, "absolute: …"): read off the owner's record,
   no house the page at rest withholds (by exact name) and no power stamped hidden (by real name) in the Player Book,
   the player export, the screen's player face or the player-safe brief; the owner's export holds each. The fixed set
   plus one infiltrated birth (pf-crim-53). CONFIRMED green; a mutant (the export's dossier by the owner's projection
   instead of the record at rest) reds it.

## Open, in order
- THE FEED CENSUS with its count pin: measured (12 rows over the players' surfaces). Two rows are not through the leaf;
  both sent to the chair by message with executed plants; rulings awaited. Not yet written as a test.
- The snapshot by plant (the export test, arm 2: ruling awaited).
- The mutant (the leaf removed from the Letter reds the screen test) and the sweep plant after #144 in
  `scripts/mutation-sweep.sh`, with manifest lines for both new test files.
- Bytes (the chunk carrying the screen, raw and gzip; first paint).
- Gates, each whole, one at a time, reds by name against cc0d8157: `tests/security`, `tests/lint`, the screen's ui
  tests, the Letter's tests.
