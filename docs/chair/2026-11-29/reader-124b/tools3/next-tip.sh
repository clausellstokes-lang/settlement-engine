#!/bin/sh
# READER 124b: the next tip's read. next-tip.sh <tip-sha>. Builds each harness against /home/user/wt-next (checked out at <tip>),
# then runs, at most 3 rboot processes at once: the key probe (1,800), the deposed probe (every 30th), the flip coup arm (every
# 12th non-thorp), the flip R4 sample (every 6th birth), the stale census is skipped (routed to 124e).
S=/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad; T=$S/t/build-tools; TIP=$1; W=/home/user/wt-next; L=$S/r3/next.log
cd /home/user/settlement-engine && git fetch -q origin lane/stack-124-rename-wip-2026-11-28
[ -d $W ] || { git worktree add --detach $W $TIP > /dev/null 2>&1; ln -s /home/user/settlement-engine/node_modules $W/node_modules; }
cd $W && git checkout -q --detach $TIP && echo "$(date -u +%T) tree at $(git log --oneline -1 | cut -c1-80)" >> $L
cd $T
for h in r124b-keys r124b-deposed r124b-couparm-flip r124b-r4flip r124b-r4; do node build-k3.mjs $W $S/r3/bundle-$h-next.mjs $h.jsx >> $L 2>&1; done
python3 - <<PY
import json
S='$S'
for c in 'CV':
    p=json.load(open(f'{S}/t/rmeasure-tools/plan-{c}.json'))
    json.dump([r for i,r in enumerate(p) if i%6==0], open(f'{S}/r3/plan-six-{c}.json','w'))
PY
run() { sh $T/run-chunks.sh $W $S/r3/bundle-$1-next.mjs $2 $3 $4 $5 >> $L 2>&1; echo "$(date -u +%T) done $1 $(basename $3)" >> $L; }
( for c in C V; do run r124b-keys $S/t/rmeasure-tools/plan-$c.json $S/r3/KEYS-next-$c.jsonl 900 50; done ) &
( for c in C V; do run r124b-couparm-flip $S/r2/plan-coup12-$c.json $S/r3/COUPFLIP-next-$c.jsonl 63 5; done; for c in C V; do run r124b-deposed $S/r2/plan-try30-C.json $S/r3/DEPOSED-next-C.jsonl 30 30; break; done ) &
( for c in C V; do run r124b-r4flip $S/r3/plan-six-$c.json $S/r3/R4FLIP-next-$c.jsonl 150 10; done ) &
wait
echo "NEXT DONE $(date -u +%T)" >> $L
