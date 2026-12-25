/**
 * The economics-true order, on whole settlements: what Economics names is what Services sells (E2, E3), a chain stands on something
 * the settlement has, buys or carries through (E5, E7), and what a chain left off the page earned is still told once (E5).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../../src/store/configSlice.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { chainsOnPage, incomeSharesOnPage, townWithChainsOnPage } from '../../../src/domain/display/chainsOnPage.js';
import { chainOutputsOnCard, incomeShareOfChain, serviceOutputsOnCard } from '../../../src/domain/display/economicsCrisisMarks.js';
import { chainStandingOf, tradeListsAsPrinted } from '../../../src/domain/display/tradeListDisplay.js';
import { neededNamesOf } from '../../../src/domain/display/criticalImportsShown.js';
import { chainLineShown } from '../../../src/domain/display/supplyShown.js';
import { servicesShownOf, townOffersOf } from '../../../src/domain/display/townOffers.js';
import { DERIVED_OFFERS, OFFER_FAMILIES, outputKindOf } from '../../../src/data/townOffers.js';

const forge = (seed, settType, stress = null) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType, ...(stress ? { selectedStresses: [stress], selectedStressesRandom: false } : {}) }), null, { seed, customContent: {} });
const cardOf = (town, id) => { const chain = chainsOnPage(town).find((c) => c.chainId === id); return chain ? chainOutputsOnCard(chain, town).slice(0, 3).sort() : null; };
/** Asked of the table and the Services rows alone, never of the readers under test. */
function sells(town, label, audience) {
  const offers = [...Object.values(servicesShownOf(town, { audience })).flat(), ...townOffersOf(town, { audience })];
  const rows = new Set(offers.map((r) => String(r.name).toLowerCase()));
  return rows.has(label.toLowerCase()) || Object.entries(OFFER_FAMILIES).some(([key, f]) => f.labels.some((l) => l.toLowerCase() === label.toLowerCase())
    && ([...f.services, ...DERIVED_OFFERS.filter((d) => d.family === key).map((d) => d.name)].some((s) => rows.has(s.toLowerCase()))
      || Object.entries(f.at ?? {}).some(([house, names]) => offers.some((o) => o.institution === house && names.includes(o.name)))));
}

let towns = [];
let friday;
beforeAll(async () => {
  await loadGenerationLawPayloads();
  friday = forge('friday-game', 'town');
  towns = ['village', 'town', 'city', 'metropolis'].flatMap((size) => [null, 'famine', 'under_siege'].map((stress, i) => forge(`true-${size}-${i}`, size, stress)));
}, 120000);

describe('friday-game, the settlement the order measured', () => {
  it('names on each card what its Services page sells', () => {
    expect(cardOf(friday, 'guild_crime')).toEqual(['Petty crime']);
    expect(cardOf(friday, 'tavern_social')).toEqual(['Lodging', 'Meals and drink']);
    expect(cardOf(friday, 'parish')).toEqual(['Religious services']);
    expect(cardOf(friday, 'garrison')).toEqual(['Defence services']);
    expect(cardOf(friday, 'caravan_trade')).not.toContain('Pack animal hire');
  });

  it('shows no magical trade on a scroll scribe alone, and camels only as passing through', () => {
    expect(friday.config.nearbyResources).not.toContain('camel_herds');
    expect(cardOf(friday, 'magical_goods')).toBe(null);
    const camels = chainsOnPage(friday).find((c) => c.chainId === 'camel_caravan');
    expect(camels.passes).toBe(true);
    expect(chainLineShown(friday, camels).word).toBe('Transit');
    expect(cardOf(friday, 'camel_caravan')).toEqual(['Camel leather', 'Camel wool', 'Draft camels']);
    const lists = tradeListsAsPrinted(friday);
    expect(lists.exports).toContain('Draft camels (transit)');
    expect(lists.local.join()).not.toMatch(/camel/i);
  });

  it('leaves the needs line out where no need has a name (E6)', () => {
    const { needed } = tradeListsAsPrinted(friday);
    expect(needed.length).toBeGreaterThan(0);
    expect(neededNamesOf(needed)).toEqual([]);
  });
});

