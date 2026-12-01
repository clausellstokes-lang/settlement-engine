// per surface: the doubled office ("<name>, the priestess and Elder Priest" / "the boat-master and Headman"), the man's office
// form and her form, for the 15 towns, e0b8 against the tip
import { readFileSync } from 'node:fs';
const S = ['foundry', 'pdf', 'tonight', 'grounding', 'voices', 'session', 'search'];
const res = {};
for (const t of ['e0b8', 'tip']) {
  for (const l of readFileSync(`/home/user/scratch/render/surf-${t}.jsonl`, 'utf8').trim().split('\n')) {
    const r = JSON.parse(l);
    const errs = Object.keys(r).filter((k) => k.endsWith('Err') || k === 'error'); if (errs.length) console.log('ERR', t, r.id, errs.map((k) => `${k}: ${String(r[k]).slice(0, 120)}`).join(' | '));
    for (const s of S) {
      const txt = s === 'search' ? Object.values(r.search || {}).flat().join('\n') : (r[s] || []).join('\n');
      const c = (re) => (txt.match(re) || []).length;
      const k = `${t} ${s}`; res[k] ||= { doubled: 0, elderPriestMan: 0, elderPriestess: 0, headmanAfterBoat: 0 };
      res[k].doubled += c(/the priestess and Elder Priest|the boat-master and Headman/g);
      res[k].elderPriestMan += c(/\bElder Priest\b(?!ess)/g);
      res[k].elderPriestess += c(/\bElder Priestess\b/g);
    }
  }
}
for (const [k, v] of Object.entries(res)) console.log(k.padEnd(16), JSON.stringify(v));
