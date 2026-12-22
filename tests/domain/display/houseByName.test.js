/**
 * houseByName.test.js: the house a name names (LINKS 2; the resolver's own case of `institutionProfile.test.js`, moved with it
 * when the small page of a house left).
 */
import { describe, test, expect } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { resolveInstitutionByName } from '../../../src/domain/display/houseByName.js';

const settlement = generateSettlementPipeline({ settType: 'city', terrain: 'river', tradeRouteAccess: 'road' }, null, { seed: 'inst-profile-city', customContent: {} });

describe('resolveInstitutionByName', () => {
  test('tolerates count-suffix / casing drift, and finds nothing for a name that is not here', () => {
    const guild = (settlement.institutions || []).find((i) => /guild/i.test(i.name || ''));
    expect(guild, 'the city holds a guild').toBeTruthy();
    // Strip a parenthetical count and lowercase: still resolves to the same object.
    const stripped = guild.name.replace(/\s*\([^)]*\)\s*/g, '').toLowerCase();
    expect(resolveInstitutionByName(stripped, settlement)).toBe(guild);
    expect(resolveInstitutionByName('a name that is not here', settlement)).toBeNull();
    expect(resolveInstitutionByName('', settlement)).toBeNull();
  });
});
