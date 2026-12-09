#!/bin/sh
# b2.sh: AMENDS CHECK 2, part B2. hover.cjs on each named served build (label=url pairs), then the pixels of each
# row's picture compared: each tree's hover states beside its own rest, and each state of tree A beside tree B.
#   sh b2.sh <scratch> <worktree for playwright> <out dir> <A label> <B label> <label=url>...
S=$1; W=$2; O=$3; A=$4; B=$5; shift 5; D=$(cd "$(dirname "$0")" && pwd); mkdir -p "$O"
for lu in "$@"; do l=${lu%%=*}; u=${lu#*=}; node "$D/hover.cjs" "$W" "$u" "$l" "$O" > "$O/hover-$l.json" 2> "$O/hover-$l.err"; echo "$l: hover.cjs exit $?"; done
for lu in "$@"; do l=${lu%%=*}; for r in tiers living; do for s in onLabel onGap onLine; do [ -f "$O/$l-$r-$s.png" ] && python3 -I "$D/pxdiff.py" "$O/$l-$r-rest.png" "$O/$l-$r-$s.png"; done; done; done
for r in tiers living; do for s in rest onLabel onGap onLine; do python3 -I "$D/pxdiff.py" "$O/$A-$r-$s.png" "$O/$B-$r-$s.png"; done; done
