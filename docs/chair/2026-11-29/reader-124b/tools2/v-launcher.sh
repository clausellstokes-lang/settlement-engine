#!/bin/sh
# keeps at most 4 rboot processes on the machine; launches V sub-part k when a slot frees
for k in 0 1 2 3 4 5 6 7; do
  while [ $(pgrep -fc "rboot-plain.mjs") -ge 4 ]; do sleep 20; done
  N=$(python3 -c "import json;print(len(json.load(open('/tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/plan-Vs'+str($k)+'.json'))))")
  nohup sh /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/t/build-tools/run-chunks.sh /home/user/wt-tip /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/bundle-r4-tip.mjs /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/plan-Vs$k.json /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/R4-tip-Vs$k.jsonl $N 10 >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/v-launcher-$k.log 2>&1 &
  echo "$(date -u +%T) launched Vs$k ($N rows)" >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/v-launcher.log
  sleep 30
done
echo "$(date -u +%T) all launched" >> /tmp/claude-0/-home-user-settlement-engine/aba1d098-b19c-5573-b38e-48de81b607c8/scratchpad/r2/v-launcher.log
