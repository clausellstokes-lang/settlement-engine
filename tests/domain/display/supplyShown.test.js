/**
 * tests/domain/display/supplyShown.test.js: ONE SET OF WORDS FOR WHAT AN INSTITUTION OR A SUPPLY CHAIN LACKS (`supplyShown.js`; the owner's
 * order 124). Each row of its table, in a settlement that keeps an account of goods and in one saved before; then a crisis's mark, which
 * stands alone; then the head's count, the Compendium's list, and the places the words may stand.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { NOT_CARRIED_NEEDS } from '../../../src/data/supplyLineTables.js';
import { buildBandLadders } from '../../../src/domain/compendium/bandLadders.js';
import {
  chainLineShown, rowMarkText, rowStateOf, rowWordOf, supplyCountWords, supplyOfChain, supplyOfHouse, supplyOfRow,
} from '../../../src/domain/display/supplyShown.js';
import { toPublicSafe } from '../../../src/domain/display/publicSafe.js';
import { MAGIC_NOTE_TRADITION } from '../../../src/domain/facts/magicSource.js';
import { MAGIC_OF_A_GROUND } from '../../../src/domain/facts/tradeAtWork.js';
import { forgedTown } from '../../helpers/forgedForPrices.js';

const SMITH = 'Blacksmith';
const SERVICE = { name: 'Weapons and armor', institution: SMITH, desc: 'Blades and mail.' };
/** @param {{ law?: number, marks?: any[], chains?: any[], needs?: any[], imports?: string[], route?: string, stress?: string[], spent?: string[], house?: string }} given */
const townOf = ({ law = 3, marks = [], chains = [], needs = [], imports = [], route = 'road', stress = [], spent = [], house = SMITH } = {}) => ({
  name: 'Harrow', tier: 'town', stressors: stress.map((type) => ({ type })),
  config: { _fortuneLawVersion: law, stressTypes: stress, tradeRouteAccess: route, nearbyResourcesDepleted: spent },
  institutions: [{ name: house, category: 'Crafts' }, { name: 'Tavern', category: 'Entertainment' }],
  availableServices: { equipment: [SERVICE] },
  economicState: { activeChains: chains, primaryImports: imports, tradeDependencies: needs, ...(law > 2 ? { supplyMarks: marks } : {}) },
});
const need = (resource, severity = 'vulnerable', institution = SMITH) => ({ institution, resource, severity, impact: 'any sentence' });
const line = (over) => ({ chainId: 'smelting', label: 'Smelting', status: 'running', processingInstitutions: [SMITH], outputs: ['Iron bars'], ...over });
const said = (town, name = SMITH) => { const a = supplyOfHouse(town, name); return a && { words: a.words, mark: a.mark, pill: a.pill, oneWord: a.oneWord }; };
const wordOf = (town, chain) => { const { word, mark, state } = chainLineShown(town, chain); return { word, mark, state }; };

const BOUGHT = { words: 'Trade dependent', mark: null, pill: 'Trade dependent', oneWord: null };
const SHORT = (nouns) => ({ words: `Short of ${nouns}`, mark: `Short of ${nouns}.`, pill: null, oneWord: 'short' });
const STOPPED = (nouns) => ({ words: `Stopped for lack of ${nouns}`, mark: `Stopped for lack of ${nouns}.`, pill: null, oneWord: 'stopped' });

