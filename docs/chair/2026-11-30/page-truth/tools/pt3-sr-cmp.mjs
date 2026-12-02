// PAGE-TRUTH 3 (128-S10): node sr-cmp.mjs <lines-line dir> <lines-tip dir> [out.json]
// For every stored town and surface: the lines only the LINE's code printed and only the TIP's code printed (a multiset
// diff), grouped by surface and by the pair's pattern (the town's name and digits masked); and defect detectors over
// every tip line that differs: a sentence said twice in one line, "..", a space before a full stop, a double space.
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
const [A, B, OUT] = process.argv.slice(2);
const load = (d, f) => JSON.parse(gunzipSync(readFileSync(`${d}/${f}`)).toString('utf8'));
const files = readdirSync(A).filter((f) => f.endsWith('.lines.json.gz'));
const mask = (l, name) => (name ? l.split(name).join('{town}') : l).replace(/\d[\d,.]*/g, '#');
const sentences = (l) => l.split(/(?<=[.!?])\s+/).map((x) => x.trim()).filter((x) => x.length > 12);
const defects = (l) => {
  const d = []; const ss = sentences(l.replace(/^[^\t]*\t/, ''));
  const seen = new Set(); for (const x of ss) { if (seen.has(x)) d.push('sentence twice'); seen.add(x); }
  const leads = new Set(); for (const x of ss) { const w = x.split(/\s+/); if (w.length < 6) continue; const lead = w.slice(0, 5).join(' '); if (leads.has(lead)) d.push(`two sentences open "${lead}"`); leads.add(lead); }
  if (/\.\./.test(l.replace(/…/g, ''))) d.push('..'); if (/\S\s\.(\s|$)/.test(l)) d.push('space before .'); if (/\S {2,}\S/.test(l)) d.push('double space');
  return d;
};
const out = { towns: 0, missing: 0, bySurface: {}, patterns: {}, defects: [] };
for (const f of files) {
  let b; try { b = load(B, f); } catch { out.missing++; continue; }
  const a = load(A, f); out.towns++;
  const key = f.replace('.lines.json.gz', '');
  const name = (/^(.*?)(?:thorp|hamlet|village|town|city|metropolis)·/.exec(((a.owner || [])[0] || '').split('\t')[1] || '') || [])[1] || null;
  for (const s of new Set([...Object.keys(a), ...Object.keys(b)])) {
    const ca = new Map(); for (const l of a[s] || []) ca.set(l, (ca.get(l) || 0) + 1);
    const cb = new Map(); for (const l of b[s] || []) cb.set(l, (cb.get(l) || 0) + 1);
    const only = (x, y) => { const r = []; for (const [l, n] of x) for (let i = 0; i < n - (y.get(l) || 0); i++) r.push(l); return r; };
    const ra = only(ca, cb); const rb = only(cb, ca);
    if (!ra.length && !rb.length) continue;
    const S = (out.bySurface[s] ||= { towns: 0, linesLineOnly: 0, linesTipOnly: 0 }); S.towns++; S.linesLineOnly += ra.length; S.linesTipOnly += rb.length;
    const pk = `${s} || LINE: ${ra.map((l) => mask(l, name)).sort().join(' ¦ ').slice(0, 400)} || TIP: ${rb.map((l) => mask(l, name)).sort().join(' ¦ ').slice(0, 400)}`;
    const P = (out.patterns[pk] ||= { n: 0, towns: [] }); P.n++; if (P.towns.length < 6) P.towns.push(key);
    for (const l of rb) { const d = defects(l); const da = defects(ra.find((x) => x.split('\t')[0] === l.split('\t')[0]) || ''); if (d.length && d.join() !== da.join()) out.defects.push({ town: key, surface: s, defects: d, line: l.slice(0, 500) }); }
  }
}
out.patterns = Object.fromEntries(Object.entries(out.patterns).sort((x, y) => y[1].n - x[1].n));
if (OUT) writeFileSync(OUT, JSON.stringify(out, null, 1));
console.log(JSON.stringify({ towns: out.towns, missing: out.missing, bySurface: out.bySurface, patterns: Object.keys(out.patterns).length, defects: out.defects.length }, null, 1));
