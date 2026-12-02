#!/bin/sh
S=/home/user/s5; T=$S/tools
until grep -q 'F1RUN exit' $S/logs/f1run.log; do sleep 3; done
sh $T/par4.sh $T/reroll5-run.mjs $T/reroll5.line.mjs $S/f1h2-rows-line.json $S/runs/f1h2-line 100; echo "f1h2 line exit=$?"
sh $T/par4.sh $T/reroll5-run.mjs $T/reroll5.tip.mjs $S/f1h2-rows-tip.json $S/runs/f1h2-tip 100; echo "f1h2 tip exit=$?"
