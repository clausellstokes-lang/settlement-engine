/**
 * ENGINE STEP 6, unit 2 (a1): THE CATALOGUE'S CANONICALISER READ KEYED (the chair's principle of 22:06 UTC on 2026-12-12,
 * E-141 point 5 (a)). An entry of a trade list that names a good is read as its goods, each by its row's catalogue id
 * (`data/goodBuckets.js`); a good with no id as its good, by its own key (N-7 point 2); an entry that names no good as the
 * catalogue reads it today. The links and the world pulse follow that reading.
 */
import { describe, expect, test } from 'vitest';
import { catalogueGoodsOfEntry, catalogueGoodsIntersect, catalogueEntryOfId } from '../../src/domain/supply/listEntryGoods.js';
import { goodIdsOf, goodLabelOf } from '../../src/domain/worldPulse/routeNetworkFlowsMaterial.js';
import { normalizeGood } from '../../src/domain/region/goodsCatalog.js';
import { deriveTradeLinks } from '../../src/domain/region/tradeLinks.js';
import { ownGoodOf, keyedGoodId } from '../../src/domain/supply/listEntryGoods.js';
import { commodityTradeSalience } from '../../src/domain/worldPulse/tradeSalience.js';
import { supplyCompleteness } from '../../src/domain/worldPulse/supplyCompleteness.js';
import { readFileSync } from 'node:fs';
import { goodClassOf } from '../../src/domain/worldPulse/beliefScarcity.js';
import { arteryGoodId } from '../../src/domain/worldPulse/routeNetworkConsumersInterdiction.js';
import { goodWordOfId } from '../../src/domain/supply/listEntryGoods.js';
import { SUPPLY_GOODS } from '../../src/data/supplyGoods.js';

const ids = (/** @type {string} */ e) => catalogueGoodsOfEntry(e).map((g) => g.id);
const neighbour = (/** @type {string[]} */ exports, /** @type {string[]} */ imports = []) => ({
  name: 'Nearby', relationshipType: 'trade_partner', primaryExports: exports, primaryImports: imports, dynamics: { economyMode: 'dependent' },
});

describe('an entry that names a good reads by its row\'s catalogue id', () => {
  test('"table salt" is salt, "Peat blocks" fuel, "Raw gemstones" luxury goods', () => {
    expect(ids('table salt')).toEqual(['salt']);
    expect(ids('Peat blocks')).toEqual(['fuel']);
    expect(ids('Raw gemstones')).toEqual(['luxury_goods']);
  });
  test('an entry naming two goods reads as both', () => {
    expect(ids('Raw hides and animal products')).toEqual(['supply.raw_hides', 'livestock']);
  });
  test('a good with no id is read as its good, by its own key: never by the label, never by a loose match (N-7 point 2)', () => {
    expect(normalizeGood('Metal tools')?.id).toBe('iron');
    expect(ids('Metal tools')).toEqual(['supply.tools']);
    expect(normalizeGood('Herbs')?.id).toBe('arcane_reagents');
    expect(ids('Medicinal herbs')).toEqual(['supply.herbs']);
    expect(catalogueEntryOfId('supply.herbs')).toEqual(expect.objectContaining({ label: 'Herbs', category: 'raw_material' }));
  });
  test('an entry that names no good reads as the catalogue reads it today', () => {
    for (const e of ['Dragonbone', 'Raw dragonbone']) expect(ids(e)).toEqual([normalizeGood(e)?.id]);
  });
  test('the entry is kept as the match\'s label', () => {
    expect(catalogueGoodsIntersect(['table salt'], ['Salt'])).toEqual([expect.objectContaining({ id: 'salt', sourceLabel: 'table salt', matchedLabel: 'Salt' })]);
  });
});

