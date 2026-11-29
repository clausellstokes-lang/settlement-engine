#!/bin/sh
# final-gates.sh <sha> : the gates on a tip, in my scratch worktree /home/user/wt/tip: a fresh build, every voices test file ALONE,
# the dist tests under VERIFY_DIST=1, tests/lint WHOLE (with the JSON reporter beside it). No pipe reads an exit: gate-tail.sh.
SHA=$1; L=/home/user/rv2/logs/fin-$SHA; O=/home/user/rv2/out; TIP=/home/user/wt/tip
mkdir -p $L
cd $TIP || exit 9
git checkout -q --detach $SHA; echo "checkout exit $? HEAD $(git rev-parse --short HEAD); tracked files changed: $(git status --porcelain --untracked-files=no | wc -l) $(date -u)" > $L/gates.log
sh scripts/gate-tail.sh -n 30 npm run build > $L/build.log 2>&1; echo "build exit $? $(date -u)" >> $L/gates.log
for f in $(git ls-files tests | grep -iE "voice" | grep -vE "^tests/build/" | grep -E "\.test\.(js|jsx)$"); do
  n=$(echo $f | tr '/' '_')
  sh scripts/gate-tail.sh -n 12 npx vitest run $f > $L/alone-$n.log 2>&1; echo "alone $f exit $? $(grep -E '^ +Tests ' $L/alone-$n.log | tr -s ' ')" >> $L/gates.log
done
for f in tests/build/bootSmoke.test.js tests/build/voicesLinesChunk.test.js tests/build/voicesLinesLazy.test.js tests/build/pdfWorkerNoVoices.test.js tests/build/engineChunkLazy.test.js tests/build/vendorPdfLazy.test.js; do
  n=$(echo $f | tr '/' '_')
  VERIFY_DIST=1 sh scripts/gate-tail.sh -n 30 npx vitest run $f > $L/dist-$n.log 2>&1; echo "dist $f exit $? $(grep -E '^ +Tests ' $L/dist-$n.log | tr -s ' ')" >> $L/gates.log
done
[ -n "$RV2_SKIP_LINT" ] && { echo "lint whole SKIPPED (RV2_SKIP_LINT) $(date -u)" >> $L/gates.log; echo "GATES END $(date -u)" >> $L/gates.log; exit 0; }
sh scripts/gate-tail.sh -n 60 npx vitest run tests/lint --reporter=default --reporter=json --outputFile.json=$O/lint-$SHA.json > $L/lint.log 2>&1; echo "lint whole exit $? $(grep -E '^ +(Test Files|Tests) ' $L/lint.log | tr -s ' ' | tr '\n' ' ') $(date -u)" >> $L/gates.log
echo "GATES END $(date -u)" >> $L/gates.log
