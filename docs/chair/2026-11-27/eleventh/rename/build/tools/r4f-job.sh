#!/bin/sh
# job.sh <plan> <from> <to> : one fresh process per chunk; skips a chunk already written whole
S=/tmp/claude-0/-home-user-settlement-engine/d8ce2623-064e-5748-80bd-fbbc65e33fe3/scratchpad
P=$1; F=$2; T=$3; O=$S/r4f/out-$P-$F.jsonl
N=$(cat $O 2>/dev/null | wc -l); [ "$N" -ge $((T-F)) ] && exit 0
rm -f $O
COUP_EVERY=6 node --max-old-space-size=3072 $S/rt/rboot-plain.mjs $S/tree-ec7 $S/rt/r4f-ec7.mjs $S/r4/plan-$P.json $O $F $T > $O.log 2>&1 || echo "FAIL $P $F $T" >> $S/r4f/fail.txt
