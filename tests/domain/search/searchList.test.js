/**
 * searchList.test.js: ONE LIST ASKED ONE QUESTION, as every search of the site but the dossier's own asks it (domain/search/searchList.js):
 * the order of relevance, what is only related, the slips, the held rows, and what odd typing does.
 */
import { beforeAll, describe, expect, test } from 'vitest';
import { LED, RELATED_SHOWN, askSearchList, isListAsked, makeSearchList, relatedShown, tellingWords } from '../../../src/domain/search/searchList.js';
import { loadThemes } from '../../../src/domain/search/searchIdeas.js';
import { SEARCH_LIST_GROUPS } from '../../../src/domain/search/searchListWords.js';
import { askCompendium } from '../../../src/components/compendium/compendiumSearchList.js';
import { compendiumGlobalSearchIndex } from '../../../src/components/compendium/institutionSearchEntries.js';
import { goodThing, institutionThing } from '../../../src/domain/search/searchThings.js';
import { institutionalCatalog, catalogIdForName } from '../../../src/data/institutionalCatalog.js';
import { SEARCH_HELD_ROWS, SEARCH_WORD_GROUPS } from '../../../src/domain/dossier/dossierSearchWords.js';
import { SEARCH_THEMES } from '../../../src/domain/search/searchThemes.js';

beforeAll(loadThemes);

const thing = (name, more = {}) => ({ names: [name], text: [], ...more });
const ask = (things, q) => { const { direct, related } = askSearchList(makeSearchList(things), q); return { direct: direct.map((h) => h.thing.names[0]), related: related.map((h) => h.thing.names[0]) }; };

const HOUSES = [...new Map(Object.values(institutionalCatalog).flatMap((size) => Object.entries(size).flatMap(([kind, rows]) => Object.entries(rows).map(([name, def]) => [name, { kind, def }])))).entries()]
  .map(([name, { kind, def }]) => institutionThing(name, { kinds: [kind], text: [def.desc || ''] }));
const houses = makeSearchList(HOUSES);
const names = (hits) => hits.map((h) => h.thing.raw);

describe('THE ORDER', () => {
  test('the very name, a whole word of the name, another word for it, a word of the text, and an idea last and apart', () => {
    const got = ask([
      thing('Counting house', { text: ['It lends to a tavern now and then.'] }), thing('Alehouse'), thing('The tavern row'), thing('Tavern'), thing('Annual fair'), thing('Quarry'),
    ], 'tavern');
    expect(got.direct).toEqual(['Tavern', 'The tavern row', 'Alehouse', 'Counting house']);
    expect(got.direct).not.toContain('Annual fair');
    expect(got.related).not.toContain('Tavern');
  });
  test('a thing found directly never stands among the related, and what is related never among the direct', () => {
    for (const q of ['heist', 'tavern', 'a hard winter', 'bank', 'pilgrimage', 'murder', 'ship']) {
      const { direct, related } = askSearchList(houses, q);
      const seen = new Set(direct.map((h) => h.thing));
      expect(related.filter((h) => seen.has(h.thing)), q).toEqual([]);
      expect(Math.max(0, ...related.map((h) => h.score)), q).toBeLessThan(Math.min(Infinity, ...direct.map((h) => h.score)));
    }
  });
  test('a hand-written answer of the site is one more name of the thing, under the very name', () => {
    const led = thing('Subscription', { led: [{ words: ['cancel'], at: 0 }] });
    expect(ask([thing('Cancel a plan'), led], 'cancel').direct[0]).toBe('Subscription');
    expect(ask([thing('Cancel'), led], 'cancel').direct[0]).toBe('Cancel');
    expect(LED.PHRASE).toBeLessThan(5000);
  });
  test('the beginning of a word answers while it is typed; a word that is one already is no beginning of another in a question', () => {
    expect(ask([thing('Blacksmith')], 'blacksm').direct).toEqual(['Blacksmith']);
    expect(ask([thing('Peat cutter'), thing('Mountain pass')], 'winter cut them off').direct).not.toContain('Peat cutter');
    expect(ask([thing('Public bathhouse')], 'pub').direct).toEqual([]);
  });
});

describe('A SMALL WORD BEFORE A NAME', () => {
  test('every name of the Compendium with "the", "a" or "my" before it is found, and first where the bare name is first', () => {
    const terms = [...new Set(compendiumGlobalSearchIndex().map((/** @type {any} */ e) => e.term))];
    expect(terms.length).toBeGreaterThan(550);
    const placeOf = (/** @type {string} */ q, /** @type {string} */ name) => askCompendium(q).direct.findIndex((e) => e.term === name);
    const wrong = terms.flatMap((name) => { const bare = placeOf(name, name); return ['the', 'a', 'my'].filter((small) => { const at = placeOf(`${small} ${name}`, name); return at < 0 || (bare === 0 && at > 0); }).map((small) => `${small} ${name}`); });
    expect(wrong).toEqual([]);
  }, 180_000);
  test('a held thing too', () => {
    const held = makeSearchList([thing('Slave market', { type: 'institution' }), thing('Market square', { type: 'institution' })]);
    for (const q of ['slave market', 'the slave market', 'a slave market']) expect(askSearchList(held, q).direct.map((h) => h.thing.names[0]), q).toEqual(['Slave market']);
  });
});

