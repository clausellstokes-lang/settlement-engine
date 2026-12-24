/**
 * tests/domain/supplyLineWord.test.js: THE ONE FUNCTION OF THE STATE'S WORD (LOOK LEDGER 6, unit W1; E-83 point 4,
 * E-85 point 2, E-87). Each arm has a plant that reds it (STATE, LOOK LEDGER 6, W1).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { beforeAll, describe, expect, test } from 'vitest';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { toPublicSafe } from '../../src/domain/display/publicSafe.js';
import { orderByName } from '../../src/design/organic/lookOrder.js';
import { NOT_CARRIED_NEEDS } from '../../src/data/supplyLineTables.js';
import { LINE_WORDS, LINE_WORD_ORDER, needsWord, supplyLineWord } from '../../src/domain/display/supplyLineWord.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SOURCE = readFileSync(join(ROOT, 'src/domain/display/supplyLineWord.js'), 'utf8');
const WORDS = new Set(Object.values(LINE_WORDS));
const SIZES = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
/** A surface's words for the other states (the twin's, for the arm of every other state). */
const SURFACE = Object.freeze({ impaired: 'Supply disrupted', running: 'Running', entrepot: 'Entrepôt', magically_sustained: '✦ Magically sustained', operational: 'Operational' });

const born = {};
const birth = (settType, seed) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType }), null, { seed, customContent: {} });
beforeAll(async () => {
  await loadGenerationLawPayloads();
  born.city = birth('city', 'look-city');
  born.thorp = birth('thorp', 'look-thorp');
  born.corpus = SIZES.flatMap((size) => Array.from({ length: 10 }, (_, i) => birth(size, `f2-ledger-${size}-${i}`)));
}, 120_000);

/** The count of each word over every line that stores the state. */
function wordCounts(towns) {
  const out = {};
  for (const t of towns) for (const c of t.economicState?.activeChains || []) {
    if (c.status !== 'vulnerable') continue;
    const { word } = supplyLineWord(c, t, SURFACE);
    out[word] = (out[word] || 0) + 1;
  }
  return out;
}
/** A hand-built town around one line (and its feeders). */
const townOf = (lines, imports = []) => ({ economicState: { activeChains: lines, primaryImports: imports } });
const need = (resource, severity = 'vulnerable') => ({ institution: 'A house', resource, severity, impact: 'any sentence' });

describe('(1) THE CLOSED LIST: a line that stores the state prints one of five words, and never the old one', () => {
  test('every line of the sample towns and the look corpus', () => {
    for (const t of [born.city, born.thorp, ...born.corpus]) for (const c of t.economicState.activeChains) {
      const r = supplyLineWord(c, t, SURFACE);
      if (c.status !== 'vulnerable') continue;
      expect(WORDS.has(r.word)).toBe(true);
      expect(LINE_WORDS[r.key]).toBe(r.word);
      expect(r.word).not.toMatch(/vulnerab/i); // anchored: the two lines above prove r.word is one of the five live words
    }
  });
  // RE-AIMED 2026-12-22 (RUN 2, rows 617 and 1287): "Feeder disrupted" reads "Supplier in trouble", as the Compendium's list has it (here and below)
  test('the five words, A to Z as printed where they stand together (E-87 point 8)', () => {
    expect(Object.values(LINE_WORDS).sort()).toEqual(['No supplier', 'On a substitute', 'Strained', 'Supplier in trouble', 'Trade dependent']);
    expect(LINE_WORD_ORDER.map((k) => LINE_WORDS[k])).toEqual(orderByName(Object.values(LINE_WORDS), (w) => w));
  });
});

