// ENGINE STEP 14, (a4): the moved rows of u11-price-list.md by kind. node <this> <u11-price-list.md>
import { readFileSync } from 'node:fs';
const rows = readFileSync(process.argv[2], 'utf8').split('\n').filter((l) => /^\| (export|import) \|/.test(l));
const parse = (s) => (s === '(no row)' ? [] : s.split(' + ').map((x) => { const m = /^(.*) `([^`]*)`$/.exec(x.trim()); return { label: m[1], id: m[2] }; }));
const kinds = new Map();
for (const l of rows) {
  const cells = l.split(' | ').map((s) => s.trim());
  const o = parse(cells[2]); const n = parse(cells[3]); const c = Number(cells[4]);
  let kind;
  if (!o.length) kind = 'NEW ROW where the entry printed none';
  else if (!n.length) kind = 'ROW GONE (the goods table reads a service)';
  else if (n.length > o.length) kind = 'ONE ROW BECOMES SEVERAL';
  else if (o.map((r) => r.label).join() === n.map((r) => r.label).join()) kind = 'ID ONLY (the printed text equal)';
  else if (n.every((r) => !r.id.startsWith('supply.'))) kind = 'TO A CATALOGUE NAME (the column)';
  else kind = "TO THE GOOD'S OWN PRINTED NAME";
  const k = kinds.get(kind) || { distinct: 0, entries: 0 }; k.distinct += 1; k.entries += c; kinds.set(kind, k);
}
for (const [k, v] of kinds) console.log(`| ${k} | ${v.distinct} | ${v.entries} |`);
