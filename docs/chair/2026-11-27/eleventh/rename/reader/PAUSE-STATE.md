# READER 124 — PAUSE STATE (the owner paused all work; written 20:58 UTC, 2026-11-28, by `date -u`)

Point 124 read at 71620fe4d, then its cure 864b6e493 (base 5ad631588, line a03ba9359). The report is
`SECOND-READER-124.txt` (PARTIAL, open items marked OPEN). Every method and number is in `reader-notes.md`.

## Questions answered (executed)
- (1) Records and every page, C and V (900 each): records 0 moved; every page re-dealt once; keys off (T0 / T0b) = base on every
  surface, so lines no unit explains: 0 on C and 0 on V.
- (3) K1b and the shared page (90 births, 36,592 veil states); A22.
- (4) The hazards by plant; the DM-edited homes and the AI narrative (the stopper, cured by K2-3: 1,800 births, before and after);
  missed homes on C and V.
- (5) faithObservationFloorWf0: true, and K1b's alone.
- (6) Tests by reading; the security file; mutants (keys off; K2's five units; K1b off on 31 of 47 files); the doors; every lint
  and golden red attributed (base or the point's; the point's lint reds split into code and draws).
- (7) Real builds; first paint by unit; boot smoke; tests/build whole on fresh dists (the base's 13 + the point's 2).
- (8) The scratch merge with a03ba9359: textually clean; touched tests 859/1; cures against keys 16/16; the observed-shape door.
- (9), (10). The chair's asks: (A) and (B) on 1,800 births; my probes on the cure; K2-4; lint and golden attribution; first paint
  by unit.

## Questions left (OPEN)
- (1) the K1 / K1b split of the moved lines (t1-C).
- (2) the renames on V (ren2-V): town, person, both, the imported copy, the stale stamp, on 200 V towns.
- (6) K1b off (T1b) on the 16 test files the 18:00 reboot left unrun; the split of the 6 draw registers between K1 and K1b
  (lintred-t1b).
- THE JOIN (see the last section): not read by execution.

## Runs still owed (exact commands; the trees and tools they name are in the scratch paths below and WILL BE LOST)
- ren2-V: `sh /home/user/r124/tools/run124.sh /home/user/r124/tip2 /home/user/r124/out/br-tip2.mjs /home/user/r124/tools/plan-R-V.json /home/user/r124/out/ren2-V 4 30 '{}'`,
  then `node /home/user/r124/tools/an-ren.mjs /home/user/r124/out/ren2-V/all.jsonl /home/user/r124/out/an-ren-V.json`.
- t1-C: `sh /home/user/r124/tools/run124.sh /home/user/r124/t1 /home/user/r124/out/b-t1.mjs /home/user/r124/tools/plan-C.json /home/user/r124/out/t1-C 4 30 '{}'`,
  then `node /home/user/r124/tools/an-diff.mjs out/base-C/all.jsonl out/t1-C/all.jsonl out/an-base-t1-C.json` (K1 alone) and
  `... out/t1-C/all.jsonl out/tip-C/all.jsonl ...` (K1b alone).
- mut-t1b-rest: `cd /home/user/r124/t1b && npx vitest run tests/components/servicesImpairedHouseLine.test.jsx tests/components/smallPlaceTierNoun.test.jsx tests/domain/crisis/crisisSummaryVantage.test.js tests/domain/dailyLifeFoodResentments.test.js tests/domain/dailyLifeNoRepeat.test.js tests/domain/dailyLifeOutsiderUnspokenRecent.test.js tests/domain/governanceAccount.test.js tests/domain/r3c10FoodLinesTrue.test.js tests/domain/townRename.test.js tests/lint/ruinFilterRoster.walker.test.js tests/pdf/statePrintParity.test.jsx tests/store/townRenameCascade.test.js tests/store/townRenameKeepsEditsAndShields.test.js tests/ui/defenseTabFlow.test.js tests/ui/economicsTabFlow.test.js tests/ui/generalDeskTabFlow.test.js --maxWorkers=2`
  (through `sh scripts/gate-tail.sh`).
- lintred-t1b: `cd /home/user/r124/t1b && npx vitest run tests/lint/newsHeadlineContract.walker.test.js tests/lint/newsVoiceContract.walker.test.js tests/lint/observedShapeReaders.walker.test.js tests/lint/proseFamilyContract.walker.test.js tests/lint/proseWiringCensus.walker.test.js tests/lint/sovereigntyLightingContract.walker.test.js tests/lint/writerReach.walker.test.js --maxWorkers=2`.
- The join check (`/home/user/r124/tools/join-check.sh <worktree at 1fd9cf0de> join`) and K2-7's mutant (below).

THE COUNTERFACTUAL TREES, to rebuild them (each a detached worktree, `node_modules` symlinked from the main checkout):
- T0b = 864b6e493 with `src/domain/display/pickKey.js :: pickKeyOf` returning `fallback` (every K1 and K1b key back on the
  site's own key); T0 = the same on 71620fe4d.
- T1b = 864b6e493 with `src/domain/traditions/genesis.js :: deriveFoundingTraditions` line 387's `seed = before` (K1b's gate off);
  T1 = the same on 71620fe4d.
- K2 mutants (on 864b6e493): M2x the cascade off; M2bx the AI call off; M2cx shields + do-nothing off; M3a the edited-home branch
  off; M3b the town's AI rule off.

## Scratch paths that will be lost (all under /home/user/r124)
- Worktrees: base, tip (71620fe4d), tip2 (864b6e493), line (a03ba9359), chair, t0, t1, t0b, t1b, m2, m2b, m2c, m4, m2x, m2bx, m2cx,
  m3a, m3b, merge, merge2 (864b6e493 + `git merge --no-commit --no-ff a03ba9359`), ltb (the line's tests on the base's src), ltt
  (864b6e493 + the merged line tests), u1 (52d8d175a), u2 (f7649f61e), u3 (beaa3c707), jt (the join at a1e52d761), rb (this branch).
  They are registered as worktrees of /home/user/settlement-engine: `git worktree prune` clears them once the paths are gone.
- tools/: h124.jsx (the page harness: owner tabs, the fresh shared page, PDF via a react-pdf DOM mock, Foundry, TableView,
  SessionMode, search rows), build124.mjs, boot124.mjs, run124.sh (4 workers, chunked, resumable), h124r.jsx (the rename harness on
  the real store slices), an-diff.mjs, an-ren.mjs, an-homes.mjs, an-compound.mjs, an-dist.mjs, cmp-hash.mjs, the probes
  (q3, q3b, q4, q4cure, q2b), vt.sh, the plans (plan-C, plan-V, plan-C120, plan-R-C, plan-R-V), the batch scripts, join-check.sh.
- out/: every run's all.jsonl (base-C, tip-C, t0-C, base-V, tip2-V, t0b-V, tip2-C120, ren-C), the saved records (rec-tip-C,
  rec-tip2-V), every analysis JSON, the build and test logs. notes.md = reader-notes.md here.

