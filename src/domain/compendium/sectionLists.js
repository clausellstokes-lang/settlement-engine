/**
 * domain/compendium/sectionLists.js: THE LISTS THE COMPENDIUM'S PAGES PRINT THAT NO REGISTRY HOLDS, AND THE NAMES ITS PAGES GIVE.
 * One home for two readers: the pages (`components/compendium/CatalogTabs.jsx`, `CatalogHubs.jsx`) draw these lists, and the one
 * index (`searchIndex.js`: the front page's search, the A to Z, each entry's own address) is made from them, so a name is typed
 * once and a name that changes here is found under its new form by itself. Pure data and pure functions: no React, no DOM.
 */
import { slugify } from '../../kernel/slugify.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { orderByName } from '../../design/organic/lookOrder.js';
import { SIZE_LABEL } from '../../config/tierFacts.js';
import { formatCount } from '../formatNumber.js';
import { crisisNamePrinted } from '../display/crisisNamePrinted.js';
import { crisisLinePrinted } from '../display/crisisLinePrinted.js';

/** A section's name, by its tab: its tile, its heading, and the word beside a name it explains. @type {Readonly<Record<string, string>>} */
export const SECTION_LABELS = Object.freeze({
  tiers: 'Size and region',
  economy: 'Economy',
  power: 'Powers',
  institutions: 'Institutions',
  operations: 'Operations',
  arcane: 'Magic and religion',
  living: 'Living world',
  stress: 'Crises and safety',
  calamity: 'Calamity',
  neighbour: 'Neighbours',
  az: 'A–Z index',
  custom: 'Custom content',
});

/** The id of a part's heading: `class-<word>` (the links under a page's search land here). @param {string} word @returns {string} */
export const classAnchor = (word) => `class-${slugify(word)}`;

/** @param {string} w @returns {string} the word with its first letter raised */
export const cap = (w) => String(w || '').charAt(0).toUpperCase() + String(w || '').slice(1);

