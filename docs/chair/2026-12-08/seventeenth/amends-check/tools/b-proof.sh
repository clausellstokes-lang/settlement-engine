#!/bin/sh
# B: the proof tool on /about/guide, base beside tip, both widths (the tip's tool for both).
T=/tmp/claude-0/s/215015382273/scratchpad/wt/Btip/docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs
for r in Bbase Btip; do node $T take --work /tmp/claude-0/s/215015382273/scratchpad/work/$r --out /tmp/claude-0/s/215015382273/scratchpad/runs/guide-$r --only guide --chromium /opt/pw-browsers/chromium > /tmp/claude-0/s/215015382273/scratchpad/logs/take-guide-$r.log 2>&1; echo "take $r exit $?"; done
node $T compare /tmp/claude-0/s/215015382273/scratchpad/runs/guide-Bbase /tmp/claude-0/s/215015382273/scratchpad/runs/guide-Btip --md /tmp/claude-0/s/215015382273/scratchpad/out/b-guide-proof.md > /tmp/claude-0/s/215015382273/scratchpad/logs/cmp-guide.log 2>&1; echo "compare exit $?"
