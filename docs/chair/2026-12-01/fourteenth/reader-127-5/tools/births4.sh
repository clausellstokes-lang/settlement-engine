#!/bin/sh
# births4.sh <name> : C and V (900 each) in 4 workers on $S/tools/births.<name>.mjs; each worker's exit logged
T=$1; S=/tmp/claude-0/-home-user-settlement-engine/45d77900-5573-5d06-bfa0-2c62155e9971/scratchpad; B=$S/tools/births.$T.mjs; O=$S/births/$T
mkdir -p $O/C $O/V
date -u +"%T start $T"
nice -n 5 node --max-old-space-size=3072 $S/tools/births-run.mjs $B $S/plan-C.json C $O/C 0 450 > $O/w1.log 2>&1 & P1=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/births-run.mjs $B $S/plan-C.json C $O/C 450 900 > $O/w2.log 2>&1 & P2=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/births-run.mjs $B $S/plan-V.json V $O/V 0 450 > $O/w3.log 2>&1 & P3=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/births-run.mjs $B $S/plan-V.json V $O/V 450 900 > $O/w4.log 2>&1 & P4=$!
wait $P1; E1=$?; wait $P2; E2=$?; wait $P3; E3=$?; wait $P4; E4=$?
date -u +"%T end $T exits $E1 $E2 $E3 $E4"
[ $E1 -eq 0 ] && [ $E2 -eq 0 ] && [ $E3 -eq 0 ] && [ $E4 -eq 0 ]