/** The straight mark of a stored sentence, printed curled. @param {string} s @returns {string} */
export const curled = (s) => s.replace(/'/g, '\u2019');

// ── Size and region ─────────────────────────────────────────────────────────

/** @type {Readonly<Record<string, string>>} */
export const SIZE_READING = Object.freeze({
  thorp: 'Single institution. Subsistence only.',
  hamlet: '2-3 institutions. Local subsistence. Minimal trade.',
  village: '4-6 institutions. Surplus production begins. Weekly market.',
  town: '7-10 institutions. Specialization appears. Guilds form.',
  city: '11-14 institutions. Full institutional diversity. Politics between the powers.',
  metropolis: '15+ institutions. All systems active. Complex power dynamics.',
});
/** The reader's word for a size. @param {{ id: string, label: string }} t @returns {string} */
export const sizeName = (t) => /** @type {Record<string, string>} */ (SIZE_LABEL)[t.id] || t.label;
/** How many people: the top size is open ("15,000+", X-46 car 1b). @param {{ id: string, min: number, max: number }} t @returns {string} */
export const sizePeople = (t) => (t.id === 'metropolis' ? `${formatCount(t.min)}+` : `${formatCount(t.min)}–${formatCount(t.max)}`);

/** @type {ReadonlyArray<readonly [string, string]>} */
const ROUTES = [
  ['Road', 'Standard land access. Moderate trade volume.'],
  ['Crossroads', 'Multiple road intersections. Higher institution diversity.'],
  ['Port', 'Sea or river access. Maritime exports, fishing, naval institutions.'],
  ['River', 'Inland waterway. Cheaper bulk movement. Mill and granary likely.'],
  ['Mountain Pass', 'Strategic chokepoint. Toll and garrison institutions likely.'],
];
/** Drawn A to Z by name, the route that is none after them (LISTS 98). @type {ReadonlyArray<readonly [string, string]>} */
export const TRADE_ROUTES = Object.freeze([
  ...orderByName(ROUTES, ([name]) => name),
  /** @type {const} */ (['Isolated', 'No trade route. Subsistence by necessity.']),
]);
/** @type {ReadonlyArray<readonly [string, string]>} */
export const THREATS = Object.freeze([
  /** @type {const} */ (['Safe heartland', 'Monsters are rumour. Civilian institutions dominate and the militia is law enforcement.']),
  /** @type {const} */ (['Active frontier', 'A managed, active threat. Walls and garrison are elevated; raids and patrols are routine.']),
  /** @type {const} */ (['Embattled region', 'Active war or monster pressure. The militia is the most important institution, and crisis conditions hold.']),
]);
/** @param {{ id: string }} t @returns {string} a land's name as the page prints it */
export const landName = (t) => cap(t.id);

// ── Economy ─────────────────────────────────────────────────────────────────

/** @type {readonly [string, string]} */
export const EXPORTS_IMPORTS = Object.freeze(/** @type {const} */ ([
  'Exports and imports',
  'Exports are what a settlement makes beyond its own needs; imports are what it lacks and must bring in. The trade route decides how much food can come from outside. A port brings the most, then a crossroads, a river, a road and a mountain pass. With no route, the least comes in.',
]));

// ── Magic and religion ──────────────────────────────────────────────────────

/** @type {ReadonlyArray<readonly [string, string]>} */
export const ARCANE_CARDS = Object.freeze(/** @type {const} */ ([
  ['Magic as Economic Buffer', 'High Magic acts as a buffer against deficits. When the magic dial permits, four traditions can substitute for missing production, druidic strongest, then divine, arcane, and alchemical. Magical transport carries necessities through a blockade: a teleportation circle at full strength, an airship at half.'],
  ['Magic Suppression', 'Religion 65+ with Magic 38 or less triggers Heresy Suppression. Magic goods suppressed.'],
  ['Arcane-Criminal Ecosystem', 'Magic 52+ and Criminal 58+ creates an Arcane Black Market archetype.'],
  ['Religion & Governance', 'Religion 72+ with low Military produces Theocracy. With strong Crime produces Religious Fraud.'],
  ['Magic & Faith Unified', 'Magic 70+ and Religion 65+ produces Mage Theocracy. Arcane clergy governs.'],
]));
/** @param {{ label: string, derived?: boolean }} a @returns {string} a deity axis as the page prints it */
export const axisName = (a) => `${a.label}${a.derived ? ' (derived)' : ''}`;

// ── Crises and safety ───────────────────────────────────────────────────────

/**
 * The crises A to Z by the name printed, each with its two sentences as printed: what it does, and the scene at the table.
 * @type {ReadonlyArray<Readonly<{ id: string, name: string, note: string, table: string }>>}
 */
export const CRISES = Object.freeze(orderByName(
  Object.entries(STRESS_TYPE_MAP).map(([id, t]) => Object.freeze({
    id,
    name: String(crisisNamePrinted(t.label)),
    note: curled(t.viabilityNote),
    table: curled(crisisLinePrinted(t.crisisHook)),
  })),
  (c) => c.name,
));

// ── Calamity ────────────────────────────────────────────────────────────────

/** Where each kind strikes, held to the map of lands by tests/ui/compendiumMapCalamity.test.jsx. @type {Readonly<Record<string, string>>} */
export const CALAMITY_STRIKES = Object.freeze({
  fire: 'Strikes in forest and farmland.',
  flood: 'Strikes in river valleys.',
  quake: 'Strikes in mountains and rolling hills.',
  storm: 'Strikes on the coast and in the desert.',
});
/** The three choices, by the key of `CALAMITY_SEVERITY_BANDS`. @type {Readonly<Record<string, string>>} */
export const CALAMITY_SEVERITY = Object.freeze({
  minor: 'Fewer people die or leave, and about half as many institutions are ruined.',
  moderate: 'It strikes as hard as one that comes by itself.',
  severe: 'More people die or leave. No more institutions are ruined than in a moderate one.',
});
/** The severity part's heading. */
export const CALAMITY_SEVERITY_HEAD = 'Severity';

// ── Neighbours ──────────────────────────────────────────────────────────────

/** @type {ReadonlyArray<readonly [string, string]>} */
export const CROSS_SYSTEMS = Object.freeze(/** @type {const} */ ([
  ['NPC Contacts', 'Named NPCs from both settlements paired by category and relationship type.'],
  ['Cross-Settlement Conflicts', 'Disputes drawn from the two settlements and their relationship: market contests, border incursions, intelligence operations.'],
  ['Bidirectional Cascade', 'Renaming an NPC or power propagates to all linked partner records.'],
  ['Delink Cleanup', 'Removing a link removes all cross-settlement contacts and conflicts from both settlements.'],
]));
/** The heading over them. */
export const CROSS_HEAD = 'Between linked settlements';