describe('(2) "TRADE DEPENDENT" ONLY WHERE A THING THAT CAN BE CARRIED, OR ACCESS TO TRADE, IS BROUGHT IN', () => {
  test('a need that can be carried, or access to trade; a missing feeder whose good is bought', () => {
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', dependency: need('Iron + fuel') }, townOf([])).word).toBe('Trade dependent');
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', dependency: need('Capital + trade access') }, townOf([])).word).toBe('Trade dependent');
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', dependency: need('Trade access + harbour') }, townOf([])).word).toBe('Trade dependent');
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'fortification', upstreamMissing: ['stone'] }, townOf([], ['Cut stone and masonry'])).word).toBe('Trade dependent');
  });
  test('NEVER for a need that cannot be carried: every member of the first set prints "Strained"', () => {
    for (const r of NOT_CARRIED_NEEDS) expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', dependency: need(r) }, townOf([])).word).toBe('Strained');
  });
  test('a critical need is not this state\'s cause; a missing feeder whose good is not bought is "No supplier"', () => {
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', dependency: need('Iron', 'critical'), magicNote: 'n' }, townOf([])).word).toBe('Strained');
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'fortification', upstreamMissing: ['stone'] }, townOf([], ['Iron'])).word).toBe('No supplier');
  });
  test('THE PRECEDENCE: trade, then a substitute, then the feeder\'s words, then "Strained"', () => {
    const imp = { chainId: 'iron', status: 'impaired' };
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', dependency: need('Iron'), substituteActive: true }, townOf([])).word).toBe('Trade dependent');
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', dependency: need('Magical ley lines'), substituteActive: true }, townOf([])).word).toBe('On a substitute');
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', substituteActive: true, upstreamWeak: ['iron'] }, townOf([imp])).word).toBe('On a substitute');
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'x', dependency: need('Magical ley lines'), upstreamWeak: ['iron'] }, townOf([imp])).word).toBe('Supplier in trouble');
  });
});