describe('a settlement that keeps an account of goods: the stored answer, and nothing else', () => {
  const mark = (state, wares) => townOf({ marks: [{ house: SMITH, state, wares }] });
  test('each state in its words', () => {
    expect(said(mark('stopped', ['iron_ore']))).toEqual(STOPPED('iron ore'));
    expect(said(mark('short', ['iron_ore']))).toEqual(SHORT('iron ore'));
    // the word is an import's: said where the list of imports names the ware or what it is made of, and nowhere else (the slips list, 49)
    const bought = [{ house: SMITH, state: 'bought', wares: ['iron_ore'] }];
    expect(said(townOf({ marks: bought, imports: ['Iron ore'] }))).toEqual(BOUGHT);
    expect(said(townOf({ marks: bought, imports: ['Salt'] }))).toBeNull();
    expect(said(townOf())).toBeNull();
    expect(said(mark('short', ['iron_ore']), 'Tavern')).toBeNull();
    expect(said(mark('short', ['iron_ore']), 'No such place')).toBeNull();
  });
  test('two goods, three goods, and never a fourth', () => {
    expect(said(mark('short', ['iron_ore', 'charcoal'])).mark).toBe('Short of iron ore and charcoal.');
    expect(said(mark('stopped', ['iron_ore', 'charcoal', 'leather'])).mark).toBe('Stopped for lack of iron ore, charcoal and leather.');
    expect(said(mark('short', ['iron_ore', 'charcoal', 'leather', 'grain'])).mark).toBe('Short of iron ore, charcoal and leather.');
  });
  test('a need, a gap or a table of the record is not asked', () => {
    const town = townOf({ needs: [need('Iron', 'critical')], chains: [line({ status: 'running', resourceDepleted: true })] });
    town.resourceAnalysis = { gaps: [{ institution: SMITH, resource: 'iron', chain: 'Smelting' }] };
    expect(said(town)).toBeNull();
  });
  test('a chain says its own stored supply', () => {
    const at = (status, state, wares) => { const c = line({ status, supply: { state, wares } }); return wordOf(townOf({ chains: [c], imports: ['Iron ore'] }), c); }; // the import bears "Trade dependent" out
    expect(at('vulnerable', 'bought', ['iron_ore'])).toEqual({ word: 'Trade dependent', mark: null, state: 'trade dependent' });
    expect(at('impaired', 'short', ['iron_ore'])).toEqual({ word: 'Short of iron ore', mark: null, state: 'short' });
    expect(at('impaired', 'stopped', ['iron_ore'])).toEqual({ word: 'Stopped for lack of iron ore', mark: null, state: 'stopped' });
    expect(at('magically_sustained', 'short', ['iron_ore'])).toEqual({ word: 'Magically sustained', mark: null, state: 'active' });
    expect(supplyOfChain(townOf(), line({ status: 'magically_sustained', supply: { state: 'short', wares: ['iron_ore'] } }))).toBeNull();
  });
  test('a chain that runs, or passes goods on', () => {
    expect(wordOf(townOf(), line({}))).toEqual({ word: 'Running', mark: null, state: 'active' });
    expect(wordOf(townOf(), line({ status: 'operational' }))).toEqual({ word: 'Running', mark: null, state: 'active' });
    expect(wordOf(townOf(), line({ status: 'entrepot' }))).toEqual({ word: 'Transit', mark: null, state: 'active' });
    expect(supplyOfChain(townOf(), line({}))).toBeNull();
  });
});

describe('a chain says at least what its institutions say', () => {
  const FLETCHER = 'Bowyers & fletchers (guild)';
  /** @param {any[]} marks @param {any} [more] of the chain @param {any} [given] of the settlement */
  const cardOf = (marks, more = {}, given = {}) => {
    const town = townOf({ marks, imports: ['Iron ore', 'Feathers'], ...given }); // what is bought is on the list of imports
    town.institutions.push({ name: FLETCHER, category: 'Crafts' });
    const card = chainLineShown(town, line({ processingInstitutions: [SMITH, FLETCHER], ...more }));
    return [card.word || card.mark, card.state, card.chain.status];
  };
  const smith = (state, ...wares) => ({ house: SMITH, state, wares }), fletcher = (state, ...wares) => ({ house: FLETCHER, state, wares });
  test('one at work in full: it runs', () => {
    expect(cardOf([smith('short', 'charcoal')])).toEqual(['Running', 'active', 'running']);
    expect(cardOf([])).toEqual(['Running', 'active', 'running']);
  });
  test('none at work in full: the mildest of what they lack, with the goods of all that lack it so', () => {
    expect(cardOf([smith('short', 'charcoal'), fletcher('short', 'feathers')])).toEqual(['Short of charcoal and feathers', 'short', 'running']);
    expect(cardOf([smith('stopped', 'charcoal'), fletcher('short', 'feathers')])).toEqual(['Short of feathers', 'short', 'running']);
    expect(cardOf([smith('bought', 'bar_iron'), fletcher('short', 'feathers')])).toEqual(['Trade dependent', 'trade dependent', 'running']);
    expect(cardOf([smith('stopped', 'charcoal'), fletcher('stopped', 'timber')]), 'and what stands still yields nothing').toEqual(['Stopped for lack of charcoal and timber', 'stopped', 'impaired']);
  });
  test('its own good first, unless its institutions lack more than that', () => {
    const own = (status, state) => ({ status, supply: { state, wares: ['iron_ore'] } });
    expect(cardOf([smith('short', 'charcoal'), fletcher('short', 'feathers')], own('impaired', 'short'))[0]).toBe('Short of iron ore');
    expect(cardOf([smith('short', 'charcoal'), fletcher('short', 'feathers')], own('vulnerable', 'bought'))[0]).toBe('Short of charcoal and feathers');
    expect(cardOf([smith('bought', 'bar_iron'), fletcher('bought', 'feathers')], own('impaired', 'short'))[0]).toBe('Short of iron ore');
  });
  test('goods passed on, and a ground that magic keeps, hold beside what comes from outside and never beside a lack', () => {
    for (const [status, word] of [['entrepot', 'Transit'], ['magically_sustained', 'Magically sustained']]) {
      expect(cardOf([smith('bought', 'bar_iron'), fletcher('bought', 'feathers')], { status })[0]).toBe(word);
      expect(cardOf([smith('short', 'charcoal'), fletcher('short', 'feathers')], { status })[0]).toBe('Short of charcoal and feathers');
    }
  });
  test('a settlement saved before keeps its chain\'s own word', () => {
    expect(cardOf([smith('short', 'charcoal'), fletcher('short', 'feathers')], {}, { law: 2 })).toEqual(['Running', 'active', 'running']);
  });
});

