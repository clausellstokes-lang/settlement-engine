// READER 127 Q8: every surface's output schema from the COMMITTED (deployed-as-built) bundle; enums that hold a government name
const [, , BUNDLE] = process.argv;
const m = await import(BUNDLE);
const hits = []; let enums = 0;
function walk(s, path) {
  if (!s || typeof s !== 'object') return;
  if (Array.isArray(s.enum)) { enums++; const g = s.enum.filter((v) => typeof v === 'string' && /council|senate|authority|guidance|command|stewardship|assembly|regency|oligarchy|moot|administration/i.test(v)); if (g.length) hits.push({ path, g }); }
  for (const [k, v] of Object.entries(s)) if (v && typeof v === 'object') walk(v, `${path}.${k}`);
}
for (const k of m.SCHEMA_SURFACES) walk(m.buildSurfaceOutputSchema(k), k);
console.log(JSON.stringify({ surfaces: m.SCHEMA_SURFACES.length, enums, hits }, null, 1));
