#!/bin/sh
# HOOK-SLOTS DESIGN: assemble the scratch tools beside SAMENESS-MEASURE's (lane/sameness-measure-2026-11-30 at c01d7d08d:
# docs/chair/2026-11-30/sameness/tools/). slots.mjs = analyze.mjs lines 1-166 (the class rules, the captions, the cut, the
# mask; verbatim) + slots-body.mjs. Usage: sh assemble.sh <sameness tools dir> <work dir>
SAME=$1; W=$2; HERE=$(cd "$(dirname "$0")" && pwd)
mkdir -p "$W"
cp "$SAME"/build.mjs "$SAME"/rboot.mjs "$SAME"/run.sh "$SAME"/harness.jsx "$W"/
cp "$HERE"/*.jsx "$HERE"/slotSpec.mjs "$HERE"/render-census.mjs "$W"/
sed -n 1,166p "$SAME"/analyze.mjs > "$W"/slots.mjs && cat "$HERE"/slots-body.mjs >> "$W"/slots.mjs
echo "assembled in $W"
