import { readFileSync } from 'node:fs';
const rd = (f) => new Map(readFileSync(f, 'utf8').trim().split('\n').map((l) => JSON.parse(l)).map((j) => [j.id, j]));
const flat = (v, out = []) => { if (typeof v === 'string') out.push(v); else if (Array.isArray(v)) v.forEach((x) => flat(x, out)); else if (v && typeof v === 'object') Object.values(v).forEach((x) => flat(x, out)); return out; };
const WORDS = ['mother superior', 'father abbot', 'the chief priestess', 'the overseer', 'the senior priest', 'the dean', 'the granary reeve', 'the granary keeper', 'dean', 'granary'];
const linesOf = (h, s) => { const out = []; for (const k of ['views', 'shareViews']) for (const [tab, ls] of Object.entries(h?.[k] || {})) for (const l of ls) out.push(`${k}/${tab}\t${l}`); for (const [k, v] of Object.entries(s || {})) { if (['id', 'ms'].includes(k)) continue; for (const l of flat(v)) out.push(`${k}\t${l}`); } return out.filter((l) => WORDS.some((w) => l.toLowerCase().includes(w))); };
const HT = rd('/tmp/claude-0/plant/h.tip9.jsonl'), ST = rd('/tmp/claude-0/plant/s.tip9.jsonl'), HC = rd('/tmp/claude-0/plant/h.c.jsonl'), SC = rd('/tmp/claude-0/plant/s.c.jsonl');
for (const id of HT.keys()) {
  const a = new Set(linesOf(HC.get(id), SC.get(id))), b = new Set(linesOf(HT.get(id), ST.get(id)));
  const onlyC = [...a].filter((l) => !b.has(l)), onlyT = [...b].filter((l) => !a.has(l));
  const err = [HT.get(id)?.error, HC.get(id)?.error, ...Object.keys(ST.get(id) || {}).filter((k) => /Err$/.test(k)), ...Object.keys(SC.get(id) || {}).filter((k) => /Err$/.test(k))].filter(Boolean);
  console.log(`== ${id}: lines naming them: 1ef21e695 ${a.size}, tip ${b.size}; only at 1ef21e695 ${onlyC.length}, only at tip ${onlyT.length}; errors ${err.length}`);
  for (const l of onlyC.slice(0, 4)) console.log('   1ef: ' + l.slice(0, 170));
  for (const l of onlyT.slice(0, 4)) console.log('   tip: ' + l.slice(0, 170));
}
