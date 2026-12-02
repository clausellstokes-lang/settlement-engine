#!/bin/sh
# the twin battery over 489 towns: T1 line x line, T2 tip x tip, T3 tip x line-saved, T4 line x tip-saved, T5 tip x 61c58ed56-saved
S=/home/user/s5; T=$S/tools
until grep -q 'F1H2 exit' $S/logs/f1h2.log 2>/dev/null; do sleep 3; done
sh $T/par4.sh $T/twin5-run.mjs $T/twin5.line.mjs $S/twin-rows-T1.json $S/runs/twin-T1; echo "T1 exit=$?"
sh $T/par4.sh $T/twin5-run.mjs $T/twin5.tip.mjs $S/twin-rows-T2.json $S/runs/twin-T2; echo "T2 exit=$?"
sh $T/par4.sh $T/twin5-run.mjs $T/twin5.tip.mjs $S/twin-rows-T3.json $S/runs/twin-T3; echo "T3 exit=$?"
sh $T/par4.sh $T/twin5-run.mjs $T/twin5.line.mjs $S/twin-rows-T4.json $S/runs/twin-T4; echo "T4 exit=$?"
sh $T/par4.sh $T/twin5-run.mjs $T/twin5.tip.mjs $S/twin-rows-T5.json $S/runs/twin-T5; echo "T5 exit=$?"
sh $T/par4.sh $T/twin5-run.mjs $T/twin5.line.mjs $S/twin-rows-M.json $S/runs/twin-M-line; echo "M-line exit=$?"
sh $T/par4.sh $T/twin5-run.mjs $T/twin5.tip.mjs $S/twin-rows-M.json $S/runs/twin-M-tip; echo "M-tip exit=$?"
# the stored-record class: the reroll of a saved town opened on another tree's code
sh $T/par4.sh $T/reroll5-run.mjs $T/reroll5.tip.mjs $S/f1-rows-line.json $S/runs/f1-tipXline 100; echo "f1 tipXline exit=$?"
sh $T/par4.sh $T/reroll5-run.mjs $T/reroll5.tip.mjs $S/f1-rows-last.json $S/runs/f1-tipXlast 100; echo "f1 tipXlast exit=$?"
sh $T/par4.sh $T/reroll5-run.mjs $T/reroll5.line.mjs $S/f1-rows-tip.json $S/runs/f1-lineXtip 100; echo "f1 lineXtip exit=$?"
sh $T/par4.sh $T/titleroll6-run.mjs $T/titleroll6.tip.mjs $S/tr60-rows-line.json $S/runs/tr60-tipXline 20; echo "tr tipXline exit=$?"
sh $T/par4.sh $T/titleroll6-run.mjs $T/titleroll6.tip.mjs $S/tr60-rows-last.json $S/runs/tr60-tipXlast 20; echo "tr tipXlast exit=$?"
sh $T/par4.sh $T/titleroll6-run.mjs $T/titleroll6.line.mjs $S/tr60-rows-tip.json $S/runs/tr60-lineXtip 20; echo "tr lineXtip exit=$?"
# F2 and the hand-over, every holder, each tree on its own births
sh $T/par4.sh $T/hand5-par.mjs $T/hand5.line.mjs $S/hand-rows-line.json $S/runs/hand-line; echo "hand line exit=$?"
sh $T/par4.sh $T/hand5-par.mjs $T/hand5.tip.mjs $S/hand-rows-tip.json $S/runs/hand-tip; echo "hand tip exit=$?"
# the advance: 50 weekly ticks, at tick 20 every town's holder (the office, else a woman of the priest/dean/bishop) ousted and replaced
nice -n 5 node --max-old-space-size=4096 $T/pulse5-run.mjs $T/pulse5.line.mjs $S/pulse-groups-line.json $S/runs/pulse-line.json 50 20 > $S/runs/pulse-line.log 2>&1; echo "pulse line exit=$?"
nice -n 5 node --max-old-space-size=4096 $T/pulse5-run.mjs $T/pulse5.tip.mjs $S/pulse-groups-tip.json $S/runs/pulse-tip.json 50 20 > $S/runs/pulse-tip.log 2>&1; echo "pulse tip exit=$?"
