/**
 * domain/compendium/searchIndex.js: THE COMPENDIUM'S ONE LIST OF NAMES (second pass, rows 1243, 1244, 1249 to 1251, 1257, 1259 to 1264).
 *
 * Every name a section prints is one entry here, under the name the section prints: the front page's search offers this list,
 * the A to Z prints it, and each entry has an address of its own (/compendium/<id>) that opens the entry's page at the entry.
 * The build (scripts/prerender-routes.mjs, scripts/generate-sitemap.mjs) reads the same list. The 282 institutions join it in
 * `components/compendium/institutionSearchEntries.js`, which has the catalogue at hand.
 *
 * MADE, NEVER TYPED: each entry is read from the list its page draws (`compendiumData.generated.js`, `sectionLists.js`), so a name
 * another change gives a page is found under its new form by itself. tests/ui/compendiumOneList.test.jsx walks every name every open
 * section prints: each is found by that name and opens at itself.
 *
 * Pure module: no React, no DOM. Safe to unit test in node.
 */

import { COMPENDIUM_DATA as CD } from './generated/compendiumData.generated.js';
import {
  CALAMITY_SEVERITY, CALAMITY_SEVERITY_HEAD, CALAMITY_STRIKES, CRISES, CROSS_HEAD, CROSS_SYSTEMS, EXPORTS_IMPORTS, GOODS_AND_SERVICES,
  PLACES_OF_PEOPLE, PRICES_HEAD, PRICES_TEXT, PRICE_MOVERS, RESOURCES, RESOURCES_HEAD, RESOURCES_TEXT, TIES_OF_PEOPLE,
  CRISES_HEAD, CRISES_LINE, CULTURE_HEAD, GODS_HEAD, POWERS_AFTER, POWERS_HEAD, SHADOW_ECONOMY, TERRAIN_HEAD, TERRAIN_LINE, TIES_OF_POWERS, TIES_OF_POWERS_AFTER, TIES_OF_POWERS_HEAD, TIES_OF_POWERS_NOTE, TRADE_ROUTES_HEAD,
  DEFENSIVE_POSTURE, MAGICAL_CAPABILITY, SECTION_LABELS, SIZE_READING, THREATS, TRADE_ROUTES, WORKS_HEAD, WORKS_TEXT, cap, classAnchor, landName, sizeName, sizePeople,
} from './sectionLists.js';
import { compareCodepoint } from '../deterministicSort.js';
import { slugify } from '../../kernel/slugify.js';
import { foldNameMarks } from '../display/nameMarks.js';
import { shownOperations } from '../../lib/underDevelopmentOperations.js';
import { compendiumOperationsShown, compendiumCalamityShown } from '../../lib/compendiumOperationsGate.js';
import { searchLetters } from '../../lib/searchLetters.js';
import { DOOR } from '../../lib/underDevelopment.js';

// Valid destination tabs — must mirror the catalog sections of lib/compendiumSections.js
// EXACTLY (every section but My Custom Content, which is per-reader and not indexed).
// Pinned by tests/domain/compendiumSearch.test.js, so a new section (like 'living',
// added 2026-07-16 — the global index had drifted: the Living World tab was in the
// panel but not here, so a search could never route to it) reds this until it is
// added (domain-region-dossier-guidance-5). The owner's word of 2026-11-10 retired the
// Overview tab (the landing grid replaced it), so 'overview' left this list with it.
export const COMPENDIUM_TABS = Object.freeze([
  'tiers', 'economy', 'power', 'institutions', 'operations', 'arcane',
  'living', 'stress', 'calamity', 'neighbour', 'az',
]);

/**
 * @typedef {Object} CompendiumEntry
 * @property {string} id        its address: /compendium/<id>
 * @property {string} term      the name as its section prints it
 * @property {string} category  the word beside it: what it is, the scale a level belongs to, or the section that explains it
 * @property {string} tab       the section it stands on
 * @property {string} anchor    the hash it is linked by: the id its row or heading carries, else the entry's own id
 * @property {string} [part]    where its row carries no id: the id of the heading it stands under
 * @property {string} text      its own text, as the section prints it
 * @property {ReadonlyArray<string>} [doors]  the closed doors it waits behind, where its section prints their mark
 * @property {ReadonlyArray<string>} [also]   other names it is known by (a house's stored and earlier printed names)
 */

/** @param {unknown} s @returns {string} */
const slug = (s) => slugify(String(s ?? ''));

/**
 * @param {string} tab @param {string} id @param {string} term @param {string} category @param {string} text
 * @param {{ anchor?: string, part?: string, doors?: ReadonlyArray<string>, also?: ReadonlyArray<string> }} [place]
 * @returns {CompendiumEntry}
 */
const entry = (tab, id, term, category, text, place = {}) => ({ id, term, category, tab, anchor: id, text, ...place });

