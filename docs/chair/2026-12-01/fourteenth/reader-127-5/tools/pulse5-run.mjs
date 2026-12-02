// node pulse4-run.mjs <bundle> <groups.json> <out.json> <ticks> <force>
import { readFileSync, writeFileSync } from 'node:fs';
const [B, G, O, T, F] = process.argv.slice(2);
const { run } = await import(B);
const groups = JSON.parse(readFileSync(G, 'utf8'));
const out = [];
for (const g of groups) out.push(await run({ files: g.files, ticks: Number(T), force: Number(F), label: g.label }));
writeFileSync(O, JSON.stringify(out));
console.log('groups', out.length);
process.exit(0);
