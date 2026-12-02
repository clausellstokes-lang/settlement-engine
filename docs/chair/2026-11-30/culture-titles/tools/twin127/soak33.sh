#!/bin/sh
# soak33.sh <name> : the soak 1,000 on tools/soak33.<name>.mjs in 4 workers; towns that print a holder form to soak33/<name>/, roles hashed
T=$1; S=/tmp/claude-0/rb; B=$S/tools/soak33.$T.mjs; O=$S/soak33/$T
mkdir -p $O
date -u +"%T start $T"
for w in 0 1 2 3; do F=$((w*250)); E=$((F+250)); nice -n 5 node --max-old-space-size=3072 $S/tools/soak33-run.mjs $B $F $E $O $O/r.$w.json > $O/w$w.log 2>&1 & eval P$w=$!; done
wait $P0; E0=$?; wait $P1; E1=$?; wait $P2; E2=$?; wait $P3; E3=$?
date -u +"%T end $T exits $E0 $E1 $E2 $E3"
