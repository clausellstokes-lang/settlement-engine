#!/bin/sh
S=/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad; V=$S/r2/vite
until grep -q "ALL DONE" $V/all.log; do sleep 10; done
for pair in "/home/user/wt-merge row" "/home/user/wt-tip tip" "/home/user/wt-line2 line"; do
  set -- $pair; TREE=$1; TAG=$2
  cd $TREE && echo "$(date -u +%T) tests/build at $TAG $(git log --oneline -1 | cut -c1-10)" >> $V/tb.log
  VERIFY_DIST=1 sh scripts/gate-tail.sh npx vitest run tests/build > $V/tb-$TAG.log 2>&1; echo "$(date -u +%T) $TAG exit $?" >> $V/tb.log
done
echo "TB DONE" >> $V/tb.log