describe('THE SITE\u2019S OWN WORDS AND THE THING ITSELF', () => {
  test('a word that leads to a page keeps nothing from what is called by it', () => {
    const led = thing('Page', { led: [{ words: ['port', 'town'], at: 0 }, { words: ['quarry'], at: 0 }] });
    expect(ask([led, thing('Port', { world: true }), thing('Quarry road', { world: true })], 'port town').direct).toContain('Port');
    expect(ask([led, thing('Port', { world: true }), thing('Old quarry', { world: true })], 'quarry').direct).toEqual(['Old quarry', 'Page']);
  });
  test('the first name of a word\u2019s own row stands before names that only hold the word', () => {
    expect(ask([thing('Supply-line war'), thing('Cold War'), thing('Wartime')], 'war').direct[0]).toBe('Wartime');
  });
});

describe('A READER\u2019S OWN THING', () => {
  const own = ['Millbrook', 'Stonehaven', 'Greywater'].map((n) => thing(n, { own: true, held: true }));
  test('is found by its name with a slip, by a part of it, and written as two words', () => {
    for (const [q, name] of [['milbrook', 'Millbrook'], ['mill', 'Millbrook'], ['the mill', 'Millbrook'], ['stonehavn', 'Stonehaven'], ['haven', 'Stonehaven'], ['grey water', 'Greywater'], ['water', 'Greywater']]) expect(ask(own, q).direct, q).toEqual([name]);
  });
  test('and by no table and no idea', () => {
    for (const q of ['windmill', 'miller', 'harbour', 'river', 'heist', 'stonemason']) expect(ask(own, q), q).toEqual({ direct: [], related: [] });
  });
});

describe('RELATED', () => {
  test('what two words of a question lead to stands before what one alone does', () => {
    const { related, direct } = askSearchList(houses, 'thieves robbing the bank vault');
    expect(names([...direct, ...related]).slice(0, 3).some((n) => /bank|thieves/i.test(n))).toBe(true);
  });
  test('an idea leads to what belongs to it: a heist to the thieves and the bank, a pilgrimage to the holy places', () => {
    const heist = names(relatedShown(askSearchList(houses, 'heist').related));
    expect(heist.some((n) => /thieves/i.test(n))).toBe(true);
    expect(heist.some((n) => /bank/i.test(n))).toBe(true);
    expect(heist.length).toBeLessThanOrEqual(RELATED_SHOWN);
  });
  test('what a house makes stands near it', () => {
    const goods = makeSearchList(['Ale', 'Beer', 'Hops', 'Salt', 'Furs'].map((g) => goodThing(g)));
    const { direct, related } = askSearchList(goods, 'brewery');
    expect([...direct, ...related].map((h) => h.thing.raw)).toEqual(expect.arrayContaining(['Ale', 'Beer', 'Hops']));
    expect([...direct, ...related].map((h) => h.thing.raw)).not.toContain('Furs');
  });
});

describe('A SLIP, A PLURAL, A SMALL WORD', () => {
  test.each([['blaksmith', 'Blacksmith'], ['blacksmiths', 'Blacksmith'], ['assasins', "Assassins' guild"], ['saltworks', 'Salt works'], ['where can I find a blacksmith?', 'Blacksmith'], ['BLACKSMITH', 'Blacksmith'], ['bl\u00e0cksmith', 'Blacksmith']])('"%s" finds %s', (q, name) => {
    expect(names(askSearchList(houses, q).direct)).toContain(name);
  });
  test('an everyday word is no slip of another, nor is one under six letters, and a slip keeps its first letter', () => {
    for (const [q, not] of [['cave', 'came'], ['castle', 'cattle'], ['knight', 'night'], ['sheet', 'sheep'], ['witch', 'watch'], ['refnd', 'refund'], ['version', 'conversion']]) expect(ask([thing(not), thing('Quarry')], q).direct, q).toEqual([]);
    for (const [q, not] of [['casket', 'Market'], ['using', 'Civil'], ['minister', 'minster'], ['mask', 'market']]) expect(names(askSearchList(houses, q).direct).filter((n) => n.includes(not)), q).toEqual([]);
    expect(ask([thing('Tavern'), thing('Haven'), thing('Ravens')], 'tavren').direct).toEqual(['Tavern']);
  });
  test('the small words and the word "town" say nothing beside another', () => {
    expect(tellingWords(['a', 'town', 'with', 'a', 'castle'])).toEqual(['castle']);
    expect(tellingWords(['town'])).toEqual(['town']);
    expect(tellingWords(['are', 'you'])).toEqual(['are', 'you']);
  });
});

