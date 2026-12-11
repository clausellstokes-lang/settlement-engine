#!/bin/sh
# merge-read.sh: the file read of Q5 (LOOK CHECK 1, 2026-12-11), reproducible from any clone. It writes nothing to the
# repository: `git merge-tree --write-tree` computes each merge in the object store only, and nothing is pushed.
# Usage (from the repository root, after `git fetch --unshallow origin` on a shallow clone):
#   sh docs/chair/2026-12-11/eighteenth/look-check/tools/merge-read.sh [look-tip]
# It prints, for each lane, the conflicted files, the conflict hunks' places, and the plant numbers each side of
# scripts/mutation-sweep.sh adds (the one clash found: both sides number plants 143 to 154).
TIP="${1:-a4d91908b306b933295448d9986de3f9fb479e8c}"
for LANE in lane/fourth-join-2026-12-06 lane/shared-controls-2026-12-08 lane/site-ground-2026-12-08; do
  git fetch -q origin "$LANE" || { echo "fetch failed: $LANE"; continue; }
  THEIRS=$(git rev-parse FETCH_HEAD)
  echo "=== $LANE at $THEIRS (merge base $(git merge-base "$TIP" "$THEIRS"))"
  TREE=$(git merge-tree --write-tree --no-messages "$TIP" "$THEIRS" | head -1)
  git merge-tree --write-tree --name-only --no-messages "$TIP" "$THEIRS" | tail -n +2 | while read -r F; do
    echo "  conflict: $F, markers at lines: $(git show "$TREE:$F" | grep -n '^<<<<<<<\|^=======$\|^>>>>>>>' | cut -d: -f1 | tr '\n' ' ')"
  done
  BASE=$(git merge-base "$TIP" "$THEIRS")
  for SIDE in "$TIP" "$THEIRS"; do
    echo "  plants added on ${SIDE}: $(git diff "$BASE" "$SIDE" -- scripts/mutation-sweep.sh | grep -o '^+# [0-9]\{2,3\}\.' | tr -d '+#. ' | tr '\n' ' ')"
  done
done
