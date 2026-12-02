#!/bin/sh
# usage: run.sh <worktree> <tag> [ONLYLET]   (PERSON-RENAME 4, G3: the walk over C and V)
WT="$1"; TAG="$2"; D=/tmp/claude-0/-home-user-settlement-engine/5200a708-a7e0-57e7-89f9-0163ab06c0aa/scratchpad/s28walk
cp /home/user/settlement-engine/docs/chair/2026-11-28/twelfth/person-rename/tools/cut3-s28-walk.test.js.txt "$WT/tests/domain/zz_c3_walk.test.js"
cd "$WT" || exit 9
for K in C V; do
  rm -f "$D/walk-$TAG-$K.jsonl"
  ONLYLET="$3" EXTRA=15 MAXLEN=3 ACTS="$(cat $D/acts-$K.json)" SEEDS="$D/order-$K.json" PLAN="/home/user/settlement-engine/docs/chair/2026-11-28/twelfth/rename-tail/tools/plans/plan-$K.json" OUT="$D/walk-$TAG-$K.jsonl" npx vitest run --maxWorkers=1 tests/domain/zz_c3_walk.test.js > "$D/walk-$TAG-$K.log" 2>&1
  echo "exit=$?" >> "$D/walk-$TAG-$K.log"
done
rm -f tests/domain/zz_c3_walk.test.js
date -u > "$D/DONE-$TAG"