## What a new reader must check on the join tip (1fd9cf0de on lane/stack-124-cure2-2026-11-28)
- K2-4: townRename.js copies through `domain/clone.js :: deepClone`; tests/lint/deepCloneHotPath green.
- K2-6: on a FRESH dist (`rm -rf dist && npm run build`): vendorPdfLazy's FIX-B2 absence arm AND engineChunkLazy's modulepreload arm
  green; modulepreloads 7; first paint against 5ad631588 (1,196,447 / 381,474 / 320,301) grows only by the leaf (`lib/wholeWord.js`)
  and the cascade's own bytes; tests/build whole = the base's 13 reds and nothing else.
- K2-5: `node scripts/check-observed-shape-readers.mjs` exits 0 against the line's baseline unchanged (userEdits.js at 2);
  K2-3's cases green.
- K2-7: the line's case re-pointed by meaning to C dp-thorp-13; its mutant (economyStateProse.js :: SOLVENT_LINES' DS-ECO-8
  MODERATE v1 row widened from ['owes'] to ['owes', 'nothingLaidBy']) must red it, and the unmutated case be green.
- The merge: the 52 touched test files green; tests/lint whole = the line's four reds + the named registers only.
- K-REG-2's re-record (edc9dae70): each register re-taken by its own door; every moved count explained by K1, K1b or K2
  (my split: proseWiringCensus and sovereigntyLighting are code; news headline / voice, observedShape, proseFamily, writerReach x2
  are draws, gone with the keys off).
- JOIN.md's 77-title trace: sample titles, each case's meaning kept, no matcher loosened.
- The rename's behavior across the join: the cure probe on the 1,800 births, hashes against 864b6e493's (A, B, R, P, F identical).
