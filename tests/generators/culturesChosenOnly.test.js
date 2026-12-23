/**
 * A CULTURE LEFT TO CHANCE IS ANY A MAKER MAY CHOOSE (CULTURES WIRE 1, N-145 point 8; RE-AIMED 2026-12-23 by the twenty-sixth
 * chair, whose predecessor's ruling (a) kept the two new cultures out of the draw only so that no stored town moved, until the
 * stored towns were recorded again): each comes as often as another, in one draw, and a seed the two new ones do not take keeps
 * the culture it had. A blend still draws its two from the eleven. The form, the gallery's filter and the editor offer the same
 * thirteen: the eleven, then the new cultures in the order they were added.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CULTURES } from '../../src/data/worldFactOptions.js';
import { CHOSEN_CULTURES } from '../../src/domain/worldFactOptions.js';
import { CULTURE_PROFILES, CULTURE_PROFILE_KEYS, materializeCulturalIdentity } from '../../src/data/cultureProfiles.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { cultureLeftToChance } from '../../src/generators/steps/resolveConfig.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const ELEVEN = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
const NEW = ['west_african', 'east_african'];

describe('the new cultures are chosen, and drawn as the others are', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);

  it('the first list is the eleven, byte for byte; the chosen list is the eleven, then the new', () => {
    expect([...CULTURES]).toEqual(ELEVEN);
    expect([...CHOSEN_CULTURES]).toEqual([...ELEVEN, ...NEW]);
    expect([...CULTURE_PROFILE_KEYS]).toEqual([...ELEVEN, ...NEW]);
  });

  it('each new culture prints its label', () => {
    expect(CULTURE_PROFILES.west_african.label).toBe('West-African-inspired');
    expect(CULTURE_PROFILES.east_african.label).toBe('East-African-inspired');
  });

  it('a blend draws its two from the eleven alone (the last key of the list never comes)', () => {
    const last = { pick: (/** @type {readonly any[]} */ v) => v[v.length - 1] };
    const blend = materializeCulturalIdentity('mixed', last);
    expect(ELEVEN).toEqual(expect.arrayContaining([...blend.sourceKeys]));
  });

  it('left to chance, each of the thirteen comes as often as another, and every other seed keeps the culture it had', () => {
    const steps = 13 * 11 * 40;
    /** @type {Record<string, number>} */
    const seen = {};
    for (let k = 0; k < steps; k += 1) {
      const u = (k + 0.5) / steps;
      const drawn = cultureLeftToChance(u);
      seen[drawn] = (seen[drawn] || 0) + 1;
      if (!NEW.includes(drawn)) expect(drawn).toBe(ELEVEN[Math.floor(u * ELEVEN.length)]);
    }
    expect(seen).toEqual(Object.fromEntries([...ELEVEN, ...NEW].map((key) => [key, steps / 13])));
  });

  it('a town forged with no culture chosen is of the thirteen, and keeps what it drew', () => {
    const drawn = Array.from({ length: 6 }, (_, k) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, culture: 'random_culture', settType: 'village' }), null,
      { seed: `chosen-only-${k}`, customContent: {} }));
    for (const s of drawn) expect([...ELEVEN, ...NEW]).toContain(s.config.culture);
    expect(drawn.map((s) => s.culturalIdentity.key)).toEqual(drawn.map((s) => s.config.culture));
  });

  it('a town forged with a new culture chosen keeps it', () => {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, culture: 'west_african', settType: 'town' }), null,
      { seed: 'chosen-west', customContent: {} });
    expect(s.config.culture).toBe('west_african');
    expect(s.culturalIdentity.key).toBe('west_african');
  });
});
