/**
 * tests/components/characterPresetLines.test.js: A PRESET'S LINE SAYS ONLY WHAT THE PRESET SETS (the nineteenth
 * chair's N-134 point 2 (c), the first screens' reader's row 5).
 *
 * A preset writes five priorities and a threat and nothing else (characterPresets.js archetypePatch); who governs
 * follows the house of government the town draws, and a thorp is no hub. Measured over all seventeen presets at every
 * size (five seeds each): "Church controls civic life" held in 10 of 30 forges, "The guild is the government" in 8,
 * so the lines that said who governs, or what size of place it is, were rewritten to the preset's own values.
 *
 * Two arms: (1) no line says who governs, and no name states a form of government; (2) each rewritten line's claim
 * holds against the preset's own values.
 */
import { describe, expect, it } from 'vitest';
import { ARCHETYPES } from '../../src/components/generate/characterPresets.js';

const byKey = Object.fromEntries(ARCHETYPES.map((a) => [a.key, a]));
/** The place's own words for the five priorities. */
const WORD = { trade: 'e', arms: 'm', magic: 'mg', faith: 'r', crime: 'c' };
const PRI = ['e', 'm', 'mg', 'r', 'c'];
const ranked = (a) => [...PRI].sort((x, y) => a[y] - a[x]);

describe('a preset line never says who governs', () => {
  it('no line names a government, a ruler or a seat', () => {
    const says = ARCHETYPES.filter((a) => /govern|controls|\brules?\b|ruled|council|vacuum|capital|republic|seat/i.test(a.desc)).map((a) => `${a.key}: ${a.desc}`);
    expect(says).toEqual([]);
  });
  it('no name states a form of government (the dossier prints who governs as a fact of its own; ruled at the seating of FIRST SCREENS CURES 2)', () => {
    const says = ARCHETYPES.filter((a) => /theocra|republic|monarch|kingdom|oligarch|democra|aristocra|plutocra|magocra|stratocra|tyrann|junta|council|principality|dominion/i.test(a.name)).map((a) => `${a.key}: ${a.name}`);
    expect(says).toEqual([]);
  });
});

describe('each rewritten line holds against the preset\'s own values', () => {
  /** "<word> first": that priority leads, strictly. */
  const leads = (key, word) => {
    const a = byKey[key]; const r = ranked(a);
    expect(r[0], `${key}: ${word} leads`).toBe(WORD[word]);
    expect(a[r[0]], `${key}: ${word} leads strictly`).toBeGreaterThan(a[r[1]]);
  };
  /** "<word> second" or "close behind": that priority is second, strictly above the third. */
  const second = (key, word) => {
    const a = byKey[key]; const r = ranked(a);
    expect(r[1], `${key}: ${word} is second`).toBe(WORD[word]);
    expect(a[r[1]], `${key}: ${word} second strictly`).toBeGreaterThan(a[r[2]]);
  };
  const above = (key, word, ...others) => { for (const o of others) expect(byKey[key][WORD[word]], `${key}: ${word} above ${o}`).toBeGreaterThan(byKey[key][WORD[o]]); };
  const lowestTwo = (key, ...words) => expect(ranked(byKey[key]).slice(-2).sort(), `${key}: the two lowest`).toEqual(words.map((w) => WORD[w]).sort());

  const LINES = {
    merchant_republic: ['Trade first, above arms and faith', () => { leads('merchant_republic', 'trade'); above('merchant_republic', 'trade', 'arms', 'faith'); }],
    trade_crossroads: ['Trade first by a wide margin', () => { leads('trade_crossroads', 'trade'); const a = byKey.trade_crossroads; const r = ranked(a); expect(a[r[0]] - a[r[1]]).toBeGreaterThanOrEqual(25); }],
    frontier_outpost: ['Arms first, on the frontier', () => { leads('frontier_outpost', 'arms'); expect(byKey.frontier_outpost.threat).toBe('frontier'); }],
    theocracy: ['Faith first, above trade and arms', () => { leads('theocracy', 'faith'); above('theocracy', 'faith', 'trade', 'arms'); }],
    holy_sanctuary: ['Faith first; little crime and few arms', () => { leads('holy_sanctuary', 'faith'); lowestTwo('holy_sanctuary', 'crime', 'arms'); }],
    mage_city: ['Magic first, trade second', () => { leads('mage_city', 'magic'); second('mage_city', 'trade'); }],
    lawless_frontier: ['Crime first, arms second, on the frontier', () => { leads('lawless_frontier', 'crime'); second('lawless_frontier', 'arms'); expect(byKey.lawless_frontier.threat).toBe('frontier'); }],
    criminal_haven: ['Crime first, trade close behind', () => { leads('criminal_haven', 'crime'); second('criminal_haven', 'trade'); }],
    safe_province_capital: ['Trade first, in the settled heartland', () => { leads('safe_province_capital', 'trade'); expect(byKey.safe_province_capital.threat).toBe('heartland'); }],
  };

  for (const [key, [line, holds]] of Object.entries(LINES)) {
    it(`${key}: "${line}"`, () => {
      expect(byKey[key].desc).toBe(line);
      holds();
    });
  }
});
