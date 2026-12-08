// Summarise a g1 run: per kind of link, the distinct (requests, what shows) signatures and the cells each covers.
// usage: node g1sum.cjs <g1.json> [<other g1.json> to compare cell by cell]
const fs = require('fs');
const [, , A, B] = process.argv;
const a = JSON.parse(fs.readFileSync(A, 'utf8'));
const sig = (c) => JSON.stringify({ rpcs: [...new Set(c.rpcs)].sort(), share: c.shareAsked > 0, names: c.names, newLine: c.newLine, oldLine: c.oldLine, doors: c.doors, path: c.path.replace(/\?.*$/, '') });
const by = {};
for (const c of a) { const k = c.kind + ' ' + sig(c); (by[k] = by[k] || []).push(`${c.id}@${c.w}`); }
for (const [k, cells] of Object.entries(by)) console.log(cells.length, k);
console.log('errors', a.reduce((n, c) => n + c.errors, 0), 'off-origin', a.reduce((n, c) => n + c.off, 0), 'functions', [...new Set(a.flatMap((c) => c.fns))].join(','));
if (B) {
  const b = JSON.parse(fs.readFileSync(B, 'utf8'));
  const key = (c) => `${c.kind}/${c.id}/${c.w}`;
  const bm = new Map(b.map((c) => [key(c), c]));
  let same = 0; const diff = [];
  for (const c of a) { const o = bm.get(key(c)); if (o && sig(o) === sig(c)) same++; else diff.push(key(c) + '\n  A ' + sig(c) + '\n  B ' + (o ? sig(o) : 'missing')); }
  console.log(`cell by cell: ${same} of ${a.length} equal`); diff.slice(0, 6).forEach((d) => console.log(d));
}
