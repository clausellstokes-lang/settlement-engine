#!/bin/sh
# worker.sh <k>: R4 at the tip on C<k> then V<k>
k=$1
for c in C V; do
  sh /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/t/build-tools/run-chunks.sh /home/user/wt-tip /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/bundle-r4-tip.mjs /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/plan-$c$k.json /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/R4-tip-$c$k.jsonl 300 10 >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/worker-$k.log 2>&1 || echo "WORKER $k FAIL $c" >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/worker-$k.log
done
echo "WORKER $k DONE $(date -u +%T)" >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/worker-$k.log
