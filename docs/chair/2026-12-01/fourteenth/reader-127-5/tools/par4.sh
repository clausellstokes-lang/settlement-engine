#!/bin/sh
# par4.sh <run.mjs> <bundle> <rows.json> <out-prefix> [extra args...] : 4 workers over a rows file; each worker's exit logged
RUN=$1; B=$2; L=$3; O=$4; shift 4
N=$(node -e "console.log(JSON.parse(require('fs').readFileSync('$L','utf8')).length)"); Q=$(( (N + 3) / 4 ))
date -u +"%T start $(basename $B) $(basename $L) ($N)"
rm -f $O.w0.jsonl $O.w1.jsonl $O.w2.jsonl $O.w3.jsonl
for w in 0 1 2 3; do F=$((w * Q)); T=$((F + Q)); nice -n 5 node --max-old-space-size=3072 $RUN $B $L $F $T $O.w$w.jsonl "$@" > $O.w$w.log 2>&1 & eval "P$w=\$!"; done
wait $P0; E0=$?; wait $P1; E1=$?; wait $P2; E2=$?; wait $P3; E3=$?
date -u +"%T end $(basename $B) exits $E0 $E1 $E2 $E3"
[ $E0 -eq 0 ] && [ $E1 -eq 0 ] && [ $E2 -eq 0 ] && [ $E3 -eq 0 ]
