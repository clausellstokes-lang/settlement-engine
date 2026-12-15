#!/bin/sh
# sitting.sh (SITE-PAGE LANDING 8) NAME LABEL_A PORT_A LABEL_B PORT_B RUNS : turn about, A first; one JSON line a run into /home/user/proof/NAME.jsonl
T=/home/user/settlement-engine/docs/chair/2026-12-08/seventeenth/site-pages/landing/tools/scrollPasses.mjs
out=/home/user/proof/$1.jsonl; : > $out
i=1; while [ $i -le $6 ]; do
  node $T --base http://localhost:$3 --route /home --width 1440 --runs 1 --hold-film --label $2 >> $out 2>>/home/user/proof/$1.err
  node $T --base http://localhost:$5 --route /home --width 1440 --runs 1 --hold-film --label $4 >> $out 2>>/home/user/proof/$1.err
  i=$((i+1)); done
date -u >> /home/user/proof/$1.err; echo DONE >> /home/user/proof/$1.err
