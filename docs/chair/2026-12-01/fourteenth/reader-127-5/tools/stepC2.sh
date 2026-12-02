#!/bin/sh
# READER 127-5 (7): the two survivors of set F, against every test that imports their module unmocked (and the page and grid tests)
S=/home/user/s5; T=$S/tools; R=$S/runs
date -u +"%T start X mutants"
rm -f $R/mutants5X.jsonl; node $T/runmut5.mjs $T/mutants5X.json $R/mutants5X.jsonl > $R/mutants5X.log 2>&1; echo "X mutants exit=$?"
(cd /home/user/mut && git status --short | grep -v node_modules); echo "mut tree checked"
date -u +"%T end C2"
