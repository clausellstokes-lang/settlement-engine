#!/bin/sh
# run-at.sh <worktree> <sha|-> <test file> [vitest args...]
# Checks the worktree out at <sha> (detached; '-' keeps it as it is), runs ONE test file by name
# with vitest's JSON reporter, and prints the counts and each failed test's name and first message
# lines. The worktree must sit OUTSIDE the checkout and carry a node_modules link.
# Exit: vitest's own exit code. (JOIN-REDS CHECK, the seventeenth chair, 2026-12-08)
WT=$1; SHA=$2; FILE=$3; shift 3
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$WT" || exit 2
if [ "$SHA" != "-" ]; then git checkout -q --detach -f "$SHA" || exit 2; fi
OUT=$(mktemp -d)
npx vitest run "$FILE" "$@" --reporter=json --outputFile="$OUT/r.json" > "$OUT/r.log" 2>&1
code=$?
echo "at $(git rev-parse --short=10 HEAD) file=$FILE args=$* exit=$code log=$OUT/r.log"
if [ -s "$OUT/r.json" ]; then node "$HERE/summarize.cjs" "$OUT/r.json"; else tail -15 "$OUT/r.log"; fi
exit $code
