#!/bin/sh
# vt.sh <worktree name> <label> <test files...>: run the named test files by name through the tree's gate-tail,
# the whole output to logs/vt-<label>.log; prints the summary lines and the gate's own exit code.
S=/tmp/claude-0/s/215015382273/scratchpad
wt=$1; label=$2; shift 2
cd $S/wt/$wt || exit 9
sh scripts/gate-tail.sh -n 80 npx vitest run "$@" > $S/logs/vt-$label.log 2>&1
code=$?
echo "[$label] exit $code: $(grep -E '^\s*(Test Files|Tests)\s' $S/logs/vt-$label.log | tr -s ' ' | tr '\n' ';')"
exit $code
