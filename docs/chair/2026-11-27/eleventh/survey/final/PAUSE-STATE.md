# SURVEY-FINAL — RESUME STATE (written 2026-11-29 05:41 UTC (`date -u`) by the resumed seat, at the owner's request via the chair)

A FRESH SEAT RESUMES FROM THIS BRANCH ALONE. Branch `lane/survey-final-wip-2026-11-28`. The chair: session_01ACmDYYKmPYRrgSezWjBisz
(the twelfth). Read first, on the chair's record (`git fetch origin lane/chair-2026-11-08`; `git worktree add --detach ../chair
FETCH_HEAD`): `docs/chair/2026-11-27/eleventh/prompts/START-SURVEY-COMMON.txt` and `START-SURVEY-FINAL.txt` (with the twelfth
chair's changes: the chair's session id; setup `npm ci`, `npx husky`, `git fetch --unshallow origin <branch> lane/join-2026-11-14
lane/chair-2026-11-08`, and `git fetch origin review-fixes-2026-07-08:review-fixes-2026-07-08` (ledgerCitationIntegrity needs
it)), then `docs/chair/2026-11-27/eleventh/survey/RULINGS-SURVEY-BRANCHES.md` from "## THE TWELFTH CHAIR" on.

## STANDING RULES IN FORCE (the chair's messages tonight)
- No pull request; no force-push; never `--no-verify`; never master; NO BIRTH MAY MOVE; red first, every unit its own commit.
- BEFORE EVERY PUSH: `git fetch origin <branch>` and `git rev-list --count FETCH_HEAD..HEAD`; push only when above 0 (an empty push
  runs the WHOLE check, about an hour). Never stop a hook (a permission refusal stands; the chair recorded a pkill).
- Do NOT end a turn while a run is in flight; wait in pieces under ten minutes and read `ReadNotifications` about every 15 minutes.
- One heavy run at a time (`nice -n 10`); a gate is never read through a pipe (`sh scripts/gate-tail.sh <cmd>`).
- Messages to the chair: `mcp__claude-code-remote__send_message`, at most 300 words, the hour from `date -u` just before sending.

## BUILT AND PUSHED SINCE THE RESUME (each red first; `git log d543e078d..`), the tip 6a50fe8c3
| unit | sha | the ruling |
|---|---|---|
| S-D-Y1-d: a reader's Very Safe line reads the public wave | 3e182ebc9 | 20:06 UTC |
| S-E census on 1,800 (records 0), `S-E-CENSUS.md` | 2ae9a4c53 | — |
| S-E-4-c: playerView only on a public mount (S-E-4-b WITHDRAWN) | b4d31fc43 | 23:15 |
| S-E-3-a: the crisis hook through a print-only set | 7cef7df5d | 00:08 |
| S-D-Y1-e: the stamp's `ownWords` (17 + 2 edited fields to 0) | 6a62f9f4f | 00:03 (amended) |
| S-D-Y2-b with Y2-c (1): Very Safe #1-#4 `no crime wave`, #4 `no organised crime`, vid 8 | 034b34f99 | 23:15, 00:03, 00:36, 01:44 |
| `Y2-c-STAMP-CLASS.md` (the share lane's start) | b3e4136d4 | 00:36 |
| S-E-1-b with the Y1-e default (fails closed; F5-b; houseDescReader ARM 3) | 9ba05e9cb | 00:40, 01:40 |
| finalRecordCensus explicit timeouts | eadebcbe2 | — |
| printRecordOf ARM 3 (the five callers) | b87b4bb1c | 03:14 (finding 2) |
| the sweep's three reds of this lane | afecc85ea | — |
| samenessHideable RULE 1 drops `crime wave` (proof: 241 towns, 921 houses, 1,403 asks, 0 changed; bank 251 -> 247) | 7a4087fc6 | 03:58 |
| finding 8: dead SHARE_SAFE_SIBLINGS | 38cfacf22 | 03:14 |
| the dead reader's-compose arm | 4c07a30f6 | 04:03 |
| ARM 4: the crisis hook read only by its reader | 67db607a9 | 04:21 |
| S-D-Y2-d: the calm pool (six lines `no crime wave`, C8 the chair's; 39 towns, 0 empty) | 41473b219 | 04:03, 04:39 |
| stablePickIds banks C8 by its door | 20f1a5862 | — |
| ARM 3b x2: each caller's audience pinned by value | 03ea8cd4f | 04:43 |
| S-D-CENSUS.md corrected (finding 7), the calm row, harnesses | 6a50fe8c3 | 03:14 |

## IN FLIGHT AT THIS WRITING (nothing uncommitted)
- THE RE-SWEEP of every tests/lint walker alone on 6a50fe8c3 (`tools/sweep.sh.txt`: `sh sweep.sh <tree> <outdir>`; one line per file
  in `<outdir>/results.tsv`). The first sweep (eadebcbe2) gave 12 red: 8 the line's/the join's (proseComposed, proseCorpusBytes,
  siteCoherenceRatchet, proseWiringCensus, sovereigntyLightingContract, writerReach, observedShapeReaders, wiringCensusDeclared)
  and 4 of this lane, cured (ledgerCitationIntegrity: fetch the ledger branch; mutationCoverageManifest; negativeAssertionAnchor;
  samenessHideable). Expect the 8 only; any other red is this lane's until it is run red on the line (`lane/join-2026-11-14` at
  14f4acfd7) and on 07b024fd8.

## OWED, IN ORDER
1. Finish the re-sweep; run `node scripts/check-observed-shape-readers.mjs` (the chair: before the TIP; the lane hook does not).
2. RECORDS MOVED on 1,800 at the tip: `tools/harness-hash.jsx.txt` (births only, sha256 of the born record), compared against the S-E
   census's 07b024fd8 hashes (`recordHash` in its base rows; re-run `tools/harness-se.jsx.txt` on 07b024fd8 if the scratch is gone).
3. ONE "TIP?" to the chair, first line `SURVEY-FINAL TIP? <sha>` from `git log`, with: every unit's count (above and in each commit
   message); Y1-e's no-audience default (fails closed); Y2-c (2) named for the share lane; safetyReaderBytes (tests/ui, a register
   with its own door) red on the line 14f4acfd7 and 07b024fd8 with 3,139, the tip 3,137: the base's; writerReach's four assertions
   (red on the clean tip and the line: the join's register); the census's DS-DEF-3 #3 undercount (true V 13, census 3); the variant
   count 3,184 (the join's 3,192 with TABLE's 8, PLAUSIBLE); finding 10 named (`economicViability.summary`, editable, prints nowhere).

## THE HARNESSES (all as `.txt` under `tools/`; copy to a scratch dir, drop `.txt`)
- Bundle: `node build2.mjs <tree> <out-bundle.mjs> <harness.jsx>` (esbuild, the tree's node_modules); run: `node
  --max-old-space-size=3072 boot.mjs <tree> <bundle> <plan.json> <out.jsonl> <from> <to> noshare` in chunks of 300 (jsdom).
  Plans: `plan-C.json.txt`, `plan-V.json.txt` (900 each). Run scripts: `run-se.sh.txt`, `run-se3a.sh.txt`, `run-rd.sh.txt` (edit `S=`).
- harness-se (the S-E census + stamp lines), harness-se3a (crisis hooks), harness-rd (calm, PDF, safety, the said-once trim),
  harness-pdf (the PDF chapter's S4/C3), harness-wave (the RULE 1 proof), harness-hash (records).
- Worktrees used: `../sdbase` at 07b024fd8, `../line14f` at 14f4acfd7, `../tipclean` (any clean tip); each `ln -s` node_modules.