describe('a settlement saved before: today\'s facts, in the same words', () => {
  const PRESS = 'Printing house'; // it works no material of a trade's own: only the need filed for it speaks
  const older = (given) => townOf({ law: 2, house: PRESS, ...given });
  const lack = (given) => said(older(given), PRESS);
  const need = (resource, severity = 'vulnerable') => ({ institution: PRESS, resource, severity, impact: 'any sentence' });
  test('a need brought in is trade dependent; one on no list is short', () => {
    expect(lack({ needs: [need('Iron')] })).toEqual(BOUGHT);
    expect(lack({ needs: [need('Iron', 'critical')], imports: ['Iron ore'] })).toEqual(BOUGHT);
    expect(lack({ needs: [need('Iron', 'high')], imports: ['Grain'] })).toEqual(SHORT('iron'));
    expect(lack({ needs: [need('Iron + fuel', 'critical')] })).toEqual(SHORT('iron and charcoal'));
  });
  test('nothing is brought in on an isolated route', () => {
    expect(lack({ needs: [need('Iron')], imports: ['Iron ore'], route: 'isolated' })).toEqual(SHORT('iron'));
  });
  test('a need no road brings', () => {
    for (const resource of NOT_CARRIED_NEEDS) expect(lack({ needs: [need(resource)] }), resource).toEqual(SHORT('magic'));
  });
  test('a chain by its cause: trade, its own need, its ground, its feeder, or no noun at all', () => {
    const at = (over, given = {}) => { const c = line(over); return chainLineShown(older({ chains: [c, ...(given.chains ?? [])], ...given.rest }), c).word; };
    expect(at({ status: 'vulnerable', dependency: need('Iron + fuel') })).toBe('Trade dependent');
    expect(at({ status: 'vulnerable', chainId: 'fortification', upstreamMissing: ['stone'] }, { rest: { imports: ['Cut stone and masonry'] } })).toBe('Trade dependent');
    expect(at({ status: 'vulnerable', chainId: 'fortification', upstreamMissing: ['stone'] })).toBe('Short of cut stone');
    expect(at({ status: 'vulnerable', dependency: need('Magical ley lines') })).toBe('Short of magic');
    expect(at({ status: 'vulnerable', chainId: 'armoury', upstreamWeak: ['iron'] }, { chains: [line({ chainId: 'iron', status: 'impaired' })] })).toBe('Short of iron ore');
    expect(at({ status: 'impaired', chainId: 'no_such_chain' })).toBe('Short of supplies');
    expect(at({ status: 'vulnerable', chainId: 'no_such_chain' })).toBe('Short of supplies');
  });
  test('two chains that feed each other come to an end', () => {
    const a = line({ chainId: 'a', status: 'vulnerable', upstreamWeak: ['b'] }), b = line({ chainId: 'b', status: 'vulnerable', upstreamWeak: ['a'] });
    expect(chainLineShown(older({ chains: [a, b] }), a).word).toMatch(/^Short of /);
  });
});