describe('(3) WHAT CANNOT BE CARRIED IS READ FROM THE ENGINE\'S OWN TABLE, NEVER COPIED', () => {
  test('the things that cannot be carried are the engine\'s six, word for word', () => {
    expect([...NOT_CARRIED_NEEDS]).toEqual(['Magical ley lines', 'Ley line access', 'Arcane energy', 'Planar energy', 'Divine favor', 'Spiritual energy']);
  });
  test('the function imports the table and holds none of its labels, and asks no name for the word "trade"', () => {
    expect(SOURCE).toMatch(/from '\.\.\/\.\.\/data\/supplyLineTables\.js'/);
    const code = SOURCE.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
    for (const label of [...NOT_CARRIED_NEEDS, 'Trade access + harbour', 'Iron ore', 'Cut stone and masonry']) expect(code.includes(`'${label}'`)).toBe(false);
    expect(code).toMatch(/export function supplyLineWord\(/);
    expect(code).not.toMatch(/\.test\(|\.match\(|\.search\(|RegExp|\.startsWith\(|\.endsWith\(|\.indexOf\(/); // anchored: the line above proves code still holds the function's body
  });
});

describe('(4) EVERY OTHER STATE PRINTS THE SURFACE\'S WORD OF TODAY', () => {
  test('each state of the surface\'s table, and a state it does not hold', () => {
    for (const [state, w] of Object.entries(SURFACE)) expect(supplyLineWord({ status: state }, townOf([]), SURFACE)).toEqual({ key: state, word: w });
    expect(supplyLineWord({ status: 'unexploited' }, townOf([]), SURFACE)).toEqual({ key: 'unexploited', word: null });
    expect(supplyLineWord({ status: '' }, townOf([]), SURFACE)).toEqual({ key: '', word: null });
  });
});

describe('(5) THE CLOSED FIELDS, NEVER A SENTENCE', () => {
  test('(g): the code\'s own table, an upstream note and no other cause field, prints "Supplier in trouble", whatever the note says', () => {
    for (const note of ['Upstream supply chain impaired: grain disrupted', 'anything', 'Needs imported grain: no local source'])
      expect(supplyLineWord({ status: 'vulnerable', chainId: 'brewing', upstreamNote: note }, townOf([])).word).toBe('Supplier in trouble');
  });
  test('a line outside the table with a note, or with no cause at all, prints "Strained"', () => {
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'spellcasting', upstreamNote: 'Upstream supply chain impaired: x' }, townOf([])).word).toBe('Strained');
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'brewing' }, townOf([])).word).toBe('Strained');
  });
  test('a feeder that itself stores the state gives its own word, one step on; a loop ends', () => {
    const feeder = { chainId: 'smelting', status: 'vulnerable', dependency: need('Iron + fuel') };
    expect(supplyLineWord({ status: 'vulnerable', chainId: 'weapons_armor', upstreamWeak: ['smelting'] }, townOf([feeder])).word).toBe('Trade dependent');
    const a = { chainId: 'a', status: 'vulnerable', upstreamWeak: ['b'] }, b = { chainId: 'b', status: 'vulnerable', upstreamWeak: ['a'] };
    expect(WORDS.has(supplyLineWord(a, townOf([a, b])).word)).toBe(true);
  });
});

describe('(6) THE HOUSE\'S MARK, BY ITS NEEDS (E-87 point 5)', () => {
  test('"Trade dependent" where any need can be carried; "Strained" where none can; none for a critical need', () => {
    expect(needsWord([need('Iron')])).toEqual({ key: 'trade', word: 'Trade dependent' });
    expect(needsWord([need('Magical ley lines')])).toEqual({ key: 'strained', word: 'Strained' });
    expect(needsWord([need('Magical ley lines'), need('Paper materials')])).toEqual({ key: 'trade', word: 'Trade dependent' });
    expect(needsWord([need('Iron', 'critical')])).toBe(null);
  });
});

describe('(7) THE RECORD IT IS HANDED AND NO OTHER; THE PLAYERS\' FACE', () => {
  /** A record whose every read of a field it lacks is written down. */
  function watched(obj, misses, path = '') {
    if (!obj || typeof obj !== 'object') return obj;
    return new Proxy(obj, {
      get(t, k) {
        if (typeof k === 'string' && !(k in t) && !Array.isArray(t)) misses.push(`${path}.${k}`);
        return watched(Reflect.get(t, k), misses, `${path}.${String(k)}`);
      },
    });
  }
  test('THE WORD ON A PLAYERS\' PAGE IS MADE FROM THE RECORD THAT PAGE IS HANDED: it reads no field that record lacks', () => {
    const players = toPublicSafe(born.city);
    const misses = [];
    const w = watched(players, misses);
    const words = w.economicState.activeChains.map((c) => supplyLineWord(c, w, SURFACE).word);
    const owner = born.city.economicState.activeChains.map((c) => supplyLineWord(c, born.city, SURFACE).word);
    const playerKeys = new Set(players.economicState.activeChains.flatMap((c) => Object.keys(c)));
    const lacking = new Set(born.city.economicState.activeChains.flatMap((c) => Object.keys(c)).filter((k) => !playerKeys.has(k)));
    expect([...lacking].sort()).toEqual(['needIcon', 'resourceIcon']);
    expect(misses.filter((m) => lacking.has(m.split('.').pop()))).toEqual([]);
    expect(words).toEqual(owner);
  });
  test('the same line on the same record gives the same word, every time (pure)', () => {
    const t = born.city;
    for (const c of t.economicState.activeChains) expect(supplyLineWord(c, t, SURFACE)).toEqual(supplyLineWord(structuredClone(c), structuredClone(t), SURFACE));
  });
});

describe('(8) OVER THE TOWNS THE LANE\'S GUARDS BIRTH, THE WORDS EQUAL W0\'S COUNTS (STATE, LOOK LEDGER 6, W0 (4))', () => {
  // RE-RECORDED 2026-12-23 (the forge's figures set for the opening: what a place sells and buys, 967fc90e9b): 14 lines to 12, "Trade dependent" 11 to 10,
  // "Strained" 2 to 1
  // RE-RECORDED 2026-12-24 (a new settlement's lines hold what the account of goods says, domain/supply/supplyMarks.js: only a line whose houses get
  // three quarters of a ware of its own or more from outside stores the state): 12 lines to 1
  test('the sample city: 1 "Trade dependent"; the thorp holds no line', () => {
    expect(wordCounts([born.city])).toEqual({ 'Trade dependent': 1 });
    expect(wordCounts([born.thorp])).toEqual({});
  });
  // RE-AIMED 2026-12-23 (81215189b0: every major power that something supports stands, which re-dealt the births): 276 lines to 277, "Trade dependent" 189 to 190
  // RE-RECORDED 2026-12-23 (the same cause): 277 lines to 310, "Trade dependent" 190 to 203, "On a substitute" 39 to 48, "Supplier in trouble" 10 to 12, "Strained" 37 to 46
  // RE-RECORDED 2026-12-24 (the account of goods, as above): 310 lines to 6; what comes from outside is said only of an institution that lives by it
  test('the look corpus\'s sixty births: 6 lines', () => {
    expect(wordCounts(born.corpus)).toEqual({ 'Trade dependent': 2, 'On a substitute': 1, Strained: 3 });
  });
});
