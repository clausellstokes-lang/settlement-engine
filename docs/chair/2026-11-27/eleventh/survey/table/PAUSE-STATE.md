# SURVEY-TABLE PAUSE STATE (paused for the account move, the owner's word through the chair, 2026-11-28 20:22 UTC)

Branch `lane/survey-table-wip-2026-11-28`, cut at 777733a2a. Its tip is this file's own commit (S-E-3's measure and this
file, docs only).

## THE LAST FINISHED STEPS
- **S-D, ACCEPTED AS BUILT at 436129b01** (the chair, 20:01 UTC). The pieces:
  - the merge of the line (points 122 and 123), 268961832, with its registers by their doors;
  - S-B-4, 431190cee and 8bee6b492;
  - f497ce65d, the merge follow-up (factLayers' placeDebt row);
  - U1 PROSPERITY, 7cf78d72f, with its census deee9ed80 (prosperity 29 -> 0);
  - f48d6ed9b, the economicsTabFlow fix;
  - U2 MONEY, 4ff4979d7, with its baseline 2e66405c7;
  - U3, 8c92dc617, with its baseline 191b5078a;
  - S-E-6's case, 436129b01.
- **For the owner's signing, named:** the projection's variant count 3,191 (3,183 at the line, +6 for S-B2, +2 for U2);
  WEALTHY v4 and v5's words; the new word `deep reserves`.
- **S-E-3's MEASURE: DONE** (`S-E-3-MEASURE.md`, `S-E-3-REFUSED.tsv`): 55 printed notes refused on the final record, on 50
  pages (C 3, V 47); `SAFETY_LINE_SIBLINGS` 0. **Not yet sent to the chair before the pause: send it first.**

## HALF-DONE
Nothing. No code is uncommitted. The chair has not ruled S-E-3's cure.

## WHAT WAS RUNNING (all finished; scratch, lost with this container)
- **Runs that ended.** S-E-3: `node run.mjs` in the scratch `se3/` directory, now kept as `tools/se3-run.mjs.txt` with
  `tools/se3.census.jsx.txt` and `tools/se3-plan.json`.
  - To re-run: copy `se3.census.jsx.txt` to a scratch directory as `se3.census.jsx`, and `se3-run.mjs.txt` as `run.mjs`.
  - Set S in `run.mjs` to your scratch directory. The runner copies the instrument into
    `scripts/census/zz-se3.census.jsx` for the run and removes it after. Never commit that file.
  - The run takes about 33 minutes with 3 workers.
- **Scratch that is lost.**
  - The births measures (`sd/u1b|u2|u3-{C,V}.jsonl`, through `rm/births.mjs` and `sb2/measure.mjs`).
  - The merge's births (`merge/line-*.jsonl`, `merge/merged-*.jsonl`).
  - The page renders of the S-B tree (`rm/out/sb-*.jsonl`).
  - Each figure that matters is in a commit message or a docs file.

## NEXT STEPS, IN ORDER
1. Send the chair S-E-3's count, by pool and by page (`S-E-3-MEASURE.md`), and wait for the ruling of its cure. The chair named
   two forms: a census row at its measure that may only fall, and the lines' own cure.
2. The survey's join with FINAL. It waits on FINAL's S-E cures and S-D-Y1-c. At the join, `pageClashCensus`'s register is
   re-taken by its door (`node scripts/page-clash-census.mjs --write` on a clean tree, about 35 minutes). The chair expects
   presence 0, guild 1, prosperity 29 on the reader's view, and the fixed sample's C:dp-hamlet-26 `[]`. TABLE's own tip
   reads prosperity 0, guild 3, presence 1.

## A NEW SEAT MUST NOT
- **Re-record owner-held registers or pins.** The projection contract's pins (3,182, a line red, rows 64 and 65 of the
  line's RED-AT-LINE.tsv) and proseComposed A0b's ceiling (20 against 19, row 51) are the OWNER's, and they red ON THE LINE.
  Leave them.
- **Treat wiringCensusDeclared's red in a git-less archive as real.** It needs `git grep`; in a worktree it is green.
- **Re-run S-D's build.** S-D is accepted; do not re-measure it, or repeat S-E-6 (done at 436129b01).
- **Commit the scratch instruments** (`scripts/census/zz-*.census.jsx`).
- **Chain a commit after a gate with `&&` through a `grep`.** A `grep` that finds the "Tests" line succeeds even when the
  gate failed, and it committed once here. Read the gate's own exit (`sh scripts/gate-tail.sh …`).
- **Push with a timeout wrapper.** It killed the hooks once.
- **Run two heavy runs at once,** or `npx vitest run` with no file named.
