#!/bin/sh
# batch.sh <list> <log>: one line per run, "<sha> <test file | probe:<probe file>:<dest dir>>"; one run at a time,
# in the placement worktree; each run's summary appended to <log>, then "BATCH EXIT 0" at the end.
HERE=$(cd "$(dirname "$0")" && pwd); WT=/home/user/jrc-place; LIST=$1; LOG=$2
OUTD=$(dirname "$LOG")
while read -r sha what; do
  [ -z "$sha" ] && continue
  case "$sha" in \#*) continue;; esac
  echo "### $(date -u +%H:%M:%SZ) $sha $what" >> "$LOG"
  case "$what" in
    probe:*) p=$(echo "$what" | cut -d: -f2); d=$(echo "$what" | cut -d: -f3)
             sh "$HERE/probe-at.sh" "$WT" "$sha" "$HERE/probes/$p" "$d" "$OUTD/$(basename $p).$sha.out" >> "$LOG" 2>&1 ;;
    *) sh "$HERE/run-at.sh" "$WT" "$sha" "$what" >> "$LOG" 2>&1 ;;
  esac
done < "$LIST"
echo "BATCH EXIT 0 $(date -u +%H:%M:%SZ)" >> "$LOG"
