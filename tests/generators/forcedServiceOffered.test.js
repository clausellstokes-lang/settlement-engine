/**
 * A SERVICE THE DM FORCES IS OFFERED (SAMPLE CURES S8, 2026-12-23): wherever its house stands and the world's own law allows it, whatever the rolls
 * and the place's means say. The draws are those of a settlement with nothing forced, and one with nothing forced does not move.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { INSTITUTION_SERVICES } from '../../src/data/institutionServices.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';

const forge = (/** @type {string} */ settType, /** @type {string} */ seed, /** @type {Record<string, unknown>} */ more = {}) => generateSettlementPipeline({
  ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3, ...more,
}, null, { seed, customContent: {} });
const offeredBy = (/** @type {any} */ s) => Object.values(s.availableServices).flat().map((/** @type {any} */ row) => row.name);
/** Every service of the houses that stand which the world's law does not hold back here: no magic asked, no road or water of its own. */
const servicesOf = (/** @type {any} */ s) => s.institutions.flatMap((/** @type {any} */ i) => Object.entries(INSTITUTION_SERVICES[/** @type {keyof typeof INSTITUTION_SERVICES} */ (i.name)] || {})
  .filter(([, row]) => { const r = /** @type {any} */ (row); return !r.requiredTradeRoute && !r.inlandAlternative; }).map(([name]) => [i.name, name]));

describe('a service the DM forces', () => {
  beforeAll(loadGenerationLawPayloads);

  it.each([['village', 'forced-a'], ['town', 'forced-b'], ['city', 'forced-c']])('a %s offers every service of its houses when each is forced', (size, seed) => {
    const plain = forge(size, seed);
    const asked = servicesOf(plain);
    const before = new Set(offeredBy(plain));
    expect(asked.filter(([, name]) => !before.has(name)).length).toBeGreaterThan(5);
    const s = forge(size, seed, { _servicesToggles: Object.fromEntries(asked.map(([house, name]) => [`${house}_service_${name}`, { allow: true, force: true }])) });
    const houses = new Set(s.institutions.map((/** @type {any} */ i) => i.name));
    const now = new Set(offeredBy(s));
    expect(asked.filter(([house, name]) => houses.has(house) && !now.has(name))).toEqual([]);
  });

  it('is offered once, by one house, and moves no other service of a settlement', () => {
    const plain = forge('town', 'forced-b');
    const before = offeredBy(plain);
    const [house, name] = servicesOf(plain).find(([, n]) => !before.includes(n)) || [];
    const s = forge('town', 'forced-b', { _servicesToggles: { [`${house}_service_${name}`]: { allow: true, force: true } } });
    expect(offeredBy(s).filter((n) => n === name)).toEqual([name]);
    expect(offeredBy(s).filter((n) => n !== name)).toEqual(before);
  });

  it('is not offered where the world has no magic for it', () => {
    const off = { magicExists: false, priorityMagic: 0, _institutionToggles: { 'metropolis::Crafts::Specialized metalworkers': { allow: true, require: true } }, _servicesToggles: { 'Specialized metalworkers_service_Specialty repairs': { allow: true, force: true } } };
    const s = forge('metropolis', 'forced-d', off);
    expect(s.institutions.map((/** @type {any} */ i) => i.name)).toContain('Specialized metalworkers');
    expect(offeredBy(s)).not.toContain('Specialty repairs'); // anchored: the house that would offer it stands, by the line above, and the next one reads other services of it
    expect(offeredBy(s).length).toBeGreaterThan(0);
  });
});
