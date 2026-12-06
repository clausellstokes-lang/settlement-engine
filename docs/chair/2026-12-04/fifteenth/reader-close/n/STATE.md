seat: READER CLOSE 17, a reader of the sixteenth chair (the chair: session_01ACmDYYQmmXkaPJsNmz7sMx)
branch: lane/reader-close-n-2026-12-06 (only files under this folder); started from the last reader's tip 901289d056.
Started 2026-12-06 23:22 UTC (`date -u`). The report is this seat's final message of its turn (the platform refuses a seat's
message to the chair; none was tried). Rule 13: this file says what the release guarantees and whether each guarantee stands;
the figures of a failure, the examples, the names of what breaks and how are in the final message only. My tools stay in
scratch.

READ: R18, unit 6 of the figures: `lane/figures-2026-12-05` at f1c9f785c9 (its last code commit 06a5cd51b5; the unit's
parent a4db7ce592), in detached worktrees outside the tree.

## STATUS: PAUSED at 2026-12-06 23:38 UTC by the owner's order, relayed by the chair (weekly usage at 95%). R18 NOT RULED; no word given.
No run is in flight (none was killed: the last three had ended, each EXIT 0). Nothing here is a finding.

## Done (CONFIRMED: executed in this seat)
- Read whole: CLAUDE.md, `docs/OPERATING_STANDARD.md`, COMMON-FOURTEENTH (on `lane/chair-2026-11-08`); on the lane at f1c9f785c9:
  the STATE sections of FIGURES 6, 7 and 8, and `src/domain/display/printedFigures.js`. FIGURES 5's parts 6a-6d read for the
  parent's measures. The faces reader, the kind writer and the three road entry points read by excerpt only (nothing ruled on them).
- Set-up: three detached worktrees in scratch at ca2c0be11 (da3bc76e0^, before the number rule), a4db7ce592 (the unit's parent)
  and f1c9f785c9 (the unit's tip); `npm ci` once (package.json and package-lock.json are byte-identical at the three, so one
  node_modules is linked into the other two). Between the three trees `src/` differs in `src/domain/display/printedFigures.js` alone.
- My records (seeds `r18-*`, made once at f1c9f785c9; the same JSON fed to each tree): 159 records. 51 births (village, town
  and city under each of the faces table's 11 stresses, forced; six sizes infiltrated; the four family dials at three sizes);
  84 records a DM has edited (every power but the ruler renamed as the store renames; a power added, given a share and renamed,
  and the ruler renamed); 12 campaign members (four campaigns of three, six months, the criminal dial high, a faces stress on one
  member) and the same 12 renamed.
- The function-level road measurement ran on all three trees (each EXIT 0, about six minutes): every players' road of the lane's
  own pin's list (at rest, stamped and unstamped; the opted-in full share; an unmarked share; each single reveal; the veiled
  projection) and the owner's record; per power row the faces row and the leaderless line; per row the keys, the numbers, the
  shares and the identifier; and a variant with keys planted on every row. ITS OUTPUT IS NOT READ: nothing is ruled from it.

## Proven: no guarantee is ruled yet.
| guarantee | state |
|---|---|
| 1. the number rule moves no face it should not (full share, veiled projection; births, DM edits, campaigns; three trees) | measured, not read |
| 2. a players' row carries only the rule's keys; no number but the share; shares whole, summing to 100 | measured, not read |
| 3. the identifier only where its rule allows it | measured, not read |
| 4. nothing else printed moves (every tab, the three roads; the PDF on a sample) | not started |
| 5. the walkers at full strength (a plant of each fault) | not started |
| the chair's question sent by message | not started |

## Left, and how to resume (in this order)
Scratch (this container only): `S=/tmp/claude-0/s/324569194238/scratchpad`; worktrees `$S/wt-pre`, `$S/wt-a4db`, `$S/wt-f1c9`;
the tool `$S/tools/r18.test.jsx` (copied to `tests/__r18/` in each worktree); records `$S/out/recs.json.gz`; outputs
`$S/out/meas-{pre,a4db,f1c9}.json.gz` (keys: faces, viol, ex, kindKeys, threw, n).
1. Read the three outputs with one node script: compare each power row's faces row and leaderless line across the trees, road by
   road; read the counts for guarantees 2 and 3 (and the planted variant). Rule guarantees 1-3.
2. Guarantee 4: add a pages mode to the tool (the figures `harness/`'s 19 tabs, every fold open), roads at rest stamped and
   unstamped, the full share, an unmarked share and the owner's player-view preview; run each tree at four shards in the
   background (`R18_MODE=pages`), then diff by page. The PDF: `generateSettlementPDF` on a sample at a4db7ce592 and f1c9f785c9
   (the pattern of READER CLOSE 7's `d/tools/pdf.test.jsx.txt`), `pdftotext`, compare.
3. Guarantee 5: plant and restore (sha256 equal) the fault each walker guards; run its arm through `sh scripts/gate-tail.sh`.
4. The chair's question (by message; its content stays out of this file): test it in a fourth scratch worktree; measure what it moves and what it costs.
If the container is gone: `git worktree add --detach <dir> <sha>` for each of the three, `npm ci` once, and rebuild the records
and the road list from the lane's own pin `tests/security/playersRowsCarryOnlyPrintedShare.test.js :: runRoads` and its DM-edit
arm (the same recipe), and the figures `harness/`.
