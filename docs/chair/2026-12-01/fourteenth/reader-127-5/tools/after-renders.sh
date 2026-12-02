#!/bin/sh
S=/home/user/s5; T=$S/tools
until grep -q 'RENDERS exit' $S/logs/renders.log 2>/dev/null; do sleep 5; done
sh $T/par4.sh $T/search5-run.mjs $T/search5.tip.mjs $S/rows-search.json $S/runs/search; echo "search exit=$?"
export TREE_DIR=/home/user/tip
sh $T/render-run.sh /home/user/tip $T/harness3.tip.mjs $S/rows-P-tip.json $S/runs/P-tip-pages; echo "P tip pages exit=$?"
sh $T/render-run.sh /home/user/tip $T/surfaces3.tip.mjs $S/rows-P-tip.json $S/runs/P-tip-surf; echo "P tip surf exit=$?"
export TREE_DIR=/home/user/line
sh $T/render-run.sh /home/user/line $T/harness3.line.mjs $S/rows-P-line.json $S/runs/P-line-pages; echo "P line pages exit=$?"
sh $T/render-run.sh /home/user/line $T/surfaces3.line.mjs $S/rows-P-line.json $S/runs/P-line-surf; echo "P line surf exit=$?"
sh $T/final.sh; echo "final exit=$?"
