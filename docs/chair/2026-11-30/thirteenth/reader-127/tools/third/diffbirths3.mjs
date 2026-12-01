// READER 127: node diffbirths2.mjs <dirA> <dirB> <out.json> : born record (publicProse dropped) and the stamp, separately
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { canonPhrases, canonAll, GOV_RE } from './phrases3.mjs';
const [A, B, OUT] = process.argv.slice(2);
// the Faith tab's and income seam's display words, when they reach a stored stamp (U4, U6a)
const FAITH = [['parish churches', 'houses of worship'], ['parish church', 'house of worship'], ['cathedrals', 'great temples'], ['great cathedral', 'grand temple'], ['cathedral', 'great temple'], ['church tithes', 'temple tithes'], ['no church', 'no house of worship']];
const canonFaith = (s) => { let x = s; for (const [o, n] of FAITH) { x = x.replace(new RegExp(o, 'gi'), `<${o}>`).replace(new RegExp(n, 'gi'), `<${o}>`); } return x; };
function flat(v, p, out) {
  if (v && typeof v === 'object') {
    if (Array.isArray(v)) { out.set(`${p}.#len`, v.length); v.forEach((x, i) => flat(x, `${p}[${i}]`, out)); }
    else { const ks = Object.keys(v); out.set(`${p}.#keys`, ks.slice().sort().join(',')); for (const k of ks) flat(v[k], `${p}.${k}`, out); }
  } else out.set(p, v);
  return out;
}
const R = { born: { moved: 0, phraseOnly: 0, govOnly: 0, beyond: 0, beyondGov: 0, beyondNoGov: 0, beyondNoGovTowns: [], beyondGovTowns: [] , phraseTowns: []},
  stamp: { moved: 0, faithOnly: 0, phraseOnly: 0, other: 0, otherTowns: [] }, holdsGov: [], leafKinds: {}, movedTowns: [] };
for (const c of ['C', 'V']) for (const f of readdirSync(`${A}/${c}`).filter((x) => x.endsWith('.json.gz'))) {
  const seed = `${c}/${f.replace(/\.json\.gz$/, '')}`;
  const ta = JSON.parse(gunzipSync(readFileSync(`${A}/${c}/${f}`)).toString('utf8'));
  const tb = JSON.parse(gunzipSync(readFileSync(`${B}/${c}/${f}`)).toString('utf8'));
  const pa = ta.publicProse; const pb = tb.publicProse; delete ta.publicProse; delete tb.publicProse;
  const ja = JSON.stringify(ta); const jb = JSON.stringify(tb);
  const holds = GOV_RE.test(ja) || GOV_RE.test(jb); if (holds) R.holdsGov.push(seed);
  if (ja !== jb) {
    R.born.moved++; R.movedTowns.push(seed);
    const fa = flat(ta, '', new Map()); const fb = flat(tb, '', new Map());
    const beyond = []; let gov = 0; let phrase = 0;
    for (const k of new Set([...fa.keys(), ...fb.keys()])) {
      const va = fa.get(k); const vb = fb.get(k); if (va === vb) continue;
      const kk = k.replace(/\[\d+\]/g, '[]');
      if (typeof va === 'string' && typeof vb === 'string' && canonPhrases(va) === canonPhrases(vb)) { phrase++; R.leafKinds[`phrase ${kk}`] = (R.leafKinds[`phrase ${kk}`] || 0) + 1; continue; }
      if (typeof va === 'string' && typeof vb === 'string' && canonAll(va) === canonAll(vb)) { gov++; continue; }
      beyond.push([k, va, vb]);
    }
    if (!beyond.length) { if (gov) R.born.govOnly++; else { R.born.phraseOnly++; } }
    else { R.born.beyond++; if (holds) { R.born.beyondGov++; R.born.beyondGovTowns.push({ seed, n: beyond.length, gov, phrase }); } else { R.born.beyondNoGov++; R.born.beyondNoGovTowns.push({ seed, leaves: beyond.slice(0, 30) }); } }
  }
  const sa = JSON.stringify(pa); const sb = JSON.stringify(pb);
  if (sa !== sb) {
    R.stamp.moved++;
    if (canonFaith(sa) === canonFaith(sb)) R.stamp.faithOnly++;
    else if (canonPhrases(canonFaith(sa)) === canonPhrases(canonFaith(sb)) || canonAll(canonFaith(sa)) === canonAll(canonFaith(sb))) R.stamp.phraseOnly++;
    else { R.stamp.other++; R.stamp.otherTowns.push(seed); }
  }
}
writeFileSync(OUT, JSON.stringify(R, null, 1));
console.log(JSON.stringify({ born: { ...R.born, beyondNoGovTowns: R.born.beyondNoGovTowns.length, beyondGovTowns: R.born.beyondGovTowns.length, phraseTowns: undefined }, stamp: { ...R.stamp, otherTowns: R.stamp.otherTowns.slice(0, 20) }, holdsGov: R.holdsGov.length }));
