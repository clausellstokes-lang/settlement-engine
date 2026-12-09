#!/bin/sh
S=/tmp/claude-0/s/215015382273/scratchpad
W="tests/components/doorSites.walker.test.js tests/lint/presumedThings.walker.test.js tests/lint/negativeAssertionAnchor.walker.test.js"
for t in Cbase Ctip; do
  cp $S/acProbeImportIntro.test.jsx $S/wt/$t/tests/components/acProbeImportIntro.test.jsx
  sh $S/vt.sh $t c2-probe-$t tests/components/acProbeImportIntro.test.jsx
  FL=$(grep -o -E '/[^ ]*gate-tail[^ ]*\.log' $S/logs/vt-c2-probe-$t.log | tail -1); grep -h "AC-RAW" "$FL" | sort -u > $S/out/c2-raw-$t.txt
  rm $S/wt/$t/tests/components/acProbeImportIntro.test.jsx
  sh $S/vt.sh $t c2-walkers-$t $W
done
sh $S/vt.sh Ctip c2-lane-arm tests/components/doorsCuresImportIntro.test.jsx
for t in Cbase Ctip; do cd $S/wt/$t && git status --porcelain | grep -v '^?? node_modules'; done; echo "status checked"
