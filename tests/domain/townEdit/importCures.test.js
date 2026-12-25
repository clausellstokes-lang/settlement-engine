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
import { npcGoalShownOf } from '../../../src/domain/display/npcInteriorityRead.js';
import { pricesSaidOf } from '../../../src/domain/display/priceShown.js';
import { rowMarkText, supplyOfHouse } from '../../../src/domain/display/supplyShown.js';
import { servicesShownOf } from '../../../src/domain/display/townOffers.js';
import { goodsPlanOf, bringsWareOf, struckLines, waresOfLabel } from '../../../src/domain/supply/goodsTownInputs.js';
import { goesOnWithout, storedPriceOf } from '../../../src/domain/supply/servicePrices.js';
import { supplyMarksOf } from '../../../src/domain/supply/supplyMarks.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { FISH_BOUGHT_LINE, TIMBER_BOUGHT_LINE, trueIncomeDesc } from '../../../src/generators/economy/incomeLineSiblings.js';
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

let city; let metropolis; let saltTown; let wishTown; let shareTown;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  [city, metropolis, saltTown, wishTown, shareTown] = [born('city', 'rv-0'), born('metropolis', 'rv-0'), born('town', 'zz-23'), born('town', 'zz-25'), born('town', 'or-4')];
}, 600_000);

describe('a service that can\'t be done without the ware', () => {
  const COIN = ['Currency exchange', 'Large loans', 'Letters of credit', 'Deposit accounts', 'Credit letters', 'Loans', 'Coin production', 'Bullion exchange'];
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

  /** An account in which nothing brings this ware any more. */
  const none = (ware, more = {}) => {
    const a = quietGoods([], more);
    a.plan.barred = new Set([ware]);
    a.goods[ware] = { ...wareAt(3, 0), root: ware, cut: true };
    return a;
  };
  const houseOf = (name) => Object.keys(INSTITUTION_SERVICES).find((h) => name in INSTITUTION_SERVICES[h]);
  it('each by its own need', () => {
    for (const [ware, names] of Object.entries({
      precious_metals: ['Currency exchange', 'Coin production', 'Large loans', 'Deposit accounts', 'Letters of credit'], paper: ['Commissioned maps', 'Survey expeditions', 'Letter writing', 'Legal documents', 'Notary services', 'Letters of credit'],
      trained_horses: ['Horse hire', 'Message relay', 'Parcel forwarding'], livestock: ['Exotic animal sales', 'Beast acquisition'], timber: [],
    })) for (const name of names) expect([ware, name, storedPriceOf(none(ware), name, houseOf(name))]).toEqual([ware, name, { price: 'triple', why: `short:${ware}` }]);
    const noWood = none('sawn_timber');
    noWood.goods.timber = { ...wareAt(3, 0), root: 'timber', cut: true };
    for (const name of ['Repair and refit', 'Dry dock', 'Boat repair', 'Religious carvings']) expect([name, storedPriceOf(noWood, name, houseOf(name))?.price]).toEqual([name, 'triple']);
  });
  it('what goes on without it is at its usual price, and its institution is short and not stopped', () => {
    for (const [ware, names] of Object.entries({
      sawn_timber: ['Vessel mooring', 'Cargo storage', 'Cargo loading and unloading'], trained_horses: ['Livery and boarding', 'Message receipt'], livestock: ['Animal training', 'Veterinary care'],
      precious_metals: ['Coin appraisal', 'Safe deposit', 'Metal purity testing'], paper: ['Map archive access', 'Route consultation', 'Investment brokering'],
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
    for (const [size, seed, culture, tradeRouteAccess, names] of [['village', 'tw18', 'west_african', 'crossroads', ['Salt', 'Salt slabs']], ['metropolis', 'tw19', 'east_asian', 'port', ['Luxury materials']]]) {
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
  it('a culture\'s own word is read as the first ware it is wanted for, only where it is taken off or stays', () => {
    const lines = (removed, imports) => struckLines({ customTradeGoods: { removed, removedImports: removed } }, imports).flatMap(({ wares }) => wares);
    for (const [plain, own, ware] of [['Salt', 'Bars of rock salt', 'salt'], ['Incense', 'Copal resin incense', 'incense'], ['Precious metals', 'Gold dust and worked gold', 'precious_metals'], ['Paper', 'Paper materials', 'paper']]) {
      expect(waresOfLabel(own)).toEqual([]);
      expect([lines([plain], [own]), lines([own], [plain]), lines([plain, own], [])]).toEqual([[], [], [ware, ware]]);
    }
    expect(lines(['Preserved provisions', 'Grapes and must', 'Luxury materials'], [])).toEqual([]);
    // a line of the exports is no line that comes in
    expect(struckLines({ customTradeGoods: { removed: ['Salt'], removedExports: ['Salt'] } }, ['Salt slabs'])).toEqual([{ wares: ['salt'], side: 'exports' }]);
  });
});

describe('what follows on other pages', () => {
  it('nobody wishes to buy at a fair price what is dear now, and the person is stored as before', () => {
    const buys = (s) => s.npcs.filter((p) => /^Buy iron/.test(p.goal?.short ?? ''));
    const without = off(wishTown, 'Iron');
    expect(buys(without).map((p) => p.goal.short)).toEqual(buys(wishTown).map((p) => p.goal.short));
    expect(buys(without).map((p) => npcGoalShownOf(without, p).goal.short)).toEqual(['Buy iron and fuel at the market in bulk this season, before it costs even more.']);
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
