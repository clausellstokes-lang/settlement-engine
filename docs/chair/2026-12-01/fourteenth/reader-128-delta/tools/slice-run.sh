#!/bin/sh
# READER 128 DELTA: slice-run.sh <tree root> <file list> <out dir> [parts, default 4]
# Runs the named test files ONLY (never a whole suite), in <parts> sequential parts, each through scripts/gate-tail.sh with
# vitest's JSON reporter, so every failing test is kept by file and title. Exit codes and logs in <out dir>. Resumable: a
# part whose .code exists is skipped. Nothing tracked in the tree changes.
ROOT=$1; LIST=$2; OUT=$3; N=${4:-4}
mkdir -p "$OUT"
TOTAL=$(grep -c . "$LIST")
PER=$(( (TOTAL + N - 1) / N ))
k=0
while [ "$k" -lt "$N" ]; do
  if [ ! -f "$OUT/part.$k.code" ]; then
    FROM=$(( k * PER + 1 )); TO=$(( (k + 1) * PER ))
    sed -n "${FROM},${TO}p" "$LIST" > "$OUT/part.$k.txt"
    echo "$(date -u +%T) part $k: $(wc -l < "$OUT/part.$k.txt") files" >> "$OUT/progress.log"
    ( cd "$ROOT" && nice -n 5 sh scripts/gate-tail.sh -n 40 npx vitest run --reporter=default --reporter=json --outputFile="$OUT/part.$k.json" $(cat "$OUT/part.$k.txt") > "$OUT/part.$k.log" 2>&1; echo $? > "$OUT/part.$k.code" )
    echo "$(date -u +%T) part $k exit $(cat "$OUT/part.$k.code")" >> "$OUT/progress.log"
  fi
  k=$((k + 1))
done
echo "$(date -u +%T) done" >> "$OUT/progress.log"
