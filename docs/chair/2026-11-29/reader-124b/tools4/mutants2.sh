#!/bin/sh
# mutants2.sh <tree> <outdir> <name...>: each mutant planted alone in the scratch tree, the kind test and the pglite test run, the
# plant restored, the tree checked clean. FILES="<test files>" widens the run (default: the kind test and the pglite test). One line per mutant in <outdir>/SUMMARY.txt; each run's log beside it.
HERE=$(cd "$(dirname "$0")" && pwd); TREE=$1; OUT=$2; shift 2; mkdir -p $OUT
for m in "$@"; do
  cd $TREE || exit 9
  if [ "$m" = CLEAN ]; then f=none; else f=$(python3 $HERE/mutants2.py $TREE $m) || { echo "$m PLANT-FAILED" >> $OUT/SUMMARY.txt; continue; }; fi
  d=$(git -C $TREE diff --stat -- src | tail -1)
  t0=$(date -u +%T)
  npx vitest run ${FILES:-tests/domain/powerKindKeepsOnRename.test.js tests/security/powerDmKindNeverServed.pglite.test.js} > $OUT/$m.log 2>&1; rc=$?
  echo "exit=$rc" >> $OUT/$m.log
  python3 $HERE/../tools2/restore.py $TREE > /dev/null
  clean=$(git -C $TREE status --porcelain -- src tests | wc -l)
  tests=$(grep -E "^\s*Tests " $OUT/$m.log | tr -s ' ' | sed 's/\x1b\[[0-9;]*m//g')
  failed=$(grep -E "^\s*(×|✗|FAIL) " $OUT/$m.log | sed 's/\x1b\[[0-9;]*m//g' | sed -E 's/^\s*//' | cut -c1-150 | sort -u | tr '\n' '|')
  echo "$m | $f | $d | exit=$rc |$tests | $t0-$(date -u +%T) | restored-dirty=$clean | $failed" >> $OUT/SUMMARY.txt
done
echo "MUTANTS DONE $(date -u +%T)" >> $OUT/SUMMARY.txt
