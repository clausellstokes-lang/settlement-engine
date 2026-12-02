// READER 127-5 (6): what the EDGE narrator is handed for her, from its own prompt source (prompts.ts: summarizeSettlement and
// every refinement pass's extract) and its prebuilt grounding bundle, on 20 tip-born towns; against what the page prints for her
// (my table: oracle5.mjs's expectedPrint). No model is called. usage: node narr5-run.mjs <bundle> <rows.json> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [B, L, O] = process.argv.slice(2);
const P = await import(B);
const WT = new Set(['the priestess', 'the elder priestess', 'the senior priestess', 'the chief priestess']);
const FACE = { 'the dean': ['the senior priest', 'the senior priestess'], 'the bishop': ['the chief priest', 'the chief priestess'], 'the priest': ['the priest', 'the priestess'], 'the elder priest': ['the elder priest', 'the elder priestess'], 'the hospitaller': ['the keeper of the sick'], 'the reeve': ['the overseer'], 'the granary reeve': ['the granary keeper'], 'the peat-reeve': ['the peat-master'] };
const expectedPrint = (c, stored) => { if (stored === 'Elder Priest') return WT.has(c.title) ? 'Elder Priestess' : stored; const f = c.institution?.title; return stored === f && FACE[f]?.includes(c.title) ? c.title : stored; };
const rows = JSON.parse(readFileSync(L, 'utf8')); const out = { towns: 0, people: 0, handedBase: 0, handedForm: 0, notHanded: 0, townsTwoWords: 0, perTown: [], edgeGrounding: { people: 0, printsForm: 0, printsBase: 0, ex: [] } };
const collect = (v, acc) => { if (Array.isArray(v)) v.forEach((x) => collect(x, acc)); else if (v && typeof v === 'object') { if (typeof v.name === 'string' && 'role' in v) acc.push(v); Object.values(v).forEach((x) => collect(x, acc)); } return acc; };
for (const row of rows) {
  const t = JSON.parse(gunzipSync(readFileSync(row.file)).toString()); out.towns++;
  const people = (t.npcs || []).filter((n) => expectedPrint(n, n.role) !== n.role);
  const payloads = [['summary', P.summarizeSettlement(t)]];
  for (const [k, pass] of Object.entries(P.REFINEMENT_PASSES)) { try { payloads.push([k, pass.extract(JSON.parse(JSON.stringify(t)), { pinnedNpcIds: [] })]); } catch (e) { payloads.push([k, { ERR: String(e).slice(0, 80) }]); } }
  const town = { id: row.id, people: [] }; let two = false;
  for (const n of people) {
    const want = expectedPrint(n, n.role); const handed = [];
    for (const [k, p] of payloads) for (const o of collect(p, [])) if (o.name === n.name) handed.push(`${k}:${o.role}`);
    out.people++;
    if (!handed.length) out.notHanded++; else if (handed.some((h) => h.endsWith(`:${n.role}`))) { out.handedBase++; two = true; } else out.handedForm++;
    town.people.push({ name: n.name, stored: n.role, pagePrints: want, handed: [...new Set(handed)] });
  }
  if (two) out.townsTwoWords++;
  try { const g = P.edgeGrounding(t); for (const o of collect(g, [])) { const n = people.find((p) => p.name === o.name); if (!n) continue; out.edgeGrounding.people++; if (o.role === expectedPrint(n, n.role)) out.edgeGrounding.printsForm++; else { out.edgeGrounding.printsBase++; if (out.edgeGrounding.ex.length < 6) out.edgeGrounding.ex.push(`${row.id} ${o.name}: "${o.role}" (page: "${expectedPrint(n, n.role)}")`); } } } catch (e) { out.edgeGrounding.ex.push(`${row.id} ERR ${String(e).slice(0, 100)}`); }
  out.perTown.push(town);
}
writeFileSync(O, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ towns: out.towns, people: out.people, handedBase: out.handedBase, handedForm: out.handedForm, notHanded: out.notHanded, townsTwoWords: out.townsTwoWords, edgeGrounding: { ...out.edgeGrounding, ex: out.edgeGrounding.ex.length } }));
