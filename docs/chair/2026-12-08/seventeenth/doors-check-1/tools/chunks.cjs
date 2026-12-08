// Feature chunks = static closure of each closed page's lazy entry, minus everything an open page reaches without passing a closed entry.
const m = require(process.argv[2]);
const byFile = {}; for (const [k, v] of Object.entries(m)) byFile[v.file] = { key: k, ...v };
const closure = (keys, stop) => { const seen = new Set(); const st = [...keys];
  while (st.length) { const k = st.pop(); if (seen.has(k) || !m[k]) continue; seen.add(k);
    for (const i of m[k].imports || []) st.push(i);
    if (!stop) continue; for (const d of m[k].dynamicImports || []) if (!stop.has(d)) st.push(d); }
  return seen; };
const FEATURE = {
  realm: ['src/components/WorldMap.jsx', '_WorldMap-Bie9dwkj.js'],
  'custom-content': ['src/components/surveyor/CustomContentPanel.jsx'],
  'share-maps': [],
  'share-campaign': [],
};
for (const [d, ks] of Object.entries(FEATURE)) for (const k of ks) if (!m[k]) console.error('MISSING entry', d, k, Object.keys(m).filter(x => x.includes(k.split('/').pop().replace('.jsx',''))).slice(0,5));
const allFeatureEntries = new Set(Object.values(FEATURE).flat().filter(k => m[k]));
const entry = Object.keys(m).filter(k => m[k].isEntry);
// What open pages reach: entry + every dynamic import, never stepping through a feature entry.
const open = closure(entry, allFeatureEntries);
const out = {};
for (const [d, ks] of Object.entries(FEATURE)) {
  const c = closure(ks.filter(k => m[k]), new Set());
  out[d] = [...c].filter(k => !open.has(k)).map(k => m[k].file.replace('assets/', ''));
}
console.log(JSON.stringify(Object.fromEntries(Object.entries(out).map(([d, f]) => [d, { count: f.length, files: f }]))));
