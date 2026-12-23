/**
 * tests/domain/dossier/basePowerNamesSearch.test.js: THE DOSSIER'S ONE SEARCH FINDS A BASE POWER BY ITS SIMPLER NAME AND
 * BY ITS COMMON WORDS, IN A TOWN BORN BEFORE AND IN ONE BORN NOW (BIRTHS 1, unit (e)).
 *
 * Born before: the four towns stored with the old base names (`tests/fixtures/base-power-names/towns-born-before.json`).
 * Born now: seeded births that hold the simpler names. The common words are the table's rows whose own words are the
 * old names (`dossierSearchWords.js`: "trader" and "tradesmen" to "Merchant guilds"; "artisan", "craftsman",
 * "craftsmen", "craftspeople" to "Craft guilds").
 */
import { describe, expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { searchDossier } from '../../../src/domain/dossier/dossierSearch.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { BASE_POWER_RENAMES, BASE_POWER_NEW_NAMES } from '../../../src/data/basePowerNames.js';
import { everyRow } from '../../helpers/everyRow.js';

await loadGenerationLawPayloads();

const before = JSON.parse(readFileSync(new URL('../../fixtures/base-power-names/towns-born-before.json', import.meta.url), 'utf8'))
  .map((/** @type {any} */ t) => [t.label, t.settlement]);
// Under the grid of governments (seat law 3) a small place often holds the Elders alone, so the seeds are ones whose places hold a base power.
const now = [['town', 'c24-town-1'], ['city', 'c24-city-0'], ['metropolis', 'c24-metropolis-0'], ['village', 'c24-village-4'], ['hamlet', 'c24-hamlet-5'], ['village', 'c24-village-0'], ['hamlet', 'c24-hamlet-13'], ['village', 'c24-village-8'], ['town', 'c24-town-9']]
  .map(([settType, seed]) => [`${settType} ${seed}`, generateSettlementPipeline(birthConfig({ settType }), null, { seed, customContent: {} })]);

const COMMON = Object.freeze({ 'Merchant Guilds': ['trader', 'tradesmen'], 'Craft Guilds': ['artisan', 'craftsman', 'craftsmen', 'craftspeople'] });
const namesOf = (/** @type {any} */ s) => s.powerStructure.factions.map((/** @type {any} */ f) => f.faction);
/** The powers a query finds, by name. @param {any} s @param {string} q */
const found = (s, q) => searchDossier(s, q, {}).groups.flatMap((g) => g.objects).filter((o) => o.type === 'faction').map((o) => o.names[0]);

describe('a town born before: its old base names', () => {
  test('the stored towns hold every old base name and none of the new', () => {
    const all = new Set(before.flatMap(([, s]) => namesOf(s)));
    for (const old of Object.keys(BASE_POWER_RENAMES)) expect(all.has(old), old).toBe(true);
    for (const fresh of BASE_POWER_NEW_NAMES) expect(all.has(fresh), fresh).toBe(false);
  });

  test('%s: each base power is found by its own name and by its simpler name', () => everyRow(before, (_label, s) => {
    const olds = namesOf(s).filter((/** @type {string} */ n) => Object.hasOwn(BASE_POWER_RENAMES, n));
    expect(olds.length).toBeGreaterThan(0);
    for (const old of olds) {
      expect(found(s, old), old).toContain(old);
      expect(found(s, BASE_POWER_RENAMES[/** @type {keyof typeof BASE_POWER_RENAMES} */ (old)]), `${old} by its simpler name`).toContain(old);
    }
  }));

  test('%s: the merchants\' and the artisans\' powers are found by their common words', () => everyRow(before, (_label, s) => {
    let met = 0;
    for (const [old, words] of Object.entries(COMMON)) {
      if (!namesOf(s).includes(old)) continue;
      met += 1;
      for (const w of words) expect(found(s, w), `${old} by "${w}"`).toContain(old);
    }
    expect(met).toBeGreaterThan(0);
  }));
});

describe('a town born now: its simpler names', () => {
  test('the births hold every new base name met at least once, and no old one', () => {
    const all = new Set(now.flatMap(([, s]) => namesOf(s)));
    for (const old of Object.keys(BASE_POWER_RENAMES)) expect(all.has(old), old).toBe(false);
    expect(['Religion', 'Merchants', 'Artisans', 'Military', 'Arcane', 'Nobility', 'Gentry', 'Manor'].filter((n) => all.has(n))).toEqual(['Religion', 'Merchants', 'Artisans', 'Military', 'Arcane', 'Nobility', 'Gentry', 'Manor']);
  });

  test('%s: each base power is found by its simpler name', () => everyRow(now, (_label, s) => {
    const fresh = namesOf(s).filter((/** @type {string} */ n) => BASE_POWER_NEW_NAMES.includes(n));
    expect(fresh.length).toBeGreaterThan(0);
    for (const n of fresh) expect(found(s, n), n).toContain(n);
  }));

  test('%s: the merchants\' and the artisans\' powers are found by their common words', () => everyRow(now, (_label, s) => {
    const NEW = /** @type {Record<string, string>} */ ({ 'Merchant Guilds': 'Merchants', 'Craft Guilds': 'Artisans' });
    for (const [old, words] of Object.entries(COMMON)) {
      if (!namesOf(s).includes(NEW[old])) continue;
      for (const w of words) expect(found(s, w), `${NEW[old]} by "${w}"`).toContain(NEW[old]);
    }
  }));

  test('the common words are met in the births at all', () => {
    const all = new Set(now.flatMap(([, s]) => namesOf(s)));
    expect(all.has('Merchants') && all.has('Artisans')).toBe(true);
  });
});
