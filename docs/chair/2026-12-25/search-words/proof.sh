#!/bin/sh
# The whole proof in four parts side by side, summed. Arguments are handed to proof.mjs (`--search <dir>`).
cd "$(dirname "$0")/../../../.." || exit 1
out=$(mktemp -d)
for i in 0 1 2 3; do node docs/chair/2026-12-25/search-words/proof.mjs --json --part "$i/4" "$@" > "$out/$i.json" & done
wait
node -e '
const fs = require("fs"); const sum = {}; const bad = new Map();
for (const i of [0, 1, 2, 3]) { const p = JSON.parse(fs.readFileSync(process.argv[1] + "/" + i + ".json", "utf8"));
  for (const k in p.sum) sum[k] = (sum[k] || 0) + p.sum[k];
  for (const [k, b] of p.bad) { const h = bad.get(k) || { n: 0, one: b.one }; h.n += b.n; bad.set(k, h); } }
console.log(sum);
for (const [k, b] of [...bad].sort((a, b) => b[1].n - a[1].n)) console.log(b.n, k, "|", b.one);
' "$out"
