/**
 * domain/seat/majorPowers.js: THE MAJOR POWERS (the owner, 2026-12-23: "all of the powers should be available to every power but only the
 * ones that actually have any contributions show up in the power page"; "I meant to every settlement all major powers should be available").
 *
 * Seven kinds of power may stand beside whoever governs: the nobility, the merchants, the artisans, the military, religion, the arcane and
 * organized crime. Under the grid's law (`seatLaw.js`, 3) a settlement of any size lists each of them that something there supports: a
 * house that gives it a share at a weight above nought, by the backing catalogue (`data/institutionBacking.js`) or by the crisis that
 * stands (`houseBaseOf`: under a siege every house leans to the Military). So "Hired blades", which back the Military and Organized
 * Crime, are never read as standing behind the Merchants for want of the two.
 *
 *   `supportByKind`   what each kind has behind it, the kinds that do not stand read too;
 *   `lackingPowers`   the kinds with support and no power, each as the row it would stand as;
 *   `raiseLacking`    those rows laid into a list of powers, the powers that stood giving way in proportion.
 *
 * WHAT A POWER RAISED SO IS WORTH: half of its houses' part of all support (`HOUSES_ALONE_SHARE`), one point at least: it has houses and no
 * word at the table yet. It never moves who rules (that is decided before, `seatContest.js`) nor the order of the powers that stood.
 *
 * Pure and draw-free. The names a power wears at a size live here too, for the forge (`generators/power/seatedRoster.js`) and the pages.
 */
import { BASE_POWER_WORDS } from '../../data/basePowerNames.js';
import { gridPowerOf } from '../../data/governmentGrid.js';
import { HOUSES_ALONE_SHARE } from '../density/densityBands.js';
import { backingArchetypeOf, houseBaseOf } from '../dossier/powerSupport.js';
import { powerLabelOf } from '../factions/powerBands.js';

/** @typedef {import('../../data/governmentGrid.js').GridPower} GridPower */
/** @typedef {Record<string, any> & { faction: string, power: number, isGoverning?: boolean }} PowerRow */

/** The power's row name -> its row of the grid. @type {Readonly<Record<string, GridPower>>} */
export const GRID_POWER_OF_ROW = Object.freeze({
  Merchants: 'merchants', Nobility: 'nobility', Gentry: 'nobility', Manor: 'nobility', Military: 'military', Religion: 'religion',
  Artisans: 'artisans', Arcane: 'mages', 'Organized Crime': 'crime', Elders: 'folk', Officials: 'folk', 'The Occupiers': 'occupiers',
});
const SMALL = Object.freeze(['thorp', 'hamlet', 'village']);

/** The name a power's row wears at a size. @param {GridPower} power @param {string} tier @returns {string} */
export function rowNameOf(power, tier) {
  if (power === 'folk') return SMALL.includes(tier) ? 'Elders' : 'Officials';
  if (power === 'nobility') return tier === 'town' ? 'Gentry' : SMALL.includes(tier) ? 'Manor' : 'Nobility';
  if (power === 'crime') return 'Organized Crime';
  if (power === 'occupiers') return 'The Occupiers';
  return Object.keys(BASE_POWER_WORDS).find((name) => GRID_POWER_OF_ROW[name] === power) ?? 'Officials';
}

/** The name the forge gives a power at a size, by its name at any size; another name as it is. @param {string} name @param {unknown} tier @returns {string} */
export const nameAtSize = (name, tier) => (Object.hasOwn(GRID_POWER_OF_ROW, name) ? rowNameOf(GRID_POWER_OF_ROW[name], String(tier || 'town')) : name);

/**
 * The powers a settlement would call otherwise at a size, each as it is called and as it would be: the Manor of a village is the Gentry of a
 * town, one and the same power. One its maker named goes by that name at every size.
 * @param {any} settlement @param {unknown} tier @returns {Array<[string, string]>}
 */