describe('every settlement', () => {
  it('names no service its Services page does not list, on a card, a service card or the exports', () => {
    for (const town of towns) for (const audience of ['player', 'owner']) {
      const named = [
        ...tradeListsAsPrinted(town, { audience }).exports.map((e) => e.replace(/ \((?:transit|naval route only|taxed by occupation)\)/g, '')),
        ...chainsOnPage(town).flatMap((c) => chainOutputsOnCard(c, town, { audience })),
        ...(town.economicState.institutionalServices ?? []).flatMap((s) => serviceOutputsOnCard(s, town, { audience })),
      ];
      expect([...new Set(named)].filter((n) => outputKindOf(n) === 'service' && !sells(town, n, audience)), `${town.name}, ${audience}`).toEqual([]);
    }
  });

  it('marks a chain Transit only where its ware passes through, and never a service', () => {
    let passing = 0;
    for (const town of towns) for (const chain of chainsOnPage(town)) {
      if (chain.passes) {
        passing += 1;
        for (const out of chainOutputsOnCard(chain, town)) expect(outputKindOf(out)).toBe('ware');
      } else expect(chainLineShown(town, chain).word, `${town.name}: ${chain.chainId}`).not.toBe('Transit');
    }
    expect(passing).toBeGreaterThan(5);
  });

  it('sorts every name the forge files as an export', () => {
    for (const town of [...towns, friday]) for (const name of town.economicState.primaryExports) expect(outputKindOf(name.replace(/ \((?:transit|naval route only|taxed by occupation)\)/g, '')), name).not.toBe(null);
  });

  it('files each passing ware by its own name, so the maker can take it off, and never as the place\'s own', () => {
    for (const town of towns) for (const entry of tradeListsAsPrinted(town, { audience: 'owner' }).exports) {
      if (!/\(transit\)/.test(entry)) { expect(entry).not.toMatch(/^Contraband goods/); continue; }
      const bare = entry.replace(/(?: \([^)]*\))+$/, '');
      expect(town.economicState.primaryExports.some((filed) => filed.replace(/(?: \([^)]*\))+$/, '') === bare), `${town.name}: ${entry}`).toBe(true);
    }
  });

  /**
   * The chains that may be without a card though they stand on something, each with its reason (the slips list, 62 and 102). A chain that is not here is
   * always shown. @type {Record<string, { why: string, when: (chain: any, houses: string[]) => boolean }>}
   */
  const MAY_BE_HIDDEN = {
    reed_marsh: { why: 'a harvest: its marsh is worked out, and no magic makes up for it', when: (chain) => chain.resourceDepleted === true },
    forage: { why: 'a harvest: its woods and meadows are worked out', when: (chain) => chain.resourceDepleted === true },
    hunting: { why: 'a harvest: its game is hunted out', when: (chain) => chain.resourceDepleted === true },
    river_fishing: { why: 'a harvest: its river is fished out', when: (chain) => chain.resourceDepleted === true },
    news_information: { why: 'nobody here prints, cries or carries the news', when: (_chain, houses) => !houses.some((h) => /print|crier|herald|post relay|message/i.test(h)) },
    petty_mining: { why: 'nobody here digs: a charcoal burner burns wood', when: (_chain, houses) => !houses.some((h) => /\bmine\b/i.test(h)) || _chain.resourceDepleted === true },
  };
  const mayBeHidden = (/** @type {any} */ chain, /** @type {any} */ town) => Object.hasOwn(MAY_BE_HIDDEN, chain.chainId)
    && MAY_BE_HIDDEN[chain.chainId].when(chain, town.institutions.map((/** @type {any} */ i) => String(i.name)));

  it('hides a chain of the list for its reason, and no other', () => {
    const town = { ...friday, institutions: [{ name: 'Thatcher', category: 'Crafts' }, { name: 'Weavers/Textile workers', category: 'Crafts' }], config: { ...friday.config, nearbyResources: ['marshlands', 'grazing_land'], nearbyResourcesDepleted: ['marshlands', 'grazing_land'] } };
    const at = (/** @type {any} */ over) => chainsOnPage({ ...town, economicState: { ...town.economicState, activeChains: [{ needKey: 'x', status: 'running', outputs: [], resourceDepleted: true, resourceCondition: 'depleted', ...over }] } }).length;
    expect(at({ chainId: 'reed_marsh', resourceKey: 'marshlands', processingInstitutions: ['Thatcher'] })).toBe(0);
    expect(at({ chainId: 'reed_marsh', resourceKey: 'marshlands', processingInstitutions: ['Thatcher'], resourceDepleted: false })).toBe(1);
    expect(at({ chainId: 'textiles', resourceKey: 'grazing_land', processingInstitutions: ['Weavers/Textile workers'] })).toBe(1);
  });

  it('leaves out only what stands on nothing, and writes nothing to the record', () => {
    let left = 0;
    for (const town of [...towns, friday]) {
      const before = JSON.stringify(town.economicState);
      const shown = chainsOnPage(town);
      for (const chain of town.economicState.activeChains) {
        const on = shown.some((c) => c.chainId === chain.chainId && c.needKey === chain.needKey);
        const off = chainStandingOf(chain, town) === 'off';
        if (off) expect(on, `${town.name}: ${chain.chainId}`).toBe(false);
        else if (!on) expect(mayBeHidden(chain, town), `${town.name}: ${chain.chainId} has no card, and no reason of the list`).toBe(true);
        if (!on) left += 1;
      }
      expect(townWithChainsOnPage(town).economicState.activeChains.length).toBe(shown.length);
      expect(JSON.stringify(town.economicState)).toBe(before);
    }
    expect(left).toBeGreaterThan(0);
  });

  it('tells each share of the income once', () => {
    for (const town of [...towns, friday]) {
      const incomes = town.economicState.incomeSources ?? [];
      const sharesOf = incomeSharesOnPage(town, incomes, incomeShareOfChain);
      for (const chain of chainsOnPage(town)) {
        const told = sharesOf(chain);
        expect(new Set(told).size).toBe(told.length);
        const own = incomeShareOfChain(chain, incomes);
        if (own) expect(told[0]).toBe(own);
      }
    }
  });
});

