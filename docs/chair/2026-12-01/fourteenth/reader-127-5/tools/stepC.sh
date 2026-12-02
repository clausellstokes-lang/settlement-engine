#!/bin/sh
# READER 127-5 (7): the mutant control (unmutated), my 22 mutants on set F (or the named file), then 7 on the page tests (set H)
S=/home/user/s5; T=$S/tools; R=$S/runs
date -u +"%T start mutants control"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 40 npx vitest run tests/domain/titleKeyDoor127.test.js tests/domain/officeTwinRules127.test.js tests/domain/roleHandOver127.test.js tests/generators/tieKeyFace127.test.js tests/domain/seatHatsFace127.test.js tests/generators/people/representatives.test.js tests/generators/people/styledTitleOnRows.test.js tests/generators/regenPreservesUserCanon.test.js tests/domain/dossier/seatHolder.test.js tests/data/faceKeyMatchers127.test.js tests/generators/cultureTrueFormsGround127.test.js tests/domain/storedTitleHonorific127.test.js tests/components/officeOneWord127.test.jsx tests/components/seatWordsOnce.test.jsx > $R/mut-control.log 2>&1); echo "mutant control exit=$?"
date -u +"%T start mutants"
rm -f $R/mutants5.jsonl; node $T/runmut5.mjs $T/mutants5.json $R/mutants5.jsonl > $R/mutants5.log 2>&1; echo "mutants exit=$?"
date -u +"%T start H mutants"
rm -f $R/mutants5H.jsonl; node $T/runmut5.mjs $T/mutants5H.json $R/mutants5H.jsonl > $R/mutants5H.log 2>&1; echo "H mutants exit=$?"
(cd /home/user/mut && git status --short | grep -v node_modules); echo "mut tree checked"
date -u +"%T end C"
