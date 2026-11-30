#!/bin/sh
# CULTURE-TITLES 127b / U12 (2026-11-30): u12-run.sh <tree root> <plan dir> <out prefix> [legacy]  — u12-births.mjs over the
# plan, 4 forks at once (row i to fork i % 4), into <out prefix>.<k>.jsonl, then cat into <out prefix>.jsonl. Exit codes in
# <out prefix>.<k>.code. One run; resumable (a town already written is skipped).
HERE=$(cd "$(dirname "$0")" && pwd)
L=$1; PLANS=$2; OUT=$3; MODE=${4:-}
k=0
while [ "$k" -lt 4 ]; do
  mkdir -p "$OUT.plans.$k"
  node -e "const fs=require('fs');for(const c of ['C','V']){const p=JSON.parse(fs.readFileSync('$PLANS/plan-'+c+'.json','utf8'));fs.writeFileSync('$OUT.plans.$k/plan-'+c+'.json',JSON.stringify(p.filter((_,i)=>i%4===$k)))}"
  ( nice -n 10 node --max-old-space-size=3072 "$HERE/u12-births.mjs" "$L" "$OUT.plans.$k" "$OUT.$k.jsonl" $MODE > "$OUT.$k.log" 2>&1; echo $? > "$OUT.$k.code" ) &
  k=$((k + 1))
done
wait
cat "$OUT".[0-3].jsonl > "$OUT.jsonl"
for f in "$OUT".*.code; do echo "$(basename "$f") $(cat "$f")"; done
wc -l < "$OUT.jsonl"
