#!/bin/sh
# PAGE-TRUTH 128 (2026-11-30): pt-run.sh <tree root> <out dir> [shards, default 3] [parts, default birth,owner,session,player] [limit]
# Births C and V (SAMENESS-MEASURE's corpora, the line's rename-tail plans, 900 + 900 rows) in <tree root> (an archive of the
# commit being measured, node_modules symlinked in) through pt.measure.jsx, <shards> forks, into <out>/pt.<k>.jsonl.
# Resumable: a re-run skips every town already written. Exit codes in <out>/pt.<k>.code.
ROOT=$1; OUT=$2; N=${3:-3}; PARTS=${4:-birth,owner,session,player}; LIMIT=${5:-0}
HERE=$ROOT/docs/chair/2026-11-30/page-truth/tools
PLANS=$ROOT/docs/chair/2026-11-28/twelfth/rename-tail/tools/plans
mkdir -p "$OUT"
node -e "
const fs=require('fs'); let rows=[];
for (const c of ['C','V']) for (const r of JSON.parse(fs.readFileSync('$PLANS/plan-'+c+'.json','utf8'))) rows.push({ ...r, corpus: c });
if ($LIMIT > 0) { const per = {}; rows = rows.filter((r) => { const k = r.corpus + r.size; per[k] = (per[k] || 0) + 1; return per[k] <= $LIMIT; }); }
for (let k=0;k<$N;k++) fs.writeFileSync('$OUT/plan.'+k+'.json', JSON.stringify(rows.filter((_,i)=>i%$N===k)));
console.log('rows', rows.length);"
cat > "$OUT/vitest.pt.config.mjs" <<EOF
import react from '$ROOT/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '$ROOT', plugins: [react()], test: { environment: 'node', include: ['$HERE/pt.measure.jsx'], testTimeout: 900000, hookTimeout: 900000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
EOF
k=0
while [ "$k" -lt "$N" ]; do
  ( cd "$ROOT" && PT_OUT="$OUT" PT_SHARD=$k PT_PLAN="$OUT/plan.$k.json" PT_PARTS="$PARTS" nice -n 10 node --max-old-space-size=4096 node_modules/vitest/vitest.mjs run --config "$OUT/vitest.pt.config.mjs" > "$OUT/pt.$k.log" 2>&1; echo $? > "$OUT/pt.$k.code" ) &
  k=$((k + 1))
done
wait
for f in "$OUT"/pt.*.code; do echo "$(basename "$f") $(cat "$f")"; done
for f in "$OUT"/pt.*.jsonl; do [ -f "$f" ] && echo "$(basename "$f") $(wc -l < "$f")"; done
