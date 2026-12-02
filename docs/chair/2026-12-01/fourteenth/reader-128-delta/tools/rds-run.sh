#!/bin/sh
# READER 128 DELTA: rds-run.sh <tree root> <out dir> <stored run dir> [shards] [limit] — rd-run.sh for rds.measure.jsx (the
# stored-record render: each town read from <stored run dir>/t/, not born). (rd-run.sh's header follows.)
# READER 128 (2026-12-01): rd-run.sh <tree root> <out dir> [shards, default 3] [limit per corpus+size, default 0 = all]
# Births C and V (the rename-tail plans, 900 + 900; byte-identical to the eleventh chair's rmeasure plans) in <tree root>
# (a checkout of the commit being measured, node_modules linked) through rd.measure.jsx, <shards> forks, into
# <out>/rd.<k>.jsonl (a summary a town) and <out>/t/<corpus>-<seed>.json.gz (the town, the players' record, every line).
# Resumable: a town whose gz exists is skipped. Exit codes in <out>/rd.<k>.code. The tools are copied into the tree first
# (an untracked directory; nothing tracked is touched).
ROOT=$1; OUT=$2; STORED=$3; N=${4:-3}; LIMIT=${5:-0}
SRC=$(cd "$(dirname "$0")" && pwd)
HERE=$ROOT/docs/chair/2026-12-01/fourteenth/reader-128-delta/tools
PLANS=$ROOT/docs/chair/2026-11-28/twelfth/rename-tail/tools/plans
mkdir -p "$OUT" "$HERE"
[ "$SRC" = "$HERE" ] || cp "$SRC/rds.measure.jsx" "$SRC/walk.shared.mjs" "$SRC/birth.shared.mjs" "$HERE/"
node -e "
const fs=require('fs'); let rows=[];
for (const c of ['C','V']) for (const r of JSON.parse(fs.readFileSync('$PLANS/plan-'+c+'.json','utf8'))) rows.push({ ...r, corpus: c });
if ($LIMIT > 0) { const per = {}; rows = rows.filter((r) => { const k = r.corpus + r.size; per[k] = (per[k] || 0) + 1; return per[k] <= $LIMIT; }); }
rows = rows.filter((r) => fs.existsSync('$STORED/t/' + r.corpus + '-' + r.seed + '.json.gz')); // only the rows the stored run holds (resumable: run again to complete)
for (let k=0;k<$N;k++) fs.writeFileSync('$OUT/plan.'+k+'.json', JSON.stringify(rows.filter((_,i)=>i%$N===k)));
console.log('rows', rows.length);"
cat > "$OUT/vitest.rd.config.mjs" <<EOF
import react from '$ROOT/node_modules/@vitejs/plugin-react/dist/index.js';
export default { root: '$ROOT', plugins: [react()], test: { environment: 'node', include: ['$HERE/rds.measure.jsx'], testTimeout: 900000, hookTimeout: 900000, pool: 'forks', fileParallelism: false, server: { deps: { inline: [/@testing-library\\//] } } } };
EOF
k=0
while [ "$k" -lt "$N" ]; do
  ( cd "$ROOT" && RD_STORED="$STORED" RD_OUT="$OUT" RD_SHARD=$k RD_PLAN="$OUT/plan.$k.json" nice -n 10 node --max-old-space-size=4096 node_modules/vitest/vitest.mjs run --config "$OUT/vitest.rd.config.mjs" > "$OUT/rd.$k.log" 2>&1; echo $? > "$OUT/rd.$k.code" ) &
  k=$((k + 1))
done
wait
for f in "$OUT"/rd.*.code; do echo "$(basename "$f") $(cat "$f")"; done
for f in "$OUT"/rd.*.jsonl; do [ -f "$f" ] && echo "$(basename "$f") $(wc -l < "$f")"; done
ls "$OUT/t" | wc -l
