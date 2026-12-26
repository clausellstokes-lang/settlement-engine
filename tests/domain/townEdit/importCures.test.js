/**
 * tests/domain/townEdit/importCures.test.js: AN IMPORT TAKEN OFF, AND EVERY PAGE SAYS THE SAME OF IT. What can't be done without the ware is not sold or costs
 * three times as much, and what goes on keeps its institution from being called stopped; no line says that a ware is brought in that nothing brings; two lines
 * that name one ware are one ware; a person's want, the income and the shares of income follow.
 */
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { SERVICE_NEEDS } from '../../../src/data/serviceInputs.js';
import { INSTITUTION_SERVICES } from '../../../src/data/institutionServices.js';
import { GOODS_NUMBERS } from '../../../src/data/goodsTable.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { EXPORTS_IMPORTS, GOODS_AND_SERVICES } from '../../../src/domain/compendium/sectionLists.js';
import { chainNeedLine } from '../../../src/domain/display/chainNeedShown.js';
import { CONSTRAINT_VARIANTS, POSITION_VARIANTS } from '../../../src/data/npcStructureVariants.js';
import { UNLOADED } from '../../../src/generators/narrative/arrivalScene.js';
import { followsTold } from '../../../src/components/townPages/followsTold.js';
import { chainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { importsTakenOff } from '../../../src/domain/display/crisisStoppedRow.js';
import { npcGoalShownOf, npcOnImportsOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { pricesSaidOf } from '../../../src/domain/display/priceShown.js';
import { chainLineShown, rowMarkText, supplyOfHouse } from '../../../src/domain/display/supplyShown.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { PRICE_STEPS } from '../../../src/domain/display/priceWords.js';
import { goodsPlanOf, bringsWareOf, namesTakenOff, struckLines, waresBroughtBy, waresOfLabel } from '../../../src/domain/supply/goodsTownInputs.js';
import { goesOnWithout, storedPriceOf } from '../../../src/domain/supply/servicePrices.js';
import { supplyMarksOf } from '../../../src/domain/supply/supplyMarks.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { FISH_BOUGHT_LINE, IRON_IMPORTED_LINE, METAL_WORKED_LINE, TIMBER_BOUGHT_LINE, trueIncomeDesc } from '../../../src/generators/economy/incomeLineSiblings.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { drawnTowns, quietGoods, wareAt } from '../../helpers/goodsTowns.js';

const wire = (v) => JSON.parse(JSON.stringify(v));
/** A settlement as the Forge button bears one. */
const born = (settType, seed, more = {}) => wire(generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, ...more }), null, { seed, customContent: {} }));
const off = (s, label) => {
  const r = applyTownChange({ id: 'save-1', settlement: s }, { kind: 'remove-import', label });
  if (!r.ok) throw new Error(`${label}: ${r.code}`);
  return wire(r.town.settlement);
};
const back = (s, label) => wire(applyTownChange({ id: 'save-1', settlement: s }, { kind: 'add-import', label }).town.settlement);
const goodsSaid = (s) => [s.economicState.priceSteps, s.economicState.supplyMarks, s.availableServices];
/** Every entry the page of Services prints, with what it says of its price. */
const entries = (s) => {
  const said = pricesSaidOf(s);
  return Object.values(servicesShownOf(s, { audience: 'owner' })).flat().map((r) => ({ name: r.name, house: r.institution, said: said(r) }));
};
const needLines = (s) => s.economicState.activeChains.map((c) => chainNeedLine(c, s, false)).filter(Boolean);

/** An account in which nothing brings this ware any more. */
const none = (ware, more = {}) => {
  const a = quietGoods([], more);
  a.plan.barred = new Set([ware]);
  a.goods[ware] = { ...wareAt(3, 0), root: ware, cut: true };
  return a;
};
const houseOf = (name) => Object.keys(INSTITUTION_SERVICES).find((h) => name in INSTITUTION_SERVICES[h]);
/** The record without the settings and the memory of the goods. */
const goodsBesides = ({ config: { customTradeGoods: _c, ...config }, _config: _k, ...rest }) => ({ ...rest, config });

let city; let metropolis; let saltTown; let wishTown; let shareTown; let grainTown; let clayTown;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  [grainTown, clayTown] = [born('metropolis', 'gr-2'), born('city', 'st-3')];
  [city, metropolis, saltTown, wishTown, shareTown] = [born('city', 'rv-0'), born('metropolis', 'rv-0'), born('town', 'zz-23'), born('town', 'zz-25'), born('town', 'or-4')];
}, 600_000);

