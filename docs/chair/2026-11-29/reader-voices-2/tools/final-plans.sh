#!/bin/sh
# final-plans.sh <sha> [<sha> ...] : the per-commit plan probe over the WHOLE chain 732fd8451 .. the last sha given, on my saved
# records: the thirteen commits of the first delta, d9fcec972, the cures in order, then the shas given. No pipe reads an exit.
set -e
cd /home/user/settlement-engine
T=/home/user/rv2/trees
CHAIN="732fd8451 13f7757cc a7e761584 0beebcb4a 12e856263 c1e91045f b614bb1dc bed10c709 5bb61bdec e4f0024b9 90a0774db 8d873288b 23c6d4d15 f29c9bb6b d9fcec972 d4e37aa97 67aa65f8d 0644fa715 fb28eb1f8 $*"
for c in $CHAIN; do if [ ! -d $T/$c/src ]; then mkdir -p $T/$c && git archive $c src tests/components/pageCensusWalk.shared.mjs package.json | tar -x -C $T/$c; fi; done
LAST=$(echo $CHAIN | tr ' ' '\n' | tail -n 1)
cd /home/user/rv2/tools
node gen-plans-entry.mjs /home/user/rv2/tools/plans.final.entry.jsx $LAST $CHAIN
node build.mjs plans.final.entry.jsx /home/user/rv2/out/plans.final.bundle.mjs
cd /home/user/rv2
for c in C V; do rm -f out/plansF-$c.0.jsonl; node --max-old-space-size=3584 tools/run-plans-saved.mjs /home/user/rv2/out/plans.final.bundle.mjs $c out/plansF-$c.0.jsonl; done
for c in C V; do RV2_PREFIX=plansF node --max-old-space-size=3584 tools/an-plans.mjs $c out/detailF-$c.json > out/an-plansF-$c.txt; done
echo "final-plans $LAST done $(date -u)"
