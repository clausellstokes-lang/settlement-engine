// TOWN FIT 1, unit F1: THE FIT OF AN INSTITUTION (src/domain/townEdit/institutionFit.js).
// H1: the fit draws nothing and changes nothing (a deep-frozen town; a source of chance that fails when asked;
// Math.random made to fail for the call). H2: every institution the simulator seated by its own rules fits, over the
// fourteen towns of AMEND 1's scripts and one town of each size. Each kind of reason on a town built for it.
import { describe, it, expect, vi, afterEach } from 'vitest';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { institutionFit, FIT_REASON_CODES } from '../../../src/domain/townEdit/institutionFit.js';
import { allInstitutionSizes } from '../../../src/domain/townEdit/institutionSizes.js';
import { catalogIdForName } from '../../../src/data/institutionalCatalog.js';

/** A catalogue name found by its catalogue id (the standing rule: some rows are named by id alone). */
const byId = (id) => allInstitutionSizes().find((s) => catalogIdForName(s.name) === id).name;

const AMEND_TOWNS = [
  ['thorp', 'plains', 'road'], ['hamlet', 'forest', 'isolated'], ['village', 'hills', 'river'],
  ['village', 'coastal', 'port'], ['town', 'riverside', 'road'], ['town', 'mountain', 'mountain_pass'],
  ['town', 'desert', 'crossroads'], ['city', 'plains', 'crossroads'], ['city', 'coastal', 'port'],
  ['city', 'forest', 'river'], ['metropolis', 'riverside', 'port'], ['metropolis', 'hills', 'road'],
  ['village', 'mountain', 'isolated'], ['town', 'plains', 'port'],
].map(([settType, terrainOverride, tradeRouteAccess], i) => ({
  seed: `amend-m2-${i}`,
  config: { settType, terrainOverride, tradeRouteAccess, culture: 'germanic', monsterThreat: 'moderate' },
}));
const ONE_OF_EACH_SIZE = ['thorp', 'hamlet', 'village', 'town', 'city', 'metropolis'].map((settType, i) => ({
  seed: `town-fit-size-${i}`,
  config: { settType, culture: 'germanic', monsterThreat: 'frontier' },
}));
const forge = ({ seed, config }) => generateSettlementPipeline(config, null, { seed, customContent: {} });

/** A town built for a reason: the saved record's shape, with only what the fit reads. */
function town(tier, population, config = {}, names = []) {
  return {
    tier,
    population,
    config: {
      priorityEconomy: 50, priorityMilitary: 50, priorityReligion: 50, priorityCriminal: 50, priorityMagic: 50,
      magicExists: true, contentProfile: 'grounded',
      contentBoundaries: { slavery: false, human_trafficking: false, torture: false, hard_drugs: true },
      tradeRouteAccess: 'road', terrainType: 'plains', nearbyResources: [], nearbyResourcesNative: [], tier, ...config,
    },
    institutions: names.map((name) => ({ name })),
  };
}
const codes = (fit) => fit.reasons.map((r) => r.code);

function deepFreeze(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.freeze(value);
    for (const v of Object.values(value)) deepFreeze(v);
  }
  return value;
}

afterEach(() => { vi.restoreAllMocks(); });

describe('H2: every institution the simulator seated by its rules fits', () => {
  it.each([...AMEND_TOWNS, ...ONE_OF_EACH_SIZE].map((t) => [t.seed, t]))('%s', (_seed, spec) => {
    const record = forge(spec);
    const seated = record.institutions.filter((inst) => inst.source !== 'forced' && inst.source !== 'custom' && !inst.isCustom);
    expect(seated.length).toBeGreaterThan(0);
    const misfits = seated.map((inst) => institutionFit(record, inst.name)).filter((fit) => !fit.fits);
    expect(misfits).toEqual([]);
  });
});

describe('H1: the fit draws nothing and changes nothing', () => {
  it('asks no source of chance and leaves a deep-frozen town as it was', () => {
    const record = forge(AMEND_TOWNS[7]);
    const before = JSON.stringify(record);
    deepFreeze(record);
    const rng = { random: () => { throw new Error('asked for chance'); }, chance: () => { throw new Error('asked for chance'); } };
    vi.spyOn(Math, 'random').mockImplementation(() => { throw new Error('Math.random asked'); });
    for (const { name } of allInstitutionSizes()) institutionFit(record, name, { rng });
    expect(JSON.stringify(record)).toBe(before);
  });
});

