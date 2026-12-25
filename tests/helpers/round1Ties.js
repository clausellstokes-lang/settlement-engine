/**
 * round1Ties.js: BIRTHS AS THE FORGE'S BUTTON SENDS THEM, for the sweeps of round 1 (ties, wants, votes and debts), and what a
 * sweep reads of each: the settlement as its maker's page prints it. A few are born under a crisis their maker chose. The tests of a file
 * share its births, so each is born once.
 */
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { printRecordOf } from '../../src/domain/display/printRecord.js';
import { applyTownChange } from '../../src/domain/townEdit/door.js';
import { governmentChoicesOf } from '../../src/domain/townEdit/governmentChoose.js';
import { rulerChoicesOf } from '../../src/domain/townEdit/rulerChoose.js';

const BUTTON = Object.freeze({
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true,
  nearbyResourcesRandom: true, nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true,
  customInstitutions: [], customResources: [], customTradeRoutes: [],
});
const CRISES = Object.freeze(['famine', 'indebted', 'infiltrated', 'recently_betrayed', 'mass_migration', 'wartime', 'under_siege', 'occupied', 'plague_onset', 'politically_fractured']);

/** @param {string} settType @param {string} seed @param {string | null} [crisis] @returns {Record<string, any>} */
export const bornByTheButton = (settType, seed, crisis = null) => generateSettlementPipeline(birthConfig({ ...BUTTON, settType, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });

/**
 * @param {Readonly<Record<string, number>>} sizes how many of each size @param {string} name the sweep's own seeds
 * @returns {Promise<Array<{ seed: string, born: Record<string, any>, s: Record<string, any>, card: (id: unknown) => any }>>}
 */
export async function birthsOf(sizes, name) {
  await loadGenerationLawPayloads();
  return Object.entries(sizes).flatMap(([size, count]) => Array.from({ length: count }, (_, i) => {
    const seed = `${name}-${size}-${i + 1}`;
    const born = bornByTheButton(size, seed, i % 5 === 4 ? CRISES[Math.floor(i / 5) % CRISES.length] : null);
    return readAs(seed, born);
  }));
}

/** The births both sweeps read: among them, on the commit these sweeps were written against, at least one for every class. */
export const round1Births = () => birthsOf({ thorp: 12, hamlet: 16, village: 14, town: 14, city: 14, metropolis: 8 }, 'r1-wants');

/** @param {string} seed @param {any} born @param {any} [record] the settlement to read, where it was changed after its birth */
function readAs(seed, born, record = born) {
  const s = /** @type {Record<string, any>} */ (printRecordOf(record, { audience: 'owner' }));
  const cards = new Map(s.npcs.map((/** @type {any} */ c) => [String(c.id), c]));
  return { seed, born: record, s, card: (/** @type {unknown} */ id) => cards.get(String(id)) };
}

const house = (/** @type {any} */ s, /** @type {RegExp} */ re) => s.institutions.map((/** @type {any} */ i) => i.name).find((/** @type {string} */ n) => re.test(n));
const other = (/** @type {any[]} */ rows) => rows.filter((r) => !r.on).at(-1)?.id;
const cut = () => ({ kind: 'change-place', route: 'isolated' });
/**
 * WHAT A MAKER CHANGES, each with the births it is asked of: how the settlement is born, and the change for it as it stands. Among them are those
 * that move what a tie or a want leans on: the road, the water, the size, who rules and how, a crisis laid and lifted, a house and a person gone.
 * @type {ReadonlyArray<readonly [string, string, Record<string, unknown>, number, (s: any) => any]>}
 */
const CHANGES = Object.freeze([
  ['road-cut', 'town', { tradeRouteAccess: 'crossroads' }, 12, cut],
  ['road-cut-city', 'city', { tradeRouteAccess: 'road' }, 6, cut],
  ['water-gone', 'town', { tradeRouteAccess: 'river', terrainOverride: 'riverside' }, 8, () => ({ kind: 'change-place', terrain: 'plains', route: 'road', resources: 'land' })],
  ['smaller', 'city', {}, 4, () => ({ kind: 'change-place', size: 'village', population: 380 })],
  ['larger', 'village', {}, 6, () => ({ kind: 'change-place', size: 'town', population: 2200 })],
  ['other-government', 'town', {}, 6, (s) => ({ kind: 'choose-government', name: other(governmentChoicesOf(s)) })],
  ['other-ruler', 'village', {}, 6, (s) => ({ kind: 'choose-ruler', power: other(rulerChoicesOf(s)) })],
  ['siege-laid', 'town', {}, 4, () => ({ kind: 'add-crisis', type: 'under_siege' })],
  ['famine-laid', 'hamlet', {}, 4, () => ({ kind: 'add-crisis', type: 'famine' })],
  ['siege-lifted', 'town', { selectedStresses: ['under_siege'], selectedStressesRandom: false }, 4, () => ({ kind: 'remove-crisis', type: 'under_siege' })],
  ['mill-gone', 'town', {}, 4, (s) => ({ kind: 'remove-institution', name: house(s, /mill/i) ?? house(s, /./) })],
  ['person-gone', 'village', {}, 4, (s) => ({ kind: 'remove-person', id: s.npcs[0].id })],
]);

/** Settlements after one change each, through the door a maker's change goes through. A change the door refuses is no settlement here. */
export async function changedSettlements() {
  await loadGenerationLawPayloads();
  return CHANGES.flatMap(([name, settType, set, count, change]) => Array.from({ length: count }, (_, i) => {
    const seed = `r2-ties-${name}-${i + 1}`;
    const born = generateSettlementPipeline(birthConfig({ ...BUTTON, settType, ...set }), null, { seed, customContent: {} });
    const done = applyTownChange({ id: 'save-1', settlement: born }, change(born));
    return done.ok ? [readAs(seed, born, done.town.settlement)] : [];
  }).flat());
}

/** The one a tie's line names first, and the other, by the number the tie stores. @param {any} t @param {(id: unknown) => any} card */
export const inLineOrder = (t, card) => {
  const [a, b] = Number(t.proseVariant) >= 65536 ? [card(t.to), card(t.from)] : [card(t.from), card(t.to)];
  return t.archetypeKey === 'gov_econ_dependence' && a?.category === 'economy' && b?.category === 'government' ? [b, a] : [a, b]; // the kind whose lines name the ruler first
};
/** Whether a person sits where votes are cast: of the power in the seat, and the seat a council or an assembly. @param {any} s @param {any} c */
export function sitsInCouncil(s, c) {
  const seat = s.powerStructure?.seat;
  const way = seat?.crisis?.government?.way || seat?.way;
  const power = s.powerStructure?.factions?.find((/** @type {any} */ f) => f.isGoverning)?.faction;
  return /^(?:council|assembly)$/.test(way || '') && (c?.memberships || []).some((/** @type {any} */ m) => m.power === power);
}
