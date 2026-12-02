#!/bin/sh
# READER 127-5 (8): one quarter of the slice at the tip (in /home/user/mut, unmutated). usage: stepD.sh <part 0-3>
S=/home/user/s5; R=$S/runs; P=$1
date -u +"%T start slice part $P ($(grep -c . $S/slice-part$P.txt) files)"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 40 npx vitest run $(cat $S/slice-part$P.txt) --reporter=json --outputFile=$R/slice-tip-$P.json > $R/slice-tip-$P.log 2>&1); echo "slice part $P exit=$?"
date -u +"%T end slice part $P"
