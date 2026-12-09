#!/bin/sh
for r in Abase-1 Atip-1 Abase-2 Atip-2; do
  b=${r%-*}
  node /tmp/claude-0/s/215015382273/scratchpad/wt/Atip/docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs take --work /tmp/claude-0/s/215015382273/scratchpad/work/$b --out /tmp/claude-0/s/215015382273/scratchpad/runs/$r --only gallery --widths 1440 --chromium /opt/pw-browsers/chromium > /tmp/claude-0/s/215015382273/scratchpad/logs/take-$r.log 2>&1; echo "take $r exit $?"
done
for p in "Abase-1 Abase-2" "Atip-1 Atip-2" "Abase-1 Atip-1" "Abase-2 Atip-2"; do
  set -- $p; node /tmp/claude-0/s/215015382273/scratchpad/wt/Atip/docs/chair/2026-12-08/seventeenth/rebuild-guard/tools/proofPages.mjs compare /tmp/claude-0/s/215015382273/scratchpad/runs/$1 /tmp/claude-0/s/215015382273/scratchpad/runs/$2 --md /tmp/claude-0/s/215015382273/scratchpad/out/a4-$1-vs-$2.md > /tmp/claude-0/s/215015382273/scratchpad/logs/cmp-$1-$2.log 2>&1; echo "compare $1 $2 exit $?"
done
