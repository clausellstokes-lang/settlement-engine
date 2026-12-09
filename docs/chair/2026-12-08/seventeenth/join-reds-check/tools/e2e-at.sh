#!/bin/sh
# e2e-at.sh <worktree> <sha|-> <spec copy source|-> [playwright args...]
# Checks out <sha>, optionally drops a spec file over e2e/pinned-footer.spec.js (then restores it by git),
# runs the pinned-footer spec on Chromium, trace off, and prints the failed cases and the counts.
WT=$1; SHA=$2; SPEC=$3; shift 3
cd "$WT" || exit 2
if [ "$SHA" != "-" ]; then git checkout -q --detach -f "$SHA" || exit 2; fi
[ "$SPEC" != "-" ] && cp "$SPEC" e2e/pinned-footer.spec.js
LOG=$(mktemp)
npx playwright test e2e/pinned-footer.spec.js --project=chromium --trace off --reporter=list "$@" > "$LOG" 2>&1; code=$?
[ "$SPEC" != "-" ] && git checkout -q -- e2e/pinned-footer.spec.js
echo "at $(git rev-parse --short=10 HEAD) spec=$SPEC exit=$code log=$LOG"
grep -E '✘|[0-9]+ (passed|failed|flaky|skipped)|Error:' "$LOG" | sed 's/\x1b\[[0-9;]*m//g' | cut -c1-220 | head -30
exit $code
