#!/bin/sh
# JOIN MEASURE 1, unit 4: one trial merge in a scratch worktree, PUSHED NOWHERE.
#
# HOW TO RUN (from the repository's checkout, after tools/inventory.mjs has fetched refs/jm/heads/*):
#   sh docs/chair/2026-12-13/nineteenth/join-measure/tools/trial-merge.sh <scratch dir> <start commit> <lane> [<lane> ...]
#
# It makes a DETACHED worktree at <scratch dir> (outside the repository) on <start commit> (the fourth join's tip, or a
# stack's last step), then for each lane in order: `git merge --no-commit --no-ff refs/jm/heads/<lane>`. A clean merge
# is committed IN THE SCRATCH WORKTREE ONLY (a detached HEAD, no branch, so that a next lane can be stacked on it; the
# hooks are not bypassed: a commit hook that refuses stops the script and is reported). A conflicted merge prints the
# conflicted files, each with its count of conflicted hunks, and stops there (merge left in place for reading; abort
# with `git -C <scratch dir> merge --abort`). Nothing is pushed: the worktree has no branch and no remote ref is
# written. Remove it after with `git worktree remove --force <scratch dir>`.
set -u
DIR="$1"; START="$2"; shift 2
REPO=$(git rev-parse --show-toplevel)
case "$DIR" in "$REPO"/*) echo "STOP: the scratch dir must stand outside the repository"; exit 2;; esac
git worktree add --detach "$DIR" "$START" >/dev/null 2>&1 || { echo "STOP: worktree add failed at $DIR"; exit 2; }
# the commit hook (lint-staged) needs the checkout's node_modules
ln -s "$REPO/node_modules" "$DIR/node_modules"
cd "$DIR" || exit 2
for LANE in "$@"; do
  TIP=$(git rev-parse "refs/jm/heads/$LANE")
  if git merge --no-commit --no-ff -m "trial: $LANE" "$TIP" >/tmp/jm-merge.$$ 2>&1; then
    if git diff --cached --quiet; then
      echo "STEP $LANE $TIP: NOTHING TO MERGE"
      git merge --abort 2>/dev/null
      continue
    fi
    T1=$(git write-tree)
    git commit -q -m "trial (scratch, pushed nowhere): $LANE at $TIP" >/tmp/jm-commit.$$ 2>&1 || { echo "STEP $LANE: COMMIT REFUSED BY ITS HOOK"; tail -n 20 /tmp/jm-commit.$$; exit 3; }
    echo "STEP $LANE $TIP: CLEAN -> $(git rev-parse HEAD)"
    T2=$(git rev-parse 'HEAD^{tree}')
    # the repository's pre-commit hook (lint-staged, eslint --fix) may rewrite staged files: name any it changed
    [ "$T1" = "$T2" ] || git diff --name-only "$T1" "$T2" | sed 's/^/  HOOK CHANGED /'
  else
    N=$(git diff --name-only --diff-filter=U | wc -l)
    echo "STEP $LANE $TIP: CONFLICT in $N file(s)"
    git diff --name-only --diff-filter=U | while read -r F; do
      if [ -f "$F" ]; then
        H=$(grep -c '^<<<<<<< ' "$F")
      else
        H=0
      fi
      ST=$(git status --porcelain -- "$F" | cut -c1-2)
      echo "  CONFLICT $ST $F hunks=$H"
    done
    exit 1
  fi
done
exit 0
