// READER 127 (third seat): crisisHolderAdmits for every declared holder row, every card: tip code on tip births against
// tip code on 1ef21e695 births (the twin: only the office word differs), and line code on line births; listed by card.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const T = await import('/home/user/w-tip/src/data/stressInstitutionEffects.js');
const L = await import('/home/user/w-line/src/data/stressInstitutionEffects.js');
const holders = []; (function walk(o, p) { if (!o || typeof o !== 'object') return; if (Array.isArray(o)) { o.forEach((x, i) => walk(x, `${p}[${i}]`)); return; } if (o.holder && typeof o.holder === 'object') holders.push({ at: p, holder: o.holder, secret: String(o.secret || '').slice(0, 70) }); for (const [k, v] of Object.entries(o)) walk(v, `${p}.${k}`); })(T.STRESS_INSTITUTION_EFFECTS, '');
const ld = (t, k) => JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/${t}/${k}.json.gz`)).toString('utf8'));
const out = []; let checks = 0;
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/tip/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const k = `${c}/${f.replace('.json.gz', '')}`; const tip = ld('tip', k); const prev = ld('prev', k);
  const pm = new Map((prev.npcs || []).map((n) => [n.id, n]));
  for (const n of tip.npcs || []) { const p = pm.get(n.id); if (!p) continue;
    for (const h of holders) { checks++; const a = T.crisisHolderAdmits(h.holder, p); const b = T.crisisHolderAdmits(h.holder, n); if (a !== b) out.push({ town: k, name: n.name, gender: n.gender, prevRole: p.role, tipRole: n.role, at: h.at, secret: h.secret, prev: a, tip: b }); } }
}
console.log(JSON.stringify({ holders: holders.length, checks, differ: out.length, cards: new Set(out.map((o) => `${o.town}|${o.name}`)).size }));
const byRow = {}; for (const o of out) byRow[o.at] = (byRow[o.at] || 0) + 1; console.log('rows:', JSON.stringify(byRow));
for (const o of out.slice(0, 12)) console.log(' ', JSON.stringify(o));
console.log('NOT_HEAD rows (holder.notRoles incl. priest):', holders.filter((h) => (h.holder.notRoles || []).includes('priest')).map((h) => `${h.at} "${h.secret}"`).join('\n   '));