describe('the links follow the keyed reading', () => {
  test('our "table salt" is the neighbour\'s salt, not its fish', () => {
    const links = deriveTradeLinks([], ['table salt'], neighbour(['Salt', 'Fish']));
    expect(links.filter((l) => !l.viaCategory).map((l) => [l.good, l.goodId])).toEqual([['table salt', 'salt']]);
  });
  test('"Quality weapons and armour" sold where "Replacement arms and basic equipment" is bought joins by id, arms (the holder moved, signed at 04:14 UTC)', () => {
    const links = deriveTradeLinks(['Quality weapons and armour'], [], neighbour([], ['Replacement arms and basic equipment']));
    expect(links.map((l) => [l.direction, l.goodId, !!l.viaCategory])).toEqual([['export', 'arms', false]]);
  });
  test('our "Metal tools" is not the neighbour\'s iron ore', () => {
    const links = deriveTradeLinks([], ['Metal tools'], neighbour(['Iron ore']));
    expect(links.filter((l) => !l.viaCategory)).toEqual([]);
  });
});

describe('the world pulse follows the keyed reading (routeNetworkFlowsMaterial)', () => {
  test('a list\'s goods by id: "table salt" is salt, "Raw hides and animal products" both goods', () => {
    expect([...goodIdsOf(['table salt', 'Raw hides and animal products'])]).toEqual(['salt', 'supply.raw_hides', 'livestock']);
  });
  test('a good\'s own id reads back as its printed name', () => {
    expect(goodLabelOf('supply.herbs')).toBe('Herbs');
  });
});

describe('(a2) (ii): one reading at the door of a value that carries a good\'s own id (N-12)', () => {
  const hides = { id: 'supply.raw_hides', label: 'Raw hides' };
  test('a string or an object carrying a good\'s own id is its good by its key; its label is never matched', () => {
    expect(normalizeGood(hides)?.id).toBe('textiles');
    expect(keyedGoodId(hides)).toBe('supply.raw_hides');
    expect(keyedGoodId('supply.raw_hides')).toBe('supply.raw_hides');
    expect(ownGoodOf(hides)).toEqual(expect.objectContaining({ id: 'supply.raw_hides', label: 'Raw hides', sourceLabel: 'Raw hides' }));
    expect(ids(/** @type {never} */ (hides))).toEqual(['supply.raw_hides']);
    expect(keyedGoodId('Salt')).toBe(normalizeGood('Salt')?.id);
  });
  test('tradeSalience: a channel carrying a good\'s own id carries that good (suppliersInto)', () => {
    const settlement = { economicState: { primaryExports: [hides] } };
    const snapshot = { channels: [{ from: 's', to: 'b', type: 'trade_dependency', status: 'confirmed', strength: 0.8, goods: [hides] }], settlements: [], byId: new Map([['s', { id: 's', settlement }], ['b', { id: 'b', settlement: { economicState: { primaryImports: [hides] } } }]]) };
    expect(commodityTradeSalience(snapshot, {}, 'b', 's', 'supply.raw_hides')).not.toBeNull();
  });
  test('supplyCompleteness: a good\'s own id is never its label\'s loose match (a seller of Textiles supplies no raw hides)', () => {
    const snapshot = { settlements: [], byId: new Map([['s', { id: 's', settlement: { economicState: { primaryExports: ['Textiles'] } } }]]) };
    expect(supplyCompleteness(snapshot, 's', 'supply.raw_hides')).toBe(0);
    expect(supplyCompleteness(snapshot, 's', hides)).toBe(0);
    expect(supplyCompleteness(snapshot, 's', 'Textiles')).toBeGreaterThan(0);
  });
  test('a handed-on own id: the artery names it as itself, the belief classes it by its good\'s bucket (the walk, N-12)', () => {
    expect(arteryGoodId('supply.candles')).toBe('supply.candles');
    expect(goodClassOf('supply.herbs')).toBe('raw_material');
    expect(arteryGoodId('Salt')).toBe(normalizeGood('Salt')?.id);
  });
  test('the three readers\' goodId is the door\'s, and none re-reads a value by the canonicaliser itself', () => {
    for (const f of ['tradeSalience', 'tradeWar', 'supplyCompleteness']) {
      const src = readFileSync(new URL(`../../src/domain/worldPulse/${f}.js`, import.meta.url), 'utf8');
      const body = src.slice(src.indexOf('function goodId('), src.indexOf('}', src.indexOf('function goodId(')));
      expect(body).toContain('return keyedGoodId(');
      expect(body).not.toContain('normalizeGood'); // anchored: the body holds the door's call on the line above
    }
  });
});

