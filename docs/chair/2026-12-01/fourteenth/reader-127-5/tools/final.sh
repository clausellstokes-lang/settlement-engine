#!/bin/sh
# READER 127-5: the gates, the builds and the mutants, one heavy run at a time; every exit logged
S=/home/user/s5; T=$S/tools; R=$S/runs
date -u +"%T start slice tip (in /home/user/mut, unmutated)"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 40 npx vitest run $(cat $S/slice-tip.txt) --reporter=json --outputFile=$R/slice-tip.json > $R/slice-tip.log 2>&1); echo "slice tip exit=$?"
date -u +"%T start builds"
for TR in line tip; do (cd /home/user/$TR && rm -rf dist && npm run build > $R/build-$TR.log 2>&1); echo "build $TR exit=$?"; node $T/closure.mjs /home/user/$TR/dist > $R/closure-$TR.json 2>&1; echo "closure $TR exit=$?"; (cd /home/user/$TR && VERIFY_DIST=1 sh scripts/gate-tail.sh -n 30 npx vitest run tests/build/vendorPdfLazy.test.js > $R/vpl-$TR.log 2>&1); echo "vendorPdfLazy VERIFY_DIST $TR exit=$?"; done
date -u +"%T start lint tip"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 60 npx vitest run tests/lint --reporter=json --outputFile=$R/lint-tip.json > $R/lint-tip.log 2>&1); echo "lint tip exit=$?"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 20 npm run typecheck:ratchet > $R/tc-ratchet-tip.log 2>&1); echo "typecheck ratchet tip exit=$?"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 20 npm run typecheck:domain:strict > $R/tc-strict-tip.log 2>&1); echo "typecheck strict tip exit=$?"
date -u +"%T start mutants control"
(cd /home/user/mut && sh scripts/gate-tail.sh -n 40 npx vitest run tests/domain/titleKeyDoor127.test.js tests/domain/officeTwinRules127.test.js tests/domain/roleHandOver127.test.js tests/generators/tieKeyFace127.test.js tests/domain/seatHatsFace127.test.js tests/generators/people/representatives.test.js tests/generators/people/styledTitleOnRows.test.js tests/generators/regenPreservesUserCanon.test.js tests/domain/dossier/seatHolder.test.js tests/data/faceKeyMatchers127.test.js tests/generators/cultureTrueFormsGround127.test.js tests/domain/storedTitleHonorific127.test.js tests/components/officeOneWord127.test.jsx tests/components/seatWordsOnce.test.jsx > $R/mut-control.log 2>&1); echo "mutant control exit=$?"
date -u +"%T start mutants"
node $T/runmut5.mjs $T/mutants5.json $R/mutants5.jsonl > $R/mutants5.log 2>&1; echo "mutants exit=$?"
date -u +"%T end final"