describe('a service that can\'t be done without the ware', () => {
  const COIN = ['Currency exchange', 'Large loans', 'Letters of credit', 'Credit letters', 'Loans', 'Coin production', 'Bullion exchange'];
  it('a bank without precious metals sells nothing of the kind, or at three times the usual with its reason', () => {
    for (const s of [city, metropolis]) {
      const without = off(s, 'Precious metals');
      const asked = entries(without).filter(({ name }) => COIN.includes(name));
      expect(asked.length).toBeGreaterThan(0);
      for (const { name, house, said } of asked) {
        if (!said) expect([name, supplyOfHouse(without, house)?.state]).toEqual([name, 'stopped']);
        else expect([name, said.step, /\. ./.test(said.line)]).toEqual([name, 'triple', true]);
      }
      expect(back(without, 'Precious metals')).toEqual(s);
    }
  });
  it('without paper no map, letter, contract or permit is written at the usual price, and what needs none keeps its own', () => {
    const before = new Map(entries(metropolis).map((e) => [`${e.house}: ${e.name}`, e.said?.step]));
    const papers = metropolis.economicState.primaryImports.filter((l) => /^Paper/.test(l));
    const without = papers.reduce(off, metropolis);
    const after = entries(without);
    const written = after.filter(({ name }) => SERVICE_NEEDS[name]?.some((line) => line.includes('paper')));
    expect(written.map(({ name }) => name)).toEqual(expect.arrayContaining(['Commissioned maps', 'Letter drafting', 'Civic licensing', 'Letters of credit']));
    for (const { name, said } of written) expect([name, said?.step ?? 'triple']).toEqual([name, 'triple']);
    for (const name of ['Currency exchange', 'Large loans', 'Land sales']) for (const e of after.filter((x) => x.name === name)) expect([name, e.said.step]).toEqual([name, before.get(`${e.house}: ${name}`)]);
  });
  it('an institution that is stopped sells nothing, whatever is taken off', () => {
    let stopped = 0;
    for (const label of metropolis.economicState.primaryImports) {
      const without = off(metropolis, label);
      for (const { name, house, said } of entries(without)) if (supplyOfHouse(without, house)?.state === 'stopped') { stopped += 1; expect([label, name, said]).toEqual([label, name, null]); }
    }
    expect(stopped).toBeGreaterThan(3);
  }, 600_000);

  it('a besieged institution with nothing left to work with says so, sells nothing, and no card says what its goods depend on', () => {
    const s = born('city', 'sx403', { tradeRouteAccess: 'road', selectedStresses: ['under_siege'], selectedStressesRandom: false });
    const still = s.economicState.supplyMarks.filter((m) => m.state === 'stopped').map((m) => m.house);
    expect(still).toEqual(expect.arrayContaining(['Blacksmiths (3-10)', 'Smelter', 'Glassmakers']));
    for (const house of still) {
      expect([house, rowMarkText(s, 'house', { name: house })]).toEqual([house, expect.stringMatching(/^Stopped (?:for lack of|by the siege)/)]);
      for (const e of entries(s).filter((x) => x.house === house)) expect([house, e.name, e.said]).toEqual([house, e.name, null]);
      for (const c of s.economicState.activeChains.filter((x) => x.dependency?.institution === house)) expect([house, chainNeedLine(c, s)]).toEqual([house, '']);
    }
  });

  it('each by its own need', () => {
    for (const [ware, names] of Object.entries({
      precious_metals: ['Currency exchange', 'Coin production', 'Large loans', 'Letters of credit'], paper: ['Commissioned maps', 'Survey expeditions', 'Letter writing', 'Legal documents', 'Notary services', 'Letters of credit'],
      trained_horses: ['Horse hire', 'Message relay', 'Parcel forwarding'], livestock: ['Exotic animal sales', 'Beast acquisition'], timber: [],
    })) for (const name of names) expect([ware, name, storedPriceOf(none(ware), name, houseOf(name))]).toEqual([ware, name, { price: 'triple', why: `short:${ware}` }]);
    const noWood = none('sawn_timber');
    noWood.goods.timber = { ...wareAt(3, 0), root: 'timber', cut: true };
    for (const name of ['Repair and refit', 'Dry dock', 'Boat repair', 'Religious carvings']) expect([name, storedPriceOf(noWood, name, houseOf(name))?.price]).toEqual([name, 'triple']);
  });
  it('what goes on without it is at its usual price, and its institution is short and not stopped', () => {
    for (const [ware, names] of Object.entries({
      sawn_timber: ['Vessel mooring', 'Cargo storage', 'Cargo loading and unloading'], trained_horses: ['Livery and boarding', 'Message receipt'], livestock: ['Animal training', 'Veterinary care'],
      precious_metals: ['Coin appraisal', 'Safe deposit', 'Metal purity testing', 'Deposit accounts'], yew_wood: ['Apprenticeship'], paper: ['Map archive access', 'Route consultation', 'Investment brokering'],
    })) for (const name of names) {
      expect([ware, name, storedPriceOf(none(ware), name, houseOf(name))]).toEqual([ware, name, null]);
      expect([name, goesOnWithout(none(ware), name, houseOf(name), new Set())]).toEqual([name, true]);
    }
    // whoever reads a document aloud needs no paper, though a little of it is counted in every scribe's price
    expect(goesOnWithout(none('paper'), 'Document reading', 'Village scribe', new Set())).toBe(true);
    const lacks = new Map([['Mint', [{ ware: 'precious_metals', state: 'stopped' }, { ware: 'paper', state: 'short' }]]]);
    const record = { institutions: [{ name: 'Mint' }] };
    expect(supplyMarksOf(lacks, record)).toEqual([{ house: 'Mint', state: 'stopped', wares: ['precious_metals'] }]);
    expect(supplyMarksOf(lacks, record, () => true)).toEqual([{ house: 'Mint', state: 'short', wares: ['paper', 'precious_metals'] }]);
  });
  it('names the ware as its institution\'s mark names it, else the root of the lack', () => {
    const a = quietGoods([]);
    a.plan.barred = new Set(['bar_iron', 'charcoal', 'coal']);
    for (const w of ['bar_iron', 'charcoal', 'coal']) a.goods[w] = { ...wareAt(3, 0), root: w === 'bar_iron' ? 'iron_ore' : 'firewood', cut: true };
    const why = (...lacks) => storedPriceOf(a, 'Horseshoeing', 'Blacksmith', lacks).why;
    expect([why(), why('bar_iron')]).toEqual(['short:iron_ore', 'short:bar_iron']);
    a.goods.bar_iron = { ...wareAt(1), root: 'bar_iron' };
    expect([why('coal'), why('charcoal')]).toEqual(['short:coal', 'short:charcoal']);
  });
  it('the same in a siege and where no road leads, however few ask; and nothing of it while the ware is here', () => {
    for (const plan of [{ open: 0, crises: [] }, { open: 0, crises: ['under_siege'] }, { open: 0.6, crises: [], offRoad: true }]) {
      const a = quietGoods(plan.crises, { plan: { ...quietGoods([]).plan, ...plan } });
      a.goods.precious_metals = { ...wareAt(3, GOODS_NUMBERS.gone / 2), root: 'precious_metals' };
      expect(storedPriceOf(a, 'Currency exchange', 'Banking houses')).toEqual({ price: 'triple', why: 'short:precious_metals' });
    }
    const open = quietGoods([]);
    for (const name of Object.keys(SERVICE_NEEDS).filter(houseOf)) expect([name, storedPriceOf(open, name, houseOf(name))]).toEqual([name, null]);
    expect(goodsPlanOf(drawnTowns(6, { road: 'minor' })[3]).offRoad).toBe(true);
    expect(goodsPlanOf(drawnTowns(6, { road: 'open' })[3]).offRoad).toBe(false);
  });
});

