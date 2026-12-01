#!/bin/sh
# READER 128: rd-build.sh <tree root> <out dir> — the cost of a tree, measured as PAGE-TRUTH 2 measured it: a fresh
# `npm run build` (dist/ is the build's own output, removed by the build itself), the first paint (the entry module and every
# modulepreload index.html names: raw, gzip -9, Brotli 11; the builder's tools/pt-first-paint.js run as .cjs), every worker
# and lazy chunk's raw bytes, and `VERIFY_DIST=1` tests/build through scripts/gate-tail.sh. Exit codes in <out>/*.code.
ROOT=$1; OUT=$2; mkdir -p "$OUT"
HERE=$(cd "$(dirname "$0")" && pwd)
cd "$ROOT" || exit 2
npm run build > "$OUT/build.log" 2>&1; echo $? > "$OUT/build.code"
cp "$HERE/rd-first-paint.cjs" "$OUT/rd-first-paint.cjs"
node "$OUT/rd-first-paint.cjs" "$ROOT/dist" list > "$OUT/first-paint.txt" 2>&1; echo $? > "$OUT/first-paint.code"
( cd "$ROOT/dist/assets" && for f in *; do printf '%s\t%s\n' "$(wc -c < "$f")" "$f"; done ) | sort -k2 > "$OUT/assets.tsv"
VERIFY_DIST=1 sh scripts/gate-tail.sh -n 80 npx vitest run tests/build > "$OUT/tests-build.log" 2>&1; echo $? > "$OUT/tests-build.code"
