#!/bin/sh
# usage: lint-each.sh <tree> <out>  — every tests/lint test file ALONE; "<exit> <secs>s <file>  <Tests line>"
cd "$1" || exit 2
: > "$2"
for f in $(ls tests/lint/*.test.js tests/lint/**/*.test.js 2>/dev/null | sort -u); do
  t0=$(date +%s)
  npx vitest run "$f" > /tmp/lint-one.$$.log 2>&1
  rc=$?
  t1=$(date +%s)
  line=$(grep -E "^\s+Tests " /tmp/lint-one.$$.log | tail -1 | sed 's/^ *//')
  echo "$rc $((t1-t0))s $f  $line" >> "$2"
  if [ "$rc" != "0" ]; then grep -E "^ FAIL " /tmp/lint-one.$$.log | sed 's/^/    /' >> "$2"; fi
done
echo DONE >> "$2"
rm -f /tmp/lint-one.$$.log