describe('what a chain\'s card says is brought in', () => {
  it('is what some import names', () => {
    const met = (need, imported) => bringsWareOf(need, imported, 'Mint');
    for (const [need, others] of Object.entries({
      'Precious metals': ['Iron', 'Iron ore', 'Copper ore', 'Refined iron', 'Precious stones and gems'], 'Metal ore': ['Precious metals', 'Iron'], fuel: ['Precious metals'], Herbs: ['Iron ore'], metals: ['Iron ore'],
      Stone: ['Gemstones', 'Sulfur', 'Ritual metals and gemstones'], Timber: ['Cordage, tar, timber fittings, and bulk vessel supplies', 'Charcoal'], 'Medicinal herbs': ['Mineral salts'], Grain: ['Ale'], Iron: ['Shield-boards and iron rims', 'Quality iron tools', 'Iron ore'],
    })) for (const other of others) expect([need, other, met(need, other)]).toEqual([need, other, false]);
    for (const [need, own] of [['Grain', 'Flour'], ['Stone', 'Cut stone'], ['Stone', 'Cut stone and masonry'], ['Timber', 'Sawn timber'], ['Wool / flax', 'Quality wool cloth'], ['Precious metals', 'Silver and hack-silver'], ['Paper materials', 'Paper'], ['fuel', 'Coal']]) expect([need, own, met(need, own)]).toEqual([need, own, true]);
    expect(met('Luxury materials', 'Iron')).toBeNull();
    expect(bringsWareOf('Iron', 'Iron ore', 'Blacksmiths (3-10)')).toBe(true);
  });
  it('with precious metals off and iron still coming, no card speaks of precious metals', () => {
    const coin = needLines(metropolis).filter((l) => /precious metals/.test(l));
    expect(coin.length).toBeGreaterThan(0);
    const without = off(metropolis, 'Precious metals');
    expect(without.economicState.primaryImports.some((l) => /iron/i.test(l))).toBe(true);
    expect(needLines(without).filter((l) => /precious metals/.test(l))).toEqual([]);
  });
  it('at a stopped institution nothing is said to come in', () => {
    const chain = metropolis.economicState.activeChains.find((c) => /precious metals/.test(chainNeedLine(c, metropolis)));
    const stopped = { ...metropolis, economicState: { ...metropolis.economicState, supplyMarks: [{ house: chain.dependency.institution, state: 'stopped', wares: ['precious_metals'] }] } };
    expect(chainNeedLine(chain, stopped)).toBe('');
  });
});

