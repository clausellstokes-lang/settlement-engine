#!/bin/sh
# READER 127-5 (8): the tip's slice reds re-run at the LINE by name; the safety reader probe at line and tip
S=/home/user/s5; T=$S/tools; R=$S/runs
node $T/slicemerge5.mjs $R/slice-tip.json $R/slice-tip-0.json $R/slice-tip-1.json $R/slice-tip-2.json $R/slice-tip-3.json; echo "merge exit=$?"
node -e "const j=JSON.parse(require('fs').readFileSync('$R/slice-tip.json','utf8')); const f=[...new Set(j.testResults.filter(r=>r.status==='failed').map(r=>r.name.replace(/^.*?\/(tests\/)/,'\$1')))]; console.log(f.join('\n'))" > $S/reds-tip-files.txt; echo "red files at tip: $(grep -c . $S/reds-tip-files.txt)"
date -u +"%T start reds at line"
(cd /home/user/line && sh scripts/gate-tail.sh -n 40 npx vitest run $(cat $S/reds-tip-files.txt) --reporter=json --outputFile=$R/reds-line.json > $R/reds-line.log 2>&1); echo "reds line exit=$?"
node $T/slicecmp5.mjs $R/slice-tip.json $S/known-reds-land129.tsv $S/results/slice-cmp.json $R/reds-line.json > $R/slice-cmp.log 2>&1; echo "slicecmp exit=$?"
date -u +"%T start safety probe line"
cp $T/zzR5SafetyProbe.test.jsx /home/user/line/tests/ui/zzR5SafetyProbe.test.jsx
(cd /home/user/line && R5_OUT=$R/safety-line.jsonl sh scripts/gate-tail.sh -n 20 npx vitest run tests/ui/zzR5SafetyProbe.test.jsx > $R/safety-line.log 2>&1); echo "safety line exit=$?"
rm -f /home/user/line/tests/ui/zzR5SafetyProbe.test.jsx
date -u +"%T start safety probe tip"
cp $T/zzR5SafetyProbe.test.jsx /home/user/tip/tests/ui/zzR5SafetyProbe.test.jsx
(cd /home/user/tip && R5_OUT=$R/safety-tip.jsonl sh scripts/gate-tail.sh -n 20 npx vitest run tests/ui/zzR5SafetyProbe.test.jsx > $R/safety-tip.log 2>&1); echo "safety tip exit=$?"
rm -f /home/user/tip/tests/ui/zzR5SafetyProbe.test.jsx
node $T/safetycmp5.mjs $R/safety-line.jsonl $R/safety-tip.jsonl $S/results/safety-cmp.json > $R/safety-cmp.log 2>&1; echo "safetycmp exit=$?"
date -u +"%T end E"
