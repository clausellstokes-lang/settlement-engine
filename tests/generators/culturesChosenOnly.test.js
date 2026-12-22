/**
 * THE TWO NEW CULTURES COME ONLY WHEN A MAKER CHOOSES ONE (CULTURES WIRE 1; the chair's ruling (a) of 2026-12-21, N-145 point 8):
 * a town forged with no culture chosen draws from today's list of eleven, byte for byte, and a blend draws its two from the
 * same eleven, so no stored town moves. The form, the gallery's filter and the editor offer the chosen list: the eleven, then
 * the new cultures in the order they were added.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { CULTURES } from '../../src/data/worldFactOptions.js';
import { CHOSEN_CULTURES } from '../../src/domain/worldFactOptions.js';
import { CULTURE_PROFILES, CULTURE_PROFILE_KEYS, materializeCulturalIdentity } from '../../src/data/cultureProfiles.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const ELEVEN = ['germanic', 'latin', 'celtic', 'arabic', 'norse', 'slavic', 'east_asian', 'mesoamerican', 'south_asian', 'steppe', 'greek'];
const NEW = ['west_african', 'east_african'];

describe('the new cultures are chosen, never drawn', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); }, 180_000);

  it('the drawn list is the eleven, byte for byte; the chosen list is the eleven, then the new', () => {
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

  it('a town forged with no culture chosen is of the eleven', () => {
    for (let k = 0; k < 6; k += 1) {
      const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, culture: 'random_culture', settType: 'village' }), null,
        { seed: `chosen-only-${k}`, customContent: {} });
      expect(ELEVEN).toContain(s.config.culture);
    }
  });

  it('a town forged with a new culture chosen keeps it', () => {
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, culture: 'west_african', settType: 'town' }), null,
      { seed: 'chosen-west', customContent: {} });
    expect(s.config.culture).toBe('west_african');
    expect(s.culturalIdentity.key).toBe('west_african');
  });
});
