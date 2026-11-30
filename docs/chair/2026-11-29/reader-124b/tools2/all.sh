#!/bin/sh
S=/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad
L=$S/r2/vite/all.log
cd /home/user/wt-merge && git checkout -q --detach 252d2e985^ && sh $S/r2/vite/build-one.sh /home/user/wt-merge before >> $L 2>&1
cd /home/user/wt-merge && git checkout -q --detach 252d2e985 && sh $S/r2/vite/build-one.sh /home/user/wt-merge row >> $L 2>&1
sh $S/r2/vite/build-one.sh /home/user/wt-plant 912 >> $L 2>&1
sh $S/r2/vite/build-one.sh /home/user/wt-line2 line >> $L 2>&1
sh $S/r2/vite/build-one.sh /home/user/wt-tip tip >> $L 2>&1
echo "ALL DONE $(date -u +%T)" >> $L