describe('(a2) (iii): the four sentences of supplyWebWarfare print a good\'s own id as its printed name (N-12)', () => {
  test('over the goods\' table whole, no own id prints its prefix: each prints its good\'s name, in the sentence\'s case', () => {
    for (const [k, g] of Object.entries(SUPPLY_GOODS)) {
      const word = goodWordOfId(`supply.${k}`);
      expect(word.startsWith('supply.')).toBe(false);
      expect(word).toBe(g.name.toLowerCase());
    }
  });
  test('a catalogue id and a custom id print as today', () => {
    for (const id of ['arcane_reagents', 'grain', 'custom.grapes_and_must']) expect(goodWordOfId(id)).toBe(id);
  });
  test('the four sentences print the input through the door, and no sentence prints it raw', () => {
    const src = readFileSync(new URL('../../src/domain/worldPulse/supplyWebWarfare.js', import.meta.url), 'utf8');
    const body = src.slice(src.indexOf('function raidNews('), src.indexOf('severity: 0.65', src.indexOf('function raidNews(')));
    expect(body).toContain('const good = goodWordOfId(stage.input);');
    expect(body.match(/\$\{good\}/g)?.length).toBe(4);
    expect(src).not.toMatch(/\$\{[^}]*\.input\}/); // anchored: the file's raid sentences print the door's word four times just above
  });
});