describe('two lines that name one ware', () => {
  it('one of them taken off moves nothing, both taken off cut the ware, in either order', () => {
    expect(saltTown.economicState.primaryImports).toEqual(expect.arrayContaining(['Salt', 'Salt slabs']));
    const [first, second] = [off(saltTown, 'Salt'), off(saltTown, 'Salt slabs')];
    for (const s of [first, second]) expect(goodsSaid(s)).toEqual(goodsSaid(saltTown));
    const [both, other] = [off(first, 'Salt slabs'), off(second, 'Salt')];
    expect(both.economicState.priceSteps.find((r) => r.ware === 'salt')?.step).toBe('triple');
    expect(goodsSaid(both)).toEqual(goodsSaid(other));
    expect(back(back(both, 'Salt'), 'Salt slabs')).toEqual(saltTown);
  });
  it('of any two such lines only the one taken off leaves, what stays brings the ware, and both orders end the same', () => {
    for (const [size, seed, ware, names] of [
      ['village', 'rv-9', 'incense', ['Incense', 'Incense and votive candles']], ['city', 'rv-6', 'herbs', ['Medicinal herbs', 'Ritual wood and herbs (ancient grove damaged)']],
      ['metropolis', 'rv-10', 'herbs', ['Medicinal herbs', 'Reeds, peat, and marsh herbs (local wetlands exhausted)']], ['city', 'rv-11', 'herbs', ['Herbs', 'Medicinal herbs']],
    ]) {
      const s = born(size, seed);
      const step = (x) => x.economicState.priceSteps.find((r) => r.ware === ware)?.step;
      const ends = [names, [...names].reverse()].map(([one, two]) => {
        const first = off(s, one);
        expect([seed, first.economicState.primaryImports]).toEqual([seed, s.economicState.primaryImports.filter((l) => l !== one)]);
        expect([seed, one, step(first)]).toEqual([seed, one, step(s)]);
        return off(first, two);
      });
      expect([seed, step(ends[0])]).toEqual([seed, 'triple']);
      expect(ends[0].economicState).toEqual(ends[1].economicState);
      expect(goodsSaid(ends[0])).toEqual(goodsSaid(ends[1]));
    }
  }, 120_000);
  it('a line that cuts nothing moves nothing at all but itself: a twin, or words that name no ware', () => {
    for (const [size, seed, culture, tradeRouteAccess, names] of [['village', 'tw18', 'west_african', 'crossroads', ['Salt', 'Salt slabs']], ['metropolis', 'tw19', 'east_asian', 'port', ['Paper', 'Paper materials']]]) {
      const s = born(size, seed, { culture, tradeRouteAccess });
      const inert = s.economicState.primaryImports.filter((l) => !struckLines({ customTradeGoods: { removed: [l], removedImports: [l] } }, s.economicState.primaryImports).length);
      expect(inert).toEqual(expect.arrayContaining(names));
      for (const label of inert) {
        const { economicState: now } = off(s, label);
        const { economicState: was } = s;
        expect([seed, label, now]).toEqual([seed, label, { ...was, primaryImports: was.primaryImports.filter((l) => l !== label) }]);
      }
    }
  }, 120_000);
  it('a label spelled as a word of the language is a label', () => {
    expect(bringsWareOf('constructor', 'Constructor', 'Mint')).toBeNull();
    expect(struckLines({ customTradeGoods: { removed: ['Constructor'], removedImports: ['Constructor'] } }, ['toString'])).toEqual([]);
  });
  it('a culture\'s own word is read as the first ware it is wanted for, or as every ware it names, only where it is taken off or stays', () => {
    const lines = (removed, imports) => struckLines({ customTradeGoods: { removed, removedImports: removed } }, imports).flatMap(({ wares }) => wares);
    for (const [plain, own, ware] of [['Salt', 'Bars of rock salt', 'salt'], ['Incense', 'Copal resin incense', 'incense'], ['Paper', 'Paper materials', 'paper']]) {
      expect(waresOfLabel(own)).toEqual([]);
      expect([lines([plain], [own]), lines([own], [plain]), lines([plain, own], [])]).toEqual([[], [], [ware, ware]]);
    }
    // a word that joins several goods is every one of them: what another line still brings is not missed, the rest is
    expect([lines(['Gold dust and worked gold'], []), lines(['Gold dust and worked gold'], ['Precious metals'])]).toEqual([['jewellery', 'precious_metals'], ['jewellery']]);
    expect([lines(['Millet and dried fish'], ['Bulk grain']), lines(['Grain and dried meat'], ['Grain']), lines(['Beeswax candles'], [])]).toEqual([['salted_fish'], ['meat'], ['candles']]);
    // words that name no ware say what is missing once they are taken off, and nothing before
    for (const [label, ware] of [['Preserved provisions', 'salted_fish'], ['Luxury materials', 'gems'], ['Spices and rare aromatics', 'incense'], ['Lead and tin', 'copper'], ['Tin and copper ingots', 'copper']]) {
      expect([label, waresBroughtBy(label), lines([label], [])]).toEqual([label, [], [ware]]);
    }
    expect(lines(['Capital', 'Warehousing and logistics services'], [])).toEqual([]);
    // and such words, standing, excuse no ware that is taken off beside them; the metals of bronze alone are one ware under several labels
    for (const [off, stays, ware] of [['Incense and frankincense', 'Spices and rare aromatics', 'incense'], ['Gemstones', 'Luxury materials', 'gems'], ['Precious stones and gems', 'Luxury materials', 'gems'],
      ['Salted fish', 'Preserved provisions', 'salted_fish'], ['Salted provisions and hardtack', 'Preserved provisions', 'salted_fish']]) expect([off, lines([off], [stays])]).toEqual([off, expect.arrayContaining([ware])]);
    expect([lines(['Copper'], ['Lead and tin']), lines(['Luxury materials'], ['Gemstones'])]).toEqual([[], []]);
    // a line of the exports is no line that comes in
    expect(struckLines({ customTradeGoods: { removed: ['Salt'], removedExports: ['Salt'] } }, ['Salt slabs'])).toEqual([{ wares: ['salt'], side: 'exports' }]);
  });
});

