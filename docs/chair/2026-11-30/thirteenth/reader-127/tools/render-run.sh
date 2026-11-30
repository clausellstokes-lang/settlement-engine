#!/bin/sh
# render-run.sh <tree> <bundle> <plan> <outprefix> : 4 workers over a plan; exits logged
TREE=$1; B=$2; P=$3; O=$4
N=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$P','utf8')).length)")
Q=$(( (N + 3) / 4 ))
date -u +"%T start $P ($N rows)"
for w in 0 1 2 3; do
  F=$((w * Q)); T=$((F + Q))
  nice -n 5 node --max-old-space-size=3072 /home/user/scratch/tools/boot127.mjs $TREE $B $P $O.$w.jsonl $F $T > $O.$w.log 2>&1 &
  eval "P$w=\$!"
done
wait $P0; E0=$?; wait $P1; E1=$?; wait $P2; E2=$?; wait $P3; E3=$?
date -u +"%T end exits $E0 $E1 $E2 $E3"
cat $O.0.jsonl $O.1.jsonl $O.2.jsonl $O.3.jsonl > $O.jsonl 2>/dev/null
[ $E0 -eq 0 ] && [ $E1 -eq 0 ] && [ $E2 -eq 0 ] && [ $E3 -eq 0 ]