describe('(a2) (i): the world pulse\'s other readers and the regional state read a list\'s entry as its goods, keyed (N-7, N-12)', () => {
  const town = (/** @type {string} */ id, /** @type {string[]} */ ex, /** @type {string[]} */ im = []) => ({ id, name: id, economicState: { primaryExports: ex, primaryImports: im } });
  test('the kernel: "Metal tools" is produced as tools, not iron (buildProducerIndex, buildProducers)', async () => {
    const { buildProducerIndex, buildProducers } = await import('../../src/domain/worldPulse/supplyKernel.js');
    const snapshot = { settlements: [{ id: 'a', settlement: town('a', ['Metal tools']) }] };
    expect([...buildProducerIndex(snapshot).keys()]).toEqual(['supply.tools']);
    expect(buildProducers(snapshot, new Map()).map((p) => p.good)).toEqual(['supply.tools']);
  });
  test('supplyCompleteness: a seller of "Raw hides" supplies raw hides', () => {
    const snapshot = { settlements: [], byId: new Map([['s', { id: 's', settlement: town('s', ['Raw hides']) }]]) };
    expect(supplyCompleteness(snapshot, 's', 'supply.raw_hides')).toBeGreaterThan(0);
  });
  test('the reagents: "Medicinal herbs" sold is herbs, not a medical service (reagentExportsOf)', async () => {
    const { reagentExportsOf } = await import('../../src/domain/worldPulse/magicSubstitutionReagents.js');
    expect([...reagentExportsOf(town('x', ['Medicinal herbs']))]).toEqual(['supply.herbs']);
  });
  test('the belief\'s ground truth: "Medicinal herbs" bought is a raw material, not a service (scarcityGroundTruth)', async () => {
    const { scarcityGroundTruth } = await import('../../src/domain/worldPulse/beliefAxisSubjects.js');
    expect(scarcityGroundTruth(town('y', [], ['Medicinal herbs']))).toEqual({ raw_material: 'pinched' });
  });
  test('the regional state: its exports and imports are keyed (deriveRegionalState)', async () => {
    const { deriveRegionalState } = await import('../../src/domain/region/deriveRegionalState.js');
    const state = deriveRegionalState(town('z', ['Metal tools'], ['Raw hides']));
    expect([state.exports.map((g) => g.id), state.imports.map((g) => g.id)]).toEqual([['supply.tools'], ['supply.raw_hides']]);
  });
  test('discovery: a node good carrying its own id is matched by it, never re-read by its label (discoverDependencyCandidates)', async () => {
    const { discoverDependencyCandidates } = await import('../../src/domain/region/discoverDependencyCandidates.js');
    const found = discoverDependencyCandidates(town('p', ['Raw hides']), town('q', [], ['Raw hides']));
    expect(found.map((c) => [c.type, (c.goods || []).map((g) => g.id)])).toEqual([['trade_dependency', ['supply.raw_hides']], ['export_market', ['supply.raw_hides']]]);
  });
  test('the routes: a shipment\'s own id is its good (goodsTraversals)', async () => {
    const { goodsTraversals } = await import('../../src/domain/worldPulse/routeNetworkFlows.js');
    const ids = new Set(['a', 'b']);
    const out = goodsTraversals({ worldState: { spatialLedgers: { supplyShipments: { k: { sourceId: 'a', settlementId: 'b', input: 'supply.raw_hides', starving: true } } } }, index: /** @type {never} */ ({ memberIds: ids, importsOf: new Map(), exportsOf: new Map() }), memberIds: ids, partnersOf: new Map() });
    expect(out.map((t) => t.good)).toEqual(['supply.raw_hides']);
  });
  test('the kernel\'s chain reads: a chain making "Metal tools" is a producing chain of tools, and its rate follows (countProducingChains, buildProducers; the chair\'s ruling of 07:33 UTC)', async () => {
    const { countProducingChains, buildProducers } = await import('../../src/domain/worldPulse/supplyKernel.js');
    const { productionRateFor } = await import('../../src/domain/spatial/commodityFlow.js');
    const settlement = { ...town('a', ['Metal tools']), economicState: { primaryExports: ['Metal tools'], activeChains: [{ outputs: ['Metal tools'] }] } };
    expect(countProducingChains(/** @type {never} */ (settlement), 'supply.tools')).toBe(1);
    expect(buildProducers({ settlements: [{ id: 'a', settlement: /** @type {never} */ (settlement) }] }, new Map()).map((p) => [p.good, p.rate])).toEqual([['supply.tools', productionRateFor({ producingChainCount: 1 })]]);
  });
  test('the kernel\'s chain reads: a link for raw hides finds the tannery whose chain takes them (resolveConsumingInstitution)', async () => {
    const { resolveConsumingInstitution } = await import('../../src/domain/worldPulse/supplyKernel.js');
    const settlement = { institutions: [{ name: 'Tannery' }], economicState: { primaryImports: ['Raw hides'], activeChains: [{ resource: 'Raw hides', processingInstitutions: ['Tannery'] }] } };
    expect(resolveConsumingInstitution(/** @type {never} */ (settlement), 'supply.raw_hides')).toBe('Tannery');
  });
  test('the door peels every trailing mark: an export marked "(transit) (taxed by occupation)" is its good (N-19 point 5 (d), a (B))', () => {
    expect(ids('Contraband goods (transit) (taxed by occupation)')).toEqual(['supply.contraband']);
    expect(ids('Iron ore (transit) (taxed by occupation)')).toEqual(['iron']);
  });
  test('the kernel\'s chain reads: a chain making "Contraband goods" is a producing chain of the export "Contraband goods (transit) (taxed by occupation)", and its rate follows (N-19 point 5 (d), a (B))', async () => {
    const { buildProducers } = await import('../../src/domain/worldPulse/supplyKernel.js');
    const { productionRateFor } = await import('../../src/domain/spatial/commodityFlow.js');
    const entry = 'Contraband goods (transit) (taxed by occupation)';
    const settlement = { ...town('a', [entry]), economicState: { primaryExports: [entry], activeChains: [{ outputs: ['Contraband goods'] }] } };
    expect(buildProducers({ settlements: [{ id: 'a', settlement: /** @type {never} */ (settlement) }] }, new Map()).map((p) => [p.good, p.rate])).toEqual([['supply.contraband', productionRateFor({ producingChainCount: 1 })]]);
  });
  // ENGINE STEP 11 (N-29 point 7 (d) as amended by the chair at 12:37 UTC on 2026-12-13): AN EXPORT ENTRY HOLDS THE CHAIN
  // OF EACH HOUSE OF THE TOWN THAT MAKES, WINS OR GIVES ITS GOOD (the makers' table, by catalogue id), each house once.
  const house = (/** @type {string} */ name, /** @type {string} */ catalogId) => ({ name, catalogId });
  const madeTown = (/** @type {string[]} */ exports, /** @type {object[]} */ institutions, /** @type {string[]} */ nearbyResources, /** @type {object[]} */ activeChains = []) => ({
    ...town('a', exports), tier: 'town', institutions, config: { nearbyResources }, economicState: { primaryExports: exports, activeChains },
  });
  const rateOf = async (/** @type {object} */ settlement) => {
    const { buildProducers } = await import('../../src/domain/worldPulse/supplyKernel.js');
    return buildProducers({ settlements: [{ id: 'a', settlement: /** @type {never} */ (settlement) }] }, new Map()).map((p) => [p.good, p.rate]);
  };
  const perChain = async (/** @type {number} */ n) => (await import('../../src/domain/spatial/commodityFlow.js')).productionRateFor({ producingChainCount: n });
  test('a land good\'s maker: "Alchemical reagents" of the Alchemist shop holds its chain, one chain\'s rate (ENGINE STEP 11)', async () => {
    expect(await rateOf(madeTown(['Alchemical reagents'], [house('Alchemist shop', 'alchemist_shop')], ['foraging_areas']))).toEqual([['arcane_reagents', await perChain(1)]]);
  });
  test('the deposit\'s winners and its maker: "Precious metals" of a Mine and a Smelter holds two chains, each house once (ENGINE STEP 11)', async () => {
    expect(await rateOf(madeTown(['Precious metals'], [house('Mine', 'mine'), house('Smelter', 'smelter')], ['precious_metals']))).toEqual([['supply.precious_metals', await perChain(2)]]);
  });
  test('a service\'s givers: "Planar trade access" of the Planar traders and the Planar embassy holds two chains (ENGINE STEP 11)', async () => {
    expect(await rateOf(madeTown(['Planar trade access'], [house('Planar traders', 'planar_traders'), house('Planar embassy', 'planar_embassy')], []))).toEqual([['supply.planar_access', await perChain(2)]]);
  });
  test('makers only, by id: the Message network beside the Sage\'s quarter is no house of texts (ENGINE STEP 11)', async () => {
    expect(await rateOf(madeTown(['Rare texts'], [house("Sage's quarter", 'sage_s_quarter'), house('Message network (high magic)', 'message_network_high_magic')], ['ancient_ruins']))).toEqual([['supply.rare_texts', await perChain(1)]]);
  });
  test('a native house its birth left unstamped is read by its exact catalogue name; a custom house of the same name never (the chair, 12:51 UTC; ENGINE STEP 11)', async () => {
    expect(await rateOf(madeTown(['Rare texts'], [{ name: "Sage's quarter" }], ['ancient_ruins']))).toEqual([['supply.rare_texts', await perChain(1)]]);
    expect(await rateOf(madeTown(['Rare texts'], [{ name: "Sage's quarter", isCustom: true }], ['ancient_ruins']))).toEqual([['supply.rare_texts', await perChain(0)]]);
  });
  test('a house whose own chain already counts for the good is not counted again; the land alone gives no house\'s chain (ENGINE STEP 11)', async () => {
    expect(await rateOf(madeTown(['Precious metals'], [house('Mine', 'mine')], ['precious_metals'], [{ outputs: ['Precious metals'], processingInstitutions: ['Mine'] }]))).toEqual([['supply.precious_metals', await perChain(1)]]);
    expect(await rateOf(madeTown(['Sacred wood'], [house('Beekeeper', 'beekeeper')], ['ancient_grove']))).toEqual([['supply.sacred_wood', await perChain(0)]]);
  });
  test('a good is one producer however many entries name it: "Alchemical reagents" after the grove\'s "Ritual components" (the same good) still holds the Alchemist quarter\'s chain (ENGINE STEP 11)', async () => {
    expect(await rateOf(madeTown(['Ritual components', 'Alchemical reagents'], [house('Alchemist quarter', 'alchemist_quarter')], ['ancient_grove', 'foraging_areas']))).toEqual([['arcane_reagents', await perChain(1)]]);
  });
  test('a pair the class ruling enters, by id: "Barrels and containers" of the Cooper holds its chain (N-43 point 5; ENGINE STEP 13)', async () => {
    expect(await rateOf(madeTown(['Barrels and containers'], [house('Cooper', 'cooper')], ['managed_forest']))).toEqual([['supply.barrels', await perChain(1)]]);
  });
  test('a pair the class ruling enters, by its exact catalogue name: "Boots and shoes" of an unstamped native Cobbler holds its chain; a custom house of that name never (N-43 point 5; ENGINE STEP 13)', async () => {
    expect(await rateOf(madeTown(['Boots and shoes'], [{ name: 'Cobbler' }], ['grazing_land']))).toEqual([['leather', await perChain(1)]]);
    expect(await rateOf(madeTown(['Boots and shoes'], [{ name: 'Cobbler', isCustom: true }], ['grazing_land']))).toEqual([['leather', await perChain(0)]]);
  });
  test('A RAZED HOUSE MAKES NOTHING (N-43 point 5 (f)): the makers\' count reads the standing the chains\' count reads; a Smelter the strike razed counts as no maker, stamped or read by its exact catalogue name; a standing Smelter counts (ENGINE STEP 13)', async () => {
    const { ruinInstitution } = await import('../../src/domain/worldPulse/calamityKernel.js');
    const raze = (/** @type {object} */ h) => ruinInstitution(/** @type {never} */ (h), { reason: 'Destroyed outright by the disaster.', fate: 'destroyed_by_disaster' });
    expect(await rateOf(madeTown(['Precious metals'], [raze(house('Smelter', 'smelter'))], ['precious_metals']))).toEqual([['supply.precious_metals', await perChain(0)]]);
    expect(await rateOf(madeTown(['Precious metals'], [raze({ name: 'Smelter' })], ['precious_metals']))).toEqual([['supply.precious_metals', await perChain(0)]]);
    expect(await rateOf(madeTown(['Precious metals'], [house('Smelter', 'smelter')], ['precious_metals']))).toEqual([['supply.precious_metals', await perChain(1)]]);
  });
  test('THE MAKERS\' TABLE IS TIED TO THE WRITER (N-43 point 5 (d)): for every pair, a roster on which the export writer writes the entry WITH the house and not WITHOUT it, the land at hand, the entry\'s other gates opened by the companions the table names beside the pair; the house alone where it names none, and companions only where the house alone does not tie (ENGINE STEP 13)', async () => {
    const { ENTRY_MAKING_HOUSES, ENTRY_MAKING_COMPANIONS } = await import('../../src/data/entryMakingHouses.js');
    const { RESOURCE_DATA } = await import('../../src/data/goods/identity.js');
    const { SUPPLY_CHAIN_NEEDS, RESOURCE_TO_CHAINS } = await import('../../src/data/goods/chains.js');
    const { resourceKeyForLabel } = await import('../../src/domain/resourceSemantics.js');
    const { catalogIdForName } = await import('../../src/data/institutionalCatalog.js');
    const { ALL_CATALOG_NAMES } = await import('../../src/domain/institutions/institutionCategory.js');
    const CAC = await import('../../src/generators/computeActiveChains.js');
    const nameOf = (/** @type {string} */ id) => ALL_CATALOG_NAMES.find((n) => catalogIdForName(n) === id);
    // The land: each ground that gives the entry or starts a chain whose outputs name it, alone or two together.
    const landOf = (/** @type {string} */ entry) => {
      const g = new Set(Object.keys(RESOURCE_DATA).filter((rk) => (RESOURCE_DATA[rk]?.tradeGoods || []).includes(entry)));
      for (const [needKey, need] of Object.entries(SUPPLY_CHAIN_NEEDS)) for (const c of /** @type {any[]} */ (need.chains)) {
        if (![...(c.outputs || []), ...Object.values(c.outputsByResource || {}).flat()].includes(entry)) continue;
        for (const r of [c.resource, ...(c.resourceSubstitutes || [])]) { const k = resourceKeyForLabel(r); if (k) g.add(k); }
        for (const [rk, addrs] of Object.entries(RESOURCE_TO_CHAINS)) if (/** @type {string[]} */ (addrs).includes(`${needKey}.${c.id}`)) g.add(rk);
      }
      const one = [...g];
      return [[], ...one.map((x) => [x]), ...one.flatMap((x, i) => one.slice(i + 1).map((y) => [x, y]))];
    };
    const SETTINGS = ['town', 'city', 'metropolis'].flatMap((t) => ['road', 'port', 'river', 'crossroads'].map((r) => [t, r]));
    // What the writer writes on a roster: its exports and its service exports; a transit entry is not the entry.
    const written = (/** @type {string[]} */ roster, /** @type {string[]} */ land, /** @type {string} */ tier, /** @type {string} */ route) => {
      const insts = roster.map((id) => ({ name: nameOf(id), catalogId: id }));
      const chains = CAC.computeActiveChains(insts, land, tier, route);
      return new Set([...CAC.deriveExportsFromChains(chains, land, tier, route, [], {}, [], insts), ...CAC.deriveServiceExports(CAC.deriveInstitutionalServices(insts))].filter((e) => !e.includes(' (transit)')));
    };
    const ties = (/** @type {string} */ entry, /** @type {string} */ id, /** @type {readonly string[]} */ companions) => landOf(entry).some((land) => SETTINGS.some(([tier, route]) => (
      written([id, ...companions], land, tier, route).has(entry) && !written([...companions], land, tier, route).has(entry))));
    const untied = [];
    for (const [entry, ids] of Object.entries(ENTRY_MAKING_HOUSES)) {
      for (const id of ids) {
        const companions = /** @type {Record<string, Record<string, readonly string[]>>} */ (ENTRY_MAKING_COMPANIONS)[entry]?.[id] || [];
        if (![id, ...companions].every(nameOf) || !ties(entry, id, companions)) untied.push(`${entry}: ${id}`);
        else if (companions.length && ties(entry, id, [])) untied.push(`${entry}: ${id} ties alone, so it names no companion`);
      }
    }
    for (const [entry, byId] of Object.entries(ENTRY_MAKING_COMPANIONS)) for (const id of Object.keys(byId)) if (!(/** @type {Record<string, readonly string[]>} */ (ENTRY_MAKING_HOUSES))[entry]?.includes(id)) untied.push(`${entry}: ${id} has companions and no row`);
    expect(untied).toEqual([]);
  });
  test('the research fingerprint reads its trade lists through the door: "Sacred wood" is copied as its own good, not fuel; "Incense and votive candles" is copied, not counted; a custom entry is still counted (N-7 point 4 (1) (a3))', async () => {
    const { extractSettlementFingerprint } = await import('../../src/lib/structuralFingerprint.js');
    const fp = extractSettlementFingerprint({ tier: 'town', economicState: { primaryExports: ['Sacred wood', 'Salt', 'Voss family heirloom daggers'], primaryImports: ['Incense and votive candles', 'Grain'] } });
    expect(fp?.economy.primaryExports).toEqual(['supply.sacred_wood', 'salt']);
    expect(fp?.economy.custom_export_count).toBe(1);
    expect(fp?.economy.primaryImports).toEqual(['supply.incense', 'supply.candles', 'grain']);
    expect(fp?.economy.custom_import_count).toBe(0);
  });
  test('the printed price list reads its entries through the door: a row is a good its entry names, a service by the goods\' table prints none, an entry naming no good reads as before (N-7 point 4 (1) (a4); N-57)', async () => {
    const { deriveMarketPrices } = await import('../../src/domain/display/marketPrices.js');
    const exportsShown = ['Wild honey', 'Incense and votive candles', 'News and information', 'Medicinal herbs (taxed by occupation)', 'Contraband goods', 'Voss family heirloom daggers'];
    const m = deriveMarketPrices({ economicState: { primaryExports: exportsShown, primaryImports: [] }, settlementId: 't', exportsShown, importsShown: [] });
    expect(m.exports.map((q) => [q.label, q.id])).toEqual([['Honey', 'supply.honey'], ['Incense', 'supply.incense'], ['Candles', 'supply.candles'], ['Herbs', 'supply.herbs'], ['Voss family heirloom daggers', 'custom.voss_family_heirloom_daggers']]);
  });
});
