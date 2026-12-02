// PAGE-TRUTH 3 (128-S10/S11): node sr-classify.mjs <lines-line> <lines-tip> — every line only one tree printed, paired
// per town and surface, classed by the 128 cause that explains it, or UNEXPLAINED. Named causes:
//   U2      the players' Social trust band (causalState.js: the players' grade reads the players' record)
//   U1-POW  DS-POW-6's party clause deleted at print (power.generated.js): the line's text less
//           "; every one of them is a thread the party can pull" equals the tip's
//   OCC-LINE the stored occupation hook printed exactly as the line printed it (128-S10 cure)
// and a DEFECT check over every tip-only line (a sentence twice, two sentences of one five-word lead, "..", " .", "  ").
import { readdirSync, readFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B] = process.argv.slice(2);
const load = (d, f) => JSON.parse(gunzipSync(readFileSync(`${d}/${f}`)).toString('utf8'));
const POW = '; every one of them is a thread the party can pull.';
const defects = (l) => { const t = l.replace(/^[^\t]*\t/, ''); const ss = t.split(/(?<=[.!?])\s+/).filter((x) => x.length > 12); const d = []; const seen = new Set(), leads = new Set();
  for (const x of ss) { if (seen.has(x)) d.push('twice'); seen.add(x); const w = x.split(/\s+/); if (w.length >= 6) { const k = w.slice(0, 5).join(' '); if (leads.has(k)) d.push(`lead:${k}`); leads.add(k); } }
  if (/\.\./.test(t.replace(/…/g, ''))) d.push('..'); if (/\S\s\.(\s|$)/.test(t)) d.push(' .'); if (/\S {2,}\S/.test(t)) d.push('  '); return d; };
const tally = {}; const unexplained = []; const defectList = []; let towns = 0;
for (const f of readdirSync(A).filter((x) => x.endsWith('.lines.json.gz'))) {
  const a = load(A, f); const b = load(B, f); towns++;
  for (const s of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const ca = new Map(); for (const l of a[s] || []) ca.set(l, (ca.get(l) || 0) + 1);
    const cb = new Map(); for (const l of b[s] || []) cb.set(l, (cb.get(l) || 0) + 1);
    const only = (x, y) => { const r = []; for (const [l, n] of x) for (let i = 0; i < n - (y.get(l) || 0); i++) r.push(l); return r; };
    const ra = only(ca, cb); const rb = only(cb, ca);
    for (const l of rb) { const d = defects(l); if (d.length) defectList.push({ f, s, d, l: l.slice(0, 300) }); }
    const used = new Set();
    for (const la of ra) {
      let cause = null; let j = -1;
      j = rb.findIndex((lb, i) => !used.has(i) && la.replace(POW, '.') === lb); if (j >= 0) cause = 'U1-POW';
      if (!cause && /Social trust/.test(la)) { j = rb.findIndex((lb, i) => !used.has(i) && /Social trust/.test(lb) && lb.split('\t')[0] === la.split('\t')[0]); if (j >= 0) cause = `U2 (${s})`; }
      if (!cause) { unexplained.push({ f, s, line: la.slice(0, 400), tip: (rb.find((_, i) => !used.has(i)) || '').slice(0, 400) }); continue; }
      used.add(j); tally[cause] = (tally[cause] || 0) + 1;
    }
    rb.forEach((lb, i) => { if (!used.has(i)) unexplained.push({ f, s, line: '(none)', tip: lb.slice(0, 400) }); });
  }
}
console.log(JSON.stringify({ towns, explained: tally, unexplained: unexplained.length, defects: defectList.length }, null, 1));
for (const u of unexplained.slice(0, 20)) console.log('UNEXPLAINED', JSON.stringify(u));
for (const d of defectList.slice(0, 20)) console.log('DEFECT', JSON.stringify(d));
