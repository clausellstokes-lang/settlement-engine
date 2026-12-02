#!/bin/sh
# F1 seed for seed: 158 holders x 100 seeds on the line (its births) and on the tip (its births); then the title-roles
S=/home/user/s5; T=$S/tools; mkdir -p $S/runs
sh $T/par4.sh $T/reroll5-run.mjs $T/reroll5.line.mjs $S/f1-rows-line.json $S/runs/f1-line 100; echo "f1 line exit=$?"
sh $T/par4.sh $T/reroll5-run.mjs $T/reroll5.tip.mjs $S/f1-rows-tip.json $S/runs/f1-tip 100; echo "f1 tip exit=$?"
sh $T/par4.sh $T/titleroll6-run.mjs $T/titleroll6.line.mjs $S/tr60-rows-line.json $S/runs/tr60-line 20; echo "tr60 line exit=$?"
sh $T/par4.sh $T/titleroll6-run.mjs $T/titleroll6.tip.mjs $S/tr60-rows-tip.json $S/runs/tr60-tip 20; echo "tr60 tip exit=$?"