describe('a crisis\'s mark stands first and alone', () => {
  const town = townOf({ stress: ['under_siege'], imports: ['Iron ore'], marks: [{ house: SMITH, state: 'short', wares: ['iron_ore'] }] });
  test('no lack beside it, on the institution, its service or its chain', () => {
    const mark = rowMarkText(town, 'house', town.institutions[0]);
    expect(mark).toMatch(/ by the siege\.$/);
    expect(supplyOfHouse(town, SMITH)).toBeNull();
    expect(supplyOfRow(town, 'service', SERVICE)).toBeNull();
    expect(rowMarkText(town, 'service', SERVICE)).toMatch(/ by the siege\.$/);
    expect(['stopped', 'curtailed']).toContain(rowWordOf(town, 'house', town.institutions[0]));
  });
});

describe('a service takes its institution\'s word only where it depends on the input', () => {
  const town = townOf({ marks: [{ house: SMITH, state: 'short', wares: ['iron_ore'] }] });
  test('work in iron does; teaching a trade does not', () => {
    expect(rowMarkText(town, 'service', SERVICE)).toBe('Short of iron ore.');
    expect(rowStateOf(town, 'service', SERVICE)).toBe('short');
    expect(rowMarkText(town, 'service', { name: 'A service of a custom kind', institution: SMITH, custom: true })).toBeNull();
  });
});

describe('the head\'s count and the Compendium', () => {
  test('the count names each state it has, and nothing at nought', () => {
    expect(supplyCountWords(['active', 'active', 'short', 'trade dependent', null, 'stopped'])).toBe('2 active, 1 trade dependent, 1 short, 1 stopped');
    expect(supplyCountWords([null, null])).toBe('');
  });
  test('the Compendium names every state a chain can print, and no other', () => {
    const names = buildBandLadders().find((l) => l.id === 'chain-status').levels.map((l) => l.name);
    expect(names).toEqual(['Magically sustained', 'Running', 'Short of a good', 'Stopped for lack of a good', 'Trade dependent', 'Transit']);
  });
});

describe('magic on ground outside the walls does no work in a siege', () => {
  test('each kind of ground magic keeps is one of the two lists', () => {
    for (const key of MAGIC_OF_A_GROUND) expect(Object.keys(MAGIC_NOTE_TRADITION)).toContain(key);
  });
  test('the card is not kept up by magic there', () => {
    const c = line({ chainId: 'grain', status: 'magically_sustained', magicNote: [...MAGIC_OF_A_GROUND][0], resourceKey: 'grain_fields', processingInstitutions: ['Mill'] });
    const calm = townOf({ chains: [c], house: 'Mill' }), siege = townOf({ chains: [c], house: 'Mill', stress: ['under_siege'] });
    expect(chainLineShown(calm, c).word).toBe('Magically sustained');
    expect(chainLineShown(siege, c).word).not.toBe('Magically sustained');
  });
});

describe('the record a page is handed, and no other', () => {
  /** @type {any} */ let city;
  beforeAll(async () => { city = await forgedTown('supply-shown-city-0', { settType: 'city' }); }, 120000);
  const chainsOf = (town) => (town.economicState?.activeChains || []).map((c) => { const { word, mark } = chainLineShown(town, c); return [c.chainId, word, mark]; });
  test('a chain says the same on a players\' page as on the owner\'s', () => {
    expect(chainsOf(city).length).toBeGreaterThan(5);
    expect(chainsOf(toPublicSafe(city))).toEqual(chainsOf(city));
  });
  test('the same record gives the same words, and is left as it was', () => {
    const before = JSON.stringify(city);
    const read = (town) => JSON.stringify([chainsOf(town), town.institutions.map((i) => supplyOfHouse(town, i.name))]);
    expect(read(city)).toBe(read(structuredClone(city)));
    expect(JSON.stringify(city)).toBe(before);
  });
});
