/**
 * round3LandsChanged.test.js: A CHANGE OF LAND, ROAD OR SIZE LEAVES THE PAST ALONE (docs/chair/2026-12-26/round-3/lands.md, classes 1 to 4, 9 and 10). Sixty
 * settlements born as the Forge button sends them are each changed through the one door: the road cut or laid, another land with its grounds or without, a
 * larger size, a smaller one.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { incomeDescShown } from '../../../src/domain/display/economicsCrisisMarks.js';
import { withHistoryShown } from '../../../src/domain/display/historyShown.js';
import { incomeDisplayName } from '../../../src/domain/display/incomeDisplayName.js';
import { resourcesByState } from '../../../src/domain/display/resourcesSaid.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { shownTraditionsOf } from '../../../src/domain/traditions/shownTraditions.js';
import { rootsOf } from '../../../src/domain/voices/roots.js';
import { landBirths, SIZES } from './round3LandsBirths.js';

const PEOPLE = /** @type {Record<string, number>} */ ({ thorp: 15, hamlet: 40, village: 300, town: 2000, city: 9000, metropolis: 30000 });
const LANDS = [['desert', 'road'], ['coastal', 'port'], ['mountain', 'mountain_pass'], ['forest', 'road'], ['riverside', 'river'], ['hills', 'crossroads']];

/** @param {any} s @param {number} i @returns {Record<string, unknown>} */
function changeOf(s, i) {
  if (i % 4 === 0) return { kind: 'change-place', route: s.config.tradeRouteAccess === 'isolated' ? 'road' : 'isolated' };
  if (i % 4 === 3) { const at = SIZES.indexOf(s.tier); const size = SIZES[at < 3 ? at + 1 : at - 2]; return { kind: 'change-place', size, population: PEOPLE[size] }; }
  const [terrain, route] = LANDS.filter(([t]) => t !== s.config.terrainType)[i % 5];
  return { kind: 'change-place', terrain, route, resources: i % 4 === 1 ? 'land' : 'keep' };
}

/** @type {Array<{ key: string, change: any, was: any, now: any }>} */
let ALL;
beforeAll(async () => {
  const births = await landBirths('c', ['desertRoad', 'coastByRoad', 'port', 'hillCrossroads', 'pass', 'noMagic', 'muchMagic', 'poor', 'crooked', 'mountainCutOff']);
  ALL = births.flatMap(({ key, s }, i) => {
    const change = changeOf(s, i);
    const r = /** @type {any} */ (applyTownChange({ id: key, settlement: s }, /** @type {any} */ (change)));
    return r.ok ? [{ key, change, was: s, now: { ...r.town.settlement, id: key } }] : [];
  });
}, 180000);
/** @param {(x: any) => unknown} wrong @param {(x: any) => boolean} [of] */
const failing = (wrong, of = () => true) => ALL.filter(of).filter(wrong).map((x) => `${x.key} ${JSON.stringify(x.change)}`);

test('the changes were taken', () => { expect(ALL.length).toBeGreaterThan(54); });

describe('the past stays (1, 2)', () => {
  test('whoever came from elsewhere still did, and whoever was born here still was', () => {
    const came = (/** @type {string} */ kind) => /^came/.test(kind);
    expect(failing(({ was, now }) => { const then = rootsOf(was), today = rootsOf(now); return [...then].some(([id, r]) => today.has(id) && came(/** @type {any} */ (today.get(id)).kind) !== came(r.kind)); })).toEqual([]);
  });
  test('a feast that needs no water keeps its name, its weeks and its meaning', () => {
    const WATER = ['first-landing', 'river', 'tide'];
    const told = (/** @type {any} */ s) => shownTraditionsOf(s, []).recs.map((/** @type {any} */ r) => ({ element: r.coreMotif.element, act: r.coreMotif.act, line: `${r.name}|${JSON.stringify(r.window)}` }));
    const dry = (/** @type {any} */ s) => !told(s).some((t) => WATER.includes(t.element)) && !told(s).some((t) => ['fair', 'forge', 'field'].includes(t.act) || ['forge', 'field', 'market'].includes(t.element));
    expect(ALL.filter((x) => dry(x.was)).length).toBeGreaterThan(8);
    expect(failing(({ was, now }) => JSON.stringify(told(was)) !== JSON.stringify(told(now)), (x) => dry(x.was))).toEqual([]);
  });
  test('no culture word opens a feast whose own name it already opens', () => {
    expect(failing(({ was, now }) => [was, now].some((s) => shownTraditionsOf(s, []).recs.some((/** @type {any} */ r) => /\b(\w+) \1\b/.test(r.name))))).toEqual([]);
  });
});

describe('the ground and the history fit the land of today (3, 4)', () => {
  test('a road that is cut uses up no ground that never lay here', () => {
    const cut = (/** @type {any} */ x) => x.change.route === 'isolated' && !x.change.terrain;
    expect(ALL.filter(cut).length).toBeGreaterThan(8);
    expect(failing(({ was, now }) => { const then = resourcesByState(was); const had = new Set([...then.abundant, ...then.available, ...then.depleted]); return resourcesByState(now).depleted.some((g) => !had.has(g)); }, cut)).toEqual([]);
  });
  test('the founding and the old events name no water that is not there', () => {
    const lines = (/** @type {any} */ s) => { const h = withHistoryShown(s).history; return [h.founding?.reason, h.founding?.initialChallenge, ...h.historicalEvents.map((/** @type {any} */ e) => e.description)].join('\n'); };
    const sea = (/** @type {any} */ s) => s.config.terrainType === 'coastal';
    const river = (/** @type {any} */ s) => s.config.terrainType === 'riverside' || s.config.tradeRouteAccess === 'river';
    expect(failing(({ now }) => (!sea(now) && /harbour|coastal|docking|sailors|dockside|maritime|deep-water/.test(lines(now))) || (!river(now) && /\briver\b|riverside|ferry/.test(lines(now))))).toEqual([]);
  });
});

describe('the incomes (9, 10)', () => {
  test('a row that a house brings carries no count in brackets', () => {
    const rows = (/** @type {any} */ s) => s.economicState.incomeSources.filter((/** @type {any} */ r) => r.institution);
    expect(ALL.filter((x) => rows(x.now).length).length).toBeGreaterThan(3);
    expect(failing(({ now }) => rows(now).some((/** @type {any} */ r) => /\(\d|Multiple|\//.test(incomeDisplayName(r))))).toEqual([]);
  });
  test('most people live by a harvest only where it brings a third of the income', () => {
    expect(failing(({ now }) => now.economicState.incomeSources.some((/** @type {any} */ r) => r.percentage < 33 && /Most people here live by it/.test(incomeDescShown(now, r) ?? '')))).toEqual([]);
  });
});
