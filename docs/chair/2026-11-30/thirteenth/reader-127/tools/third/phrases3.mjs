// READER 127: the old/new title phrases and words, for canonicalising a moved leaf (case-blind)
// Each group: every member maps to one token. Order: longer first inside the regex.
export const GROUPS = [
  // U3 (ii) the six faces' mint forms (stored)
  ['dean', ['the dean', 'the senior priestess', 'the senior priest']],
  ['bishop', ['the bishop', 'the chief priestess', 'the chief priest']],
  ['hospitaller', ['the hospitaller', 'the keeper of the sick']],
  ['granaryreeve', ['the granary reeve', 'the granary keeper']],
  ['peatreeve', ['the peat-reeve', 'the peat-master']],
  ['reeve', ['the reeve', 'the overseer']],
  // U2: a woman priest's styled title
  ['priest', ['the priestess', 'the priest']],
  // 127-25 / 127-27: the office minted in her form (READER 127, third seat)
  ['office_ep', ['elder priestess', 'elder priest']],
  // U5: house labels (display seam read by three generators into stored sentences)
  ['h_cath', ['cathedral', 'great temple']],
  ['h_gcath', ['great cathedral', 'grand temple']],
  ['h_friary', ['monastery or friary', 'monastic house']],
  ["h_lreeve", ["lord's reeve", "lord's overseer"]],
  ['h_vreeve', ['village reeve', 'village overseer']],
];
// U6b government names (separate class)
export const GOV = [
  ['g_church', ['church council', 'temple council', 'church_council', 'temple_council']],
  ['g_eccl', ['ecclesiastical council', 'high temple council', 'ecclesiastical_council', 'high_temple_council']],
  ['g_ald', ['council of aldermen', 'council of notables', 'council_of_aldermen', 'council_of_notables']],
];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
function build(groups) {
  const all = groups.flatMap(([tok, ws]) => ws.map((w) => [w, tok])).sort((a, b) => b[0].length - a[0].length);
  const re = new RegExp(all.map(([w]) => esc(w)).join('|'), 'gi');
  const map = new Map(all.map(([w, t]) => [w, t]));
  return (s) => s.replace(re, (m) => `⟦${map.get(m.toLowerCase())}⟧`);
}
// gov first (so "high temple council" is not split), then titles
const canonGov = build(GOV);
const canonTitle = build(GROUPS);
export const canonPhrases = (s) => canonTitle(s);
export const canonAll = (s) => canonTitle(canonGov(s)).replace(/\b([Aa])n? (\u27e6g_)/g, '$1 $2').replace(/\u27e6g_ald\u27e7(?:'s|')/g, '\u27e6g_ald\u27e7POSS');
export const GOV_RE = /church council|ecclesiastical council|council of aldermen|temple council|council of notables|church_council|ecclesiastical_council|council_of_aldermen|temple_council|council_of_notables/i;