const REALM = Object.freeze([DOOR.REALM]);
const GODS = Object.freeze([DOOR.CUSTOM_CONTENT, DOOR.REALM]);
/** The scales of the Crises and safety page that only the Realm uses; the page prints their mark. */
export const REALM_LADDERS = Object.freeze(['severity', 'magnitude']);
/** The scale of a god's rank waits as the gods do; its own part prints the mark (CatalogTabs.jsx). */
const MARKED_LADDERS = [...REALM_LADDERS, 'pantheon-rank'];

/** The word beside a level where the scale's own name is another scale's too. @type {Readonly<Record<string, string>>} */
const LEVEL_WORDS = { severity: 'Severity of a crisis' };

/** Each scale under its heading, and each of its levels under the scale's name. */
const LADDER_ENTRIES = CD.bandLadders.flatMap((l) => {
  const doors = MARKED_LADDERS.includes(l.id) ? { doors: REALM } : {};
  const part = classAnchor(l.concept);
  return [
    entry(l.tab, `ladder-${slug(l.id)}`, l.concept, SECTION_LABELS[l.tab], l.blurb, { anchor: part, ...doors }),
    ...[...l.levels, ...(l.after || [])].map((v) => entry(l.tab, `level-${slug(l.id)}-${slug(v.name)}`, v.name, LEVEL_WORDS[l.id] || l.concept, v.reading, { part, ...doors })),
  ];
});

// A shut door's operations are not found (N-122 point 5 (b)); they come back with the door. While the build hides the Operations
// section (lib/compendiumOperationsGate.js) no operation is found or has an address.
/** The authored label, never the raw key; the anchor keeps op-<key>. Asked anew at each call, so a door that opens brings its own back. @returns {CompendiumEntry[]} */
export const operationEntries = () => (compendiumOperationsShown() ? shownOperations(CD.operations.entries) : [])
  .map((o) => Object.freeze(entry('operations', `op-${slug(o.opType)}`, o.label, 'Operation', o.description)));

/**
 * The flat, frozen list, section by section.
 * @type {ReadonlyArray<CompendiumEntry>}
 */
