#!/bin/sh
# the render arm and the stored-record class, after the twin. render-run.sh: 4 workers, exits logged
S=/home/user/s5; T=$S/tools; R=$S/runs; mkdir -p $R
until grep -q 'TWIN exit' $S/logs/twinrun.log 2>/dev/null; do sleep 5; done
export TREE_DIR=/home/user/tip
sh $T/render-run.sh /home/user/tip $T/harness3.tip.mjs $S/rows-R1.json $R/R1-pages; echo "R1 pages exit=$?"
sh $T/render-run.sh /home/user/tip $T/surfaces3.tip.mjs $S/rows-R1.json $R/R1-surf; echo "R1 surf exit=$?"
sh $T/render-run.sh /home/user/tip $T/surfaces5.tip.mjs $S/rows-R1.json $R/R1-s5; echo "R1 s5 exit=$?"
sh $T/render-run.sh /home/user/tip $T/harness3.tip.mjs $S/rows-R2.json $R/R2-pages; echo "R2 pages exit=$?"
sh $T/render-run.sh /home/user/tip $T/harness3.tip.mjs $S/rows-R3.json $R/R3-pages; echo "R3 pages exit=$?"
sh $T/render-run.sh /home/user/tip $T/surfaces3.tip.mjs $S/rows-R3all.json $R/R3all-surf; echo "R3all surf exit=$?"
sh $T/render-run.sh /home/user/tip $T/harness3.tip.mjs $S/rows-R4.json $R/R4-pages; echo "R4 pages exit=$?"
sh $T/render-run.sh /home/user/tip $T/surfaces3.tip.mjs $S/rows-R4.json $R/R4-surf; echo "R4 surf exit=$?"
sh $T/render-run.sh /home/user/tip $T/harness3.tip.mjs $S/rows-R5.json $R/R5-pages; echo "R5 pages exit=$?"
sh $T/render-run.sh /home/user/tip $T/surfaces3.tip.mjs $S/rows-R5.json $R/R5-surf; echo "R5 surf exit=$?"
export TREE_DIR=/home/user/line
sh $T/render-run.sh /home/user/line $T/harness3.line.mjs $S/rows-R6.json $R/R6-pages; echo "R6 pages exit=$?"
sh $T/render-run.sh /home/user/line $T/surfaces3.line.mjs $S/rows-R6.json $R/R6-surf; echo "R6 surf exit=$?"
sh $T/render-run.sh /home/user/line $T/harness3.line.mjs $S/rows-R7.json $R/R7-line-pages; echo "R7 line exit=$?"
export TREE_DIR=/home/user/tip
sh $T/render-run.sh /home/user/tip $T/harness3.tip.mjs $S/rows-R7.json $R/R7-tip-pages; echo "R7 tip exit=$?"
