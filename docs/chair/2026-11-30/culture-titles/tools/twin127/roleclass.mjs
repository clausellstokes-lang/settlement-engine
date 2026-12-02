// classify role-leaf differences A (the line) -> B: a 127 face's own form (HOLDER_TITLE_FORMS of the face), or a town that holds a government name (re-dealt, 127-11)
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B, FORMS] = process.argv.slice(2);
const forms = JSON.parse(readFileSync(FORMS, 'utf8'));
const GOV = /Church Council|Ecclesiastical Council|Council of Aldermen|Temple Council|High Temple Council|Council of Notables/;
const leaves = (t) => [...(t.npcs || []).map((n) => n.role), ...(t.relationships || []).flatMap((r) => [r.npc1Role, r.npc2Role])];
const out = { form: 0, redealtTown: 0, other: 0, otherEx: [], townsOther: new Set() };
for (const c of ['C', 'V']) for (const f of readdirSync(`${A}/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const ra = readFileSync(`${A}/${c}/${f}`), rb = readFileSync(`${B}/${c}/${f}`);
  const a = JSON.parse(gunzipSync(ra).toString('utf8')), b = JSON.parse(gunzipSync(rb).toString('utf8'));
  const la = leaves(a), lb = leaves(b); const gov = GOV.test(JSON.stringify(a.powerStructure || {})) || GOV.test(JSON.stringify(b.powerStructure || {}));
  if (la.length !== lb.length) { if (gov) out.redealtTown += Math.max(la.length, lb.length); else { out.other++; out.townsOther.add(`${c}/${f}`); } continue; }
  for (let i = 0; i < la.length; i++) { if (la[i] === lb[i]) continue; const fm = forms[la[i]]; if (fm && Object.values(fm).includes(lb[i])) out.form++; else if (gov) out.redealtTown++; else { out.other++; out.townsOther.add(`${c}/${f}`); if (out.otherEx.length < 10) out.otherEx.push(`${c}/${f}: ${la[i]} -> ${lb[i]}`); } }
}
out.townsOther = [...out.townsOther];
console.log(JSON.stringify(out, null, 1));