export const COMPENDIUM_INDEX = Object.freeze(/** @type {CompendiumEntry[]} */ ([
  // Size and region. The address of a size keeps the artifact's label (tier-thorp); the reader sees SIZE_LABEL (P38).
  ...CD.tiers.map((t) => entry('tiers', `tier-${slug(t.label)}`, sizeName(t), 'Size', `population ${sizePeople(t)}. ${SIZE_READING[t.id] || ''}`.trim(), { anchor: `tier-${t.id}` })),
  entry('tiers', 'size-trade-routes', TRADE_ROUTES_HEAD, SECTION_LABELS.tiers, '', { anchor: 'trade-routes' }),
  ...TRADE_ROUTES.map(([name, text]) => entry('tiers', `route-${slug(name)}`, name, 'Trade route', text, { part: 'trade-routes' })),
  ...THREATS.map(([name, text]) => entry('tiers', `threat-${slug(name)}`, name, 'Regional threat', text, { part: 'threat' })),
  entry('tiers', 'size-terrain', TERRAIN_HEAD, SECTION_LABELS.tiers, TERRAIN_LINE, { anchor: 'terrain' }),
  ...CD.terrain.map((t) => entry('tiers', `terrain-${slug(t.id)}`, landName(t), SECTION_LABELS.tiers, t.reading, { part: 'terrain' })),
  entry('economy', 'econ-exports-imports', EXPORTS_IMPORTS[0], SECTION_LABELS.economy, EXPORTS_IMPORTS[1], { anchor: classAnchor(EXPORTS_IMPORTS[0]) }),
  entry('economy', 'econ-goods-services', GOODS_AND_SERVICES[0], SECTION_LABELS.economy, GOODS_AND_SERVICES[1].join(' '), { anchor: classAnchor(GOODS_AND_SERVICES[0]) }),
  entry('economy', 'econ-prices', PRICES_HEAD, SECTION_LABELS.economy, PRICES_TEXT, { anchor: classAnchor(PRICES_HEAD) }),
  ...PRICE_MOVERS.map(([name, text]) => entry('economy', `price-${slug(name)}`, name, PRICES_HEAD, text, { part: classAnchor(PRICES_HEAD) })),
  entry('economy', 'econ-shadow-economy', SHADOW_ECONOMY[0], SECTION_LABELS.economy, SHADOW_ECONOMY[1], { anchor: classAnchor(SHADOW_ECONOMY[0]) }),
  entry('economy', 'econ-resources', RESOURCES_HEAD, SECTION_LABELS.economy, RESOURCES_TEXT, { anchor: classAnchor(RESOURCES_HEAD) }),
  ...RESOURCES.map((r) => entry('economy', r.id, r.name, 'Resource', r.desc)),
  // Powers and people
  entry('power', 'people-places', PLACES_OF_PEOPLE[0], SECTION_LABELS.power, PLACES_OF_PEOPLE[1], { anchor: classAnchor(PLACES_OF_PEOPLE[0]) }),
  entry('power', 'people-ties', TIES_OF_PEOPLE[0], SECTION_LABELS.power, TIES_OF_PEOPLE[1], { anchor: classAnchor(TIES_OF_PEOPLE[0]) }),
  ...CD.ties.map((t) => entry('power', `tie-${t.address}`, t.label, TIES_OF_PEOPLE[0], t.reading, { part: classAnchor(TIES_OF_PEOPLE[0]) })),
  entry('power', 'powers-ties', TIES_OF_POWERS_HEAD, SECTION_LABELS.power, TIES_OF_POWERS_NOTE, { anchor: classAnchor(TIES_OF_POWERS_HEAD) }),
  ...[...TIES_OF_POWERS, ...TIES_OF_POWERS_AFTER].map((t) => entry('power', `powers-tie-${slug(t.label)}`, t.label, TIES_OF_POWERS_HEAD, t.reading, { part: classAnchor(TIES_OF_POWERS_HEAD) })),
  ...CD.archetypes.entries.map((a) => entry('power', `arch-${slug(a.name)}`, a.name, 'Archetype', a.desc, { part: 'archetypes' })),
  ...CD.priorityTurns.entries.map((a) => entry('power', `turn-${a.address || slug(a.name)}`, a.name, 'When priorities combine', a.desc, { part: 'class-when-priorities-combine' })),
  entry('power', 'powers-all', POWERS_HEAD, SECTION_LABELS.power, CD.powers.note, { anchor: 'factions' }),
  ...[...CD.powers.rows, ...POWERS_AFTER].map((r) => entry('power', `power-${slug(r.label)}`, r.label, SECTION_LABELS.power, r.reading, { part: 'factions' })),
  ...CD.governments.rows.map((r) => entry('power', `government-${slug(r.id)}`, r.label, 'Governments', CD.governments.note, { part: 'class-governments', also: [...r.ways.flatMap((w) => w.names.map((n) => n.name)), ...(r.crisis || []).map((c) => c.name)] })),
  ...CD.governance.labels.map((r) => entry('power', `governance-${slug(r.label)}`, r.label, 'Stability', r.reading, { part: classAnchor('Stability') })),
  ...CD.powerStructure.transferCauses.map((r) => entry('power', `transfer-${slug(r.id)}`, r.label, SECTION_LABELS.power, r.reading, { doors: REALM })),
  ...CD.corruption.vectors.map((r) => entry('power', `corruption-${slug(r.label)}`, r.label, SECTION_LABELS.power, r.reading)),
  // Magic and religion
  entry('arcane', `arcane-${slug(WORKS_HEAD)}`, WORKS_HEAD, SECTION_LABELS.arcane, WORKS_TEXT, { anchor: 'magic' }),
  entry('arcane', 'arcane-cultures', CULTURE_HEAD, SECTION_LABELS.arcane, CD.cultures.note, { anchor: 'cultures' }),
  ...CD.cultures.values.map((c) => entry('arcane', `culture-${slug(c.id)}`, c.label, SECTION_LABELS.arcane, CD.cultures.note, { part: 'cultures' })),
  entry('arcane', 'arcane-gods', GODS_HEAD, SECTION_LABELS.arcane, CD.faith.authorship, { anchor: 'faith', doors: GODS }),
  ...CD.faith.axes.map((a) => entry('arcane', `axis-${slug(a.id)}`, a.label, SECTION_LABELS.arcane, a.lines.join(' '), { part: 'faith', doors: GODS })),
  entry('arcane', 'arcane-magical-capability', MAGICAL_CAPABILITY[0], SECTION_LABELS.arcane, MAGICAL_CAPABILITY[1], { anchor: classAnchor(MAGICAL_CAPABILITY[0]) }),
  // Crises and safety
  entry('stress', 'stress-defensive-posture', DEFENSIVE_POSTURE[0], SECTION_LABELS.stress, DEFENSIVE_POSTURE[1], { anchor: classAnchor(DEFENSIVE_POSTURE[0]) }),
  entry('stress', 'stress-crises', CRISES_HEAD, SECTION_LABELS.stress, CRISES_LINE, { anchor: 'stress' }),
  ...CRISES.map((c) => entry('stress', `stress-${slug(c.id)}`, c.name, 'Crisis', `${c.note} At the table: ${c.table}`, { part: 'stress' })),
  ...CD.causal.variableEntries.map((v) => entry('stress', `measure-${slug(v.id)}`, v.label, foundationsWord(), v.description, { part: classAnchor(foundationsWord()) })),
  // The scales, each on its own section
  ...LADDER_ENTRIES,
  // Living world: the page prints the Realm's mark over all it holds
  ...CD.systems.map((s) => entry('living', `system-${slug(s.id)}`, s.label, SECTION_LABELS.living, s.blurb, { doors: REALM })),
  ...CD.pressures.entries.map((p) => entry('living', `pressure-${slug(p.id)}`, p.label, SECTION_LABELS.living, p.description, { part: 'pressures', doors: REALM })),
  ...CD.presets.map((p) => entry('living', `preset-${slug(p.id)}`, p.label, SECTION_LABELS.living, p.summary, { doors: REALM })),
  ...CD.lifecycle.remnants.map((r) => entry('living', `remnant-${slug(r.label)}`, r.label, SECTION_LABELS.living, r.reading, { part: 'lifecycle', doors: REALM })),
  ...CD.npcGoals.entries.map((g) => entry('living', `goal-${slug(g.id)}`, g.label, SECTION_LABELS.living, g.reading, { part: 'npc-goals', doors: REALM })),
  // Neighbours
  ...CD.relationships.entries.map((r) => entry('neighbour', `rel-${slug(r.id)}`, r.label, 'Relationship', r.effect, { part: 'neighbours', doors: REALM })),
  ...CROSS_SYSTEMS.map(([name, text]) => entry('neighbour', `xset-${slug(name)}`, name, SECTION_LABELS.neighbour, text, { part: classAnchor(CROSS_HEAD), doors: REALM })),
  ...operationEntries(),
  // Calamity: none is found or has an address while the build hides its section (compendiumCalamityShown)
  ...(!compendiumCalamityShown() ? [] : [
  ...CD.calamity.flavors.map((f) => entry('calamity', `calamity-${slug(f.key)}`, f.title, 'Calamity', CALAMITY_STRIKES[f.key], { doors: REALM })),
  ...CD.calamity.severityBands.map((b) => entry('calamity', `calamity-severity-${slug(b.key)}`, cap(b.key), `${CALAMITY_SEVERITY_HEAD} of a calamity`, CALAMITY_SEVERITY[b.key], { part: classAnchor(CALAMITY_SEVERITY_HEAD), doors: REALM })),
  ]),
].map(Object.freeze)));

