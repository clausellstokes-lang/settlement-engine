/**
 * round2Road.test.js: LAND, ROAD, WATER AND SIZE AFTER A CHANGE (round 2 of 2026-12-25, docs/chair/2026-12-25/round-2/road.md classes 1 to 5), over sixty
 * births of every size as the forge's button sends them and sixty changes of the land, the road and the size. A settlement is read as its maker reads it.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { changedTown, roadTown, roadTowns } from '../../helpers/round2Road.js';
import { groundStands } from '../../../src/domain/facts/groundsStanding.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { churchLineShown } from '../../../src/domain/display/churchLinesElsewhere.js';
import { serviceLinePrinted } from '../../../src/domain/display/serviceLinePrinted.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { incomeDescShown } from '../../../src/domain/display/economicsCrisisMarks.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { chainNeedLine } from '../../../src/domain/display/chainNeedShown.js';
import { importsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { resourcesByState } from '../../../src/domain/display/resourcesSaid.js';
import { FISH_SOLD_LINE } from '../../../src/generators/economy/incomeLineSiblings.js';
import { institutionalCatalog } from '../../../src/data/institutionalCatalog.js';
import { INSTITUTION_DESC_VARIANTS } from '../../../src/data/institutionDescVariants.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { speakTierNoun } from '../../../src/domain/display/stateProse/stateProseKernel.js';
import { factsOf } from '../../../src/domain/facts/factsOf.js';

/** @typedef {{ key: string, town: any, f: any, lines: Array<[string, string]> }} Read */
/** @type {Read[]} */ let read = [];
beforeAll(async () => {
  read = (await roadTowns()).map(({ key, town }) => ({ key, town, f: factsOf(town), lines: town.institutions.map((i) => [i.name, institutionDescShown(i, town, { audience: 'owner' })]) }));
}, 120000);

/** Every line that a law finds, with the settlement and the house it stands at. @param {(r: Read, line: string, house: string) => boolean} breaks */
const found = (breaks) => read.flatMap((r) => r.lines.filter(([house, line]) => breaks(r, line, house)).map(([house, line]) => `${r.key} | ${house} | ${line}`));

