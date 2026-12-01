#!/bin/sh
# birthsplan4.sh <tree-name> <plan.json> <corpus> : a plan in 4 workers on $S/tools/births.<tree>.mjs into $S/births/<tree>/<corpus>
T=$1; P=$2; K=$3; S=/tmp/claude-0/-home-user-settlement-engine/45d77900-5573-5d06-bfa0-2c62155e9971/scratchpad; B=$S/tools/births.$T.mjs; O=$S/births/$T/$K
mkdir -p $O; N=$(node -e "console.log(require('$P').length)"); Q=$(( (N + 3) / 4 ))
date -u +"%T start $T $K ($N)"
nice -n 5 node --max-old-space-size=3072 $S/tools/births-run.mjs $B $P $K $O 0 $Q > $O/w1.log 2>&1 & P1=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/births-run.mjs $B $P $K $O $Q $((2*Q)) > $O/w2.log 2>&1 & P2=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/births-run.mjs $B $P $K $O $((2*Q)) $((3*Q)) > $O/w3.log 2>&1 & P3=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/births-run.mjs $B $P $K $O $((3*Q)) $N > $O/w4.log 2>&1 & P4=$!
wait $P1; E1=$?; wait $P2; E2=$?; wait $P3; E3=$?; wait $P4; E4=$?
date -u +"%T end $T $K exits $E1 $E2 $E3 $E4"
[ $E1 -eq 0 ] && [ $E2 -eq 0 ] && [ $E3 -eq 0 ] && [ $E4 -eq 0 ]
