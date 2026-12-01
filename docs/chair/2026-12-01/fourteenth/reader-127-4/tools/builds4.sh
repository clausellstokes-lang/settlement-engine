#!/bin/sh
# READER 127-4 (8): npm run build on the line, then the tip; each exit logged; then the entry's static closure (first paint)
S=/tmp/claude-0/-home-user-settlement-engine/45d77900-5573-5d06-bfa0-2c62155e9971/scratchpad
for T in line tip; do
  date -u +"%T start build $T"
  (cd /home/user/wt/$T && rm -rf dist && npm run build > $S/logs/build-$T.log 2>&1); E=$?
  echo "build $T exit $E"
  date -u +"%T end build $T"
  node $S/tools/closure.mjs /home/user/wt/$T/dist > $S/closure-$T.json 2>&1; echo "closure $T exit $?"
done
