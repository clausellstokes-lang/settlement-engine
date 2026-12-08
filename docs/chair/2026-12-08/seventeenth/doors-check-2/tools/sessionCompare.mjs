// DOORS CHECK 2 — guarantee 1: compares two recorded sessions (base, join) and the join's stored values before and after.
import { readFileSync } from 'node:fs';
const [bp, jp] = process.argv.slice(2);
const B = JSON.parse(readFileSync(bp, 'utf8')), J = JSON.parse(readFileSync(jp, 'utf8'));
const bs = new Set(B.writes), js = new Set(J.writes);
const newInJoin = J.writes.filter((w) => !bs.has(w)), goneInJoin = B.writes.filter((w) => !js.has(w));
const keyOf = (w) => w.split(' ').slice(0, 3).join(' ');
const bKeys = new Set(B.writes.map(keyOf));
console.log(`writes: base ${B.writeCount} (${B.writes.length} distinct key+shape), join ${J.writeCount} (${J.writes.length} distinct)`);
console.log(`join writes not made on the base: ${newInJoin.length}`); for (const w of newInJoin) console.log(`  ${bKeys.has(keyOf(w)) ? 'SAME KEY, OTHER SHAPE' : 'NEW KEY'}: ${w.slice(0, 220)}`);
console.log(`base writes the join does not make: ${goneInJoin.length}`); for (const w of goneInJoin) console.log(`  ${w.slice(0, 160)}`);
const br = new Set(B.requests); const nr = J.requests.filter((r) => !br.has(r));
console.log(`requests (non-asset): base ${B.requests.length}, join ${J.requests.length}; join-only: ${nr.length}`); for (const r of nr) console.log(`  ${r.slice(0, 160)}`);
const cfg = (m) => { try { const c = JSON.parse(m.settlementforge).state.config; return JSON.stringify({ sw: c.useCustomContent, has: 'useCustomContent' in c, patron: [c.primaryDeityRef, c.primaryDeitySnapshot, c.cultDeitySnapshots] }); } catch { return 'unreadable'; } };
const pick = (m, re) => JSON.stringify(Object.keys(m).filter((k) => re.test(k)).sort().map((k) => [k, m[k]]));
for (const [label, S] of [['join', J], ['base', B]]) {
  console.log(`${label} stored values, before vs after the session:`);
  console.log(`  switch and patron (config): ${cfg(S.before) === cfg(S.after) ? 'byte-equal' : 'CHANGED'} ${cfg(S.after)}`);
  console.log(`  library (sf_custom_content*): ${pick(S.before, /^sf_custom_content/) === pick(S.after, /^sf_custom_content/) ? 'byte-equal' : 'CHANGED'}`);
  console.log(`  campaigns and their pins (sf_campaigns*): ${pick(S.before, /^sf_campaigns/) === pick(S.after, /^sf_campaigns/) ? 'byte-equal' : 'CHANGED'}`);
}