describe('each kind of reason, on a town built for it', () => {
  const cases = [
    ['size-above', town('town', 3000), "Furrier's district"],
    ['size-below', town('town', 3000), 'Communal root cellar'],
    ['population', town('city', 9000), "Thieves' guild chapter"],
    ['needs-institution', town('town', 3000), 'Post relay station'],
    ['route-needed', town('town', 3000), "Fisher's landing"],
    ['route-forbidden', town('town', 3000), 'Barge and river transport company'],
    ['terrain-needed', town('town', 3000), "Woodcutter's camp"],
    ['resource-forbidden', town('town', 3000, { nearbyResources: ['marshlands'], nearbyResourcesNative: ['marshlands'] }), 'Underground network'],
    ['excluded-by', town('city', 20000, {}, [byId('slave_market')]), 'Kidnapping ring'],
    ['group-seat-held', town('town', 3000, {}, ['Tanners']), 'Tanner (established)'],
    ['magic-absent', town('city', 20000, { magicExists: false, priorityMagic: 0 }), 'Hedge wizard'],
    ['sea-needed', town('town', 3000), 'Shipyard'],
    ['theme', town('town', 3000), byId('slave_market')],
    ['never-offered', town('city', 20000, { priorityMagic: 30 }), 'Golem workforce'],
    ['land-withholds', town('city', 20000, { terrainType: 'desert' }), "Woodcutter's camp"],
    ['deposit-withholds', town('town', 3000), 'Stone quarry'],
    ['planar-needs-circle', town('town', 3000), 'Planar traders'],
    ['absorbed-by', town('town', 3000, {}, ['Town watch']), 'Citizen militia'],
  ];
  it('covers every reason code but the unknown name', () => {
    expect(new Set(cases.map(([code]) => code))).toEqual(new Set(FIT_REASON_CODES.filter((c) => c !== 'not-in-catalogue')));
  });
  it.each(cases)('%s', (code, record, name) => {
    const fit = institutionFit(record, name);
    expect(fit.fits).toBe(false);
    expect(codes(fit)).toContain(code);
  });
  it('a name the catalogue does not hold', () => {
    expect(institutionFit(town('town', 3000), 'No such house')).toEqual({ name: 'No such house', fits: false, reasons: [{ code: 'not-in-catalogue' }], sizeSteps: null });
  });
  it('the two the forge itself refuses carry the mark, and no other reason does', () => {
    const marked = cases.flatMap(([, record, name]) => institutionFit(record, name).reasons).filter((r) => r.forgeRefuses === true).map((r) => r.code);
    expect([...new Set(marked)].sort()).toEqual(['magic-absent', 'sea-needed']);
    expect(institutionFit(town('town', 3000), 'Shipyard').reasons).toContainEqual({ code: 'sea-needed', forgeRefuses: true, route: 'road', terrain: 'plains' });
    expect(institutionFit(town('city', 20000, { magicExists: false, priorityMagic: 0 }), 'Hedge wizard').reasons).toContainEqual({ code: 'magic-absent', forgeRefuses: true });
  });
  it('the facts a reason carries', () => {
    expect(institutionFit(town('town', 3000), "Furrier's district").reasons[0]).toMatchObject({ code: 'size-above', townSize: 'town', steps: 1 });
    expect(institutionFit(town('city', 9000), "Thieves' guild chapter").reasons).toContainEqual({ code: 'population', population: 9000, needs: 10000 });
    expect(institutionFit(town('town', 3000, {}, ['Town watch']), 'Citizen militia').reasons).toContainEqual({ code: 'absorbed-by', larger: ['Town watch'] });
  });
});

describe('how many sizes above or below the town', () => {
  it('nought at the town size, positive above, negative below', () => {
    expect(institutionFit(town('town', 3000), 'Town watch').sizeSteps).toBe(0);
    expect(institutionFit(town('town', 3000), "Furrier's district").sizeSteps).toBe(1);
    expect(institutionFit(town('town', 3000), 'Communal root cellar').sizeSteps).toBeLessThan(0);
  });
  it('a house that fits carries no reason', () => {
    const fit = institutionFit(town('town', 3000), 'Town watch');
    expect(fit).toEqual({ name: 'Town watch', fits: true, reasons: [], sizeSteps: 0 });
  });
});
