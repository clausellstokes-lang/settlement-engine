/**
 * domain/compendium/searchIndex.js — P139 / CP-4 global type-ahead search.
 *
 * The Compendium's per-tab search only ever filters the tab you're
 * already on. The critique (CP-4) flagged that a reader who knows the
 * word "theocracy" but not which tab it lives under has no way in — the
 * search is local, the knowledge is global.
 *
 * This module builds ONE flat, searchable index across every built-in
 * catalog section and exposes a pure `searchCompendium(query)` that
 * returns ranked navigation targets. Each result carries the `tab` it
 * lives on and an `anchor` hash, so the UI can switch tabs and scroll
 * the reader to the right place.
 *
 * The index is a NAVIGATION aid, not the display source — the tabs still
 * render their own content. That decoupling is deliberate: a slightly
 * stale index entry still routes the reader to a valid, live tab rather
 * than 404-ing. The two big arrays (archetypes, relationship types) are
 * imported from `catalogData.js`, the same source the tabs render, so
 * those stay drift-free automatically.
 *
 * Pure module — no React, no DOM, no flags. Safe to unit test in node.
 */

import { COMPENDIUM_DATA as CD } from './generated/compendiumData.generated.js';
import { compareCodepoint } from '../deterministicSort.js';
import { foldNameMarks } from '../display/institutionDisplayName.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { shownOperations } from '../../lib/underDevelopmentOperations.js';
import { compendiumOperationsShown } from '../../lib/compendiumOperationsGate.js';
import { searchLetters } from '../../lib/searchLetters.js';

/** The reader's word for a size, keyed by the tier token (P38). @type {Readonly<Record<string, string>>} */
const TIER_WORD = SIZE_LABEL;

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
 * @property {string} id
 * @property {string} term
 * @property {string} category
 * @property {string} tab
 * @property {string} anchor
 * @property {string} [keywords]
 * @property {boolean} [offered] false: the section does not print this name, so the search does not offer it (its address stands)
 */

// A NAME IS OFFERED ONLY WHERE ITS SECTION HAS IT TO SHOW (MEND 2 (L)): a chosen name is typed into its section's own field, so
// a name the section does not print opened an empty section. These keep their addresses and are not offered; what they were
// about is found under the names the sections print (the prosperity ladder, the living systems). Held, for every name the search
// can offer, by tests/ui/compendiumSearchOffersWhatStands.test.jsx.
const NOT_PRINTED = new Set(['Prosperity Tiers', 'Advance Time', 'The Self-Ending War', 'The Living Pantheon']);
/** @param {string} term @returns {{ offered?: false }} */
const offeredWhere = (term) => (NOT_PRINTED.has(term) ? { offered: false } : {});

