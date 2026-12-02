#!/bin/sh
# READER 127-5 (7): the oracle mutants against the page test (set H), after post5.sh; one heavy run at a time
S=/home/user/s5; T=$S/tools; R=$S/runs
until grep -q 'POST exit' $S/logs/post5.log 2>/dev/null; do sleep 10; done
date -u +"%T start H mutants"
node $T/runmut5.mjs $T/mutants5H.json $R/mutants5H.jsonl > $R/mutants5H.log 2>&1; echo "H mutants exit=$?"
date -u +"%T end post6"
