/**
 * COLD-READ PILOT, SIZING (2026-11-30): the vocabularies the sizing run scans for, shared by the render files (which
 * attribute each hit to the record's own field) and size-analyze.mjs (which counts printed lines). Words only; no product import.
 *
 * BASE: the English-and-Christian vocabulary of offices, clergy and buildings that the product prints as "today's" words
 * (data/officeTitles.js and the institution catalogue), whatever the culture. CROSS-CULTURE leaks use the product's own
 * per-culture table instead (data/cultureOfficeTitles.js :: CULTURE_OFFICE_TITLES), built in size-analyze.mjs.
 */
export const BASE_FAMILIES = Object.freeze({
  // CULTURE-TITLES 127 (2026-11-30): the pilot's families widened for the census (every word a fallback can print).
  'clergy (Christian)': ['Vicar', 'Pastor', 'Reverend', 'Curate', 'Rector', 'Parson', 'Deacon', 'Archdeacon', 'Bishop', 'Archbishop', 'Abbot', 'Abbess', 'Prior', 'Prioress', 'Friar', 'Friars', 'Chaplain', 'Cardinal', 'Prelate', 'Canoness', 'Dean', 'Hospitaller', 'Almoner', 'Sexton', 'Verger', 'Patriarch', 'Pope', 'Monsignor'],
  'kin honorific (Father/Mother/Brother/Sister)': ['Father', 'Mother', 'Brother', 'Sister'],
  'monastic (cross-faith)': ['Monk', 'Monks', 'Nun', 'Nuns', 'monk', 'monks', 'nun', 'nuns', 'monastery', 'monasteries', 'monastic', 'Monastery', 'Monasteries'],
  'buildings (Christian)': ['parish', 'parishes', 'parishioner', 'parishioners', 'Parish', 'cathedral', 'cathedrals', 'Cathedral', 'chapel', 'chapels', 'Chapel', 'abbey', 'abbeys', 'Abbey', 'priory', 'priories', 'friary', 'friaries', 'nunnery', 'convent', 'convents', 'minster', 'chantry', 'rectory', 'vicarage', 'deanery', 'diocese', 'bishopric', 'cloister', 'cloisters', 'churchyard', 'churchyards'],
  'church (the word)': ['church', 'churches', 'Church', 'Churches'],
  'civic (English)': ['Alderman', 'Aldermen', 'Reeve', 'Reeves', 'Sheriff', 'Mayor', 'Burgess', 'Burgesses', 'Bailiff', 'Bailiffs', 'Beadle', 'Squire', 'Yeoman', 'Goodman', 'Goodwife', 'Shire'],
  'other nation in the base': ['Burgomaster', 'Doge'],
  'Christian calendar and scripture': ['Easter', 'Christmas', 'Lent', 'Mass', 'Vespers', 'Matins', 'Saint', 'saint', 'saints', 'Sabbath', 'Gospel', 'Bible', 'Christ', 'Christian', 'crusade', 'Crusade', 'Inquisition', 'Inquisitor'],
});
export const BASE_WORDS = Object.freeze(Object.values(BASE_FAMILIES).flat());
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
export const BASE_RE = new RegExp(`\\b(${BASE_WORDS.map(esc).join('|')})\\b`, 'g');

/** Lines that place the party in the fiction (the owner's rule: material, never plot). */
export const PARTY_RE = /\b(the players|your party|the party|the PCs?|player characters?|adventurers like you|you and your (?:companions|party|friends|group)|your (?:group|companions))\b/gi;

/** The record's own fields that hold a hit: every string leaf, path folded (indices to []), one regex. */
export function attribute(town, re, cap = 400) {
  const out = {}; const seen = new Set(); let n = 0;
  const walk = (v, path, depth) => {
    if (v == null || depth > 16 || n > cap) return;
    if (typeof v === 'string') {
      re.lastIndex = 0;
      for (const m of v.matchAll(re)) {
        const w = m[1]; const b = (out[w] ||= {});
        b[path] = (b[path] || 0) + 1; n++;
      }
      return;
    }
    if (typeof v !== 'object' || seen.has(v)) return; seen.add(v);
    if (Array.isArray(v)) { for (const x of v) walk(x, `${path}[]`, depth + 1); return; }
    for (const k of Object.keys(v)) walk(v[k], path ? `${path}.${k}` : k, depth + 1);
  };
  walk(town, '', 0);
  return out;
}
