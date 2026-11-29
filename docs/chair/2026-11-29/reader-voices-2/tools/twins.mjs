// node twins.mjs <corpus> : pages that print two quotes a reader would call the same remark (a shared run of four words, or
// most of the content words shared), at 732fd8451 and at the tip; plan level, all 900.
import { readFileSync, readdirSync } from 'node:fs';
const [CORPUS] = process.argv.slice(2);
const dir = '/home/user/rv2/out';
const rows = readdirSync(dir).filter((f) => new RegExp(`^plans-${CORPUS}\\.\\d+\\.jsonl$`).test(f)).flatMap((f) => readFileSync(`${dir}/${f}`, 'utf8').trim().split('\n').map((l) => JSON.parse(l)));
const names = Object.keys(rows[0].per);
const STOP = new Set('the a an and or of to in on at for with by is are was be it its their they them we us our this that as so not no who what when than then but from have has had do does did will would can could may might just still even every all some any more most much very too also only one two'.split(' '));
const words = (t) => t.toLowerCase().replace(/[^a-z' ]/g, ' ').split(/\s+/).filter(Boolean);
const shingles = (w, n = 4) => { const s = new Set(); for (let i = 0; i + n <= w.length; i++) s.add(w.slice(i, i + n).join(' ')); return s; };
const pairsOf = (plan) => {
  const out = []; const qs = plan.quotes;
  for (let i = 0; i < qs.length; i++) for (let j = i + 1; j < qs.length; j++) {
    const a = words(qs[i].text); const b = words(qs[j].text);
    const sa = shingles(a); const sb = shingles(b); const shared = [...sa].some((x) => sb.has(x));
    const ca = new Set(a.filter((w) => !STOP.has(w))); const cb = new Set(b.filter((w) => !STOP.has(w)));
    const inter = [...ca].filter((w) => cb.has(w)).length; const jac = inter / Math.max(1, Math.min(ca.size, cb.size));
    if (shared || (inter >= 3 && jac >= 0.6)) out.push({ a: qs[i], b: qs[j], shared, jac: Number(jac.toFixed(2)), sameTab: qs[i].tab === qs[j].tab });
  }
  return out;
};
const tot = {}; const ex = {};
for (const r of rows) {
  let prev = null; for (const n of names) { if (r.per[n].same) r.per[n].plan = prev; prev = r.per[n].plan; }
  for (const [lab, n] of [['base', '732fd8451'], ['tip', '23c6d4d15']]) {
    const ps = pairsOf(r.per[n].plan);
    tot[lab] ||= { pairs: 0, towns: 0, sameTab: 0 }; tot[lab].pairs += ps.length; tot[lab].towns += ps.length ? 1 : 0; tot[lab].sameTab += ps.filter((p) => p.sameTab).length;
    (ex[lab] ||= []).push(...ps.map((p) => `${r.seed}${p.sameTab ? ' [ONE TAB]' : ''}: "${p.a.text}" (${p.a.k}) / "${p.b.text}" (${p.b.k})`));
  }
}
console.log(CORPUS, JSON.stringify(tot));
const baseSet = new Set(ex.base); const tipOnly = ex.tip.filter((x) => !baseSet.has(x));
console.log(`pairs at the tip not at the base: ${tipOnly.length}`); for (const x of tipOnly.slice(0, 14)) console.log('   ', x.slice(0, 300));