describe('THE HELD ROWS are found by their own name and by nothing else', () => {
  const isHeld = (n) => SEARCH_HELD_ROWS.houseNames.includes(n) || SEARCH_HELD_ROWS.ids.includes(String(catalogIdForName(n) || ''));
  const held = HOUSES.map((h) => h.raw).filter(isHeld);
  test('there are such rows, and each is found by its name', () => {
    expect(held.length).toBeGreaterThanOrEqual(4);
    for (const n of held) expect(names(askSearchList(houses, n).direct), n).toContain(n);
  });
  test('no common word of either table, no theme and no word of their texts reaches one, unless its name holds the word', () => {
    const typed = new Set([...SEARCH_WORD_GROUPS, ...SEARCH_LIST_GROUPS].flatMap((g) => g.common).concat(SEARCH_THEMES.filter((_, i) => i % 9 === 0).flatMap((r) => r.said.slice(0, 1)), ['auction', 'forged papers', 'missing children', 'safe house', 'captives']));
    const wrong = [];
    for (const q of typed) {
      const { direct, related } = askSearchList(houses, q);
      for (const h of related) if (isHeld(h.thing.raw)) wrong.push(`${q}: related ${h.thing.raw}`);
      for (const h of direct) if (isHeld(h.thing.raw) && !` ${h.thing.raw.toLowerCase()}`.includes(` ${q}`)) wrong.push(`${q}: ${h.thing.raw}`);
    }
    expect(wrong).toEqual([]);
  }, 120_000);
  test('no slip, no word of its family and no question that only holds one of its words reaches one, and its name leads to nothing else', () => {
    for (const q of ['slve market', 'slaev market', 'kiddnapping', 'rink', 'rung', 'humane', 'humn', 'slaver', 'institution', 'institutoin', 'magic ring', 'ring of thieves', 'human sacrifice', 'slaves for sale', 'elves and humans']) {
      const { direct, related } = askSearchList(houses, q);
      expect(names([...direct, ...related]).filter(isHeld), q).toEqual([]);
    }
    for (const n of held) expect(askSearchList(houses, n).related, n).toEqual([]);
    const goods = makeSearchList(['Enslaved persons', 'Trade goods', 'Raw wool'].map((g) => goodThing(g)));
    for (const q of ['trade', 'trades', 'goods', 'missing persons', 'enslavd']) expect([...askSearchList(goods, q).direct, ...askSearchList(goods, q).related].map((h) => h.thing.raw), q).not.toContain('Enslaved persons');
    expect(askSearchList(goods, 'enslaved persons').direct.map((h) => h.thing.raw)).toEqual(['Enslaved persons']);
  });
});

describe('A NAME, LETTER FOR LETTER', () => {
  test('a long name with its commas is found by itself, first', () => {
    const got = ask([thing('Keep a copy', { led: [{ words: ['export', 'settlement'], at: 0 }] }), thing('Export, narrate or import a settlement')], 'Export, narrate or import a settlement');
    expect(got.direct[0]).toBe('Export, narrate or import a settlement');
  });
  test('a name in any script is found by the whole of it and by its beginning', () => {
    const rows = ['\u041c\u043e\u0441\u043a\u0432\u0430', '\u5317\u4eac', '\u0391\u03b8\u03ae\u03bd\u03b1', 'Bree'].map((n) => thing(n));
    for (const { names: [n] } of rows) expect(ask(rows, n).direct, n).toEqual([n]);
    expect(ask(rows, '\u043c\u043e\u0441\u043a').direct).toEqual(['\u041c\u043e\u0441\u043a\u0432\u0430']);
  });
});

describe('ODD TYPING', () => {
  test('nothing under two letters, nothing for signs alone', () => {
    for (const q of ['', ' ', 'a', '?', '!!!', '....', '\u2019', "'", '\u0000', null, undefined, 7, {}, '-- --']) {
      expect(isListAsked(q), String(q)).toBe(false);
      expect(() => askSearchList(houses, q)).not.toThrow();
    }
  });
  test('two letters, a very long text, every sign of a pattern', () => {
    expect(names(askSearchList(houses, 'in').direct).length).toBeGreaterThan(0);
    const long = 'where in the world is there a blacksmith who '.repeat(400);
    const at = performance.now();
    const { direct, related } = askSearchList(houses, long);
    expect(names([...direct, ...related])).toContain('Blacksmith');
    expect(names(askSearchList(houses, 'blacksmith '.repeat(9000)).direct)).toContain('Blacksmith');
    expect(performance.now() - at).toBeLessThan(5000);
    for (const q of ['(', '[a-z', 'a{2}', '\\d+', '*', 'inn (', '$^', '.*', 'smith|inn']) expect(() => askSearchList(houses, q), q).not.toThrow();
  });
});

describe('THE WORDS FOR WHAT ONLY THE LISTS HOLD', () => {
  test('are small plain letters, and no word is told twice', () => {
    const common = SEARCH_LIST_GROUPS.flatMap((g) => g.common);
    expect(common.filter((w) => !/^[a-z0-9]+(?: [a-z0-9]+)*$/.test(w))).toEqual([]);
    expect(common.filter((w, i) => common.indexOf(w) !== i)).toEqual([]);
  });
});
