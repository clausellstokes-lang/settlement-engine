#!/bin/sh
# run-pages.sh <label> <tree> <samplePlan.json> <modes>   : three workers over the sample, one jsonl per worker
LABEL=$1; TREE=$2; PLAN=$3; MODES=$4
cd /home/user/rv2
for o in 0 1 2; do
  nice -n 5 node --max-old-space-size=3072 tools/boot-pages.mjs /home/user/rv2/out/pages.$TREE.mjs $PLAN out/pages-$LABEL.$o.jsonl 0 99999 3 $o $MODES > logs/pages-$LABEL.$o.log 2>&1 &
done
wait
echo "$LABEL done $(date -u) lines $(cat out/pages-$LABEL.*.jsonl | wc -l)"
