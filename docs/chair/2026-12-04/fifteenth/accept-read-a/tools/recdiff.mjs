// usage: node recdiff.mjs <a.json> <b.json> — lists the leaf paths whose values differ (array indices kept), first 40
import fs from 'node:fs';
const a = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')), b = JSON.parse(fs.readFileSync(process.argv[3], 'utf8'));
const out = [];
(function d(x, y, p) {
  if (out.length > 400) return;
  if (x === y) return;
  if (typeof x !== 'object' || typeof y !== 'object' || x === null || y === null) { out.push(p); return; }
  const ks = new Set([...Object.keys(x), ...Object.keys(y)]);
  for (const k of ks) d(x[k], y[k], `${p}.${k}`);
})(a, b, '');
const gen = out.map((p) => p.replace(/\.\d+(?=\.|$)/g, '[]'));
const counts = gen.reduce((m, p) => (m[p] = (m[p] || 0) + 1, m), {});
console.log(`${out.length} differing leaves`);
for (const [p, n] of Object.entries(counts).slice(0, 40)) console.log(`${n}\t${p}`);