describe('a label is asked whole, and a service by its own ware', () => {
  it('words that name a good only together are asked together', () => {
    const off = (/** @type {string} */ label) => ({ customTradeGoods: { removed: [label], removedImports: [label] } });
    for (const [words, label] of [['Rare spices and exotic dyes', 'Dyes'], ['Tin and copper ingots', 'Tin and copper ingots'], ['Lead and tin', 'Tin and lead'], ['Spices and rare aromatics', 'Incense']]) expect([words, namesTakenOff(words, off(label), [])]).toEqual([words, true]);
    expect(namesTakenOff('Rare spices and exotic dyes', off('Salt'), [])).toBe(false);
  });
  it('without tin the metalworkers sell neither their alloys nor their fine work at the old price; put back, all is as it was', () => {
    let asked = 0;
    for (let i = 0; i < 12 && asked < 2; i += 1) {
      const s = born('city', `tin-${i}`, { culture: 'latin' });
      const rows = (/** @type {any} */ of) => Object.values(of.availableServices).flat().filter((row) => row && ['Alloy production', 'Precision metalwork'].includes(row.name) && row.institution === 'Specialized metalworkers');
      const label = s.economicState.primaryImports.find((/** @type {string} */ l) => l === 'Tin and lead');
      if (!label || !rows(s).length) continue;
      asked += 1;
      const without = off(s, label);
      expect(rows(without).map((row) => [row.name, row.price])).toEqual(rows(s).map((row) => [row.name, 'triple']));
      expect(without.economicState.supplyMarks.find((/** @type {any} */ mark) => mark.house === 'Specialized metalworkers').wares).toContain('copper');
      expect(back(without, label)).toEqual(s);
    }
    expect(asked, 'some city buys tin and works it').toBeGreaterThan(0);
  }, 240_000);
});

describe('what follows on other pages', () => {
  it('nobody wishes to buy at a fair price what is dear now, and the person is stored as before', () => {
    const buys = (s) => s.npcs.filter((p) => /^Buy iron/.test(p.goal?.short ?? ''));
    const without = off(wishTown, 'Iron');
    expect(buys(without).map((p) => p.goal.short)).toEqual(buys(wishTown).map((p) => p.goal.short));
    // ROUND 2, trade 16: of iron and fuel, only what the imports bring is named; no fuel comes in here
    expect(buys(without).map((p) => npcGoalShownOf(without, p).goal.short)).toEqual(['Buy iron at the market in bulk this season, before it costs even more.']);
    for (const p of wishTown.npcs) expect(npcGoalShownOf(wishTown, p)).toBe(p);
  });
  it('the income speaks of bought fish and timber only while the imports name them', () => {
    const asked = (imports, struck, besieged = false) => ({ roster: [], besieged, imports, exports: [], chains: [], top: true, struck });
    for (const [line, label, ware] of [[FISH_BOUGHT_LINE, 'Salted fish (local sea fisheries exhausted)', 'salted_fish'], [TIMBER_BOUGHT_LINE, 'Timber', 'timber']]) {
      expect(trueIncomeDesc(line, asked([label], []))).toBe(line);
      expect(trueIncomeDesc(line, asked(['Iron'], [ware]))).toBe('');
      expect(trueIncomeDesc(line, asked([label], [ware]))).toBe(line);
      expect(trueIncomeDesc(line, asked([label], [], true))).toBe('');
    }
  });
  it('the shares of income don\'t follow the order in which several goods were taken off', () => {
    for (const s of [shareTown, born('city', 'rv-3')]) {
      const labels = s.economicState.primaryImports.slice(0, 5);
      const one = labels.reduce(off, s);
      const other = [...labels].reverse().reduce(off, s);
      expect(other.economicState.incomeSources).toEqual(one.economicState.incomeSources);
      expect(goodsSaid(other)).toEqual(goodsSaid(one));
    }
  }, 120_000);
  it('the Compendium and the Guide say it', () => {
    expect(EXPORTS_IMPORTS[1]).toContain('Imports are what it lacks and must bring in.'); // compendium-true's words of the same thing, since goods do pass through too
    expect(GOODS_AND_SERVICES[1][1]).toBe('A crisis can change what there is and what people ask for. An export you take off is no longer sold.');
    expect(readFileSync('src/components/HowToUse.jsx', 'utf8')).toContain('<p>Take off an import, and what is made from it costs three times as much or is not sold, unless it can be had another way.</p>');
  });
});

