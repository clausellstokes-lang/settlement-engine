// READER CLOSE (8): 100 births on the tip and on the line f4d5d3e1f, each tree's own generator.
// The owner's view (the record itself) must not move by one byte; the public views (toPublicSafe, and the
// gallery page at rest = the default veil over it) may move only where master's cure moves them: every
// moved leaf is listed by its path class.
// node births100.mjs <N> <out.json>
import { writeFileSync } from 'node:fs';
import { loadTree } from './births.mjs';

const [N, OUT, TIPROOT = '/home/user/settlement-engine'] = process.argv.slice(2);
const TIP = await loadTree(TIPROOT);
const LINE = await loadTree('/tmp/claude-0/s/835297429603/scratchpad/trees/line');
const gvTip = await import(`${TIPROOT}/src/domain/display/galleryVeil.js`);
const gvLine = await import('/tmp/claude-0/s/835297429603/scratchpad/trees/line/src/domain/display/galleryVeil.js');
const canon = (v) => (Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map((k) => [k, canon(v[k])])) : v);
const J = (v) => JSON.stringify(v);
function leafDiff(a, b, p, out) {
  if (J(canon(a)) === J(canon(b))) return;
  if (a && b && typeof a === 'object' && typeof b === 'object' && Array.isArray(a) === Array.isArray(b)) {
    if (Array.isArray(a) && a.length !== b.length) { out.push({ path: `${p}[] (length ${a.length} -> ${b.length})` }); return; }
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) leafDiff(a[k], b[k], Array.isArray(a) ? `${p}[]` : (p ? `${p}.${k}` : k), out);
    return;
  }
  out.push({ path: p, line: a === undefined ? '∅' : J(a).slice(0, 80), tip: b === undefined ? '∅' : J(b).slice(0, 80) });
}
const types = ['village', 'town', 'city', 'metropolis'];
const res = { n: 0, ownerEqual: 0, ownerDiffer: [], publicEqual: 0, publicClasses: {}, pageEqual: 0, pageClasses: {}, examples: [] };
for (let k = 0; k < Number(N); k++) {
  const extra = { settType: types[k % 4] };
  if (k % 5 === 1) extra.stressTypes = ['infiltrated'];
  const a = LINE.birth(`rc-o-${k}`, extra);
  const b = TIP.birth(`rc-o-${k}`, extra);
  res.n++;
  if (J(a) === J(b)) res.ownerEqual++; else res.ownerDiffer.push(`rc-o-${k}`);
  const pa = JSON.parse(J(LINE.ps.toPublicSafe(a)));
  const pb = JSON.parse(J(TIP.ps.toPublicSafe(b)));
  const d1 = []; leafDiff(pa, pb, '', d1);
  if (!d1.length) res.publicEqual++;
  for (const x of d1) { const c = x.path.replace(/\[\](?=[.[]|$)/g, '[]'); res.publicClasses[c] = (res.publicClasses[c] || 0) + 1; if (res.examples.length < 30) res.examples.push({ view: 'toPublicSafe', town: `rc-o-${k}`, ...x }); }
  const ga = JSON.parse(J(gvLine.projectShareVeil(LINE.ps.toPublicSafe(a), gvLine.writeShareVeil({}, []))));
  const gb = JSON.parse(J(gvTip.projectShareVeil(TIP.ps.toPublicSafe(b), gvTip.writeShareVeil({}, []))));
  const d2 = []; leafDiff(ga, gb, '', d2);
  if (!d2.length) res.pageEqual++;
  for (const x of d2) { const c = x.path; res.pageClasses[c] = (res.pageClasses[c] || 0) + 1; if (res.examples.length < 60) res.examples.push({ view: 'page at rest', town: `rc-o-${k}`, ...x }); }
}
writeFileSync(OUT, JSON.stringify(res, null, 1));
console.log(JSON.stringify({ n: res.n, ownerEqual: res.ownerEqual, ownerDiffer: res.ownerDiffer.slice(0, 10), publicEqual: res.publicEqual, publicClasses: res.publicClasses, pageEqual: res.pageEqual, pageClasses: res.pageClasses }, null, 1));
