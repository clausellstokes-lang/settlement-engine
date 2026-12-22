/**
 * tests/generators/basePowerNamesAtBirth.test.js: A TOWN'S BIRTH WRITES THE BASE POWERS' SIMPLER NAMES (BIRTHS 1; the case POWER LAW 5
 * held beside its patch).
 * Over a corpus of births of every size: no old base name is written anywhere on the record, every new name is met,
 * and no base power is born as 'other': each carries the category its old name carried.
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { BASE_POWER_NEW_NAMES, BASE_POWER_RENAMES, bornNameOf } from '../../src/data/basePowerNames.js';

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CORPUS = [
  ...TIERS.flatMap((settType) => [0, 1, 2, 3].map((n) => [settType, `c24-${settType}-${n}`, []])),
  ['town', 'pl-occupied-town-0', ['occupied']], ['city', 'pl-politically_fractured-city-0', ['politically_fractured']],
  ['town', 'pl-succession_void-town-1', ['succession_void']], ['hamlet', 'pl-wartime-hamlet-0', ['wartime']],
  ['village', 'pl-indebted-village-0', ['indebted']], ['metropolis', 'pl-religious_conversion-metropolis-0', ['religious_conversion']],
];
const made = CORPUS.map(([settType, seed, crises]) => generateSettlementPipeline(
  crises.length ? { settType, selectedStressesRandom: false, selectedStresses: crises } : { settType }, null, { seed, customContent: {} }));

const WANT = { Religion: 'religious', Merchants: 'economy', Artisans: 'economy', Military: 'military', Arcane: 'magic', Nobility: 'noble', Gentry: 'noble', Manor: 'noble' };

/** The one old base name a birth under the laws before the grid of governments still writes: the criminals' power is born "Organized
 *  Crime" under law 3 alone (`generators/power/rulingStructure.js`, GOVERNMENT TWO 3), which these births are not made under. */
const BORN_OLD = "Thieves' Guild";
const BORN_LATER = BASE_POWER_RENAMES[BORN_OLD];

describe('the base powers at a town\'s birth', () => {
  test('no old base name is written on a born record, but the criminals\' power until law 3', () => {
    expect(BORN_LATER).toBe('Organized Crime');
    for (const s of made) {
      const text = JSON.stringify(s);
      for (const old of Object.keys(BASE_POWER_RENAMES).filter((name) => name !== BORN_OLD)) expect(text.includes(old), `${s.name}: ${old}`).toBe(false);
    }
  });

  test('every new name is met over the corpus, and none is born as \'other\'', () => {
    const met = new Set();
    for (const s of made) {
      for (const f of s.powerStructure.factions) {
        if (f.faction === BORN_OLD) expect(f.category, `${s.name}: ${f.faction}`).toBe('criminal');
        if (!BASE_POWER_NEW_NAMES.includes(f.faction)) continue;
        met.add(f.faction);
        expect(f.category, `${s.name}: ${f.faction}`).toBe(WANT[f.faction]);
      }
    }
    expect([...met].sort()).toEqual(BASE_POWER_NEW_NAMES.filter((name) => name !== BORN_LATER).sort());
    expect(made.some((s) => s.powerStructure.factions.some((f) => f.faction === BORN_OLD))).toBe(true);
  });

  test('no birth holds one new name twice', () => {
    for (const s of made) {
      const names = s.powerStructure.factions.map((f) => f.faction).filter((n) => bornNameOf(n) !== n);
      expect(new Set(names).size).toBe(names.length);
    }
  });
});
