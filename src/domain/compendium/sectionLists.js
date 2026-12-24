/**
 * domain/compendium/sectionLists.js: THE LISTS THE COMPENDIUM'S PAGES PRINT THAT NO REGISTRY HOLDS, AND THE NAMES ITS PAGES GIVE.
 * One home for two readers: the pages (`components/compendium/CatalogTabs.jsx`, `CatalogHubs.jsx`) draw these lists, and the one
 * index (`searchIndex.js`: the front page's search, the A to Z, each entry's own address) is made from them, so a name is typed
 * once and a name that changes here is found under its new form by itself. Pure data and pure functions: no React, no DOM.
 */
import { slugify } from '../../kernel/slugify.js';
import { STRESS_TYPE_MAP } from '../../data/stressTypes.js';
import { orderByName } from '../display/nameOrder.js';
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
  thorp: 'A few farmsteads clustered together.',
  hamlet: 'A small rural settlement. Its house of worship stands elsewhere, and often its mill.',
  village: 'An established farming community with a house of worship of its own, and often a mill.',
  town: 'A centre of trade and crafts, with a market, guilds, a town hall and a watch.',
  city: 'A major centre of government, faith, trade or arms, with walls, a garrison and courts.',
  metropolis: 'The chief city of a region or a country, with a palace, several garrisons and more than one market.',
});
/** The reader's word for a size. @param {{ id: string, label: string }} t @returns {string} */
export const sizeName = (t) => /** @type {Record<string, string>} */ (SIZE_LABEL)[t.id] || t.label;
/** How many people: the top size is open ("15,000+", X-46 car 1b). @param {{ id: string, min: number, max: number }} t @returns {string} */
export const sizePeople = (t) => (t.id === 'metropolis' ? `${formatCount(t.min)}+` : `${formatCount(t.min)}–${formatCount(t.max)}`);

/** @type {ReadonlyArray<readonly [string, string]>} */
const ROUTES = [
  ['Road', 'An ordinary road, with a moderate trade.'],
  ['Crossroads', 'Several roads meet, so more trade passes. Even a village often has a market.'],
  ['Port', 'A harbour on the sea or a great river. A village fishes; a town has docks and trades by ship.'],
  ['River', 'An inland waterway that carries heavy goods cheaply. Fishing is likely, and a town usually has docks.'],
  ['Mountain pass', 'The way through the mountains. Winter closes it, and food often runs short.'],
];
/** Drawn A to Z by name, the route that is none after them (LISTS 98). @type {ReadonlyArray<readonly [string, string]>} */
export const TRADE_ROUTES = Object.freeze([
  ...orderByName(ROUTES, ([name]) => name),
  /** @type {const} */ (['Isolated', 'No trade route. Little comes in or goes out, and food often runs short.']),
]);
/** @type {ReadonlyArray<readonly [string, string]>} */
export const THREATS = Object.freeze([
  /** @type {const} */ (['Safe heartland', 'Monsters are a rumour. Few towns raise walls.']),
  /** @type {const} */ (['Active frontier', 'The danger is real, and held at bay. Nearly every town has walls.']),
  /** @type {const} */ (['Embattled region', 'Monsters or war press on the settlement. Even a village keeps a palisade and a militia.']),
]);
/** A land under the name the Forge prints for it (ConfigurationPanel.jsx), where that is not the stored word. */
const LAND_NAMES = { riverside: 'River valley', hills: 'Rolling hills', plains: 'Farmland' };
/** @param {{ id: string }} t @returns {string} a land's name as the page prints it */
export const landName = (t) => /** @type {Record<string, string>} */ (LAND_NAMES)[t.id] || cap(t.id);

// ── Economy ─────────────────────────────────────────────────────────────────

/** @type {readonly [string, string]} */
export const EXPORTS_IMPORTS = Object.freeze(/** @type {const} */ ([
  'Exports and imports',
  'Exports are what a settlement makes beyond its own needs; imports are what it lacks and must bring in. The trade route decides how much food can come from outside. A port brings the most, then a crossroads, a river, a road and a mountain pass. With no route, the least comes in.',
]));

// ── Magic and religion ──────────────────────────────────────────────────────

export const WORKS_HEAD = 'What magic can make up for';
export const WORKS_TEXT = 'Where a settlement runs short of food, timber or medicine, magic can supply part of it. Druids supply the most food and timber, temples some food and medicine, and mages a little food and timber. Under a siege a teleportation circle still brings food in, and an airship half as much.';
export const CULTURE_HEAD = 'Cultural tradition';
export const GODS_HEAD = 'Gods';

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
  ['Conflicts', 'Quarrels between the two, over markets, borders or spies.'],
  ['Contacts', 'People of the two settlements who deal with each other.'],
  ['Ending a link', 'Its contacts and conflicts leave both settlements.'],
  ['Renaming', 'A person or a power that is renamed carries the new name in every linked settlement.'],
]));
/** The heading over them. */
export const CROSS_HEAD = 'Between linked settlements';