describe('grain taken off: what is brought in leaves the food account, and all that is made of it follows', () => {
  it('by any of its labels; what the place grows stays, flour and bread come no further for it, and put back it is the settlement as it was', () => {
    for (const label of ['Grain', 'Bulk grain', 'Grain and produce']) expect([label, struckLines({ customTradeGoods: { removed: [label], removedImports: [label] } }, []).flatMap(({ wares }) => wares)]).toEqual([label, expect.arrayContaining(['grain'])]);
    const s = grainTown;
    const label = s.economicState.primaryImports.filter((l) => /grain/i.test(l));
    const without = label.reduce(off, s);
    const [was, now] = [s, without].map((x) => x.economicState.foodSecurity);
    expect([now.importCoverage, now.dailyNeed]).toEqual([0, was.dailyNeed]);
    expect(Math.abs(now.dailyProduction - was.dailyProduction)).toBeLessThanOrEqual(1); // whole pounds, so that the parts make the whole
    expect(was.importCoverage).toBeGreaterThan(0);
    expect(now.deficit).toBeGreaterThan(was.deficit);
    const step = (x, ware) => PRICE_STEPS.indexOf(x.economicState.priceSteps.find((r) => r.ware === ware)?.step ?? 'usual');
    for (const ware of ['grain', 'flour', 'bread', 'ale']) expect([ware, step(without, ware) > step(s, ware)]).toEqual([ware, true]);
    expect([...label].reverse().reduce(back, without)).toEqual(s);
  }, 120_000);
});