/** The heading the sixteen measures stand under: the scale of their marks. @returns {string} */
function foundationsWord() {
  return /** @type {{ concept: string }} */ (CD.bandLadders.find((l) => l.id === 'strain')).concept;
}

const BY_ANCHOR = new Map(COMPENDIUM_INDEX.flatMap((e) => [[e.anchor, e], [e.id, e]]));
/** The entry a hash on a section's page names. @param {string} anchor @returns {CompendiumEntry | undefined} */
export const entryAt = (anchor) => BY_ANCHOR.get(anchor);

// ── Scoring ────────────────────────────────────────────────────────────────

/**
 * @param {CompendiumEntry} entry
 * @param {string} q
 * @param {string[]} tokens
 * @returns {number}
 */
function scoreEntry(entry, q, tokens) {
  const term = foldNameMarks(searchLetters(entry.term)); // a name's curled mark and the typed one are one (row 336)
  const haystack = foldNameMarks(searchLetters(`${term} ${(entry.also || []).join(' ')} ${entry.text} ${entry.category}`));

  if (term === q) return 100;
  if (term.startsWith(q)) return 80;
  // word-boundary start inside a multi-word term (e.g. "city" in "Mage City")
  if (term.split(/\s+/).some(w => w.startsWith(q))) return 65;
  if (term.includes(q)) return 55;
  if (haystack.includes(q)) return 35;
  // every token present somewhere — handles out-of-order multi-word queries
  if (tokens.length > 1 && tokens.every(t => haystack.includes(t))) return 20;
  return 0;
}

/**
 * Search the Compendium index. Pure; returns ranked navigation targets.
 *
 * @param {string} query — raw user input.
 * @param {{ limit?: number, index?: ReadonlyArray<CompendiumEntry> }} [opts]
 * @returns {Array<CompendiumEntry>} ranked entries (the index objects themselves).
 */
export function searchCompendium(query, opts = {}) {
  const limit = opts.limit ?? 8;
  const index = opts.index ?? COMPENDIUM_INDEX;
  const q = foldNameMarks(searchLetters(query)).trim();
  if (!q) return [];

  const tokens = q.split(/\s+/).filter(Boolean);

  const scored = [];
  for (const entry of index) {
    const score = scoreEntry(entry, q, tokens);
    if (score > 0) scored.push({ entry, score });
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    // shorter term = more specific match → rank first
    if (a.entry.term.length !== b.entry.term.length) {
      return a.entry.term.length - b.entry.term.length;
    }
    return compareCodepoint(a.entry.term, b.entry.term);
  });

  return scored.slice(0, limit).map(s => s.entry);
}
