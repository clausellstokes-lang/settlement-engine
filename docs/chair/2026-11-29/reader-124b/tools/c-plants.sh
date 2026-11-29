#!/bin/sh
# (c) the guard (i) under each plant, then the original as the control; the file always restored
S=/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad
export TMPDIR=$S/c
cd /home/user/wt-plant
for P in P1 P2 P3 ORIG; do
  if [ "$P" = ORIG ]; then cp $S/c/powerKind.orig.js src/domain/facts/powerKind.js; else cp $S/c/$P.js src/domain/facts/powerKind.js; fi
  echo "[$(date -u +%T)] $P start" >> $S/c/progress.txt
  sh scripts/gate-tail.sh -n 30 npx vitest run tests/domain/powerKindKeepsOnRename.test.js -t "each kind key is listed or begins dm" > $S/c/run-$P.txt 2>&1
  echo "[$(date -u +%T)] $P exit $?" >> $S/c/progress.txt
done
cp $S/c/powerKind.orig.js src/domain/facts/powerKind.js
git -C /home/user/wt-plant status --short >> $S/c/progress.txt
echo "[$(date -u +%T)] ALL DONE (restored)" >> $S/c/progress.txt
