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
   - Export test, the chair's ruling of 2026-12-06 ("WHOLE ARM STANDS"): the whole-file arm (real campaigns, "no
     hidden house by its exact name and no hidden power by its real name in the player export") stays exactly as written
     and RED: 15 names / 39 strings, members a, b, c, e, 4 campaigns, 0 of them in the realm snapshot. Owed by the
     projection's cure, not by this lane. A second shape in it (a hidden power's name that is another member's shown
     power, 1 name in 2 campaigns) was measured against the page and a proposal sent; ruling awaited.
   - A second arm beside it, read in the realm snapshot alone ("the player export's realm snapshot names no hidden
     house and no hidden power; the owner's names each"): GREEN; with the export's call to the players' feed removed it
     reds on every hidden name of all 4 campaigns. CONFIRMED.
   - The re-plant went in with the cure (b34e733), not in its own commit; told to the chair. The owner's-side mutant:
     first refused by this session's permission check (its restore used a command this repository forbids); on the
     chair's word (2026-12-06) shown with the restore by copy-back from a scratch copy. The snapshot keeps every line of
     a tick but its first: both real-campaign arms red on `missing` (50 names), restored byte-identically. CONFIRMED.
2. THE ABSOLUTE ASSERTION (`tests/security/playerFilesAtRest.test.js`, "absolute: …"): read off the owner's record,
   no house the page at rest withholds (by exact name) and no power stamped hidden (by real name) in the Player Book,
   the player export, the screen's player face or the player-safe brief; the owner's export holds each. The fixed set
   plus one infiltrated birth (pf-crim-53). CONFIRMED green; a mutant (the export's dossier by the owner's projection
   instead of the record at rest) reds it.

3. THE MUTANTS AND THE SWEEP PLANTS (`scripts/mutation-sweep.sh` #145, #146; manifest lines for both new test files):
   #145 drops the Letter's call to the players' feed: the screen test reds 3 of 4 (clean 4 passed, title_matches=1,
   restored 4 passed). #146 drops the export's: the realm-snapshot arm reds (clean 1 passed, title_matches=1); the check
   names that arm alone, because the whole-file arm is red by ruling. CONFIRMED by hand-runs, restored by copy-back from
   a scratch copy; the sweep itself not run. `tests/lint/mutationCoverageManifest.test.js`: red on TOTALITY by five
   files outside this lane, the same five at cc0d8157; the two new files are covered.

## Open, in order
- THE FEED CENSUS with its count pin: written beside `(d)` as `(f)` in `tests/security/playerFilesAtRest.test.js`, NOT
  committed (its patch, saved: `census-f.patch` in this folder; on the chair's word it stays uncommitted until ruled): 12 rows over the players' surfaces; 3 through the leaf, 7 that read no feed text a players' audience sees
  (each with its reason checked in code), 2 not through the leaf, sent to the chair with executed plants, rulings awaited.
- BYTES, MEASURED (2026-12-06 00:3x UTC; `vite build` at cc0d8157 and at this tree into scratch; gzip by node's
  zlib default), raw/gzip, cc0d8157 -> here. No stored budget reads any of these figures (the repository's size
  baseline counts lines, kept by the lint gate); none refreshed.
  | chunk | cc0d8157 | here |
  |---|---|---|
  | DmScreen (carries the screen) | 30007/10535 | 30708/10679 |
  | ChroniclersLetterPanel | 12243/4821 | 12678/4980 |
  | playersFeedAtRest (new shared chunk, split out of the Player Book's) | - | 1356/746 |
  | generateWorldBook | 16764/7058 | 15610/6533 |
  | first paint (index.html's 9 files) | 1236272/394509 | 1236405/394596 |
  First paint moves +133/+87 in the entry only: the preload map names the new shared chunk; no code of the leaf is
  in first paint. Eight other lazy chunks move by under 600 raw each (import maps and hashes).
- GATES, RUN (2026-12-06, each whole, one at a time, through `sh scripts/gate-tail.sh`; the tree carried the
  uncommitted census `(f)`), reds by name against cc0d8157:
  | gate | cc0d8157 | here |
  |---|---|---|
  | `tests/security` | 2345 passed, 0 red | 2353 passed, 2 red: the export test's whole-file arm (red by the chair's ruling, owed by the projection's cure) and the census `(f)` (2 rows awaiting rulings) |
  | `tests/lint` | 35 red | the same 35 by name; none of their messages names a file of this lane |
  | the screen's ui tests (`tests/ui/dmScreenWizardNewsPrivacy.test.jsx`, `tests/ui/oracleRemoved.test.jsx`) | 3 passed | 3 passed |
  | the Letter's tests (`tests/domain/chroniclersLetter.test.js`, `tests/property/chroniclersLetterGolden.test.js`, `tests/components/chroniclersLetterSpanWords.test.jsx`, `tests/simulation/narrativeParity.test.js`) | 35 passed | 35 passed |
- ROUTE (the chair, 2026-12-06): reports are this session's final output; public facts go here.
- NEXT: the census, on the chair's rulings for its two rows; the ruling on the whole-file arm's shared-name shape; then
  `SCREEN-FEED BUILT <sha>` with the whole-file arm the only red, by name.
