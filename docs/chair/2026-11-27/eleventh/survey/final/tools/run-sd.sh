#!/bin/sh
S=/tmp/claude-0/-home-user-settlement-engine/3dbfe5cb-53ed-50c9-9ca0-c7f58079be72/scratchpad
run() { TREE=$1; B=$2; TAG=$3; for P in C V; do rm -f $S/out/$TAG-$P.jsonl; for FROM in 0 150 300 450 600 750; do TO=$((FROM + 150)); echo "$(date -u +%T) $TAG $P $FROM..$TO"
  nice -n 10 node --max-old-space-size=3072 $S/tools/boot.mjs $TREE $S/$B $S/tools/plan-$P.json $S/out/$TAG-$P.jsonl $FROM $TO noshare || return 3; done; done; }
run /home/user/sdbase bundle-sd-base.mjs sdc-base || exit 3
run /home/user/settlement-engine bundle-sd-tip.mjs sdc-tip || exit 4
echo "sd census done"