describe('the second reading', () => {
  it('a potter without clay sells no brick, though the place has bricks from elsewhere', () => {
    for (const s of [city, clayTown]) {
      const without = off(s, 'Clay and raw materials');
      const sold = entries(without).filter(({ house, name }) => /^(?:Potter|Brickmaker)$/.test(house) && /brick|tiles|pottery|pipe/i.test(name));
      expect(sold.length).toBeGreaterThan(0);
      for (const { name, house, said } of sold) if (said) expect([name, said.step, said.line]).toEqual([name, 'triple', expect.stringContaining('clay')]); else expect([name, rowMarkText(without, 'service', { name, institution: house })]).toEqual([name, 'Stopped for lack of clay.']);
    }
  }, 120_000);
  it('in a war and in a plague an institution that lacks its ware says so, on its card and on every entry', () => {
    for (const crisis of ['wartime', 'plague_onset']) {
      const s = born('city', 'st-2', { selectedStresses: [crisis], selectedStressesRandom: false });
      const without = s.economicState.primaryImports.filter((l) => /^iron|precious metals/i.test(l)).reduce(off, s);
      const stopped = without.economicState.supplyMarks.filter((m) => m.state === 'stopped');
      expect(stopped.length).toBeGreaterThan(0);
      for (const { house } of stopped) {
        expect([crisis, house, rowMarkText(without, 'house', without.institutions.find((i) => i.name === house))]).toEqual([crisis, house, expect.stringMatching(/^Stopped for lack of/)]);
        for (const e of entries(without).filter((x) => x.house === house)) expect([crisis, house, e.name, e.said]).toEqual([crisis, house, e.name, null]);
      }
      for (const row of Object.values(servicesShownOf(without, { audience: 'owner' })).flat()) if (/^Price: triple\. Short of/.test(pricesSaidOf(without)(row)?.line ?? '')) expect([row.name, rowMarkText(without, 'service', row)]).not.toEqual([row.name, expect.stringMatching(/^Curtailed/)]);
    }
  }, 120_000);
  it('iron tools still brought in are no iron: the income says only that metal is worked', () => {
    const f = { roster: ['blacksmith'], besieged: false, exports: [], chains: [], top: false };
    expect(trueIncomeDesc(IRON_IMPORTED_LINE, { ...f, imports: ['Iron', 'Quality iron tools and fittings'], struck: [] })).toBe(IRON_IMPORTED_LINE);
    expect(trueIncomeDesc(IRON_IMPORTED_LINE, { ...f, imports: ['Quality iron tools and fittings'], struck: ['bar_iron'] })).toBe(METAL_WORKED_LINE);
  });
  it('nobody must buy in what nothing brings any more, and of a position only that half goes', () => {
    const town = (primaryImports) => ({ economicState: { primaryImports } });
    const card = { structuralPosition: 'Holds the seat while money is short, and stone must still be bought in at whatever it costs. Still the priestess as well.', activeConstraint: 'Must buy in salt like everyone else, at prices set somewhere else.' };
    expect(npcOnImportsOf(town(['Salt slabs', 'Stone']), card)).toBe(card);
    expect(npcOnImportsOf(town(['Wool']), card)).toEqual({ structuralPosition: 'Holds the seat while money is short. Still the priestess as well.', activeConstraint: '' });
    const other = { activeConstraint: 'Must still buy in iron ore, and that comes first, before any repair or relief.' };
    expect([npcOnImportsOf(town(['Iron ore']), other).activeConstraint, npcOnImportsOf(town([]), other).activeConstraint]).toEqual([other.activeConstraint, '']);
    // every row of the tables that names an import, as it is worded today: a new wording cannot slip by
    const named = (/** @type {any} */ table) => Object.values(table).flat().map((r) => String(r.text)).filter((t) => t.includes('{import}'));
    const [positions, constraints] = [named(POSITION_VARIANTS), named(CONSTRAINT_VARIANTS)];
    expect([positions.length, constraints.length]).toEqual([1, 2]);
    for (const good of ['salt', 'Grain and produce']) {
      for (const text of positions.map((t) => t.replace('{import}', good))) {
        expect(npcOnImportsOf(town([good]), { structuralPosition: text }).structuralPosition).toBe(text);
        expect(npcOnImportsOf(town(['Wool']), { structuralPosition: text }).structuralPosition).toBe('Holds the seat while money is short.');
      }
      for (const text of constraints.map((t) => t.replace('{import}', good))) {
        expect(npcOnImportsOf(town([good]), { activeConstraint: text }).activeConstraint).toBe(text);
        expect(npcOnImportsOf(town(['Wool']), { activeConstraint: text }).activeConstraint, text).toBe('');
      }
    }
  });
  it('one good put back while another stays off is the settlement with only that other off', () => {
    for (const s of [city, wishTown]) {
      const [a, b] = [s.economicState.primaryImports[1], s.economicState.primaryImports[3]];
      expect(goodsBesides(back(off(off(s, a), b), a))).toEqual(goodsBesides(off(s, b)));
    }
  }, 120_000);
  it('no grapes, no wine at the vintner\'s; and no birth counts them', () => {
    const s = born('city', 'st-1');
    expect([s.institutions.some((i) => i.name === 'Vintner'), s.economicState.priceSteps.some((r) => r.ware === 'grapes')]).toEqual([true, false]);
    const without = off(s, 'Grapes and must');
    expect(supplyOfHouse(without, 'Vintner')?.mark).toBe('Stopped for lack of grapes.');
    expect(without.economicState.priceSteps.map((r) => r.ware)).toEqual(expect.arrayContaining(['wine']));
    expect(without.economicState.priceSteps.some((r) => r.ware === 'grapes')).toBe(false);
  }, 120_000);
  it('a ship\'s repair needs iron and rope, a boat\'s only timber; hides are what a tanner processes; the finest shops sell what comes from afar', () => {
    for (const [ware, name, price] of [['bar_iron', 'Repair and refit', 'triple'], ['rope', 'Dry dock', 'triple'], ['bar_iron', 'Boat repair', undefined], ['raw_hides', 'Hide processing', 'triple'], ['foreign_luxuries', 'High-end retail', 'triple']]) {
      expect([ware, name, storedPriceOf(none(ware), name, houseOf(name))?.price]).toEqual([ware, name, price]);
    }
  });
  it('the reason beside a good names what the institution\'s mark names', () => {
    const a = none('charcoal');
    a.goods.tools = { ...a.goods.tools, price: 2, pushes: { up: { why: 'short:timber', by: 2 }, down: null } };
    expect(storedPriceOf(a, 'Tool manufacture', 'Blacksmiths (3-10)')?.why).toBe('short:timber');
    expect(storedPriceOf(a, 'Tool manufacture', 'Blacksmiths (3-10)', ['charcoal'])?.why).toBe('short:charcoal');
  });
  it('no salt is unloaded where none comes: another line stands in its place, and nothing else of the arrival moves', () => {
    const s = born('hamlet', 'ar-4', { culture: 'west_african' });
    expect(s.arrivalScene).toMatch(/slabs of salt/);
    const without = off(s, 'Salt');
    expect(without.arrivalScene).not.toMatch(/of salt/);
    const [was, now] = [s, without].map((x) => x.arrivalScene.split(/(?<=\.) /));
    expect(now.length).toBe(was.length);
    expect(now.filter((line, i) => line !== was[i])).toHaveLength(1);
    // each pattern still finds a line of the arrival's own table, as it is worded today
    const table = readFileSync('src/data/arrivalProse.js', 'utf8');
    for (const [line, ware] of UNLOADED) expect(line.test(table), ware).toBe(true);
  }, 120_000);
  it('words that name a good which was taken off say so, by any of its parts, and nothing else does', () => {
    const without = (label) => ({ customTradeGoods: { removed: [label], removedImports: [label] } });
    for (const [words, label, off] of [['Bulk grain and flour', 'Grain', true], ['timber (for large vessels)', 'Timber', true], ['Trade access + grain', 'Grain', true], ['livestock or game', 'Livestock', true], ['Iron ore', 'Iron', false], ['Stone', 'Salt', false]]) {
      expect([words, label, namesTakenOff(words, without(label), [])]).toEqual([words, label, off]);
    }
    expect([namesTakenOff('Salt', without('Salt'), ['Salt slabs']), namesTakenOff('Salt', {}, [])]).toEqual([false, false]);
  });
});

