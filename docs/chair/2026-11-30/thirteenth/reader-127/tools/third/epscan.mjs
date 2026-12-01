// READER 127 (third seat): every stored leaf of a births dir that holds "Elder Priest" (not "Elder Priestess") or "Elder Priestess",
// with its path; per town, the holder(s) of the office and their sex. node epscan.mjs <dir>
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const D = process.argv[2];
const MAN = /\bElder Priest\b(?!ess)/; const HER = /\bElder Priestess\b/i;
const out = { towns: 0, man: {}, her: {}, manTowns: new Set(), herTowns: new Set(), samples: [] };
function walk(v, p, cb) { if (v && typeof v === 'object') { for (const [k, x] of Object.entries(v)) walk(x, Array.isArray(v) ? `${p}[]` : `${p}.${k}`, cb); } else if (typeof v === 'string') cb(p, v); }
for (const c of ['C', 'V']) for (const f of readdirSync(`${D}/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const key = `${c}/${f.replace(/\.json\.gz$/, '')}`; out.towns++;
  const t = JSON.parse(gunzipSync(readFileSync(`${D}/${c}/${f}`)).toString('utf8'));
  const women = new Set((t.npcs || []).filter((n) => n.gender === 'female' && /^Elder Priest/.test(String(n.role))).map((n) => n.name));
  walk(t, '', (p, s) => {
    if (MAN.test(s)) { out.man[p] = (out.man[p] || 0) + 1; out.manTowns.add(key); if (women.size && [...women].some((w) => s.includes(w) || p.includes('npc1Role') || p.includes('npc2Role') || p.endsWith('.role'))) out.samples.push([key, p, s.slice(0, 160)]); }
    if (HER.test(s)) { out.her[p] = (out.her[p] || 0) + 1; out.herTowns.add(key); }
  });
}
console.log(JSON.stringify({ towns: out.towns, manTowns: out.manTowns.size, herTowns: out.herTowns.size }));
console.log('MAN paths', JSON.stringify(out.man));
console.log('HER paths', JSON.stringify(out.her));
console.log('HER towns', [...out.herTowns].join(' '));
console.log('MAN leaves in a town with a woman holder:', out.samples.length); for (const s of out.samples.slice(0, 40)) console.log('  ', JSON.stringify(s));