describe('a house beside the land, the water and the road it stands at today (class 1)', () => {
  it('there are births and changes enough to say so', () => { expect(read.length).toBe(120); });
  it('no line tells of a desert, a camel or a forest that is not there', () => {
    expect(found((r, line) => /\bdesert\b|\bcamels?\b/i.test(line) && r.f.terrain !== 'desert')).toEqual([]);
    expect(found((r, line) => /forest edge|forest-edge|treeline|surrounding wood|nearby wood|woods nearby|out in the (?:nearby |surrounding )?woods|woodland (?:close|kilns)/i.test(line) && r.f.terrain !== 'forest')).toEqual([]);
  });
  it('no line tells of a river, a sea or a landing that is not there', () => {
    expect(found((r, line) => /(?<!coast or )\bthe river\b(?! or)|River boats|river barges|stands downstream|keeps it downstream|sits downstream/i.test(line) && !r.f.water.river)).toEqual([]);
    expect(found((r, line) => /ocean-going|sea-going|sea-law|sea charts|coastal charts/i.test(line) && !r.f.water.coast)).toEqual([]);
    expect(found((r, line, house) => house !== 'Customs house' && /landing places|landings on|wharfage|by sea or by river|rough landing|crude landing|rough jetty|day's catch|harbour and river-port|over the water|shallow-water|that fish the water/i.test(line) && !r.f.water.navigable)).toEqual([]);
  });
  it('no line of a place that no road reaches lives by the road', () => {
    expect(found((r, line) => r.f.route === 'isolated' && /whoever the road|the road brings|travellers passing|passing travellers|coach departures|by coach|coaches on a schedule|every road and toll|the routes and the levies|Caravans gather|caravans are mustered|puts caravans|merchants on the road|merchant caravans|several roads/i.test(line))).toEqual([]);
  });
  it('a caravanserai away from the desert wants no camels', () => {
    expect(read.filter((r) => r.f.terrain !== 'desert' && importsAsPrinted(r.town).needed.includes('camel_herds')).map((r) => r.key)).toEqual([]);
  });
});

describe('the customs house says how goods come and go (class 2)', () => {
  it('by water where the water brings them, and only there', () => {
    const wrong = found((r, line, house) => {
      if (house !== 'Customs house' || /siege/.test(line)) return false;
      const water = ['river', 'port'].includes(r.f.route) || (r.f.water.navigable && r.f.hasInstitution('docks'));
      return water !== /\bwater\b|\bharbour\b|\bthe port\b/.test(line);
    });
    expect(wrong).toEqual([]);
    expect(read.filter((r) => r.town.institutions.some((i) => i.name === 'Customs house')).length).toBeGreaterThan(10);
  });
});

/** Every word for a size and for its people, in every form: a free hamlet, a bound village, a whole city's, a villager. */
const SIZE_WORDS = { thorp: 'thorpe?s?', hamlet: 'hamlets?', village: 'villages?|villagers?', town: 'towns?|townsfolk|townspeople|townsm[ae]n', city: 'city|cities', metropolis: 'metropolis(?:es)?' };
/** What is true whatever the size: another place's own word (the village a thorp walks to, what few villages have, trade between towns), an office or a form of rule by its name, and in a place
 * of the right size the smaller one it is set against. */
const SAID_OF_OTHERS = /the (?:manor or )?(?:next )?village (?:house of worship|mill)|the (?:next )?village's|city-state|town crier|few villages have one|most villages lack one|than most towns can call on|between towns|some tend gardens in cities|treaties with other cities|than (?:any|a) hamlet(?:'s)? lev(?:y|ies)|a thorpe could not pay for one|than a thorpe could carry/gi;
/** @param {string} line @param {string} tier @returns {boolean} */
const namesAnotherSize = (line, tier) => new RegExp(`\\b(?:${Object.entries(SIZE_WORDS).filter(([size]) => size !== tier && !(tier === 'metropolis' && size === 'city')).map(([, words]) => words).join('|')})\\b`, 'i')
  .test(String(line).replaceAll('\u2019', "'").replace(SAID_OF_OTHERS, ''));

describe('the word for the size (class 3)', () => {
  const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
  const small = (r) => SIZES.indexOf(r.town.tier) < 3;
  const WARDS = /\bwards?\b(?!ed)|\bdistricts?\b|city-wide|\b(?:every|each|one|whole|the|own|many|several) quarters?\b|\bquarters? of\b|market quarter|licensed quarter|prostitution quarter|inn districts/i;
  it('no house, no service and no income calls the place by a size it has not', () => {
    expect(found((r, line) => namesAnotherSize(line, r.town.tier))).toEqual([]);
    const others = read.flatMap((r) => [...Object.values(servicesShownOf(r.town, { audience: 'owner' }) || {}).flat().map((s) => serviceLinePrinted(churchLineShown(String(/** @type {any} */ (s)?.desc ?? ''), r.town), r.town)),
      ...r.town.economicState.incomeSources.map((row) => incomeDescShown(r.town, row))].filter((line) => namesAnotherSize(line, r.town.tier)).map((line) => `${r.key} | ${line}`));
    expect(others).toEqual([]);
  });
  it('no line of the catalogue does, whatever size the house is put into: every description and every service, told at every size', () => {
    /** @type {Array<[string, string]>} */ const lines = [];
    for (const [tier, shelves] of Object.entries(institutionalCatalog)) for (const [shelf, rows] of Object.entries(shelves)) for (const [name, house] of Object.entries(rows)) {
      for (const line of [/** @type {any} */ (house)?.desc, .../** @type {Record<string, any[]>} */ (INSTITUTION_DESC_VARIANTS)[`${tier}|${shelf}|${name}`] ?? []]) if (typeof line === 'string') lines.push([name, line]);
    }
    const wrong = new Set();
    for (const tier of SIZES) for (const [terrainType, tradeRouteAccess] of [['riverside', 'river'], ['hills', 'isolated']]) {
      const at = { name: 'Here', tier, population: 900, config: { terrainType, tradeRouteAccess, nearbyResources: [] } };
      for (const [name, line] of lines) {
        const inst = { name, desc: speakTierNoun(line, tier).trim() }, said = institutionDescShown(inst, { ...at, institutions: [inst] }, { audience: 'owner' });
        if (namesAnotherSize(said, tier)) wrong.add(`${tier} | ${name} | ${said}`);
      }
      for (const [name, services] of Object.entries(INSTITUTION_SERVICES)) for (const service of Object.values(services)) {
        const line = /** @type {any} */ (service)?.desc, town = { ...at, institutions: [{ name }] };
        if (typeof line !== 'string') continue;
        const said = serviceLinePrinted(churchLineShown(line, town), town);
        if (namesAnotherSize(said, tier)) wrong.add(`${tier} | ${name} | ${said}`);
      }
    }
    expect(lines.length).toBeGreaterThan(500);
    expect([...wrong]).toEqual([]);
  }, 60000);
  it('no small place has wards, quarters or districts, in its houses, its services or its incomes', () => {
    expect(found((r, line) => small(r) && WARDS.test(line.replace(/troops quartered|quarters for/gi, '')))).toEqual([]);
    expect(found((r, line) => /city-scale|city scale/i.test(line) && !['city', 'metropolis'].includes(r.town.tier))).toEqual([]);
    const others = read.filter(small).flatMap((r) => [...Object.values(servicesShownOf(r.town, { audience: 'owner' }) || {}).flat().map((s) => serviceLinePrinted(churchLineShown(String(/** @type {any} */ (s)?.desc ?? ''), r.town))),
      ...r.town.economicState.incomeSources.map((row) => incomeDescShown(r.town, row)), ...chainsOnPage(r.town).map((c) => chainNeedLine(c, r.town))].filter((line) => /\bdistricts?\b|city-wide|city defence|the ward is/i.test(line)).map((line) => `${r.key} | ${line}`));
    expect(others).toEqual([]);
  });
  it('the duties of the markets name no district in a small place, whether they are among the largest sources or not', () => {
    const small = read.find((r) => r.town.tier === 'village')?.town, desc = 'Duties on goods sold in each district, one of the largest sources of public money.';
    const others = ['A', 'B', 'C'].map((source) => ({ source, percentage: 30, desc: '' }));
    const said = [[], others].map((before) => { const row = { source: 'Market Taxes', percentage: 10, desc }; return incomeDescShown({ ...small, economicState: { ...small.economicState, incomeSources: [...before, row] } }, row); });
    // 2026-12-26, the two joined: a village with one market hears of "the market" (round 2, trade 7); "each market square" is left to a small place whose roster names no market
    for (const line of said) { expect(line).toMatch(/goods sold at the market/); expect(line).not.toMatch(/district|each market square/); }
    expect(said[0]).not.toBe(said[1]);
  });
});

describe('the smithies of the arrival are the ones that stand (class 4)', () => {
  it('many where many stand, one where one does', () => {
    const wrong = read.flatMap((r) => {
      const smiths = r.town.institutions.map((i) => i.name).filter((name) => /\b(?:black)?smiths?\b/i.test(name) && !/^access to/i.test(name));
      const several = smiths.length > 1 || smiths.some((name) => /\(\d|smiths\b/i.test(name));
      const scene = churchLineShown(String(r.town.arrivalScene ?? ''), r.town);
      const says = smiths.length === 0 ? null : several ? /has one smithy|from the smithy|behind the smithy/ : /\bthe forges\b|smithies|\banvils ring|Every forge/i;
      return says?.test(scene) ? [`${r.key} | ${smiths.join(', ')} | ${scene}`] : [];
    });
    expect(wrong).toEqual([]);
  });
});

describe('a position on the road goes with the road (class 5)', () => {
  it('no resource near the place is a road, a water or a land that is not there', () => {
    // the fish stand by the land alone; a landing at work proves the water it fishes, on a river of any land. What is used up is a ground of the place too
    const FISHED = (/** @type {Read} */ r, /** @type {string} */ key) => (key === 'river_fish' ? r.f.water.river : key === 'fishing_grounds' && r.f.water.coast) && r.town.institutions.some((i) => /^(?:Fisher's landing|Fishing community)$/.test(i.name));
    const STANDS = { crossroads_position: (f) => f.route === 'crossroads', deep_harbour: (f) => f.terrain === 'coastal' && f.route === 'port', river_mills: (f) => f.terrain === 'riverside' && ['river', 'port'].includes(f.route),
      river_fish: (f) => f.terrain === 'riverside', fishing_grounds: (f) => f.terrain === 'coastal', defended_pass: (f) => f.terrain === 'mountain', oasis_water: (f) => f.terrain === 'desert' };
    const wrong = read.flatMap((r) => { const said = resourcesByState(r.town); return [...said.available, ...said.abundant, ...said.depleted].filter((key) => STANDS[key]?.(r.f) === false && !FISHED(r, key)).map((key) => `${r.key} | ${key}`); });
    expect(wrong).toEqual([]);
  });
  it('no road that is cut takes the fish away, uses them up or heals them', () => {
    const FISH = ['river_fish', 'fishing_grounds'], stateOf = (town, key) => { const said = resourcesByState(town); return ['depleted', 'abundant', 'available'].find((state) => said[state].includes(key)) ?? 'none'; };
    const wrong = []; let held = 0, markets = 0, spent = 0;
    for (const [terrain, route, key] of [['riverside', 'river', 'river_fish'], ['coastal', 'port', 'fishing_grounds']]) for (const settType of ['village', 'town', 'city']) for (let i = 0; i < 4; i += 1) {
      const born = roadTown(settType, terrain, route, `fish-${settType}-${i}`);
      if (!born.config.nearbyResources.includes(key)) continue;
      held += 1;
      if (!born.institutions.some((h) => /^(?:Fisher's landing|Fishing community)$/.test(h.name)) && born.institutions.some((h) => /fish market|fishmonger/i.test(h.name))) markets += 1;
      const states = [['as born', born], ...(i % 2 && stateOf(born, key) !== 'depleted' ? [['used up by hand', changedTown(born, { kind: 'change-resource', key, state: 'depleted' })]] : [])];
      for (const [how, town] of states) {
        const was = stateOf(town, key), cut = changedTown(town, { kind: 'change-place', route: 'isolated' }), back = changedTown(cut, { kind: 'change-place', route });
        if (was === 'depleted') spent += 1;
        for (const [when, now] of [['cut', cut], ['back', back]]) if (stateOf(now, key) !== was) wrong.push(`${terrain} fish-${settType}-${i}, ${how}, ${when}: ${was}, then ${stateOf(now, key)}`);
        const sound = (t) => t.economicState.incomeSources.some((row) => row.desc === FISH_SOLD_LINE);
        if (was === 'depleted' && sound(cut) && !sound(town)) wrong.push(`${terrain} fish-${settType}-${i}, ${how}: the income calls the fishery sound`);
      }
    }
    expect([held > 8, markets > 2, spent > 4]).toEqual([true, true, true]);
    expect(wrong).toEqual([]);
  }, 180000);
  it('no birth moves by the law of the fish: none that no road reaches holds them, so the land alone says what the forge said', () => {
    const births = read.filter((r) => !/ /.test(r.key));
    expect(births.length).toBeGreaterThanOrEqual(60);
    const all = (r) => [...(r.town.config.nearbyResources ?? []), ...(r.town.config.nearbyResourcesDepleted ?? [])].filter((key) => /^(?:river_fish|fishing_grounds)$/.test(key));
    expect(births.filter((r) => r.f.route === 'isolated' && all(r).length).map((r) => r.key)).toEqual([]);
    expect(births.flatMap((r) => all(r).filter((key) => !groundStands(r.town.config, key)).map((key) => `${r.key} | ${key}`))).toEqual([]);
  });
  it('nothing is a trade hub or takes the toll of a crossroads where no roads cross', () => {
    const wrong = read.filter((r) => r.f.route !== 'crossroads' && (r.town.resourceAnalysis?.economicStrengths ?? []).includes('Central trade hub')).map((r) => r.key);
    const tolls = read.filter((r) => !['crossroads', 'river', 'port'].includes(r.f.route) && chainsOnPage(r.town).some((c) => c.chainId === 'crossroads_trade')).map((r) => r.key);
    expect([...wrong, ...tolls]).toEqual([]);
  });
  it('the record keeps the ground, so that it comes back with the road', () => {
    const cut = read.filter((r) => /road \(isolated\)/.test(r.key));
    expect(cut.length).toBeGreaterThan(10);
    for (const r of cut) { const born = read.find((b) => b.key === r.key.split(' ')[0]); expect(r.town.config.nearbyResources).toEqual(born?.town.config.nearbyResources); }
  });
});
