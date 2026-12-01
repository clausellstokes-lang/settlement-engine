// READER 127 (third seat): the clergy word's four hand-banked lines, each proof re-run on the tip's C 900 + V 900 births:
// every card bearing the form has its face, its face's house stands in the town, and the town holds what `clergy` presumes
// (faithReadingOf: hasChurch, or a senior cleric), read by the tip's own facts reader.
import { readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const { factsOf } = await import('/home/user/w-tip/src/domain/facts/factsOf.js');
const FORMS = { 'the senior priestess': 'the dean', 'the chief priestess': 'the bishop', 'the elder priestess': 'the elder priest', 'the priestess': 'the priest' };
const R = {}; for (const f of Object.keys(FORMS)) R[f] = { cards: 0, faceOk: 0, houseOk: 0, clergyOk: 0, bad: [] };
for (const c of ['C', 'V']) for (const f of readdirSync(`/home/user/scratch/births/tip/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const t = JSON.parse(gunzipSync(readFileSync(`/home/user/scratch/births/tip/${c}/${f}`)).toString('utf8'));
  let facts = null;
  for (const n of t.npcs || []) { const form = n.title; if (!FORMS[form]) continue; const r = R[form]; r.cards++;
    const inst = n.institution || {}; if (inst.title === FORMS[form]) r.faceOk++;
    const houseKey = inst.key || inst.name; const stands = (t.institutions || []).some((i) => i && (i.name === houseKey || i.key === houseKey));
    if (stands || inst.kind === 'power') r.houseOk++;
    facts ??= factsOf(t); const ok = facts?.faith?.hasChurch === true || (facts?.faith && facts.faith.seniorCleric != null);
    if (ok) r.clergyOk++; else if (r.bad.length < 5) r.bad.push(`${c}/${f} ${n.name} kind=${inst.kind} house=${houseKey}`);
  }
}
console.log(JSON.stringify(R, null, 1));
