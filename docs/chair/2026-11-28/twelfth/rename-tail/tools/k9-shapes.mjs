// node shapes.mjs <tree> <out.json>: the observed corpus's shapes (keys per shape) as the tree's producer builds them
import { writeFileSync } from 'node:fs';
const [tree, out] = process.argv.slice(2);
const m = await import(`${tree}/scripts/lib/observed-shape-corpus.mjs`);
const c = await m.buildObservedCorpus({});
writeFileSync(out, JSON.stringify({ shapes: Object.fromEntries(Object.entries(c.shapes).map(([k, v]) => [k, { rows: v.rows, keys: [...v.keys].sort() }])), meta: c.meta }));
console.log('shapes', Object.keys(c.shapes).length);