export function calledOtherwiseAt(settlement, tier) {
  const rows = rowsOf(settlement);
  const stands = new Set(rows.map((row) => String(row.faction)));
  return rows.filter((row) => !row.formerNames).map(({ faction }) => /** @type {[string, string]} */ ([String(faction), nameAtSize(String(faction), tier)])).filter(([, now]) => !stands.has(now));
}
/** The powers two records of one settlement call by two names, its size having changed between them. @param {any} before @param {any} after @returns {Array<[string, string]>} */
export function calledAnewBetween(before, after) {
  const stands = new Set(rowsOf(after).map((row) => String(row.faction)));
  return calledOtherwiseAt(before, after?.tier).filter(([was, now]) => stands.has(now) && !stands.has(was));
}

/** The seven kinds (the backing catalogue's archetypes) -> the category their row carries. @type {Readonly<Record<string, string>>} */
export const MAJOR_KINDS = Object.freeze({
  noble: 'noble', merchant: 'economy', craft: 'economy', military: 'military', religious: 'religious', arcane: 'magic', criminal: 'criminal',
});

const LANDED = 'Minor landed families with limited political reach; present in civic life but rarely decisive.';
const NO_STANDING_CRIME = 'Criminal network operating in shadows; controls illicit trade and profits from the gap between law and enforcement.';
/** What the card of a power raised by its houses alone says, by its name; a small place's Organized Crime has a line of its own.
 * @type {Readonly<Record<string, string>>} */
const LINES = Object.freeze({
  Nobility: LANDED,
  Gentry: LANDED,
  Manor: "The local lord's household; land rights and feudal obligation give them a formal claim to authority, though other powers hold more practical influence day to day.",
  Merchants: 'Those who live by buying and selling here; they speak up on prices and tolls and carry little weight beyond them.',
  Artisans: 'Those who make and mend things here; they are asked about work and prices, and seldom about anything else.',
  Military: 'Those who carry arms here, paid or sworn; they are listened to when trouble comes and seldom before.',
  Religion: 'Those who keep the faith here, with or without a priest of their own; they settle quarrels more often than they give orders.',
  Arcane: 'Magical practitioners are consulted but not formally empowered. Their influence is advisory, transactional, and quietly resented.',
  'Organized Crime': NO_STANDING_CRIME,
});
const SMALL_CRIME = 'A local protection operation tolerated because the alternative is open conflict with people who know the terrain better.';

/** WHERE MAGIC DOES NOT EXIST no power of the mages is raised: what its houses would have given it goes to the powers they also support, by
 * the rule for any power that does not stand. A maker may still raise it by hand (`townEdit/pushedPowers.js`). @type {ReadonlySet<string>} */
const WITHOUT_MAGIC = new Set(['arcane']);

/** The rows of a settlement's list of powers. @param {any} settlement @returns {PowerRow[]} */
const rowsOf = (settlement) => (Array.isArray(settlement?.powerStructure?.factions) ? settlement.powerStructure.factions : []);

/** The row a kind would stand as at a size, worth nothing yet. @param {string} kind @param {string} tier @returns {PowerRow} */
export function rowOfKind(kind, tier) {
  const faction = rowNameOf(gridPowerOf(kind), tier);
  return {
    faction,
    power: 0,
    desc: kind === 'criminal' && SMALL.includes(tier) ? SMALL_CRIME : LINES[faction],
    category: MAJOR_KINDS[kind],
  };
}

/**
 * The settlement with a row beside its own for every major kind that has none, and what kind each name is of. A kind the ruler holds stands.
 * @param {any} settlement @param {ReadonlySet<string>} [without] kinds that get no row
 * @returns {{ view: any, lacking: Map<string, PowerRow>, kinds: Map<string, string> }} lacking: the kind -> the row it would stand as
 */
