export const SIZES = ['thorp','hamlet','village','town','city','metropolis'];
export const CRISIS_MIXES = { occ: [], 'occ+siege': ['under_siege'], 'occ+famine': ['famine'], 'occ+plague': ['plague_onset'] };
const small = (z) => ['thorp','hamlet','village'].includes(z);
export const FORCES = { none: () => [], militia: () => ['Citizen militia'], watch: (z) => [small(z) ? 'Village watch' : z === 'town' ? 'Town watch' : 'Professional city watch'], garrison: (z) => [small(z) || z === 'town' ? 'Barracks' : 'Garrison'], hired: (z) => [z === 'city' || z === 'metropolis' ? 'Mercenary quarter' : 'Free company hall'], navy: () => ['Docks/port facilities', '!Navy'] };
export const WORKS = { open: () => [], palisade: (z) => [z === 'thorp' ? 'Palisade' : 'Palisade or earthworks'], walls: (z) => (z === 'city' || z === 'metropolis' ? ['City walls and gates'] : ['Town walls', 'Gates (if walled)']), citadel: () => ['Citadel'] };
const ARMS = /garrison|barracks|militia|levy|watch|mercenar|hired blades|free company|adventurer|hireling|veteran|warden|wall|palisade|gates|citadel|navy/i;
export function towns(applyTownChange, birth, opts = {}) {
  const run = (s, steps) => { let row = { id: s.id, settlement: s }; for (const st of steps) { const r = applyTownChange(row, st); if (r.ok) row = r.town; } return { ...row.settlement, id: s.id }; };
  const add = (s, names) => { let t = run(names.includes('!Navy') ? run(s, [{ kind: 'change-place', route: 'port' }]) : s, names.filter((n) => n[0] !== '!').map((name) => ({ kind: 'add-institution', name }))); for (const n of names) if (n[0] === '!') t = { ...t, institutions: [...t.institutions, { name: n.slice(1), category: 'Defense', status: 'active', desc: '' }], economicState: { ...t.economicState, compound: { ...t.economicState?.compound, inst: { ...t.economicState?.compound?.inst, hasNavy: true, hasPort: true } } } }; return t; };
  const bare = run(birth, [...(birth.institutions || []).map((i) => i.name).filter((n) => ARMS.test(n)).map((name) => ({ kind: 'remove-institution', name })), { kind: 'add-crisis', type: 'occupied' }]);
  const out = [['as born', run(birth, [{ kind: 'add-crisis', type: 'occupied' }])]];
  for (const [f, fn] of Object.entries(FORCES)) for (const [w, wn] of Object.entries(WORKS)) {
    const s = add(bare, [...wn(birth.tier), ...fn(birth.tier)]);
    for (const [c, more] of Object.entries(CRISIS_MIXES)) { if (opts.only && !opts.only(f, w, c)) continue; out.push([`${f}/${w}/${c}`, more.length ? run(s, more.map((type) => ({ kind: 'add-crisis', type }))) : s]); }
  }
  return out.filter(([, s]) => [s.stress].flat().some((x) => x?.type === 'occupied'));
}
const HOLDER = /\b(garrisons?|barracks|watch(?:man|men|ers?)?|militia|levy|company|companies|hired|mercenar\w+|soldiers?|guards?|townspeople|townsfolk|villagers|neighbours?|famil(?:y|ies)|households?|council\w*|elders?|leaders?|citizens?|defenders?|volunteers|fighters|troops|ships|vessels|sentr\w+|people|residents|lookouts?|captain|commander|the town|the place|the village|its own|nobody|no one|somebody|someone|everyone|whoever|gatekeepers?|rangers|castellan|authorities|ruler|lord)\b/i;
const VERB = /\b(hold(?:s|ing)?|held|keep(?:s|ing)?|kept|man(?:s|ned|ning)?|guard(?:s|ed|ing)?|watch(?:es|ed|ing)?|patrol(?:s|led|ling)?|rounds|defen[ds]\w*|defence\w*|command\w*|decid\w+|protect\w*|enforce\w*|gates?|walls?|palisade|citadel|lookout|curfew|order)\b/i;
export const sentencesIn = (text) => String(text).split(/\n+/).flatMap((l) => l.replace(/[*_#>|]+/g, ' ').split(/(?<=[.!?;][”"’)]?)\s+(?=[A-Z“"‘])/)).map((x) => x.trim()).filter((x) => x.length > 12);
export const flagged = (x) => HOLDER.test(x) && VERB.test(x);
export function tally(map, town, where, key, text) {
  const names = [...new Set([town.name, ...(town.npcs || []).flatMap((n) => [n?.name, ...String(n?.name ?? '').split(' ')]), ...(town.neighbourNetwork || town.neighbours || []).map((n) => n?.name)].filter((n) => n && String(n).length > 2 && /^\p{Lu}/u.test(n)))].sort((a, b) => b.length - a.length).map((n) => new RegExp(`(?<![\\p{L}])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\p{L}])`, 'gu'));
  for (let x of sentencesIn(text)) { if (!flagged(x)) continue; for (const n of names) x = x.replace(n, 'N'); x = x.replace(/\d[\d,.]*/g, '0').replace(/\bN(?: N)+/g, 'N');
    const e = map[x] || (map[x] = { n: 0, w: {}, k: key }); e.n++; e.w[where] = (e.w[where] || 0) + 1; }
}