describe('the third reading', () => {
  it('the card of a trade whose own import was taken off stays, and says what is lacking', () => {
    let s = born('town', 'fo-10', { tradeRouteAccess: 'crossroads' });
    if (!s.institutions.some((h) => h.name === 'Salt works')) s = wire(applyTownChange({ id: 'save-1', settlement: s }, { kind: 'add-institution', name: 'Salt works' }).town.settlement);
    const card = (x, id) => { const c = chainsOnPage(x).find((y) => y.chainId === id); return c ? chainLineShown(x, c).word : null; };
    expect([s.config.nearbyResources.filter((r) => /salt/.test(r)), card(s, 'salt')]).toEqual([[], 'Trade dependent']);
    const without = off(s, 'Salt');
    expect([card(without, 'salt'), chainsOnPage(without).length]).toEqual(['Short of salt', chainsOnPage(s).length]);
    // furs beside a hunter's lodge, and wine beside a brewer: the same by the table's own rows
    for (const [id, house, label, word] of [['furs_north', "Hunter's lodge", 'Raw furs and pelts', 'Short of furs'], ['wine_spirits', 'Brewer', 'Wine', 'Short of wine']]) {
      const place = (more, primaryImports) => ({ ...s, institutions: [{ name: house }], config: { ...s.config, ...more }, economicState: { ...s.economicState, supplyMarks: [], primaryImports, activeChains: [{ chainId: id, needKey: 'trade', label: id, status: 'operational', entrepot: false, outputs: [], processingInstitutions: [house] }] } });
      expect([id, card(place({}, [label]), id), card(place({}, []), id)]).toEqual([id, 'Trade dependent', null]);
      expect([id, card(place({ customTradeGoods: { removed: [label], removedImports: [label] } }, []), id)]).toEqual([id, word]);
    }
  }, 120_000);
  it('what was taken off is asked by its wares and not by its words', () => {
    const place = (label, primaryImports) => ({ config: { customTradeGoods: { removed: [label], removedImports: [label] } }, economicState: { primaryImports } });
    expect(importsTakenOff(place('Bulk grain and foodstuffs', ['Grain']))).toEqual([]);
    expect(importsTakenOff(place('Rice and dried provisions', []))).toContain('grain');
    expect(importsTakenOff({ config: { customTradeGoods: { removed: ['Grain'], removedExports: ['Grain'] } } })).toEqual([]);
  });
  it('"What changes" names the institutions that stop or go short, and those that work again, in the words of their mark', () => {
    const without = off(city, 'Iron');
    const lines = (a, b) => followsTold(a, b).parts.find((part) => part.id === 'institutions')?.lines ?? [];
    const marks = (s) => s.economicState.supplyMarks.filter((m) => m.state !== 'bought').map((m) => rowMarkText(s, 'house', { name: m.house })).filter(Boolean);
    const told = lines(city, without);
    expect(told.some((line) => /^(?:Stopped for lack of|Short of) .*iron.*: .*[Bb]lacksmiths/.test(line))).toBe(true);
    for (const line of told) expect([line, marks(without)]).toEqual([line, expect.arrayContaining([`${line.slice(0, line.indexOf(': '))}.`])]);
    expect(lines(without, back(without, 'Iron')).filter((line) => /^No longer (?:stopped for lack of|short of) .*iron.*: .*[Bb]lacksmiths/.test(line))).toHaveLength(1);
    expect(lines(city, city)).toEqual([]);
  }, 120_000);
});
