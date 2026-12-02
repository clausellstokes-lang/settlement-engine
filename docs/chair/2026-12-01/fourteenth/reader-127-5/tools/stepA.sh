#!/bin/sh
# READER 127-5 (9): builds line and tip, the entry's static closure, VERIFY_DIST first-paint test; every exit logged
S=/home/user/s5; T=$S/tools; R=$S/runs
date -u +"%T start builds"
for TR in line tip; do (cd /home/user/$TR && rm -rf dist && npm run build > $R/build-$TR.log 2>&1); echo "build $TR exit=$?"; node $T/closure.mjs /home/user/$TR/dist > $R/closure-$TR.json 2>&1; echo "closure $TR exit=$?"; (cd /home/user/$TR && VERIFY_DIST=1 sh scripts/gate-tail.sh -n 30 npx vitest run tests/build/vendorPdfLazy.test.js > $R/vpl-$TR.log 2>&1); echo "vendorPdfLazy VERIFY_DIST $TR exit=$?"; done
date -u +"%T end builds"
