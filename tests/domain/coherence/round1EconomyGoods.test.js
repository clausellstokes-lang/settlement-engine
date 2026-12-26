/**
 * tests/domain/coherence/round1EconomyGoods.test.js: WHO MAKES IT, WHO GATHERS IT, AND WHAT A WORKED-OUT GROUND STILL GIVES (docs/chair/2026-12-25/round-1/STATE-economy.md:
 * the classes of rounds 1 and 2 beside those marked must), asked of settlements as the forge button forges them, and of the same after their maker changed them: a ground
 * worked out or taken away, the road cut, a siege laid. Each page is read as it prints.
 */
import { beforeAll, describe, expect, test, vi } from 'vitest';
import { ENTRY_MAKING_HOUSES } from '../../../src/data/entryMakingHouses.js';
import { GOODS_TABLE } from '../../../src/data/goodsTable.js';
import { GATHERER_WORDS, GROUND_GATHERERS } from '../../../src/data/groundGatherers.js';
import * as NPC_STRUCTURE_VARIANTS from '../../../src/data/npcStructureVariants.js';
import { SUPPLY_GOODS } from '../../../src/data/supplyGoods.js';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { SUPPLY_GROUNDS } from '../../../src/data/supplyRecipes.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { rowMarkText, stoppingCrisesOf } from '../../../src/domain/display/crisisStoppedRow.js';
import { chainOutputsOnCard, incomeDescShown } from '../../../src/domain/display/economicsCrisisMarks.js';
import { exportPotentialShown } from '../../../src/domain/display/exportPotentialShown.js';
import { institutionDescShown } from '../../../src/domain/display/institutionDescShown.js';
import { magicNoteStanding } from '../../../src/domain/display/magicProvisionShown.js';
import { priceReasonLine, reasonOnPage } from '../../../src/domain/display/priceReasons.js';
import { isDugOut } from '../../../src/domain/display/supplyLack.js';
import { chainLineShown, supplyOfHouse, supplyOfRow } from '../../../src/domain/display/supplyShown.js';
import { keepAsTyped, townPrinted } from '../../../src/domain/display/townPrinted.js';
import { tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { resourceGapLines } from '../../../src/domain/display/validationOnPage.js';
import { wareNameOf } from '../../../src/domain/display/wareNames.js';
import { serviceRowsOf } from '../../../src/domain/dossier/entityLinks.js';
import { gatheredHere } from '../../../src/domain/facts/gatheredHere.js';
import { idOfHouse } from '../../../src/domain/facts/supplyStory.js';
import { waresBroughtBy, waresOfLabel } from '../../../src/domain/supply/goodsTownInputs.js';
import { resourceKeysOf, resourceStateOf } from '../../../src/domain/supply/resourceState.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { ALCHEMIST_SUPPLEMENTS_LINE, ordinaryIncomeLineOf } from '../../../src/generators/economy/incomeLineSiblings.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';

vi.unmock('../../../src/domain/display/townPrinted.js');

const BUTTON = {
  tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', contentProfile: 'grounded', settlementAgeMode: 'auto', settlementAgeYears: 0,
  priorityEconomy: 50, priorityMilitary: 50, priorityMagic: 50, priorityReligion: 50, priorityCriminal: 50, _randomizePriorities: true, magicExists: true, nearbyResourcesRandom: true,
  nearbyResources: null, nearbyResourcesDepleted: [], nearbyResourcesState: {}, selectedStresses: [], selectedStressesRandom: true, customInstitutions: [], customResources: [], customTradeRoutes: [],
};
/** @type {Array<{ seed: string, s: any }>} */ const born = [];
/** @type {Array<{ seed: string, s: any, was: any, ground?: string }>} */ const changed = [];
/** @param {any} s @param {any} change */
const after = (s, change) => { const r = /** @type {any} */ (applyTownChange({ id: 'save-1', settlement: s }, change)); return r.ok ? r.town.settlement : null; };

beforeAll(async () => {
  await loadGenerationLawPayloads();
  for (const settType of ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis']) for (let i = 0; i < 13; i++) {
    const seed = `goods-${settType}-${i}`;
    const s = generateSettlementPipeline(birthConfig({ ...BUTTON, settType }), null, { seed, customContent: {} });
    born.push({ seed, s });
    const near = resourceKeysOf(s.config), ground = near.includes('grain_fields') && i % 3 === 0 ? 'grain_fields' : near[i % (near.length || 1)];
    const held = [1, 6, 9].includes(i) && after(s, { kind: 'add-crisis', type: 'under_siege' });
    if (held) changed.push({ seed: `${seed} besieged`, s: held, was: s });
    const change = i % 3 === 2 ? { kind: 'change-place', size: s.tier, population: s.population, route: 'isolated' } : { kind: 'change-resource', key: ground, state: i % 3 === 0 ? 'none' : 'depleted' };
    const t = after(s, change);
    if (t) changed.push({ seed: `${seed} ${change.kind} ${change.state ?? ''} ${ground}`, s: t, was: s, ground });
  }
}, 180_000);

/** @param {(s: any) => string[]} faults what of a settlement is at fault, born and changed alike */
const where = (faults) => [...born, ...changed].flatMap(({ seed, s }) => faults(s).map((f) => `${seed}: ${f}`));
const OWNER = /** @type {const} */ ({ audience: 'owner' });
/** @param {any} s */
const idsOf = (s) => s.institutions.map((/** @type {any} */ i) => idOfHouse(i));
/** @param {any} s @param {any} chain */
const outputsOf = (s, chain) => chainOutputsOnCard(chain, s, OWNER).slice(0, 3);
/** @param {string} ware */
const into = (ware) => (/** @type {any} */ (GOODS_TABLE)[ware]?.of || []).flatMap((/** @type {any} */ { any }) => any);

/** Who makes or wins a good, by catalogue id: the goods the two lists name. */
const MAKERS = {
  'Barrels and containers': ['cooper'], 'Milled lumber': ['sawmill', 'sawmill_commercial'], 'Dyed cloth': ['dyer'], 'Fulled cloth': ['fuller'], 'Finished clothing': ['tailor', 'tailor_s_guild'],
  'Baked goods': ['bakers_5_15'], 'Boots and shoes': ['cobbler', 'cobbler_s_guild'], 'Leather goods': ['cobbler', 'cobbler_s_guild'], 'Saddles and harness': ['cobbler', 'cobbler_s_guild'],
  'Pottery and ceramics': ['potter'], 'Precious metals': ['mine', 'mine_open_cast', 'smelter'], Charcoal: ['charcoal_burner', 'woodcutter_s_camp'],
  'Salted fish': ['fisher_s_landing', 'fishing_community', 'fishmonger', 'fish_market', 'salt_works'], 'Fish oil': ['fisher_s_landing', 'fishing_community', 'chandler'],
};
/** Goods of a spring, a ruin and a grove, which no household brings home. */
const GATHERED = {
  'Healing waters (bottled)': /bath|hospital|monaster|friary|healer|apothecary/i, 'Mineral salts': /mine|salt works|alchem|apothecary/i, Alum: /mine|salt works|alchem|apothecary/i, Sulfur: /mine|salt works|alchem|apothecary/i,
  'Sacred wood': /grove|druid|warden|woodc|wizard|mage|alchem|apothecary/i, 'Ritual components': /grove|druid|warden|woodc|wizard|mage|alchem|apothecary/i, 'Recovered artefacts': /adventurer|veteran|dungeon|sage|library|academy|mage|wizard/i,
};

describe('births and changed settlements', () => {
  test('there are enough of both', () => {
    expect(born.length).toBeGreaterThanOrEqual(60);
    expect(changed.length).toBeGreaterThanOrEqual(60);
  });
  test('a card, the exports and what is produced locally name no good whose maker does not stand here (R1 7)', () => {
    expect(where((s) => {
      const ids = idsOf(s), lists = tradeListsAsPrinted(s, OWNER);
      const said = [...chainsOnPage(s).filter((c) => !/** @type {any} */ (c).passes).flatMap((c) => outputsOf(s, c)), ...lists.exports, ...lists.local];
      return [...new Set(said)].filter((good) => Object.hasOwn(MAKERS, good) && !(/** @type {any} */ (MAKERS))[good].some((/** @type {string} */ id) => ids.includes(id)));
    })).toEqual([]);
    for (const [good, ids] of Object.entries(MAKERS)) for (const id of ENTRY_MAKING_HOUSES[good] || []) expect(ids, good).toContain(id);
  });
  test('nothing is sold off a spring, a ruin or a grove that nobody here works, and no person lives on that sale (R1 3)', () => {
    expect(where((s) => {
      const names = s.institutions.map((/** @type {any} */ i) => i.name).join('|');
      const unwon = Object.entries(GATHERED).filter(([, who]) => !who.test(names)).map(([good]) => good);
      keepAsTyped(s);
      const lines = s.npcs.flatMap((/** @type {any} */ p) => [p.structuralPosition, p.activeConstraint]).filter((/** @type {unknown} */ x) => typeof x === 'string').map((/** @type {string} */ x) => townPrinted(x));
      const others = tradeListsAsPrinted(s, OWNER).exports.some((x) => waresOfLabel(x).length > 0);
      // asked by the ware, so that no other name of it stands either
      const wares = unwon.flatMap(waresOfLabel), unsold = (/** @type {string} */ x) => waresOfLabel(x).length > 0 && waresOfLabel(x).every((w) => wares.includes(w));
      return [...s.economicState.primaryExports.filter((/** @type {string} */ x) => !/transit/i.test(x)), ...tradeListsAsPrinted(s, OWNER).exports.filter((x) => !/transit/i.test(x))].filter(unsold)
        .concat(others ? unwon.filter((good) => lines.some((/** @type {string} */ line) => new RegExp(`(?:sends(?: out)?|gets for its|trade in) ${good.replace(/ \(.*/, '').toLowerCase()}`).test(line))) : []);
    })).toEqual([]);
  });
  test('one alchemist is named only where one shop stands alone (R1 5)', () => {
    expect(where((s) => s.economicState.incomeSources.filter((/** @type {any} */ row) => incomeDescShown(s, row, ordinaryIncomeLineOf).includes(ALCHEMIST_SUPPLEMENTS_LINE))
      .filter(() => s.institutions.filter((/** @type {any} */ i) => /alchemist/i.test(i.name)).length !== 1 || !s.institutions.some((/** @type {any} */ i) => /alchemist shop/i.test(i.name))).map(() => 'alchemist'))).toEqual([]);
  });
  test('work that nobody has begun does not stop half-way, and finished timber is not half-finished (R1 6)', () => {
    expect(where((s) => {
      const ids = idsOf(s), miner = ids.some((/** @type {string} */ i) => /^mine/.test(i)), lines = resourceGapLines(s).map((g) => g.impact).filter((x) => /half-way/.test(x));
      const dug = lines.filter((x) => (/gemstones|gold and silver/.test(x) && !miner && !ids.some((/** @type {string} */ i) => /jewel|smelter|metalwork/.test(i))));
      const wood = exportPotentialShown(s).filter((r) => r.chain === 'timber' && /semi-finished/.test(String(r.reason)) && ids.some((/** @type {string} */ i) => /^carpenter|cooper|shipyard|boatyard|woodcarver/.test(i)));
      return [...dug, ...wood.map((r) => String(r.product))];
    })).toEqual([]);
  });
  test('no food is offered for sale abroad where too little is grown, and no marked trade has every step in place (R1 14)', () => {
    expect(where((s) => {
      const grows = s.economicState.foodSecurity?.foodRecord?.growsMoreThanEats === true;
      return exportPotentialShown(s).flatMap((r) => [...(!grows && /\b(?:bread|beer|cheese|preserved meat|fish|dates)\b/.test(String(r.product)) ? [`food ${r.product}`] : []),
        ...(/Complete/.test(String(r.reason)) && r.chain === 'iron ore' && s.institutions.some((/** @type {any} */ i) => /^smelter$/i.test(i.name) && rowMarkText(s, 'house', i)) ? ['iron complete'] : [])]);
    })).toEqual([]);
  });
  test('a chain runs only by a maker of its goods, and is short of what goes into them (R1 8)', () => {
    expect(where((s) => {
      const marks = s.economicState.supplyMarks, markOf = (/** @type {string} */ name) => marks.find((/** @type {any} */ m) => m.house === name);
      return chainsOnPage(s).flatMap((c) => {
        const line = chainLineShown(s, c), goods = outputsOf(s, c), wares = goods.flatMap(waresOfLabel);
        // a bath sells no supper: where every inn and tavern is short of ale or meat, the meals do not run
        const tables = s.institutions.filter((/** @type {any} */ i) => /\binns?\b|tavern|ale ?house/i.test(i.name));
        const idleTable = c.chainId === 'tavern_social' && goods.includes('Meals and drink') && tables.length > 0 && line.word === 'Running'
          && tables.every((/** @type {any} */ i) => markOf(i.name)?.state === 'short' && markOf(i.name).wares.some((/** @type {string} */ w) => ['ale', 'meat', 'bread', 'grain'].includes(w)));
        // a guild of many crafts wants gems for its jewels and none for its bows
        const strange = marks.filter((/** @type {any} */ m) => /^Craft guilds|metalworkers/i.test(m.house)).flatMap((/** @type {any} */ m) => m.wares).filter((/** @type {string} */ w) => !wares.some((x) => x === w || into(x).includes(w)));
        const strays = ['bowyer_fletcher', 'smelting'].includes(String(c.chainId)) && wares.length > 0 && line.lack && !(/** @type {any} */ (c).supply) ? line.lack.nouns.filter((n) => strange.some((/** @type {string} */ w) => wareNameOf(w) === n)) : [];
        return [...(idleTable ? ['meals'] : []), ...strays];
      });
    })).toEqual([]);
  });
  test('a service that sells a ware carries what its institution lacks of it, and a fuller wants no dyes (R1 9)', () => {
    const SOLD = { 'Dyed cloth': ['dyes', 'cloth'], 'Rope (standard)': ['flax', 'reeds'], 'Document printing': ['paper'], 'Arrow production': ['feathers', 'yew_wood'], 'Barge construction': ['sawn_timber', 'rope'], Soap: ['tallow'] };
    expect(where((s) => {
      if (stoppingCrisesOf(s).length > 0) return [];
      const marks = s.economicState.supplyMarks;
      const unsaid = serviceRowsOf(s.availableServices).map(({ svc }) => svc).filter((svc) => Object.hasOwn(SOLD, String(svc.name)) && marks.some((/** @type {any} */ m) => m.house === svc.institution && m.state !== 'bought'
        && m.wares.some((/** @type {string} */ w) => (/** @type {any} */ (SOLD))[String(svc.name)].includes(w))) && supplyOfRow(s, 'service', svc) === null);
      return [...unsaid.map((svc) => String(svc.name)), ...marks.filter((/** @type {any} */ m) => m.house === 'Fuller' && m.wares.includes('dyes')).map(() => 'fuller')];
    })).toEqual([]);
  });
  test('brick is the brickmaker\'s and the hired sword the company\'s, where the potter and the garrison have other work (R1 10)', () => {
    expect(where((s) => {
      const rows = serviceRowsOf(s.availableServices).map(({ svc }) => svc), ids = idsOf(s);
      const others = (/** @type {unknown} */ house) => rows.filter((r) => r.institution === house).length > 1;
      return rows.filter((r) => (r.name === 'Fired brick' && r.institution === 'Potter' && ids.includes('brickmaker') && others('Potter'))
        || (r.name === 'Mercenary hire' && r.institution === 'Garrison' && (ids.includes('mercenary_quarter') || ids.includes('free_company_hall')) && others('Garrison'))).map((r) => String(r.name));
    })).toEqual([]);
  });
  test('a mine or a quarry that is dug out is not at work whenever there is something to dig (R1 2)', () => {
    expect(where((s) => s.institutions.filter((/** @type {any} */ i) => isDugOut(s, i.name) && /whenever/.test(institutionDescShown(i, s, OWNER))).map((/** @type {any} */ i) => i.name))).toEqual([]);
  });
  test('a chain on a worked-out ground whose raw good comes in now says so, and a bare common has no pasture to let (R2 4)', () => {
    const RAW = { iron: 'iron_ore', smelting: 'iron_ore', grain: 'grain', food_processing: 'grain', brewing: 'grain' };
    expect(where((s) => {
      const brought = s.economicState.primaryImports.flatMap(waresBroughtBy);
      const chains = chainsOnPage(s).filter((c) => Object.hasOwn(RAW, String(c.chainId)) && c.resourceDepleted === true && c.substituteActive !== true && !magicNoteStanding(/** @type {any} */ (c), s)
        && brought.includes((/** @type {any} */ (RAW))[String(c.chainId)]) && outputsOf(s, c).flatMap(waresOfLabel).length > 0 && chainLineShown(s, c).word === 'Running').map((c) => String(c.chainId));
      const bare = resourceKeysOf(s.config).filter((g) => ['grazing_land', 'alpine_pasture', 'fertile_floodplain', 'camel_herds'].includes(g));
      const common = serviceRowsOf(s.availableServices).map(({ svc }) => svc).filter((svc) => svc.name === 'Pasturage');
      const kept = s.economicState.activeChains.some((/** @type {any} */ c) => c.status === 'magically_sustained' && bare.includes(c.resourceKey));
      return [...chains, ...(bare.length > 0 && !kept && bare.every((g) => resourceStateOf(s.config, g) === 'depleted') ? common.filter((svc) => rowMarkText(s, 'service', svc) === null).map(() => 'pasture') : [])];
    })).toEqual([]);
  });
  test('nobody is short of ore that lies under the smelter, nor of meat where herds graze and nobody butchers (R2 5)', () => {
    expect(where((s) => {
      const sound = resourceKeysOf(s.config).filter((g) => resourceStateOf(s.config, g) !== 'depleted'), ids = idsOf(s);
      const herds = sound.some((g) => (/** @type {any} */ (SUPPLY_GROUNDS))[g]?.gives.includes('livestock')) && !ids.includes('butchers_3_8') && !s.economicState.supplyMarks.some((/** @type {any} */ m) => m.state !== 'bought' && m.wares.includes('livestock'));
      const said = [...s.institutions.map((/** @type {any} */ i) => { const l = supplyOfHouse(s, i.name); return l && l.state !== 'bought' ? l.words : ''; }),
        ...serviceRowsOf(s.availableServices).map(({ svc }) => priceReasonLine(reasonOnPage(svc.why, s, svc)) ?? '')].filter((x) => /^(?:Short of|Stopped for lack of)/.test(x));
      return said.filter((x) => (sound.includes('iron_deposits') && ids.includes('smelter') && /iron ore/.test(x)) || (herds && /\bmeat\b/.test(x)));
    })).toEqual([]);
  });
  test('brewing goes on after the grain fields are gone while the brewery stands, and a brewery sells across the region only what is sold (R2 6)', () => {
    const gone = changed.filter(({ s, was, ground }) => ground === 'grain_fields' && !resourceKeysOf(s.config).includes('grain_fields') && was.economicState.activeChains.some((/** @type {any} */ c) => c.chainId === 'brewing' && !c.entrepot)
      && idsOf(s).some((/** @type {string} */ i) => i === 'brewery' || i === 'brewer'));
    expect(gone.length).toBeGreaterThan(0);
    expect(gone.filter(({ s }) => !chainsOnPage(s).some((c) => c.chainId === 'brewing')).map(({ seed }) => seed)).toEqual([]);
    expect(where((s) => s.institutions.filter((/** @type {any} */ i) => i.name === 'Brewery' && /across the region|regional/.test(institutionDescShown(i, s, OWNER)) && !tradeListsAsPrinted(s, OWNER).exports.some((x) => /^(?:ale|beer)/i.test(x))).map(() => 'brewery'))).toEqual([]);
  });
});

describe('the words behind them', () => {
  const town = (/** @type {string[]} */ houses, /** @type {string[]} */ primaryExports = []) => ({ name: 'Harrow', config: { nearbyResources: ['hot_springs'], _fortuneLawVersion: 3 }, institutions: houses.map((name) => ({ name })), economicState: { primaryExports, primaryImports: [], supplyMarks: [] } });
  test('an institution of the maker\'s own is known by the word of its trade, wherever that stands in the name (R1 3)', () => {
    for (const id of new Set(Object.values(GROUND_GATHERERS).flat())) expect(GATHERER_WORDS[id]?.length, id).toBeGreaterThan(0);
    for (const [house, good] of [['Bathhouse of Oren', 'Healing waters (bottled)'], ['The Old Baths', 'Healing waters'], ['Hospital of the Lamp', 'Healing waters'], ['Oren\'s Library', 'Rare texts'], ['Guild of Mages', 'Rare texts'], ['The Red Sawmill', 'Milled lumber'], ['Salters\' guild', 'Salted fish']])
      expect(gatheredHere(town([house]), good), `${house}: ${good}`).toBe(true);
    for (const [house, good] of [['Great Hall', 'Rare texts'], ['Public stables', 'Healing waters (bottled)'], ['Elder council of the ford', 'Sacred wood'], ['Mineral spring', 'Raw gemstones']])
      expect(gatheredHere(town([house]), good), `${house}: ${good}`).toBe(false);
  });
  test('a good is asked about under each name a list gives it, the account\'s own among them (R1 3)', () => {
    const own = Object.keys(GROUND_GATHERERS).flatMap(waresOfLabel).map((ware) => (/** @type {any} */ (SUPPLY_GOODS))[ware].name);
    expect(own.filter((name) => !Object.hasOwn(GROUND_GATHERERS, name))).toEqual([]);
  });
  test('a person\'s line on a sale that nobody makes is said without the good where nothing else is sold (R1 3)', () => {
    const lines = Object.values(NPC_STRUCTURE_VARIANTS).flat(Infinity).flatMap((/** @type {any} */ v) => (v && typeof v === 'object' && !v.text ? Object.values(v).flat(Infinity) : [v])).map((/** @type {any} */ l) => String(l?.text ?? l)).filter((l) => l.includes('{export}'));
    expect(lines.length).toBeGreaterThan(5);
    const page = town(['Blacksmith'], ['Healing waters (bottled)']);
    keepAsTyped(page);
    for (const line of lines) expect(townPrinted(line.replace('{export}', 'healing waters')), line).not.toMatch(/healing waters/);
  });
  test('who digs or grows the good speaks of no delivery of it (R1 2)', () => {
    const lines = Object.values(SAID_LINES).flat().filter((/** @type {any} */ l) => /^SAID\.inst\.any-short\./.test(l.id)).flatMap((/** @type {any} */ l) => Object.values(l.versions));
    const delivery = lines.filter((/** @type {any} */ v) => /doesn't come|all late|let us have some|carter|last load/i.test(v.text));
    expect(delivery.length).toBeGreaterThan(4);
    expect(delivery.filter((/** @type {any} */ v) => !(v.cardNot || []).includes('digs or grows its own')).map((/** @type {any} */ v) => v.text)).toEqual([]);
  });
});