// kebab-case slug for stable entry ids and anchor fallbacks.
/** @param {unknown} s @returns {string} */
function slug(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

// ── Curated reference entries for the smaller, hardcoded sections ──────────
// These mirror the inline arrays the Tiers / Economy / Magic / Stress
// tabs render. They're concise on purpose — enough to match a query and
// route the reader, not a second copy of the prose.

// Tier keywords DERIVE their population range from CD.tiers (the engine
// POPULATION_RANGES), so the old stale bands ('Thorp 20-80', 'Town 900-4000') can
// never resurrect in the search surface. Only the qualitative keywords are authored.
/** @type {Record<string, string>} */
const TIER_KW = {
  thorp: 'smallest single institution subsistence',
  hamlet: 'local subsistence minimal trade',
  village: 'surplus weekly market guilds begin',
  town: 'specialization guilds form',
  city: 'institutional diversity factional politics powers',
  metropolis: 'largest all systems active complex factions powers',
};
const TIER_ENTRIES = CD.tiers.map((t) => ({
  // The anchor is the tier's own row (P19, 2026-12-06), never the section's head.
  // The address keeps the artifact's label (tier-thorp); the reader sees SIZE_LABEL (P38).
  id: `tier-${slug(t.label)}`, term: TIER_WORD[t.id] || t.label, category: 'Size', tab: 'tiers', anchor: `tier-${t.id}`,
  // The top tier is open (X-46 car 1b): '15000+', never the roll body's edge as a ceiling.
  keywords: `${TIER_KW[t.id] || ''} ${t.id === 'metropolis' ? `${t.min}+` : `${t.min}-${t.max}`}`,
}));

const ROUTE_ENTRIES = [
  ['Road', 'standard land access moderate trade'],
  ['Crossroads', 'multiple road intersections high diversity'],
  ['Port', 'sea river access maritime fishing naval'],
  ['River', 'inland waterway bulk movement mill granary'],
  ['Mountain Pass', 'chokepoint toll garrison'],
  ['Isolated', 'no trade route subsistence secrets'],
].map(([term, kw]) => ({
  id: `route-${slug(term)}`, term, category: 'Trade route', tab: 'tiers', anchor: 'trade-routes', keywords: kw,
}));

// The engine's canonical monster-threat vocabulary is heartland/frontier/plagued
// (config display names Safe heartland / Active frontier / Embattled region). The old
// 'Safe'/'Dangerous' were phantom rungs; keep them only as search keywords.
const THREAT_ENTRIES = [
  ['Safe heartland', 'heartland safe monsters rumor civilian institutions'],
  ['Active frontier', 'frontier active managed threat walls garrison patrols'],
  ['Embattled region', 'plagued embattled dangerous monster plague crisis siege-like militia war'],
].map(([term, kw]) => ({
  id: `threat-${slug(term)}`, term, category: 'Monster threat', tab: 'tiers', anchor: 'threat', keywords: kw,
}));

const ECONOMY_ENTRIES = [
  ['Prosperity Tiers', 'subsistence to wealthy derived output wealth'],
  ['Priority Sliders', 'shift institutional probability economy military religion magic criminal'],
  ['Exports and imports', 'surplus production gaps trade vulnerability dependency', 'exports-imports'],
  ['Supply Chains', 'linked production sequences broken input degrades'],
  ['Coherence Check', 'viability score coherent marginal not coherent economic logical sense fragile supporting prosperity'],
].map(([term, kw, address]) => ({
  // the address stands where the name took the section's own words
  id: `econ-${address || slug(term)}`, term, category: 'Economy', keywords: kw,
  // sheet 11, row 1295: the priorities stand on Powers, before the archetypes they shape; the entry keeps its id
  ...(term === 'Priority Sliders' ? { tab: 'power', anchor: 'class-priorities' } : { tab: 'economy', anchor: 'economy' }),
  ...offeredWhere(term),
}));

const ARCANE_ENTRIES = [
  ['Magic as Economic Buffer', 'high magic buffer deficits substitute production'],
  ['Magic Suppression', 'heresy religion magic goods suppressed'],
  ['Arcane-Criminal Ecosystem', 'arcane black market criminal magic'],
  ['Religion & Governance', 'theocracy religious fraud church'],
  ['Magic & Faith Unified', 'mage theocracy arcane clergy governs'],
].map(([term, kw]) => ({
  id: `arcane-${slug(term)}`, term, category: 'Magic and religion', tab: 'arcane', anchor: 'magic', keywords: kw,
}));

const STRESS_ENTRIES = [
  ['Famine', 'food supply failure grain exports collapse'],
  ['Disease Outbreak', 'plague disease population loss social trust collapsed', 'plague'],
  ['Siege', 'military encirclement imports cut defense'],
  ['Political Fracture', 'governance contested factions powers legitimacy'],
].map(([term, kw, address]) => ({
  id: `stress-${address || slug(term)}`, term, category: 'Stress', tab: 'stress', anchor: 'stress', keywords: kw,
}));

const CROSS_SETTLEMENT_ENTRIES = [
  ['NPC Contacts', 'named npcs paired category relationship'],
  ['Cross-Settlement Conflicts', 'disputes market contests border incursions intelligence'],
  ['Bidirectional Cascade', 'rename npc faction power propagates linked partner'],
  ['Delink Cleanup', 'removing link removes contacts conflicts'],
].map(([term, kw]) => ({
  id: `xset-${slug(term)}`, term, category: 'Neighbours', tab: 'neighbour', anchor: 'neighbours', keywords: kw,
}));

// The Living World tab (aboutLiving.systems) — the premium living-simulation systems
// the reader searches for by name ("war", "pantheon", "chronicle") without knowing the
// tab. Concise navigation entries mirroring the four LivingWorldTab systems; anchor
// 'living-world' (CompendiumPanel ANCHOR_MAP). (guidance-5: this tab was searchable
// nowhere before.)
const LIVING_ENTRIES = [
  ['Advance Time', 'push the world forward a month living simulation region responds premium cartographer'],
  ['The Self-Ending War', 'siege coalition war exhaustion homeostasis burns out returns to peace'],
  ['The Living Pantheon', 'deity contest converts seats cult major faith rises alignment corruption'],
  ['The Chronicle', 'history pulse record scrubbable what happened self-writing'],
].map(([term, kw]) => ({
  id: `living-${slug(term)}`, term, category: 'Living world', tab: 'living', anchor: 'living-world', keywords: kw, ...offeredWhere(term),
}));

// ── Derived entries from the shared arrays (zero-drift) ────────────────────

const ARCHETYPE_ENTRIES = [
  ...CD.archetypes.entries.map((a) => ({ ...a, id: `arch-${slug(a.name)}`, category: 'Archetype', anchor: 'archetypes' })),
  ...CD.priorityTurns.entries.map((a) => ({ ...a, id: `turn-${slug(a.name)}`, category: 'When priorities combine', anchor: 'class-when-priorities-combine' })),
].map((a) => ({ id: a.id, term: a.name, category: a.category, tab: 'power', anchor: a.anchor, keywords: a.desc }));

const REL_ENTRIES = CD.relationships.entries.map((r) => ({
  id: `rel-${slug(r.id)}`,
  term: r.label,
  category: 'Relationship',
  tab: 'neighbour',
  anchor: 'neighbours',
  keywords: r.effect,
}));

// ── New registry hubs — derived from the generated artifact (zero-drift) ────
// The premade-deity roster was removed (owner ruling 2026-07-21: no premade
// deities; they enter a world only via custom-content authoring), so there is no
// deity index entry — custom-deity authoring lives in the My Custom Content workspace.

// The operation entry's display term is the authored, human label; the raw
// camelCase opType stays searchable via keywords, and the anchor keeps the
// op-<slug(opType)> form so existing deep-links survive.
// A shut door's operations are not found (N-122 point 5 (b)); they come back with the door.
// While the Compendium's Operations section is hidden (lib/compendiumOperationsGate.js compendiumOperationsShown; CURES AFTER 16, item (32))
// no operation is a search hit or an entry page.
const OPERATION_ENTRIES = (compendiumOperationsShown() ? shownOperations(CD.operations.entries) : []).map((o) => ({
  id: `op-${slug(o.opType)}`,
  term: o.label,
  category: 'Operation',
  tab: 'operations',
  anchor: `op-${slug(o.opType)}`,
  keywords: `${o.opType} ${o.klass} ${o.targetScope} ${o.receiptRef || ''} ${o.undoToken ? 'undo reversible' : 'one-way'}`,
}));

const SYSTEM_ENTRIES = CD.systems.map((s) => ({
  id: `system-${slug(s.id)}`,
  term: s.label,
  category: 'System',
  tab: 'living',
  anchor: `system-${slug(s.id)}`,
  keywords: `${s.flag} ${s.dormant ? 'dormant' : s.presets.join(' ')} simulation`,
}));

const CALAMITY_ENTRIES = CD.calamity.flavors.map((f) => ({
  id: `calamity-${slug(f.key)}`,
  term: f.title,
  category: 'Calamity',
  tab: 'calamity',
  anchor: `calamity-${slug(f.key)}`,
  keywords: `${f.key} disaster great calamity`,
}));

// The W6 band ladders (prosperity, priority, chain status, coherence, food security,
// stability, strain, severity, magnitude, capture, pantheon rank, magic level/legality)
// were unreachable via the search box. Derive one entry per ladder from CD.bandLadders
// (registry-derived, zero-drift), so searching a rung name ('Struggling', 'Capture',
// 'Forbidden') routes to the ladder's tab.
const LADDER_ENTRIES = CD.bandLadders.map((l) => ({
  id: `ladder-${slug(l.id)}`,
  term: l.concept,
  category: 'Concept',
  tab: l.tab,
  anchor: l.anchor,
  keywords: `${l.levels.map((x) => x.name).join(' ')} ${l.blurb}`,
}));

/**
 * The flat, frozen index. Order here is the stable tiebreak order when
 * two entries score equally (after term-length).
 * @type {ReadonlyArray<CompendiumEntry>}
 */
export const COMPENDIUM_INDEX = Object.freeze(/** @type {CompendiumEntry[]} */ ([
  ...TIER_ENTRIES,
  ...ROUTE_ENTRIES,
  ...THREAT_ENTRIES,
  ...ECONOMY_ENTRIES,
  ...ARCHETYPE_ENTRIES,
  ...ARCANE_ENTRIES,
  ...LIVING_ENTRIES,
  ...SYSTEM_ENTRIES,
  ...STRESS_ENTRIES,
  ...REL_ENTRIES,
  ...CROSS_SETTLEMENT_ENTRIES,
  ...LADDER_ENTRIES,
  ...OPERATION_ENTRIES,
  ...CALAMITY_ENTRIES,
].map(Object.freeze)));

// ── Scoring ────────────────────────────────────────────────────────────────

/**
 * @param {CompendiumEntry} entry
 * @param {string} q
 * @param {string[]} tokens
 * @returns {number}
 */
function scoreEntry(entry, q, tokens) {
  const term = foldNameMarks(searchLetters(entry.term)); // a name's curled mark and the typed one are one (row 336)
  const haystack = `${term} ${searchLetters(entry.keywords)} ${searchLetters(entry.category)}`;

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
