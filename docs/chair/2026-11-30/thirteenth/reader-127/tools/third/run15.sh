#!/bin/sh
# READER 127 (third seat): the 15 Elder Priest towns, pages (4 workers) and surfaces, on five code/births pairings; exits logged
S=/home/user/scratch; cd $S
for P in a:tip b:prev c:line d:tip e:tip; do
  K=${P%%:*}; T=${P##*:}
  sh $S/tools/render-run.sh /home/user/w-$T $S/tools/harness3.$T.mjs $S/render/p15-$K.json $S/render/pages15-$K; echo "pages $K exit $?"
  node --max-old-space-size=3072 $S/tools/boot127.mjs /home/user/w-$T $S/tools/surfaces3.$T.mjs $S/render/p15-$K.json $S/render/surf15-$K.jsonl > $S/render/surf15-$K.log 2>&1; echo "surfaces $K exit $?"
done
