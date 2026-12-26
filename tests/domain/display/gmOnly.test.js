/**
 * What only the GM sees, the rule itself (src/domain/display/gmOnly.js): who the reader is, every part's answer, a power's own text, and the record a
 * reader is sent.
 */
import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, test } from 'vitest';
import { KEPT, PARTS, governmentLineForReader, goodForReader, headForReader, isReader, powerTextForReader, readerHas, readersCopy, withReadersWords } from '../../../src/domain/display/gmOnly.js';

const READER = { playerView: true, publicDossier: true };

describe('who the reader is', () => {
  test('the private link and a Gallery page with the secrets kept; never the maker, an open Gallery page or a copy from before', () => {
    expect([READER, { playerView: true }].map(isReader)).toEqual([true, true]);
    expect([undefined, {}, { publicDossier: true }, { playerView: false }, { ...READER, fromBefore: true }].map(isReader)).toEqual([false, false, false, false, false]);
  });
  test('every part answers a reader by its kind, and everybody else has all of them', () => {
    for (const [part, kind] of Object.entries(PARTS)) {
      expect(readerHas(part, READER), part).toBe(kind === true);
      expect(readerHas(part, { publicDossier: true }), part).toBe(true);
    }
    expect([...new Set(Object.values(PARTS))].map(String).sort()).toEqual(['a', 'b', 'c', 'd', 'e', 'f', 'g', 'true']);
    expect(readerHas('a part nobody wrote down', READER)).toBe(false);
  });
  test('no page asks for a part the table does not hold', () => {
    const dir = new URL('../../../src/components/', import.meta.url);
    const files = readdirSync(dir, { recursive: true }).map(String).filter((f) => /\.jsx?$/.test(f));
    const asked = files.flatMap((f) => [...readFileSync(new URL(f, dir), 'utf8').matchAll(/\b(?:ctx\.)?(?:has|readerHas)\('([a-z]+\.[A-Za-z]+)'/gi)].map((m) => m[1]));
    expect(asked.length).toBeGreaterThan(40);
    expect(asked.filter((part) => !(part in PARTS))).toEqual([]);
  });
});

describe('a power\'s own text', () => {
  test.each([
    ['The traders of the place; they speak up on prices and tolls and carry little weight beyond them. They are always at the table, but cannot set their own terms.', 'The traders of the place; they speak up on prices and tolls.'],
    ['Town watch; it enforces ordinances, manages disorder, and reports to the hall. They are stronger than the criminals, enough to keep them down but not to stamp them out.', 'Town watch; it enforces ordinances, manages disorder, and reports to the hall.'],
    ['No watch or patrol stands here; those who would take up arms if trouble came speak for the settlement\u2019s defence.', 'Those who would take up arms if trouble came speak for the settlement\'s defence.'],
    ['The faith has a settled place in public life; its leaders are asked about appointments, taxes and laws, and are usually listened to.', ''],
    ['A sentence of the forge nobody has weighed yet.', ''],
    ['', ''],
  ])('%s', (was, now) => { expect(powerTextForReader(was)).toBe(now); });
  test('what is left holds no word of weight, whatever the forge writes', () => {
    const pools = ['rulingStructure', 'stressFactions', 'claimStanding', 'factionStanding', 'ownLines'].map((f) => readFileSync(new URL(`../../../src/generators/power/${f}.js`, import.meta.url), 'utf8')).join('\n')
      + readFileSync(new URL('../../../src/domain/seat/majorPowers.js', import.meta.url), 'utf8');
    const lines = [...pools.matchAll(/(['"`])((?:(?!\1)[^\\\n]|\\.){25,})\1/g)].map((m) => m[2].replace(/\\'/g, '\''));
    const left = lines.map(powerTextForReader).filter(Boolean);
    expect(left.length).toBeGreaterThan(30);
    expect(left.filter((s) => /\b(weight|influence|stronger|strongest|rich|dominant|decisive|outpaced|ahead|behind|leverage|legitimacy|rival|little say|seldom|usually|respect|resented|undermanned|underfunded)\b/i.test(s))).toEqual([]);
  });
});

describe('who runs the settlement', () => {
  test('the government and how it decides, without its strength, its state or its reason', () => {
    const line = 'Every master of every craft has a vote. The government says it has the revolt under control, but can barely stop it from spreading.';
    expect(headForReader({ government: 'Guilds', modifier: 'corrupt', line, seat: { name: 'Artisans', strength: 'Strong' }, ruler: { name: 'A' }, absence: 'Stands empty; the succession is unsettled. B keeps the seat meanwhile.', why: 'x' }))
      .toEqual({ government: 'Guilds', modifier: '', line: 'Every master of every craft has a vote.', seat: { name: 'Artisans', strength: '' }, ruler: { name: 'A' }, absence: 'Stands empty. B keeps the seat meanwhile.', why: '' });
    expect(headForReader(null)).toBe(null);
    expect(governmentLineForReader('The heads of the greatest guilds run the metropolis, and the richest guilds have the most say.')).toBe('The heads of the greatest guilds run the metropolis.');
  });
  test('a good without the note on its ground', () => {
    expect(['Bulk grain (local grain fields depleted)', 'Timber (ancient grove damaged)', 'Alchemical trade (potions, reagents)'].map(goodForReader)).toEqual(['Bulk grain', 'Timber', 'Alchemical trade (potions, reagents)']);
  });
});

describe('the record a reader is sent', () => {
  const record = Object.freeze({
    name: 'A', secretNew: 1, relationships: [1], npcs: [{ id: 'n', name: 'N', influence: 'high', personality: { dominant: 'kind', flaw: 'vain' }, memberships: [{ power: 'P', rank: 1, share: 9 }] }],
    powerStructure: { stability: 'x', factions: [{ faction: 'P', power: 3, desc: 'weighed' }, { faction: 'Q', power: 1 }], seat: { name: 'g', why: {}, desc: 'd' } },
    history: { historicalEvents: [{ name: 'E', yearsAgo: 2, lastingEffects: ['l'] }] },
    publicProse: { v: 'pp-1', law: 1, blocks: { 'defense:posture': 1 }, reader: { 'reader:powers': [{ faction: 'P', desc: 'known' }], 'overview:identity': { scope: 's' } } },
  });
  test('it is built from the table: what the table does not name is not in it, whatever wrote it', () => {
    const out = readersCopy(withReadersWords(record));
    expect(out).toEqual({
      name: 'A', npcs: [{ id: 'n', name: 'N', personality: { dominant: 'kind' }, memberships: [{ power: 'P', rank: 1 }] }],
      powerStructure: { factions: [{ faction: 'P', desc: 'known' }, { faction: 'Q' }], seat: { name: 'g', desc: 'd' } }, history: { historicalEvents: [{ name: 'E', yearsAgo: 2 }] },
      publicProse: { v: 'pp-1', law: 1, for: 'reader', cut: true, blocks: { 'overview:identity': { scope: 's' } } },
    });
    expect(record.relationships).toEqual([1]);
  });
  test('cut twice it is the same, and a text laid since stands', () => {
    const once = readersCopy(withReadersWords(record)); once.powerStructure.factions[0].desc = 'The maker wrote this.';
    expect(readersCopy(withReadersWords(once))).toEqual(once);
  });
  test('a record saved before the words were drawn says nothing in their place', () => {
    const out = readersCopy(withReadersWords({ ...record, publicProse: { v: 'pp-1', blocks: { x: 1 } } }));
    expect(out.publicProse.blocks).toEqual({}); expect(out.powerStructure.factions[0].desc).toBe('');
  });
  test('the table holds no key of the seven kinds (a membership names its power; a neighbour\'s history is told)', () => {
    /** @type {string[]} */ const keys = []; const walk = (/** @type {any} */ kept) => { if (kept === true) return; for (const [k, v] of Object.entries(kept)) { keys.push(k); walk(v); } }; walk(KEPT);
    expect(keys.filter((k) => !['power', 'sharedHistory'].includes(k) && /flaw|power(Label)?$|rawPower|share|influence|score|stability|legitimacy|relationships|conflicts|lasting|annotation|income|food|chain|needs|gaps|viab|critical|depend|deplet|severity|modifier/i.test(k))).toEqual([]);
  });
});
