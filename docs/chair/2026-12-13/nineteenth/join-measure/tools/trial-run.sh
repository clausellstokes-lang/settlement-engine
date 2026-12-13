#!/bin/sh
# JOIN MEASURE 1, unit 4: the gates and the named tests of ONE trial merge, in a scratch worktree, PUSHED NOWHERE.
#
# HOW TO RUN (from the repository's checkout, node_modules installed there by `npm ci`):
#   sh docs/chair/2026-12-13/nineteenth/join-measure/tools/trial-run.sh <scratch root> <out dir> <start commit> <lane> [<lane> ...]
#
# Makes the merge of the lanes in order onto <start commit> with tools/trial-merge.sh in <scratch root>/wt, and, if
# every step is clean: links the checkout's node_modules into the worktree; runs the three push gates there
# (typecheck:ratchet, typecheck:domain:strict, lint) through scripts/gate-tail.sh; then runs by name, in one vitest
# run with a JSON report, every test file (*.test.*) that ANY of the lanes changes against its merge base with the
# base and that stands in the merged tree. Writes into <out dir>: merge.txt, gates.txt (each gate's exit and its last
# figure line), tests.json, tests-list.txt. With TESTBASE=<sha> in the environment the named test files are those each
# lane changes against its merge base with that commit (for a lane merged onto the trunk: its own work alone). Removes the worktree at the end. One heavy run at a time: run these in
# sequence, never two at once.
set -u
ROOT="$1"; OUT="$2"; START="$3"; shift 3
REPO=$(git rev-parse --show-toplevel)
TOOLS="$REPO/docs/chair/2026-12-13/nineteenth/join-measure/tools"
BASE=${TESTBASE:-cdd43784ba505aab9a3b9dbe4c02002aa6e83abd}
mkdir -p "$OUT"
WT="$ROOT/wt"
git worktree remove --force "$WT" >/dev/null 2>&1
rm -rf "$WT"
if ! sh "$TOOLS/trial-merge.sh" "$WT" "$START" "$@" > "$OUT/merge.txt" 2>&1; then
  echo "NOT CLEAN" >> "$OUT/merge.txt"
  git -C "$WT" merge --abort >/dev/null 2>&1
  git worktree remove --force "$WT" >/dev/null 2>&1
  exit 1
fi
[ -e "$WT/node_modules" ] || ln -s "$REPO/node_modules" "$WT/node_modules"
cd "$WT" || exit 2
: > "$OUT/gates.txt"
for G in typecheck:ratchet typecheck:domain:strict lint; do
  TMPDIR="$ROOT" sh scripts/gate-tail.sh -n 6 npm run "$G" > "$OUT/gate-$G.log" 2>&1
  C=$?
  F=$(grep -E 'typecheck-ratchet\]|domain-strict\]|problems|error' "$OUT/gate-$G.log" | grep -v 'gate-tail' | tail -n 1)
  echo "$G exit=$C $F" >> "$OUT/gates.txt"
done
for L in "$@"; do
  TIP=$(git rev-parse "refs/jm/heads/$L")
  MB=$(git merge-base "$BASE" "$TIP")
  git diff --no-renames --name-only "$MB" "$TIP" -- 'tests/**' 'src/**' | grep -E '\.test\.(js|jsx|mjs|ts|tsx)$'
done | sort -u | while read -r F; do
  [ -f "$F" ] && echo "$F"
done > "$OUT/tests-list.txt"
if [ -s "$OUT/tests-list.txt" ]; then
  TMPDIR="$ROOT" sh scripts/gate-tail.sh -n 5 npx vitest run --reporter=json --outputFile.json="$OUT/tests.json" $(cat "$OUT/tests-list.txt") > "$OUT/tests.log" 2>&1
  echo "tests exit=$?" >> "$OUT/gates.txt"
else
  echo "tests none" >> "$OUT/gates.txt"
fi
cd "$REPO" || exit 2
git worktree remove --force "$WT" >/dev/null 2>&1
exit 0
