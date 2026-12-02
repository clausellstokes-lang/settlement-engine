#!/bin/sh
# PERSON-RENAME 3: READER 124d's probe 21 (the AI copy of the 263 beside the record), unchanged, on a worktree, by the reader's own
# test file and seeds (origin/lane/reader-124d-2026-11-30 at 8520ef316). usage: sh run-copy263.sh <worktree> <reader worktree> <out dir>
WT="$1"; RD="$2/docs/chair/2026-11-30/reader-124d"; D="$3"; PL="$WT/docs/chair/2026-11-28/twelfth/rename-tail/tools/plans"
mkdir "$D" || exit 7
cp "$RD/tools/zz_r124d_copy263.test.js.txt" "$WT/tests/domain/zz_r124d_copy263.test.js"
cd "$WT" || exit 9
for K in C V; do
  SEEDS="$RD/results/bracket-seeds-$K.json" PLAN="$PL/plan-$K.json" OUT="$D/copy263-$K.jsonl" npx vitest run --maxWorkers=1 tests/domain/zz_r124d_copy263.test.js > "$D/copy263-$K.log" 2>&1
  echo "exit=$?" >> "$D/copy263-$K.log"
done
rm -f tests/domain/zz_r124d_copy263.test.js
cp "$RD/tools/analyze-copy263.mjs.txt" "$D/analyze-copy263.mjs" && node "$D/analyze-copy263.mjs" "$D" > "$D/analysis.json"
date -u > "$D/DONE"
