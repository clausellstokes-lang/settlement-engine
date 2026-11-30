// The born record's own facts by type (the mask's vocabulary): harness.jsx :: factsOf copied verbatim, for record-harness.jsx.
const strs = (v) => (Array.isArray(v) ? v.flatMap(strs) : typeof v === 'string' ? [v] : v && typeof v === 'object' ? strs(v.name ?? v.good ?? v.resource ?? v.item ?? []) : []);
export function factsOf(t) {
  const f = { T: [], N: [], I: [], P: [], G: [] };
  const add = (k, x) => { if (typeof x === 'string' && x.trim().length > 2 && !f[k].includes(x.trim())) f[k].push(x.trim()); };
  add('T', t.name);
  for (const p of t.npcs || []) { add('N', p?.name); for (const w of String(p?.name || '').split(/\s+/)) if (w.length > 3) add('N', w); }
  for (const i of t.institutions || []) add('I', i?.name);
  for (const x of t.powerStructure?.factions || []) { add('I', x?.name); add('I', x?.faction); }
  add('I', t.powerStructure?.governingName);
  for (const q of t.spatialLayout?.quarters || []) { add('P', q?.name); for (const l of q?.landmarks || []) add('P', l); }
  const es = t.economicState || {};
  for (const g of [es.primaryExports, es.primaryImports, es.localProduction, es.necessityImports, t.resourceAnalysis?.availableResources, t.config?.nearbyResources]) {
    for (const s of strs(g || [])) { add('G', s.replace(/_/g, ' ')); const h = s.split(' (')[0].replace(/_/g, ' '); add('G', h); }
  }
  return f;
}
