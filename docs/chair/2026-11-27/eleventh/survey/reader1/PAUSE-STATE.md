# READER SURVEY-1B — PAUSE STATE (written 20:25 UTC on 2026-11-28, `date -u`; the owner's word to pause, via the chair at 20:22 UTC)

The survey's first-half read is DONE and RULED: `SECOND-READER-SURVEY-1.txt` (c441ef320), ruled by the chair at 21ace7f8b
(`survey/RULINGS-SURVEY-BRANCHES.md`, "19:55 UTC"). This file is the state of the NEXT read, S-D as a delta, which was in progress
when the pause came. Detail and every figure: `reader-notes-1b.md` (the sections after "THE S-D DELTA READ").

## THE FIXED HASHES (read by these, ignore later commits)
- FINAL's S-D: base **07b024fd8**, which is 56dafd580 plus two commits (tests and the manifest only). Tip **dd944d83b**: 11 commits,
  23 files (F1, F2, F3, Y2, Y1, Y1-b).
- TABLE's S-D: base **110c28820**, tip **436129b01**: 9 commits. These are f497ce65d (the merge fix of 122/123), U1 7cf78d72f,
  deee9ed80 (the census register re-taken by its door, prosperity 29 to 0), f48d6ed9b (the econTab test fix), U2 4ff4979d7 (with
  WEALTHY v4 and v5), 2e66405c7, U3 8c92dc617, 191b5078a, and S-E-6 436129b01.
- THE SCRATCH JOIN THE CHAIR NAMED: TABLE 436129b01 with FINAL dd944d83b, made by `git merge --no-commit --no-ff dd944d83b` on a
  detached worktree at 436129b01. "Automatic merge went well": 84 files staged, `defense.generated.js` and
  `RECEIPT_POOLS_DOSSIER_STATE.md` auto-merged, NOTHING resolved by hand. A second join (41d8aa4f0 + dd944d83b) merged the same way.

## THE PLAN, AND WHAT IS DONE
| step | state |
|---|---|
| FINAL's S-D renders, all surfaces: base C, tip C, base V, tip V (the tip's stale page read off the base's stamp) | base C DONE (20:19; its 900 records equal 56dafd580's births 900 of 900). Tip C STOPPED at 89 of 900 for the pause. Base V and tip V NOT RUN. |
| Lines by unit on every surface; lines no unit explains 0; check S-D-CENSUS.md's figures and its claim that the PDF and Foundry print none of these lines | NOT RUN. The explainer is written (method below). |
| The veil by plants, on Y1-b's reader sentence | DONE in part, and it gave a finding that is now RULED. A tension card has no whole address (X-21b): in 122 of 122 V wave towns the wave stands on the projection with every History address hidden. Sent 20:07; ruled S-D-Y1-d. The per-town walk with the wave and the house hidden (`an-sdveil`) is NOT RUN. |
| TABLE's S-D: renders of the join, read against FINAL's tip (the difference is TABLE's alone) | NOT RUN. The join is made and bundled. |
| Records 0 on TABLE's S-D | NOT CHECKED. To check first: U1 changes the GENERATOR (`safetyProfile.js` SAFETY_LINE_SIBLINGS: the purse lines now on `nothing laid by` / `deep reserves`; `assembleSettlement.js` passes `survivalBand` to `keptGuardLine`). The stored guard line can move unless every town's band and rung resolve alike. |
| The census by its door on the join (the chair: "the one to read") | NOT RUN. Expect, against TABLE's register at 436129b01: presence 1 to 0 and guild 3 to 1 (FINAL's S-A, as at my first merge: V dp-metropolis-136; C dp-hamlet-26 and V dp-hamlet-106), prosperity 0 (deee9ed80), plus whatever S-D moves. |
| Mutants: FINAL's S-D (10) and TABLE's S-D (8), the named tests | DEFINED, NOT RUN (list below). |
| The chair's S-D rulings (13:45, 15:45, 15:50, 18:55, 19:03) | READ. S-D-Y1's floor premise was wrong for the wave (ruled S-D-Y1-d). The rest is to be judged with the renders. |

## THE EXACT COMMANDS (every path under `/home/user/rs` is this session's scratchpad: LOST at the pause)
- RENDER, per tree and corpus: `node /home/user/rs/tools/runR.mjs --tree=<tree> --bundle=<bundle.mjs> --plan=/home/user/rs/plan-<C|V>.json
  --out=<dir> --base-rec=<base rec.jsonl | -> --workers=4 --chunk=60`. The bundle is `node tools/buildR.mjs <tree> <out.mjs>` (esbuild of
  `tools/hR.jsx` against the tree: owner tabs through the tree's own OutputContainer, a fresh share, the PDF's chapters from
  generateSettlementPDF with no Worker, Foundry via buildZip, Tonight, Session; react-pdf mocked to host elements; jsdom boot
  `tools/bootR.mjs`). About 22 to 30 minutes a corpus on 4 workers.
  The stopped run, verbatim: `node /home/user/rs/tools/runR.mjs --tree=/home/user/rs-sdB --bundle=/home/user/rs/bundle-sdB.mjs
  --plan=/home/user/rs/plan-C.json --out=/home/user/rs/out/sdB-C --base-rec=/home/user/rs/out/sdA-C.rec.jsonl --workers=4 --chunk=60`.
