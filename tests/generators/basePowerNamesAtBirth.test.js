/**
 * tests/generators/basePowerNamesAtBirth.test.js: A TOWN'S BIRTH WRITES THE BASE POWERS' SIMPLER NAMES (BIRTHS 1; the case POWER LAW 5
 * held beside its patch).
 * Over a corpus of births of every size: no old base name is written anywhere on the record, every new name is met,
 * and no base power is born as 'other': each carries the category its old name carried. The births are the product's own
 * (`birthConfig`), so they are made under the grid of governments (seat law 3 since 2026-12-22).
 */
import { describe, expect, test } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { BASE_POWER_NEW_NAMES, BASE_POWER_RENAMES, bornNameOf } from '../../src/data/basePowerNames.js';

await loadGenerationLawPayloads();

const TIERS = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'];
const CORPUS = [
  ...TIERS.flatMap((settType) => [0, 1, 2, 3].map((n) => [settType, `c24-${settType}-${n}`, []])),
  // Under the grid the small places' lords and the criminals' power stand on few lists: these three places hold them.
  ['hamlet', 'c24-hamlet-5', []], ['town', 'c24-town-9', []], ['city', 'c24-city-23', []],
  ['town', 'pl-occupied-town-0', ['occupied']], ['city', 'pl-politically_fractured-city-0', ['politically_fractured']],
  ['town', 'pl-succession_void-town-1', ['succession_void']], ['hamlet', 'pl-wartime-hamlet-0', ['wartime']],
  ['village', 'pl-indebted-village-0', ['indebted']], ['metropolis', 'pl-religious_conversion-metropolis-0', ['religious_conversion']],
];
const made = CORPUS.map(([settType, seed, crises]) => generateSettlementPipeline(
  birthConfig(crises.length ? { settType, selectedStressesRandom: false, selectedStresses: crises } : { settType }), null, { seed, customContent: {} }));

const WANT = { Religion: 'religious', Merchants: 'economy', Artisans: 'economy', Military: 'military', Arcane: 'magic', Nobility: 'noble', Gentry: 'noble', Manor: 'noble', 'Organized Crime': 'criminal' };

/** The criminals' power is born "Organized Crime" (`generators/power/rulingStructure.js`, GOVERNMENT TWO 3); "Thieves' Guild" is a HOUSE
 *  of a born town too, so its old name is looked for among the powers alone. */
const HOUSE_NAME = "Thieves' Guild";

describe('the base powers at a town\'s birth', () => {
  test('no old base name is written on a born record, and the criminals\' power is born by its new name', () => {
    expect(BASE_POWER_RENAMES[HOUSE_NAME]).toBe('Organized Crime');
    for (const s of made) {
      const text = JSON.stringify(s);
      for (const old of Object.keys(BASE_POWER_RENAMES).filter((name) => name !== HOUSE_NAME)) expect(text.includes(old), `${s.name}: ${old}`).toBe(false);
      expect(s.powerStructure.factions.length, s.name).toBeGreaterThan(0);
      expect(s.powerStructure.factions.map((f) => f.faction), s.name).not.toContain(HOUSE_NAME); // anchored: the same powers are found on the line above
    }
  });

  test('every new name is met over the corpus, and none is born as \'other\'', () => {
    const met = new Set();
    for (const s of made) {
      for (const f of s.powerStructure.factions) {
        if (!BASE_POWER_NEW_NAMES.includes(f.faction)) continue;
        met.add(f.faction);
        expect(f.category, `${s.name}: ${f.faction}`).toBe(WANT[f.faction]);
      }
    }
    expect([...met].sort()).toEqual([...BASE_POWER_NEW_NAMES].sort());
  });

  test('no birth holds one new name twice', () => {
    for (const s of made) {
      const names = s.powerStructure.factions.map((f) => f.faction).filter((n) => bornNameOf(n) !== n);
      expect(new Set(names).size).toBe(names.length);
    }
  });
});
