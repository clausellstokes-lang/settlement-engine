#!/bin/sh
# JOINER 9: the one set of runs on the joined tree, one heavy run at a time.
# Usage (from anywhere; it cd-s to the checkout below, edit that path if yours differs):
#   RUNS_DIR=<scratch> sh one-set-of-runs.sh 1   (components ui hooks store copy design lint security lib, ~80 min)
#   RUNS_DIR=<scratch> sh one-set-of-runs.sh 2   (generators, then tests/domain in four shards)
#   RUNS_DIR=<scratch> sh one-set-of-runs.sh 3   (npm run build, VERIFY_DIST=1 tests/build, the six e2e specs each alone)
# Each run: its own <name>.log (the gate-tail tail and its exit) and <name>.json (vitest json); progress.log names each START/END.
# Run each part in the background (each under the two-hour limit); one part at a time.
cd /home/user/settlement-engine
R=${RUNS_DIR:?set RUNS_DIR to a scratch folder OUTSIDE the repository}
v() { name=$1; shift; echo "START $name $(date -u +%T)" >> $R/progress.log
  sh scripts/gate-tail.sh -n 60 npx vitest run "$@" --reporter=default --reporter=json --outputFile.json=$R/$name.json > $R/$name.log 2>&1
  echo "exit $?" >> $R/$name.log; echo "END $name $(date -u +%T) $(tail -1 $R/$name.log)" >> $R/progress.log; }
PART=${1:?part 1, 2 or 3}
if [ "$PART" = 1 ]; then for d in components ui hooks store copy design lint security lib; do v $d tests/$d; done; echo "PART 1 DONE $(date -u +%T)" >> $R/progress.log; exit 0; fi
if [ "$PART" = 2 ]; then v generators tests/generators; for k in 1 2 3 4; do v domain-$k tests/domain --shard=$k/4; done; echo "PART 2 DONE $(date -u +%T)" >> $R/progress.log; exit 0; fi
echo "START build $(date -u +%T)" >> $R/progress.log
sh scripts/gate-tail.sh -n 40 npm run build > $R/build.log 2>&1; echo "exit $?" >> $R/build.log
echo "END build $(date -u +%T) $(tail -1 $R/build.log)" >> $R/progress.log
echo "START build-tests $(date -u +%T)" >> $R/progress.log
VERIFY_DIST=1 sh scripts/gate-tail.sh -n 60 npx vitest run tests/build --reporter=default --reporter=json --outputFile.json=$R/buildtests.json > $R/buildtests.log 2>&1; echo "exit $?" >> $R/buildtests.log
echo "END build-tests $(date -u +%T) $(tail -1 $R/buildtests.log)" >> $R/progress.log
L=$R/pw-browsers; mkdir -p $L
for kind in chromium chromium_headless_shell; do
  want=$(node -e "const b=JSON.parse(require('fs').readFileSync('node_modules/playwright-core/browsers.json','utf8')).browsers.find(x=>x.name===process.argv[1].replace(/_/g,'-'));console.log(b?b.revision:'')" "$kind")
  have=$(ls -d /opt/pw-browsers/${kind}-[0-9]* 2>/dev/null | head -1)
  [ -n "$want" ] && [ -n "$have" ] && ln -sfn "$have" "$L/${kind}-${want}"
done
for d in /opt/pw-browsers/*-[0-9]*; do ln -sfn "$d" "$L/$(basename "$d")"; done
export PLAYWRIGHT_BROWSERS_PATH=$L
for s in open-doors landing-realm-capture realm-herald-gate regional-causality visual-polish pinned-footer; do
  echo "START e2e-$s $(date -u +%T)" >> $R/progress.log
  sh scripts/gate-tail.sh -n 40 npx playwright test "e2e/$s.spec.js" --trace off --reporter=list > $R/e2e-$s.log 2>&1; echo "exit $?" >> $R/e2e-$s.log
  echo "END e2e-$s $(date -u +%T) $(tail -1 $R/e2e-$s.log)" >> $R/progress.log
done
echo "ALL DONE $(date -u +%T)" >> $R/progress.log