- CENSUS, the tree's own door, read-only: `cd <tree> && node scripts/page-clash-census.mjs --workers=4 --out=<dir>`. About 26 minutes
  for the 1,800. Compare its `counts.json` with `scripts/.page-clash-census.json` row by row and town by town.
- MUTANTS: one edit of one cure in a scratch copy, then `npx vitest run --reporter=json --outputFile=<f> <named files>`, the file
  restored after; NEW REDS = failures not in the baseline. (My log truncation slip: a chain's redirect must not write the log the
  script reads to skip.)
- GATES, by name only, through `sh scripts/gate-tail.sh <command>`.

## THE SCRATCH TREES (git worktrees of this container's checkout, detached; LOST at the pause)
`rs-sdA` 07b024fd8, `rs-sdB` dd944d83b, `rs-join2` 436129b01 + dd944d83b (staged, uncommitted), `rs-joinSD` 41d8aa4f0 + dd944d83b,
`rs-merge2` 41d8aa4f0 + 56dafd580, `rs-mutSD` dd944d83b, `rs-mutTD` 436129b01, and the first read's trees. Every one has `node_modules`
linked to the checkout's (the package files are equal on every tip).

## THE MUTANTS DEFINED (one edit each; a new reader re-makes them)
- FINAL S-D, at dd944d83b:
  - F1: `EconomicsTab.jsx :: storesHeld` returns true.
  - F2: `foodCulture.js` S4 loses `stores: ≥ 3`.
  - F3: DS-WAR-2's granary line loses `stores: < 3`.
  - Y2a: `recentChanges.js` calm C3 loses `excludes: crime wave`.
  - Y2b: DS-DEF-3 "Visitors feel safe" loses `no crime wave`.
  - Y2c: DS-DEF-3 "record of crimes" loses `no crime wave`.
  - Y1: `verySafeLineShown` returns the line unchanged.
  - Y1-b: the reader's branch removed, so the reader reads the owner's facts.
  - Y1-c: `DefenseTab` tells every page `owner`.
  - Y1-d: no audience fails OPEN.
  - Named tests: `economicsFood*.test.jsx` (6); the 9 files that name `foodCulture`; `warGranaryLighter` and the other DS-WAR-2 files; the recent-changes files; the 20 DS-DEF-3 files; the 8 safety files (`verySafeLineFloor`, `safetyMount`, `safetyShown`, `bar5SafetyLawBand`, `bar6CrimeOneReading`, `bar7OrderUnderTheLaw`, `tailDefeconSafetyLines`, `ruinFilterRoster.walker`).
- TABLE S-D, at 436129b01:
  - U2a: PROSPEROUS v3 loses `no place debt`.
  - U2b: WEALTHY v1 loses `no place debt`.
  - U2c: C1 v2 loses `no place debt`.
  - U2d: WEALTHY v5 loses `place debt`.
  - U2e: WEALTHY v4 loses `nothing laid by`.
  - U3: STRUGGLING v5 goes back to `colour`.
  - U1a: `keptGuardLine` resolved without the band.
  - U1b: `deepReserves` never answered.
  - Named tests: the 22 money-line files, and for U1 the 12 purse files (including `safetyLineSiblings`, `upkeepGuardLines`, `pageClashCensus.walker`).

## WHAT A NEW READER MUST CHECK NEXT, IN ORDER
1. **S-D, both deltas, by the fixed hashes above**:
   - records 0 (TABLE's U1 first);
   - lines moved by unit on every surface, and lines no unit explains 0 (TABLE's measured on the join against FINAL's tip);
   - S-D-CENSUS.md's figures, and its claim that the PDF and Foundry print none of these lines;
   - the census by its door on the join of the two S-D tips;
   - the veil by plants;
   - one mutant per cure;
   - the chair's S-D rulings.
2. **The S-E delta** (S-E-1 to S-E-6, ruled at 19:55):
   - S-E-1: the four print gates' behaviour cases, and `printRecordOf` taking the caller's audience.
   - S-E-2: the share rule on the FLOOR. Check the 16 V customs towns are cured, and that nothing is a tell.
   - S-E-3: the property, run on all 1,800.
   - S-E-4: the History tab on the gated record.
   - S-E-5: a copy with no catalogue id matched by unique name. Re-run my after-reopen plant: C dp-town-2's Barracks must print the DM's words on the three Defense surfaces.
   - S-E-6: already in TABLE's S-D tip.
3. **S-D-Y1-c**: the safety sentences' twins below a village, so "streets" is no longer presumed in the 8 small V towns.
4. **S-D-Y1-d**: a wave town's reader page prints the owner's (i), because the wave is public (X-21b). Every other Very Safe town keeps the claim-free sentence. The reader's tension floor keeps identity fields. The reader's line must be byte-identical with the house shown and hidden.
