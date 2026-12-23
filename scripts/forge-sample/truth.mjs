/**
 * forge-sample/truth.mjs: the tool's own count of what a person did, taken from the settlement, the plan and the change, and never from an
 * event the site sends. usage.mjs holds the site's reports against it.
 */
import { site } from './site.mjs';

const code = (/** @type {any} */ v) => String(v ?? '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
/** A good without the site's own marks on it. */
const plain = (/** @type {any} */ v) => String(v).replace(/(?:\s*\((?:transit|naval route only|taxed by occupation)\))+\s*$/i, '');
const people = (/** @type {number} */ n) => (n < 100 ? 'hamlet_lt100' : n < 500 ? 'village_100_500' : n < 2000 ? 'small_town_500_2k' : n < 10000 ? 'town_2k_10k' : 'city_gt_10k');
const years = (/** @type {number} */ n) => (n < 1 ? 'new' : n < 50 ? 'under_50' : n < 200 ? '50_to_199' : n < 500 ? '200_to_499' : '500_or_more');
const crises = (/** @type {any} */ t) => [t.stress].flat().filter(Boolean).map((x) => code(x.type));

/** One forging, whichever button asked for it. @param {any} t @param {any} page the settings it was asked with @param {string[]} chosen the fields picked by hand @param {any} c */
export function countForged(t, page, chosen, c) {
  const cfg = t.config || {}; const magic = cfg.magicExists === false ? 'none' : code(cfg.magicLevel);
  const said = { size: [t.tier], population: [people(t.population)], culture: [code(cfg.culture)], terrain: [code(cfg.terrainType)], trade_route: [code(cfg.tradeRouteAccess)], monsters: [code(cfg.monsterThreat)], magic: [magic],
    prosperity: [code(t.economicState?.prosperity?.label ?? t.economicState?.prosperity)], age: [years(t.history?.age)], content: [code(page?.contentProfile || 'grounded')], neighbour: ['no'], resources: [page?.nearbyResourcesRandom === false ? 'chosen' : 'left'], crisis: crises(t).length ? crises(t) : ['none'] };
  c.add('did|forged');
  for (const [field, values] of Object.entries(said)) for (const v of new Set(values)) { c.add(`did|forged|${field}|${v}`); if (chosen.includes(field)) c.add(`did|chosen|${field}|${v}`); }
}
/** The fields a plan picks by hand, by the names the reports have for them. @param {any} plan @returns {string[]} */
export function pickedByHand(plan) {
  const real = (/** @type {any} */ v, /** @type {string} */ chance) => v !== undefined && v !== chance;
  const by = { size: plan.size !== undefined && plan.size !== 'random', culture: real(plan.culture, 'random_culture'), terrain: real(plan.terrain, 'auto'), trade_route: real(plan.route, 'random_trade'), crisis: plan.crisis !== undefined && plan.crisis !== 'chance', monsters: real(plan.threat, 'random_threat'),
    magic: String(plan.magic ?? '').startsWith('no'), priorities: plan.priorities !== undefined && !['chance', 'random'].includes(plan.priorities), age: real(plan.age, 'auto'), content: real(plan.theme, 'grounded'), resources: plan.resources !== undefined && plan.resources !== 'chance' };
  return Object.keys(by).filter((k) => /** @type {any} */ (by)[k]);
}
/** What a ready-made character of the priorities lays on the page besides the sliders. */
export const laidByCharacter = (/** @type {any} */ plan, /** @type {any} */ page) => (plan.priorities === 'archetype' && !pickedByHand(plan).includes('monsters') && page?.monsterThreat && !String(page.monsterThreat).startsWith('random') ? page.monsterThreat : null);
/** The field a setting moved afterwards belongs to. */
export const FIELD_OF = /** @type {Record<string, string>} */ ({ tradeRouteAccess: 'trade_route', terrainOverride: 'terrain', culture: 'culture', monsterThreat: 'monsters', 'magic off': 'magic', 'one crisis chosen': 'crisis', 'the age typed': 'age' });

/** One change that was saved: what it put in and took out, by the names a person sees. @param {any} change @param {any} before @param {any} after @param {any} c */
export function countChange(change, before, after, c) {
  c.add('did|saved a change');
  const [, act, thing] = /^(add|remove)-(institution|export|import|crisis)$/.exec(change.kind) || [];
  if (act) c.add(`did|pick|${thing === 'institution' || thing === 'crisis' ? thing : 'good'}|${act === 'add' ? 'added' : 'removed'}|${code(plain(change.name ?? change.label ?? change.type))}`);
  if (change.kind === 'choose-ruler') { const was = site.record.seatPowerOf(before); const now = site.record.seatPowerOf(after); if (was !== now) { c.add(`did|pick|ruler|added|${code(now)}`); c.add(`did|pick|ruler|removed|${code(was)}`); } }
  if (['choose-government', 'rename-government'].includes(change.kind)) {
    // a government is chosen by the name the list has for it; the settlement may print another form of it
    const now = change.kind === 'choose-government' ? change.name : change.to; c.add(`did|pick|government|added|${code(now)}`); c.add(`did|pick|government|removed|${code(site.record.governmentNameOf(before))}`);
    if (change.kind === 'choose-government' && code(now) !== code(site.record.governmentNameOf(after))) c.add('did|a government chosen by one name and printed by another');
  }
}
