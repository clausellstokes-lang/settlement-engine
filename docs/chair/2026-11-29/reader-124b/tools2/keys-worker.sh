#!/bin/sh
for c in C V; do
  sh /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/t/build-tools/run-chunks.sh /home/user/wt-tip /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/bundle-keys-tip.mjs /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/t/rmeasure-tools/plan-$c.json /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/KEYS-tip-$c.jsonl 900 50 >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/keys-worker.log 2>&1 || echo "KEYS FAIL $c" >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/keys-worker.log
done
echo "KEYS DONE $(date -u +%T)" >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/keys-worker.log
