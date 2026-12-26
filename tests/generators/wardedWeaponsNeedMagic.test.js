/**
 * NO WARDED WEAPONS WITHOUT MAGIC (SAMPLE CURES S9, 2026-12-23): where magic does not exist the outfitter's description, in every one of its
 * wordings, is told without them. Round 1 (2026-12-25): so it is where magic exists and nobody here works it; somebody has to ward a weapon.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { DESC_VARIANT_SIBLINGS, INSTITUTION_DESC_VARIANTS } from '../../src/data/institutionDescVariants.js';
import { institutionalCatalog } from '../../src/data/institutionalCatalog.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { castersHere } from '../../src/domain/magicAtHand.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const HOUSE = 'Dungeon delving supply district';
const TOLD = 'Gear for those who go underground. Ropes, lanterns, silver weapons, and such.';
const born = (/** @type {string} */ seed, /** @type {Record<string, unknown>} */ more) => /** @type {any} */ (generateSettlementPipeline({
  ...birthConfig({ settType: 'city', selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3, _institutionToggles: { [`city::Adventuring::${HOUSE}`]: { allow: true, require: true } }, ...more,
}, null, { seed, customContent: {} }));
const descOf = (/** @type {any} */ town) => town.institutions.find((/** @type {any} */ i) => i.name === HOUSE)?.desc;

describe('the outfitter for those who go underground', () => {
  beforeAll(loadGenerationLawPayloads);

  it('has the same telling without magic for each of its lines', () => {
    const lines = [/** @type {any} */ (institutionalCatalog).city.Adventuring[HOUSE].desc, ...INSTITUTION_DESC_VARIANTS[/** @type {keyof typeof INSTITUTION_DESC_VARIANTS} */ (`city|Adventuring|${HOUSE}`)]];
    expect(lines).toHaveLength(3);
    for (const line of lines) expect(/** @type {any} */ (DESC_VARIANT_SIBLINGS)[line].map((/** @type {any} */ l) => l.text)).toEqual([line, TOLD]);
  });

  it('sells warded weapons only where somebody works magic', () => {
    /** @type {Set<boolean>} */ const seen = new Set();
    for (let i = 0; i < 10; i += 1) {
      const town = born(`warded-${i}`, {}), worked = castersHere(town) > 0;
      seen.add(worked);
      if (worked) expect(descOf(town)).toMatch(/warded weapons/i); else expect(descOf(town)).toBe(TOLD);
      expect(descOf(born(`warded-${i}`, { magicExists: false, priorityMagic: 0 }))).toBe(TOLD);
    }
    expect(seen.size).toBe(2);
  });
});
