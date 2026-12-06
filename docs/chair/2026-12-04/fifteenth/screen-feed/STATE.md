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

## The chair's rulings of 2026-12-06 02:55 UTC ("A BUILT, B PINNED, NAME PER PLACE"): 2 rows ruled, one built here by the next seat, one pinned
- ROW A, this lane's: "the chronicle a map share publishes is read through the players' feed over the campaign's member
  records, as the player export's is; the owner's faces never read it". Built red first on the published snapshot as the
  gallery's pages print it; the block that maps a snapshot's chronicle through the leaf lives in ONE function that the
  export and the share both call (the export's bytes identical, by hash); the cure is at the caller, never inside
  `serializeWorldSnapshotPublic` (the owner's export reads that too). A share stored before the cure stays as stored:
  nothing in this lane rewrites it; stored rows on the hosted database are the owner's alone.
- ROW B: not the realm feed but the page's own chronicle, read through the page's own veil. Pinned in the census under
  its own reason, checked in code. Not cured in this lane; its debt belongs to the projection's cure.
- NAME PER PLACE, a correction of the whole-file arm's reading, not a loosening: H = the names of the things hidden on any
  member; S(i) = the exact names of the things member i's record at rest holds as SHOWN, read from structure (a house row,
  a power row), never from a free-text string and never from "the page prints it". In member i's own dossier a string
  holding a name of H that is in S(i) goes to a LISTED set, printed and pinned by names and count; a name of H not in S(i)
  is a fault. Everywhere else in the file any name of H is a fault. Mutant: the namesake stamped hidden on the member that
  shows it; the arm must red on it in that member's dossier. The arm stays RED on the house names, by name; counts before
  and after stated. No other matcher touched.
- The owner's-side mutant: shown; accepted.
- SCREEN-FEED 2 handed over at its context limit; a fresh seat, SCREEN-FEED 3, carries the next steps from this tip.

## Next steps, in order (SCREEN-FEED 3)
1. Row A: red first on the published snapshot as the gallery's pages print it; the cure in one shared function that the
   export and the share both call; its mutant; the owner's faces byte-identical (hash harness:
   `ownerFacesHash.harness.mjs` in this folder, run at cc0d8157 and at the tip).
2. The census `(f)` committed (`census-f.patch` in this folder, written before the rulings) with row A through the leaf and
   row B under its own reason, checked in code; count 12.
3. NAME PER PLACE in the whole-file arm, with its mutant and its pinned list.
4. Gates, each whole, one at a time, reds by name against cc0d8157: `tests/security`, `tests/lint`, the Letter's tests,
   the screen's tests.
5. `SCREEN-FEED BUILT <sha>` with the whole-file arm the only red, by name.

## Measured before the rulings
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
- NEXT: see "Next steps, in order (SCREEN-FEED 3)" above.
