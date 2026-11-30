#!/bin/sh
# READER 124b 2: builds.sh <outdir> <tree:tag>...: a FRESH dist per tree (the tree's own `npm run build`, dist removed first), copied to
# <outdir>/dist-<tag>; then tests/build under VERIFY_DIST=1 on that tree's own dist; exit codes in <outdir>/SUMMARY.txt. ONE at a time.
OUT=$1; shift; mkdir -p $OUT
for pair in "$@"; do TREE=${pair%%:*}; TAG=${pair##*:}; cd $TREE || exit 9
  rm -rf dist; t0=$(date -u +%T); npm run build > $OUT/build-$TAG.log 2>&1; rc=$?
  echo "build $TAG at $(git log --oneline -1 | cut -c1-12) | exit=$rc | $t0-$(date -u +%T)" >> $OUT/SUMMARY.txt
  [ $rc -eq 0 ] && rm -rf $OUT/dist-$TAG && cp -r dist $OUT/dist-$TAG
done
for pair in "$@"; do TREE=${pair%%:*}; TAG=${pair##*:}; cd $TREE || exit 9
  case "$TAG" in *notb) continue;; esac
  t0=$(date -u +%T); VERIFY_DIST=1 sh scripts/gate-tail.sh -n 80 npx vitest run tests/build > $OUT/tb-$TAG.log 2>&1; rc=$?
  echo "tests/build $TAG | exit=$rc | $t0-$(date -u +%T) | $(grep -aE '^\s*(Test Files|Tests) ' $OUT/tb-$TAG.log | sed 's/\x1b\[[0-9;]*m//g' | tr -s ' ' | tr '\n' ';')" >> $OUT/SUMMARY.txt
done
echo "BUILDS DONE $(date -u +%T)" >> $OUT/SUMMARY.txt
