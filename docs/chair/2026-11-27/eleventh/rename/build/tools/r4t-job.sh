#!/bin/sh
# job.sh <plan> <from> <to> : one fresh process per chunk of ten towns; skips a chunk already written whole
S=/tmp/claude-0/-home-user-settlement-engine/749fae8d-7223-5c74-ac91-e4032cce579f/scratchpad
P=$1; F=$2; T=$3; O=$S/r4t/out-$P-$F.jsonl
N=$(cat $O 2>/dev/null | wc -l); [ "$N" -ge $((T-F)) ] && exit 0
rm -f $O
COUP_EVERY=6 node --max-old-space-size=3072 $S/rt/rboot-plain.mjs /home/user/tree-tip $S/rt/r4f-tip.mjs $S/r4/plan-$P.json $O $F $T > $O.log 2>&1 || echo "FAIL $P $F $T" >> $S/r4t/fail.txt
