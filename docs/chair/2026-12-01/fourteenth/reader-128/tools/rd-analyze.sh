#!/bin/sh
# READER 128: rd-analyze.sh <base run dir> <tip run dir> <tip tree root> <out dir> — every reading of the two corpus runs in one
# place: the tip run against the builder's stored 128b run (determinism), the leaf and line diff (Q1), U4 on the corpus (Q4),
# U2 on the rendered pages (Q3), the arrival class on the tip (Q2). Each output in <out dir>.
A=$1; B=$2; ROOT=$3; OUT=$4; mkdir -p "$OUT"
H=$(cd "$(dirname "$0")" && pwd)
node "$H/rd-vs-builder.mjs" "$B" "$ROOT/docs/chair/2026-11-30/page-truth/measure/b128" > "$OUT/tip-vs-builder-b128.txt" 2>&1
node "$H/rd-diff.mjs" "$A" "$B" "$OUT/diff.json" > "$OUT/diff-summary.json" 2>&1
node "$H/rd-u4.mjs" "$ROOT" "$A" "$B" > "$OUT/u4.json" 2>&1
node "$H/rd-u2.mjs" "$B" 20 > "$OUT/u2-tip.txt" 2>&1
node "$H/rd-arrival-size.mjs" "$B" > "$OUT/arrival-tip.txt" 2>&1
echo done
