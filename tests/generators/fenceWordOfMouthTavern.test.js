/**
 * THE FENCE'S WORD-OF-MOUTH LINE NAMES A TAVERN ONLY WHERE ONE STANDS (R3-CODE-C-3; CENSUS-2 kind a,
 * `servicesGenerator.js` "Ask around at the right tavern.", 10 towns of the 720 at 9e57f5023, every one a
 * village with no inn, tavern or ale house on its roster, e.g. r2r-village-19).
 *
 * The line names a house, so it reads the roster (record 386): the estate's one reader of a standing
 * house, `facts/institutions.js :: hasInstitution(record, 'tavern')`. Where none stands, its twin, which
 * names no house, prints under the same branches beside the same fence row. No draw.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { birthConfig, loadGenerationLawPayloads } from '../../src/domain/density/densityCreateBoundary.js';
import { DEFAULT_CONFIG } from '../../src/store/configSlice.js';

const TAVERN = 'Ask at the right tavern, and someone will move goods for you without questions.';
const QUIET = 'Ask around, but not loudly. Someone here will move goods without questions.';
const DIALS = { tradeRouteAccess: 'random_trade', culture: 'random_culture', monsterThreat: 'random_threat', nearbyResourcesRandom: true, selectedStressesRandom: true, _randomizePriorities: true, magicExists: true, contentProfile: 'grounded' };

/** The fence's word-of-mouth lines a born town stores. */
const fenceLines = (s) => (s.availableServices?.criminal || []).map((row) => row.desc).filter((d) => d === TAVERN || d === QUIET);

describe('the fence names a tavern only where one stands', () => {
  beforeAll(async () => { await loadGenerationLawPayloads(); });

  // THE GUARD TOWN: the census's own birth (the 720's dials), a village with no tavern.
  // RE-KEYED 2026-12-23 (RUN 15; the forge's figures were set for the opening, 3d53e4737e to d4c98b156a, so every seed deals another settlement):
  // r2r-village-55 (a tavern stands there now) -> r2r-village-26, the lowest of its family with a fence and no inn, tavern or ale house.
  it('r2r-village-26 (no inn, tavern or ale house): the twin, never the tavern', () => {
    const seed = 'r2r-village-26';
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType: 'village' }), null, { seed, customContent: {} });
    expect((s.institutions || []).some((i) => /\btavern|\binns?\b|\bale ?house/i.test(String(i?.name))), 'premise: a fence, and no inn, tavern or ale house').toBe(false);
    expect(fenceLines(s)).toEqual([QUIET]);
  });

  // anchored: the reader's town with a tavern keeps the tavern line
  // RE-KEYED 2026-12-23 (RUN 15, the cause above): rww-town-famine-1 (no fence works there now) -> -6, the lowest of its family with a fence and a tavern
  it('rww-town-famine-6 (a tavern stands): the tavern line', () => {
    const seed = 'rww-town-famine-6';
    const s = generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, settType: 'town', selectedStressesRandom: false, selectedStresses: ['famine'], _randomizePriorities: true }), null, { seed, customContent: {} });
    expect((s.institutions || []).some((i) => /\btavern/i.test(String(i?.name))), 'premise: a tavern stands').toBe(true);
    expect(fenceLines(s)).toEqual([TAVERN]);
  });

  // THE CHAIR'S RULING (2026-11-13 23:40Z): a service never prints under the name of a house the roster does not
  // hold. 'Fence (word of mouth)' is a catalogue house; the fallback's row is "Fencing stolen goods" (a catalogue
  // SERVICE name already, registered criminal; names no house) everywhere, the house standing or not (R3-CODE-C-6:
  // the name test that gave the row the house's name read the crime fact outside its home, point 49's layer walker).
  const fenceRows = (s) => (s.availableServices?.criminal || []).filter((row) => row.institution === '(covert)' && /^Fenc/.test(row.name));
  const born = (seed, settType) => generateSettlementPipeline(birthConfig({ ...DEFAULT_CONFIG, ...DIALS, settType }), null, { seed, customContent: {} });
  it('r2r-village-55 (no fence house): the row is "Fencing stolen goods"', () => {
    const s = born('r2r-village-55', 'village');
    expect((s.institutions || []).some((i) => i?.name === 'Fence (word of mouth)')).toBe(false);
    expect(fenceRows(s).map((r) => r.name)).toEqual(['Fencing stolen goods']);
  });
  // RE-KEYED 2026-12-24 (GOODS 2: every service is rolled on its own key, orders 103, 109 to 118): was r2r-town-15, whose fence
  // sells nothing discreetly now; r2r-town-830 is the lowest of the family with the covert row beside both of the house's own
  it('r2r-town-830 (the fence house stands): the row names no house, beside the house\'s own rows', () => {
    const s = born('r2r-town-830', 'town');
    expect((s.institutions || []).some((i) => i?.name === 'Fence (word of mouth)')).toBe(true);
    expect(fenceRows(s).map((r) => r.name)).toEqual(['Fencing stolen goods']);
    expect((s.availableServices?.criminal || []).filter((r) => r.institution === 'Fence (word of mouth)').map((r) => r.name)).toEqual(['Contraband purchase', 'Discreet sale']);
  });
});
