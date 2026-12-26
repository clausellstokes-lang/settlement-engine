/**
 * THE SETTLEMENTS OF THE ROUND-1 SWEEPS OF THE PLACE (2026-12-25, docs/chair/2026-12-25/round-1/STATE-place.md): births as the Forge button
 * sends them, of every size, and each of them changed once as its maker would change it, through the one door (`townEdit/door.js`).
 */
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { governmentChoicesOf } from '../../../src/domain/townEdit/governmentChoose.js';
import { GOVERNMENT_BOXES } from '../../../src/data/governmentGrid.js';
import { churchLineShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { npcOnImportsOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { collectPlotHooks } from '../../../src/domain/dossier/plotHooks.js';

/** What the Forge button sends for a settlement of which nothing was chosen but its size. */
const BUTTON = {
  settType: 'town', tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true, nearbyResources: null,
  nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [],
};
export const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** The crises that are laid by hand, so that a sweep meets each of them. */
const LAID = [null, null, 'occupied', null, 'under_siege', 'monster_pressure', null, 'wartime', 'famine', null];

/** @param {string} seed @param {Record<string, unknown>} config @returns {any} */
export const forge = (seed, config) => generateSettlementPipeline(birthConfig(/** @type {any} */ ({ ...BUTTON, ...config })), null, { seed, customContent: {} });

/**
 * @param {string} seed the word the seeds of one sweep begin with @param {number} each how many of every size
 * @param {Record<string, unknown>} [config] what the maker chose besides @param {ReadonlyArray<string>} [sizes]
 * @returns {Promise<Array<{ key: string, s: any }>>}
 */
export async function births(seed, each, config = {}, sizes = SIZES) {
  await loadGenerationLawPayloads();
  return sizes.flatMap((settType, z) => Array.from({ length: each }, (_, n) => {
    const crisis = LAID[(n * 7 + z) % LAID.length];
    return { key: `${seed}-${settType}-${n}`, s: forge(`${seed}-${settType}-${n}`, { settType, ...(crisis ? { selectedStresses: [crisis], selectedStressesRandom: false } : {}), ...config }) };
  }));
}

/** @param {any} s @param {RegExp} re */
const house = (s, re) => (s.institutions || []).map((/** @type {any} */ i) => i.name).find((/** @type {string} */ n) => re.test(n));
/** @param {RegExp} re */
const take = (re) => (/** @type {any} */ s) => { const name = house(s, re); return name && { kind: 'remove-institution', name }; };
/** @param {any} s @param {string} way the first government of that way which the power in the seat may have here */
const way = (s, way) => {
  const row = /** @type {any[]} */ (governmentChoicesOf(s)).find((r) => !r.on && GOVERNMENT_BOXES.some((b) => b.name === r.id && b.way === way && b.tiers.includes(s.tier)));
  return row && { kind: 'choose-government', name: row.id };
};
/** @param {string} size @param {number} population */
const size = (size, population) => () => ({ kind: 'change-place', size, population });
/** Every kind of change the classes of the place turn on, by a short name. @type {Readonly<Record<string, ReadonlyArray<(s: any) => any>>>} */
export const CHANGES = Object.freeze({
  'watch and garrison gone': [take(/watch/i), take(/watch|garrison|barracks|militia/i), take(/watch|garrison|barracks|militia/i)],
  'guild gone': [take(/guild/i), take(/guild/i), take(/guild/i), take(/guild/i)],
  'market gone': [take(/market|bazaar|fair/i), take(/market|bazaar|fair/i), take(/market|bazaar|fair/i)],
  'walls gone': [take(/wall|palisade|gates|citadel/i), take(/wall|palisade|gates|citadel/i)],
  'holy house gone': [take(/church|temple|shrine|worship|chapel|cathedral/i), take(/priest|parish/i)],
  'court gone': [take(/court|gaol|prison/i), take(/court|gaol|prison/i)],
  siege: [() => ({ kind: 'add-crisis', type: 'under_siege' })],
  plague: [() => ({ kind: 'add-crisis', type: 'plague_onset' })],
  beasts: [() => ({ kind: 'add-crisis', type: 'monster_pressure' })],
  war: [() => ({ kind: 'add-crisis', type: 'wartime' })],
  famine: [() => ({ kind: 'add-crisis', type: 'famine' })],
  occupation: [() => ({ kind: 'add-crisis', type: 'occupied' })],
  'crisis over': [(s) => { const t = [s.stress].flat().filter(Boolean)[0]?.type; return t && { kind: 'remove-crisis', type: t }; }],
  'made a town': [size('town', 2200)],
  'made a village': [size('village', 380)],
  'made a hamlet': [size('hamlet', 90)],
  'made a city': [size('city', 14000)],
  'road cut': [() => ({ kind: 'change-place', route: 'isolated' })],
  crown: [(s) => way(s, 'crown')],
  steward: [(s) => way(s, 'steward')],
  'worked out': [(s) => { const key = (s.config?.nearbyResources || [])[0]; return key && { kind: 'change-resource', key, state: 'depleted' }; }],
});

/** The person who stands first of the power in the seat. @param {any} s @returns {any} */
export const rulerOf = (s) => {
  const power = s.powerStructure?.factions?.find((/** @type {any} */ f) => f.isGoverning)?.faction;
  return (s.npcs || []).find((/** @type {any} */ n) => n.memberships?.some((/** @type {any} */ m) => m.power === power && m.rank === 1));
};

/**
 * @param {ReadonlyArray<{ key: string, s: any }>} born @param {ReadonlyArray<string>} [kinds] names of `CHANGES`; one to each settlement in turn
 * @returns {Array<{ key: string, s: any, was: any, change: string }>} the settlements a change was laid on
 */
export function changed(born, kinds = Object.keys(CHANGES)) {
  return born.flatMap(({ key, s }, i) => {
    const change = kinds[i % kinds.length];
    let row = /** @type {any} */ ({ id: 'save-1', settlement: s });
    let laid = 0;
    for (const f of CHANGES[change]) {
      const what = f(row.settlement);
      const r = /** @type {any} */ (what ? applyTownChange(row, what) : null);
      if (r?.ok) { row = r.town; laid += 1; }
    }
    return laid ? [{ key: `${key}, ${change}`, s: row.settlement, was: s, change }] : [];
  });
}

/**
 * What the pages print of a settlement, line by line, through the doors every page reads: the history, the arrival, the houses, the
 * services, the people, the ties and the hooks. @param {any} s @returns {Array<{ at: string, line: string }>}
 */
export function linesOf(s) {
  const shown = /** @type {any} */ (withHistoryShown(s));
  /** @type {Array<{ at: string, line: string }>} */
  const out = [];
  const say = (/** @type {string} */ at, /** @type {unknown} */ line) => { if (typeof line === 'string' && line) out.push({ at, line: String(churchLineShown(line, s)) }); };
  say('arrival', s.arrivalScene);
  for (const line of [shown.settlementReason].flat()) say('origin', line);
  say('founder', shown.history?.founding?.foundedBy);
  say('character', shown.history?.historicalCharacter);
  for (const e of shown.history?.historicalEvents || []) { say('event', e.description); for (const x of e.lastingEffects || []) say('effect', x); }
  for (const t of shown.history?.currentTensions || []) { say('tension', t.description); for (const x of t.factions || []) say('side', x); }
  for (const i of s.institutions || []) out.push({ at: `house: ${i.name}`, line: String(institutionDescShown(i, s, { audience: 'owner' }) ?? '') });
  for (const list of Object.values(s.availableServices || {})) for (const x of Array.isArray(list) ? list : []) say('service', x?.desc);
  for (const n of s.npcs || []) {
    say('place', /** @type {any} */ (npcOnImportsOf(s, n)).structuralPosition);
    say('person', n.presentation?.impression); say('person', n.presentation?.behaviour); say('person', n.secret?.what); say('person', n.secret?.stakes);
  }
  for (const r of s.powerStructure?.factionRelationships || []) say('tie', r?.narrative);
  for (const f of s.powerStructure?.factions || []) say(f.isGoverning ? 'ruler' : 'power', f.desc);
  for (const h of collectPlotHooks(shown)) out.push({ at: 'hook', line: String(/** @type {any} */ (h).text ?? '') });
  return out;
}

/**
 * The settlements that print a line they must not, each with the line. @param {ReadonlyArray<{ key: string, s: any }>} towns
 * @param {(line: { at: string, line: string }, s: any) => unknown} fault @returns {string[]}
 */
export function faultsOf(towns, fault) {
  return towns.flatMap(({ key, s }) => { const hit = printed(s).find((l) => fault(l, s)); return hit ? [`${key}: ${hit.at}: ${hit.line}`] : []; });
}
/** @type {WeakMap<object, Array<{ at: string, line: string }>>} */
const PRINTED = new WeakMap();
/** @param {any} s */
export function printed(s) {
  const held = PRINTED.get(s);
  if (held) return held;
  const lines = linesOf(s);
  PRINTED.set(s, lines);
  return lines;
}
