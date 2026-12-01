// READER 127 (third seat): the players' lines naming a woman holder that the owner's page lacks, by kind
import { readFileSync, createReadStream } from 'node:fs';
import { createInterface } from 'node:readline';
const { OFFICE_WORDS } = await import('/home/user/w-tip/src/data/officeTitles.js');
const [HOLD, ...FILES] = process.argv.slice(2);
const H = JSON.parse(readFileSync(HOLD, 'utf8')); const by = new Map(); for (const h of H) { if (!by.has(h.town)) by.set(h.town, []); by.get(h.town).push(h); }
const kinds = {}; const odd = [];
for (const f of FILES) { const r = createInterface({ input: createReadStream(f) }); for await (const l of r) { if (!l.trim()) continue; const x = JSON.parse(l); const town = x.id.slice(2);
  const lines = (v) => Object.values(v || {}).flat(); const own = new Set(lines(x.views));
  for (const h of by.get(town) || []) for (const p of lines(x.shareViews).filter((s) => s.includes(h.name))) if (!own.has(p)) {
    const k = /^↳\d+ members/.test(p) ? 'members summary' : (OFFICE_WORDS.some((w) => p.includes(w)) ? 'HAS AN OFFICE WORD' : 'other');
    kinds[k] = (kinds[k] || 0) + 1; if (k !== 'members summary' && odd.length < 10) odd.push(`${town} ${h.name}: ${p.slice(0, 200)}`); } } }
console.log(JSON.stringify(kinds)); for (const o of odd) console.log('  ', o);
