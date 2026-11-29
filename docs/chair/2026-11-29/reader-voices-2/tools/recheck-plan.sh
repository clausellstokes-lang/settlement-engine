#!/bin/sh
# recheck-plan.sh <sha> : the plan-level re-read of a new tip against d9fcec972 (no gate here)
SHA=$1; cd /home/user/rv2
sh tools/mk-tip.sh $SHA > logs/mk-tip-$SHA.log 2>&1; echo "mk-tip exit $?"
echo "== REPLAN d9fcec972 -> $SHA"; SHOW=40 node --max-old-space-size=3072 tools/replan2.mjs /home/user/rv2/out/plans.$SHA.bundle.mjs d9fcec972 $SHA
echo "== NO-ONE-BODY CARDS"; for c in C V; do node --max-old-space-size=3072 tools/nobody.mjs /home/user/rv2/out/plant.$SHA.bundle.mjs $c; done
echo "== SEAT-SECURE.9"; node --max-old-space-size=3072 tools/seat9.mjs /home/user/rv2/out/plant.$SHA.bundle.mjs
echo "== GAPS"; for c in C V; do node --max-old-space-size=3072 tools/gaps.mjs /home/user/rv2/out/plant.$SHA.bundle.mjs $c | grep -v '^    {'; done
echo "== TWO CRISES ON ONE POOL"; TREE=$SHA node --max-old-space-size=3072 tools/twocrises.mjs /home/user/rv2/out/plans.$SHA.bundle.mjs 25
echo "recheck-plan $SHA done $(date -u)"
