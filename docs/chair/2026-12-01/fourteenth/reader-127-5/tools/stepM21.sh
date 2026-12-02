#!/bin/sh
# READER 127-5 (7): is the M21 hole observable by execution? the hand-over plant on the tip with M21 applied (a scratch copy)
S=/home/user/s5; T=$S/tools
sh $T/par4.sh $T/hand5-par.mjs $T/hand5.m21.mjs $S/hand-rows-m21.json $S/runs/hand-m21; echo "hand m21 exit=$?"
cat $S/runs/hand-m21.w0.jsonl $S/runs/hand-m21.w1.jsonl $S/runs/hand-m21.w2.jsonl $S/runs/hand-m21.w3.jsonl > $S/runs/hand-m21.jsonl