describe('the share of a chain left off the page', () => {
  const incomes = [{ source: 'A' }, { source: 'B' }];
  const shareOf = (chain) => ({ magical_goods: incomes[0], alchemy: incomes[1] })[chain.chainId] ?? null;
  const town = (heirs) => ({
    institutions: [{ name: 'Scroll scribe' }], config: { tradeRouteAccess: 'road', nearbyResources: [] },
    economicState: { activeChains: [{ needKey: 'm', chainId: 'magical_goods', entrepot: true, status: 'entrepot', processingInstitutions: ['Scroll scribe'], outputs: ['Weapon enchantment'], resourceKey: 'magical_node' }, ...heirs] },
  });
  const heir = (chainId, houses) => ({ needKey: 'm', chainId, status: 'running', processingInstitutions: houses, outputs: ['Potions and elixirs'] });

  it('goes to the one chain that works through the same institution', () => {
    const t = town([heir('alchemy', ['Scroll scribe']), heir('spellcasting', ['Scroll scribe'])]);
    const sharesOf = incomeSharesOnPage(t, incomes, shareOf);
    expect(chainsOnPage(t).map((c) => c.chainId)).toEqual(['alchemy', 'spellcasting']);
    expect(chainsOnPage(t).map((c) => sharesOf(c).map((i) => i.source))).toEqual([['B', 'A'], []]);
  });

  it('stays with the Income Sources where no chain does', () => {
    const t = town([heir('alchemy', ['Apothecary (established)'])]);
    expect(chainsOnPage(t).map((c) => incomeSharesOnPage(t, incomes, shareOf)(c).map((i) => i.source))).toEqual([['B']]);
  });
});

describe('a ware made here is never told as only passing', () => {
  const chain = (chainId, extra = {}) => ({ needKey: 'x', chainId, status: 'entrepot', entrepot: true, processingInstitutions: ['Luxury goods quarter', 'Specialized metalworkers'], outputs: ['Luxury manufactured goods', 'Fine metalwork and jewelry'], ...extra });
  const place = (houses, imports, chains, removed = []) => ({
    tier: 'city', institutions: houses.map((name) => ({ name })), config: { tradeRouteAccess: 'port', nearbyResources: [], customTradeGoods: { removed } },
    economicState: { primaryImports: imports, primaryExports: [], activeChains: chains },
  });

  it('metalworkers with precious metals brought in make their wares; without the metals the quarter only carries them', () => {
    const chains = [chain('luxury_goods')], houses = ['Luxury goods quarter', 'Specialized metalworkers'];
    const made = place(houses, ['Precious metals', 'Iron'], chains), carried = place(houses, ['Wool'], chains);
    expect(chainStandingOf(chains[0], made)).toBe('bought');
    expect(chainStandingOf(chains[0], carried)).toBe('passes');
    expect(tradeListsAsPrinted(made).exports).toContain('Fine metalwork and jewelry');
    expect(tradeListsAsPrinted(carried).exports).toContain('Fine metalwork and jewelry (transit)');
  });

  it('a vintner with grapes brought in makes wine, and the card and the exports say so', () => {
    const wine = chain('wine_spirits', { processingInstitutions: ['Vintner'], outputs: ['Meals and drink', 'Preserved foods'] });
    const made = place(['Vintner', 'Merchant warehouses'], ['Grapes and must'], [wine]);
    expect(chainOutputsOnCard(chainsOnPage(made)[0], made)).toEqual(['Wine']);
    expect(tradeListsAsPrinted(made).exports).toEqual(['Wine']);
  });

  it('a ware that passes through is still brought in, and one put back under its plain name is put back', () => {
    const salt = chain('salt', { processingInstitutions: ['Merchant warehouses'], outputs: ['Preserved foods'] });
    const through = place(['Merchant warehouses'], ['Salt'], [salt]);
    through.economicState.primaryExports = ['Salt (transit)'];
    expect(tradeListsAsPrinted(through).imports).toContain('Salt');
    expect(tradeListsAsPrinted(through).exports).toEqual(['Salt (transit)']);
    const back = place(['Merchant warehouses'], [], [salt], ['Salt (transit)']);
    back.config.customTradeGoods.exports = ['Salt'];
    back.economicState.primaryExports = ['Salt'];
    expect(tradeListsAsPrinted(back).exports.map((x) => x.replace(' (transit)', ''))).toEqual(['Salt']);
  });

  it('a ware taken off by the maker takes no other ware with it', () => {
    const wine = chain('wine_spirits', { processingInstitutions: ['Merchant warehouses'], outputs: ['Meals and drink', 'Preserved foods'] });
    expect(tradeListsAsPrinted(place(['Merchant warehouses'], [], [wine], ['Preserved foods'])).exports).toEqual(['Wine (transit)']);
    expect(tradeListsAsPrinted(place(['Merchant warehouses'], [], [wine], ['Wine (transit)'])).exports).toEqual([]);
  });
});
