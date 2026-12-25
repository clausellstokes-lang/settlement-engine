/**
 * traditionTwoWeeks.test.js: a rite kept for two weeks is not called a day or a night, and a rite's name keeps to its season (slips 87,
 * 167, 204, 211 and 251 of docs/chair/2026-12-25/slips/place.md).
 */
import { describe, expect, test } from 'vitest';
import { ACT_LEADS, LEADS_OVER_TWO_WEEKS } from '../../src/data/traditionDescriptionTable.js';
import { deriveFoundingTraditions } from '../../src/domain/traditions/genesis.js';
import { describeTraditions } from '../../src/domain/traditions/traditionDescription.js';

const A_DAY_OR_A_NIGHT = /^A (?:[a-z]+ )?(?:day|night)\b|^A night's\b|through the night/;
const SEASONS = ['spring', 'summer', 'autumn', 'winter'];
const seasonOf = (rec) => SEASONS[Math.floor((rec.window.startWeekOfYear - 1) / 13)];
const town = (seed, culture) => ({ _seed: seed, name: 'Testholm', tier: 'city', population: 5000, config: { culture, terrainType: 'plains', tradeRouteAccess: 'road' }, institutions: [{ name: 'Market square' }], npcs: [], powerStructure: { factions: [] } });

describe('a rite of two weeks', () => {
  test('every lead that says a day or a night has one that says no length', () => {
    const said = Object.values(ACT_LEADS).flat().map((l) => l.text).filter((t) => A_DAY_OR_A_NIGHT.test(t));
    expect(said.length).toBeGreaterThan(8);
    expect(said.filter((t) => !Object.hasOwn(LEADS_OVER_TWO_WEEKS, t))).toEqual([]);
    expect(Object.values(LEADS_OVER_TWO_WEEKS).filter((t) => A_DAY_OR_A_NIGHT.test(t))).toEqual([]);
  });

  test('over 200 cities none kept for two weeks is called a day or a night, and one kept for a week still may be', () => {
    let long = 0; let shortDays = 0;
    for (let i = 0; i < 200; i += 1) {
      const s = town(`two-weeks-${i}`, 'latin'); const set = deriveFoundingTraditions(s);
      describeTraditions(set, s, { audience: 'owner' }).forEach((d, k) => {
        const text = String(d?.text ?? '');
        if (set[k].window.weeks > 1) { long += 1; expect(text).not.toMatch(A_DAY_OR_A_NIGHT); } else if (A_DAY_OR_A_NIGHT.test(text)) shortDays += 1;
      });
    }
    expect(long).toBeGreaterThan(40); expect(shortDays).toBeGreaterThan(20);
  });

  test('frost is named in the cold half of the year, and the monsoon in summer and autumn', () => {
    const seen = { Frost: new Set(), Monsoon: new Set() };
    for (let i = 0; i < 300; i += 1) for (const [culture, word] of [['slavic', 'Frost'], ['south_asian', 'Monsoon']]) {
      for (const rec of deriveFoundingTraditions(town(`season-${i}`, culture))) if (rec.name.includes(word)) seen[word].add(seasonOf(rec));
    }
    expect([...seen.Frost].sort()).toEqual(['autumn', 'winter']);
    expect([...seen.Monsoon].sort()).toEqual(['autumn', 'summer']);
  });
});
