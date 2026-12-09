#!/bin/sh
# probe-line.sh <worktree> <probe file> <dest dir> <out prefix> <sha>...: the probe at each sha in turn (one at a time).
WT=$1; PROBE=$2; DEST=$3; PFX=$4; shift 4
HERE=$(cd "$(dirname "$0")" && pwd)
for s in "$@"; do
  start=$(date +%s)
  sh "$HERE/probe-at.sh" "$WT" "$s" "$PROBE" "$DEST" "$PFX.$s.out"
  echo "  ($(( $(date +%s) - start )) s)"
done
