#!/bin/sh
L=/tmp/claude-0/s/015625868689/scratchpad/logs
until grep -q 'BATCH EXIT' $L/batch1.log 2>/dev/null; do sleep 20; done
sh /home/user/settlement-engine/docs/chair/2026-12-08/seventeenth/join-reds-check/tools/batch.sh /tmp/claude-0/s/015625868689/scratchpad/batch2.list $L/batch2.log
sh /tmp/claude-0/s/015625868689/scratchpad/plants.sh > $L/plants.log 2>&1
sh /tmp/claude-0/s/015625868689/scratchpad/e2e.sh > $L/e2e.log 2>&1
echo "CHAIN DONE $(date -u +%H:%M:%SZ)" >> $L/e2e.log
