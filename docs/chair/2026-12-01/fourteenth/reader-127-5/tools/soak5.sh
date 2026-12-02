#!/bin/sh
# soak5.sh <tree> : the soak 1,000 in 4 workers; each worker's exit logged
T=$1; S=/home/user/s5; B=$S/tools/soak.$T.mjs; O=$S/births/$T/S
mkdir -p $O
date -u +"%T start soak $T"
nice -n 5 node --max-old-space-size=3072 $S/tools/soak5-run.mjs $B 0 250 $O > $O/w1.log 2>&1 & P1=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/soak5-run.mjs $B 250 500 $O > $O/w2.log 2>&1 & P2=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/soak5-run.mjs $B 500 750 $O > $O/w3.log 2>&1 & P3=$!
nice -n 5 node --max-old-space-size=3072 $S/tools/soak5-run.mjs $B 750 1000 $O > $O/w4.log 2>&1 & P4=$!
wait $P1; E1=$?; wait $P2; E2=$?; wait $P3; E3=$?; wait $P4; E4=$?
date -u +"%T end soak $T exits $E1 $E2 $E3 $E4"
[ $E1 -eq 0 ] && [ $E2 -eq 0 ] && [ $E3 -eq 0 ] && [ $E4 -eq 0 ]
