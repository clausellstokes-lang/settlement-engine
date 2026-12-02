#!/bin/sh
# COLD-READ PILOT, SIZING (2026-11-30): size-run.sh <out dir> [shards per file, default 2] [plan dir, default the line's
# rename-tail plans]  Renders C and V (SAMENESS-MEASURE's corpora: 900 + 900 rows, `dp-<size>-<i>`) through
# size.owner.render.jsx and size.player.render.jsx, <shards> forks each, all at once, into <out>/{owner,player}.<k>.jsonl.
# Resumable: a re-run skips every town already written. Exit codes in <out>/<file>.<k>.code.
ROOT=$(cd "$(dirname "$0")/../../../../.." && pwd)
HERE=$(cd "$(dirname "$0")" && pwd)
OUT=$1; N=${2:-2}; PLANS=${3:-$ROOT/docs/chair/2026-11-28/twelfth/rename-tail/tools/plans}
mkdir -p "$OUT"
# One plan: C then V, each row tagged with its corpus, dealt round-robin to the shards (sizes interleave, so shards balance).
node -e "
const fs=require('fs'); const rows=[];
for (const c of ['C','V']) for (const r of JSON.parse(fs.readFileSync('$PLANS/plan-'+c+'.json','utf8'))) rows.push({ ...r, corpus: c });
for (let k=0;k<$N;k++) fs.writeFileSync('$OUT/plan.'+k+'.json', JSON.stringify(rows.filter((_,i)=>i%$N===k)));
console.log('rows', rows.length);"
for name in owner player; do
  cat > "$OUT/vitest.size.$name.config.mjs" <<EOF
import react from '$ROOT/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '$ROOT', plugins: [react()], test: { environment: 'node', include: ['$HERE/size.$name.render.jsx'], testTimeout: 900000, hookTimeout: 900000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
EOF
done
k=0
while [ "$k" -lt "$N" ]; do
  for name in owner player; do
    ( cd "$ROOT" && CRP_OUT="$OUT" CRP_SHARD=$k CRP_PLAN="$OUT/plan.$k.json" nice -n 10 node --max-old-space-size=4096 node_modules/vitest/vitest.mjs run --config "$OUT/vitest.size.$name.config.mjs" > "$OUT/$name.$k.log" 2>&1; echo $? > "$OUT/$name.$k.code" ) &
  done
  k=$((k + 1))
done
wait
for f in "$OUT"/*.code; do echo "$(basename "$f") $(cat "$f")"; done
for f in "$OUT"/owner.*.jsonl "$OUT"/player.*.jsonl; do [ -f "$f" ] && echo "$(basename "$f") $(wc -l < "$f")"; done
