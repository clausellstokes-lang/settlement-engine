#!/bin/sh
# after C/V: the soak 1,000 on line, tip, off, last; then the H harvest (528) on line, tip, off, last
S=/home/user/s5
until grep -q 'births5 last exit' $S/logs/births-all.log; do sleep 5; done
for t in line tip off last; do sh $S/tools/soak5.sh $t; echo "soak5 $t exit=$?"; done
for t in line tip off last; do sh $S/tools/birthsplan5.sh $t $S/plan-H.json H; echo "H $t exit=$?"; done