export function withEveryPower(settlement, without = new Set()) {
  const rows = rowsOf(settlement);
  const seatKind = settlement?.powerStructure?.seat?.kind || null;
  const kinds = new Map(rows.map((row) => [String(row.faction), row.isGoverning === true && seatKind ? String(seatKind) : backingArchetypeOf(row)]));
  const stands = new Set(kinds.values());
  /** @type {Map<string, PowerRow>} */
  const lacking = new Map();
  for (const kind of Object.keys(MAJOR_KINDS)) if (!stands.has(kind) && !without.has(kind)) lacking.set(kind, rowOfKind(kind, String(settlement?.tier || 'town')));
  for (const [kind, row] of lacking) kinds.set(row.faction, kind);
  return { view: { ...settlement, powerStructure: { ...settlement?.powerStructure, factions: [...rows, ...lacking.values()] } }, lacking, kinds };
}

/**
 * What each kind of power has behind it, as the settlement itself reckons it (no maker's push): the weight of every house times the share
 * that is the kind's own.
 * @param {any} settlement @returns {{ of: Map<string, number>, called: Map<string, number>, total: number, lacking: Map<string, PowerRow> }} called: the part of it a crisis brought
 */
export function supportByKind(settlement) {
  const { view, lacking, kinds } = withEveryPower(settlement, settlement?.config?.magicExists === false ? WITHOUT_MAGIC : undefined);
  /** @type {Map<string, number>} */
  const of = new Map();
  /** @type {Map<string, number>} */
  const called = new Map();
  let total = 0;
  for (const list of houseBaseOf(view).values()) {
    for (const back of list) {
      const weight = back.share * back.weight;
      if (!(weight > 0)) continue;
      const kind = kinds.get(back.faction) || 'other';
      of.set(kind, (of.get(kind) || 0) + weight);
      if (back.basis === 'crisis') called.set(kind, (called.get(kind) || 0) + weight);
      total += weight;
    }
  }
  return { of, called, total, lacking };
}

/**
 * The powers something here supports and the list lacks, each as the row it stands as, its figure set.
 * @param {any} settlement @returns {PowerRow[]}
 */
export function lackingPowers(settlement) {
  const { of, called, total, lacking } = supportByKind(settlement);
  const worth = (/** @type {string} */ kind) => (of.get(kind) || 0) * HOUSES_ALONE_SHARE + (called.get(kind) || 0) * (1 - HOUSES_ALONE_SHARE); // what a crisis calls up stands for it, and counts whole
  return [...lacking].filter(([kind]) => (of.get(kind) || 0) > 0)
    .map(([kind, row]) => ({ ...row, power: Math.max(1, Math.round((worth(kind) / total) * 100)) }));
}

/**
 * A list of powers with the raised ones laid in after them, a hundred in all: what stood gives way in proportion, so none of them passes
 * another. The caller rounds (`renormalizeFactionPower`). The rows handed are not written.
 * @param {ReadonlyArray<PowerRow>} factions @param {ReadonlyArray<PowerRow>} raised @returns {PowerRow[]}
 */
export function raiseLacking(factions, raised) {
  if (!raised.length) return [...factions];
  const labelled = factions.some((row) => 'powerLabel' in row);
  const left = Math.max(1, 100 - raised.reduce((sum, row) => sum + row.power, 0));
  const stood = factions.reduce((sum, row) => sum + (Number(row.power) || 0), 0) || 1;
  return [
    ...factions.map((row) => ({ ...row, power: ((Number(row.power) || 0) * left) / stood })),
    ...raised.map((row) => ({ ...row, rawPower: row.power, ...(labelled ? { powerLabel: powerLabelOf(row.power) } : {}) })),
  ];
}

/** The power of the grid a row is, one its maker renamed too; null for a power of a crisis or of no kind. @param {{ faction?: unknown, formerNames?: unknown } | null | undefined} row @returns {GridPower | null} */
export const powerOfRow = (row) => [row?.faction, ...(Array.isArray(row?.formerNames) ? row.formerNames : [])].map((name) => (Object.hasOwn(GRID_POWER_OF_ROW, String(name)) ? GRID_POWER_OF_ROW[String(name)] : null)).find(Boolean) ?? null;
