# CULTURES MEASURE 2: STATE

- **Seat:** CULTURES MEASURE 2, a reader seat of the nineteenth chair (the chair is session_01FbPLbd8Yzbwhf42pzargjB). It
  changes no source and no test. It writes only under `docs/chair/2026-12-13/nineteenth/cultures-measure-2/`.
- **Branch:** `lane/cultures-measure-2-2026-12-13`, made at `5dc6b60bee462a0592afb2dd6589decaee9dc8a9` (the tip of
  `lane/asian-measure-2026-12-13`, read by name at 04:22 UTC on 2026-12-13, equal letter for letter to the seating
  message); absent on the remote at seating. Pushed only by `git push origin
  HEAD:refs/heads/lane/cultures-measure-2-2026-12-13`, from the repository's own checkout. No pull request.
- **Read by name at seating (04:22 UTC):** the record `lane/chair-2026-11-08` at
  `8c41b5023c2b0602553627216b3d6336b0f3df1f`; the staple's lane `lane/staple-build-2026-12-12` at
  `aafac7e6ac67aa9fa16f80c1ffb759509a377646` (its reader read by `git show` at that tip, never merged; the lane had
  moved on to `5292aa5f0f` when this seat fetched it by name at 04:27 UTC, and this measure reads the seating tip as
  the seating message names).
- **Read first:** COMMON-NINETEENTH whole; `prompts/START-CULTURES-MEASURE-2.txt` whole; ASIAN MEASURE 1's REPORT and
  STATE whole; on the record N-1 (point 3), N-8 (whole), N-9; of the eighteenth chair's file E-146, E-150, E-157;
  ASIAN MEASURE 1's start file (its questions (1) and (2) bind this seat with the key changed) and the first measure's
  start file (its HOW YOU WORK binds this seat).
- **This base and ASIAN MEASURE 1's base `201d400cd7` differ in docs alone** (`git diff --name-only`, nothing outside
  `docs/`), so a birth here is the birth there.
- **Written:** 04:30 UTC on 2026-12-13 (begun); 04:41 UTC (the Mesoamerican-inspired culture closed); 04:50 UTC (the Steppe-inspired culture closed).

## THE MEASURE'S SHAPE

| culture, in order | births | tools |
|---|---|---|
| mesoamerican (in no measure before) | banked 55 and fresh 66 (`me1r-<size>-<terrain>`, `me1s-<crisis>-<size>`) | `cm-plan.mjs`; `sab-render.mjs` (the build's, which hands the print the print's record); `sa-parity.mjs`, `sa-bias-reach.mjs`; `am-leaks.mjs`, `am-church-left.mjs` (ASIAN MEASURE 1's); `cm-naming.mjs`, `cm-promises.mjs`, `cm-food-words.mjs`, `cm-staple.mjs` (this seat's) |
| steppe (its food and staple stand from ASIAN MEASURE 1) | banked 82 and fresh 66 (`st1r-` as ASIAN MEASURE 1's, `st1s-` added) | the same |
| arabic (its food and staple stand from ASIAN MEASURE 1) | banked 60 and fresh 66 (`ar1r-` as ASIAN MEASURE 1's, `ar1s-` added) | the same |

## PROGRESS

| step | state |
|---|---|
| scan of the banked 720 | done 04:25 UTC (mesoamerican 55, steppe 82, arabic 60), exit 0 |
| render of the 395 at this base | done 04:31 UTC, 395 of 395, worker exits 0,0,0,0 |
| parity and keyword reach (`sa-parity.mjs`, `sa-bias-reach.mjs`) | run 04:31 UTC, exit 0 |
| push 1 `5080cc4992` (STATE begun, tools) | landed 04:34 UTC, hook exit 0 (ratchet 167, strict 1113, lint 0 errors); the remote equal to the head |
| mesoamerican readers | run 04:32 to 04:37 UTC, every exit 0: `am-leaks.mjs` (all and `--prefix=r2`), `am-church-left.mjs`, `cm-leaks-extra.mjs`, `cm-promises.mjs`, `cm-food-words.mjs`, `cm-naming.mjs` (121 births), `cm-staple.mjs` (121 births) |
| mesoamerican (1) to (5) | CLOSED in `REPORT.md` (its rows of the one table, its section, the proposal's C-1 to C-9), 04:41 UTC |
| push 2 `c3a2e002a5` (the Mesoamerican close) | landed 04:44 UTC, hook exit 0; the remote equal to the head; the chair told at 04:44 UTC (a message that asks nothing) |
| the record read at `1d91bae553` (04:42 UTC) | N-10 names this seat only to record its seating (04:21 UTC); nothing rules on its work |
| steppe readers | run 04:42 to 04:47 UTC, every exit 0: `am-leaks.mjs` (`--families=church,estate,title,dairy,name`, all and banked), `am-church-left.mjs`, `cm-leaks-extra.mjs` (faith, modern: 0), `cm-naming.mjs` (148 births), `cm-promises.mjs` |
| steppe (1), (2), (4), (5) | CLOSED in `REPORT.md`, 04:50 UTC (its food and staple stand from ASIAN MEASURE 1) |
| arabic | open |

## FOR THE OWNER'S SIGNING

Nothing: a reader signs nothing and moves no figure.

## FINDINGS SENT BY MESSAGE ONLY

None.

## RESUME PLAN

From the repository root on this branch: `npm ci`; read COMMON-NINETEENTH and the start file on the record (`git fetch
origin lane/chair-2026-11-08`, then `git show FETCH_HEAD:<path>`), then the record's entries newer than N-9 that name
this seat. Scratch stands outside the repository (`<s>` below). Then:
1. `node docs/chair/2026-12-11/eighteenth/south-asian-measure/tools/sa-corpus-scan.mjs <s>/r2-scan.json` (two minutes);
2. `node docs/chair/2026-12-13/nineteenth/cultures-measure-2/tools/cm-plan.mjs <s>/r2-scan.json <s>/render-plan.json <s>/staple-plan.json`
   (395 and 121 rows);
3. `node docs/chair/2026-12-11/eighteenth/south-asian-build/tools/sab-render.mjs <s>/render-plan.json <s>/render-tip 4`
   (about six minutes, in the background, its exit code appended to its log);
4. the culture in hand: the readers named in REPORT.md's appendix, each over `<s>/render-tip`.
