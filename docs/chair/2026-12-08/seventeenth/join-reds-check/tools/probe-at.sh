#!/bin/sh
# probe-at.sh <worktree> <sha|-> <probe file> <dest dir in tree> <out file>
# Checks the worktree out at <sha>, copies the probe test in, runs it by name with PROBE_OUT set,
# removes it, and prints what it wrote. The probe is never committed in the worktree.
WT=$1; SHA=$2; PROBE=$3; DEST=$4; OUTF=$5
cd "$WT" || exit 2
if [ "$SHA" != "-" ]; then git checkout -q --detach -f "$SHA" || exit 2; fi
NAME=$(basename "$PROBE")
cp "$PROBE" "$DEST/$NAME"
PROBE_OUT="$OUTF" timeout 1500 npx vitest run "$DEST/$NAME" > "$OUTF.log" 2>&1
code=$?
rm -f "$DEST/$NAME"
echo "at $(git rev-parse --short=10 HEAD) probe=$NAME exit=$code"
[ -s "$OUTF" ] && cat "$OUTF" || tail -20 "$OUTF.log"
exit $code
