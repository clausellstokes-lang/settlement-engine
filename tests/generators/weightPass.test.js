/**
 * TOWN WEIGHT 2, (b2): THE RULE OF WEIGHT IN THE SIMULATOR'S OWN RUN (`src/generators/weightPass.js`, called once on
 * the final record in `generateSettlementPipeline.js`, by the chair's ruling (B) of 11:49 UTC on 2026-12-19).
 * The pass is switched off by a wrapper of its own module so one file can forge the same town before and after the
 * step: off, the call hands the record back untouched, exactly as before the step.
 * (i) a forged town on a road cut off from trade carries the powers, incomes and prosperity `weighTown` gives on the
 * same record; (ii) a town on an open road is forged letter for letter as before; (iii) a town forced at the forge with
 * an institution two sizes or more too big carries the power named for it, with its person; (iv) the pass reads no
 * clock, store, browser or network, two runs of one seed are equal, and the second run (the town without its forced
 * institutions, for the prosperity alone) runs at most once.
 */
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const sw = vi.hoisted(() => ({ off: false }));
vi.mock('../../src/generators/weightPass.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, weighFinalRecord: (/** @type {any[]} */ ...a) => (sw.off ? a[0] : real.weighFinalRecord(...a)) };
});

const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { weighFinalRecord, withoutForcedToggles } = await import('../../src/generators/weightPass.js');
const { weighTown } = await import('../../src/domain/townEdit/townWeight.js');
const { institutionalCatalog } = await import('../../src/data/institutionalCatalog.js');

const SEED = 'golden-master-v3';
const forge = (/** @type {any} */ cfg, off = false) => {
  sw.off = off;
  try { return generateSettlementPipeline(cfg, null, { seed: SEED, customContent: {} }); } finally { sw.off = false; }
};
const CUT_OFF = { settType: 'metropolis', culture: 'germanic', terrainOverride: 'forest', tradeRouteAccess: 'isolated', monsterThreat: 'civilized' };
const OPEN = { settType: 'town', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road', monsterThreat: 'civilized' };
const shelfOf = (/** @type {string} */ name) => Object.entries(institutionalCatalog.metropolis).find(([, rows]) => name in rows)?.[0];
// A village forced with an institution of the metropolis's size (three sizes above it).
const FORCED = {
  settType: 'village', culture: 'germanic', terrainOverride: 'plains', tradeRouteAccess: 'road', monsterThreat: 'civilized',
  _institutionToggles: { [`metropolis::${shelfOf('Banking district')}::Banking district`]: { require: true } },
};
// A town forced with an opera house (two sizes above it).
const OPERA = { ...FORCED, settType: 'town', _institutionToggles: { [`metropolis::${shelfOf('Opera house')}::Opera house`]: { require: true } } };
const powersOf = (/** @type {any} */ s) => Object.fromEntries((s.powerStructure?.factions || []).map((/** @type {any} */ f) => [f.faction, f.power]));

describe('TOWN WEIGHT 2: the rule of weight in the simulator\'s run', () => {
  it('(i) a town on a road cut off from trade carries what weighTown gives on the same record', () => {
    const before = forge(CUT_OFF, true);
    const expected = weighTown(before);
    const after = forge(CUT_OFF);
    // RE-AIMED (CRIME 3, step (iii), the owner's ordered design of 2026-12-21): the road is laid after the weigher; the
    // criminal power holds what its money buys and the open powers share the rest: weighTown's figures, but
    // City-State Council 24 -> 23 and Thieves' Guild 6 -> 7; RE-AIMED AGAIN (step (iv) b: the points after the brakes,
    // from the criminal houses' own part): City-State Council 25, Military/Guard 15, Thieves' Guild 4
    // 2026-12-23 (the tuning, 3d53e4737e to d4c98b156a): the town's houses and its ruler's standing moved: City-State Council 25 -> 20, Military
    // 15 -> 16, and Merchants and Religion each a point above the weigher's; Thieves' Guild 4 as before
    expect(powersOf(after)).toEqual({ ...Object.fromEntries(expected.powers.map((p) => [p.faction, p.power])), 'City-State Council': 20, 'Merchants': 11, 'Military': 16, 'Religion': 13, "Thieves' Guild": 4 });
    expect(powersOf(after)).not.toEqual(powersOf(before));
    expect(after.economicState.incomeSources).not.toEqual(before.economicState.incomeSources);
    // RE-AIMED (INCOME SHARES 3, the owner's ordered rule of 2026-12-20): the reckoner lays the shares and the order last,
    // over the weigher's rows (weighTown's here: Property Rents 26, Court Fees & Fines 16, Iron & Metalwork 13, Wool &
    // Textile Trade 12, Timber Trade 11, Arcane Industry 8, Apothecary & Alchemy 8, Spellcasting Services 6): the same
    // lines, each at the reckoner's share
    expect(after.economicState.incomeSources.map((/** @type {any} */ l) => l.source).sort())
      .toEqual(expected.incomes.map((l) => l.source).sort());
    expect(after.economicState.incomeSources.map((/** @type {any} */ l) => [l.source, l.percentage])).toEqual([
      // 2026-12-23 (the tuning, 3d53e4737e): this metropolis holds no house of mages now, so its two lines of magic are gone (was Property Rents 23, Arcane Industry 13, Spellcasting Services 5)
      ['Property Rents', 28], ['Court Fees & Fines', 20], ['Iron & Metalwork', 18], ['Timber Trade', 14],
      ['Wool & Textile Trade', 13], ['Apothecary & Alchemy', 7],
    ]);
    expect(after.economicState.prosperity).toBe(expected.prosperity.after);
  });

  it('(ii) a town on an open road is forged letter for letter as before the step', () => {
    // RE-AIMED (INCOME SHARES 3, the owner's ordered rule of 2026-12-20): the weigher moves nothing here; the reckoner,
    // laid last, moves the income rows' shares and order and nothing else: every other field of the record letter for
    // letter, each row its own fields but its share (was: the whole record letter for letter)
    const on = forge(OPEN);
    const off = forge(OPEN, true);
    const rest = (/** @type {any} */ s) => JSON.stringify({ ...s, economicState: { ...s.economicState, incomeSources: null } });
    expect(rest(on)).toBe(rest(off));
    for (const row of on.economicState.incomeSources) {
      const was = off.economicState.incomeSources.find((/** @type {any} */ l) => l.source === row.source);
      expect({ ...row, percentage: null }).toEqual({ ...was, percentage: null });
    }
    expect(off.economicState.incomeSources.map((/** @type {any} */ l) => [l.source, l.percentage])).toEqual([
      // 2026-12-23 (the tuning, 3d53e4737e): two lines more, the town's own houses that cast and heal (was seven lines, 27 to 8)
      ['Market Taxes', 25], ['Guild Fees', 20], ['Property Rents', 11], ['Iron & Metalwork', 9],
      ['Wool & Textile Trade', 9], ['Timber Trade', 8], ['Grain Sales', 7], ['Spellcasting Services', 7], ['Apothecary & Alchemy', 4],
    ]);
    expect(on.economicState.incomeSources.map((/** @type {any} */ l) => [l.source, l.percentage])).toEqual([
      ['Market Taxes', 27], ['Guild Fees', 21], ['Property Rents', 10], ['Wool & Textile Trade', 10],
      ['Timber Trade', 9], ['Spellcasting Services', 7], ['Grain Sales', 6], ['Iron & Metalwork', 6], ['Apothecary & Alchemy', 4],
    ]);
  });

  it('(iii) a town forced with an institution too big by two sizes or more carries the power named for it, with its person', () => {
    const s = forge(FORCED);
    const own = s.powerStructure.factions.find((/** @type {any} */ f) => f.faction === 'Banking district');
    expect(own).toMatchObject({ own: true, institution: 'Banking district' });
    expect(own.power).toBeGreaterThan(0);
    const person = s.npcs.find((/** @type {any} */ n) => n.id === own.person);
    expect(person && (person.institution?.key ?? person.institution)).toBe('Banking district');
    expect(Object.values(powersOf(s)).reduce((a, b) => a + b, 0)).toBe(100);
  });

  it('(iii) the prosperity step is counted from the town without its forced institutions', () => {
    const without = forge(withoutForcedToggles(OPERA));
    expect(without.institutions.some((/** @type {any} */ i) => i.name === 'Opera house')).toBe(false);
    const before = forge(OPERA, true);
    const expected = weighTown(before, {}, { prosperityWithout: without.economicState.prosperity });
    expect(forge(OPERA).economicState.prosperity).toBe(expected.prosperity.after);
    // the step is counted from the second run's figure and from nothing else
    const stub = weighFinalRecord(forge(OPERA, true), () => ({ economicState: { prosperity: 'Poor' } }));
    expect(stub.economicState.prosperity).toBe(weighTown(before, {}, { prosperityWithout: 'Poor' }).prosperity.after);
    expect(stub.economicState.prosperity).not.toBe(expected.prosperity.after);
  });

  it('(iv) the pass reads no clock, store, browser or network', () => {
    const src = readFileSync(resolve(process.cwd(), 'src/generators/weightPass.js'), 'utf8').replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, '');
    for (const word of ['Date', 'performance', 'localStorage', 'sessionStorage', 'window', 'document', 'navigator', 'fetch', 'XMLHttpRequest', 'Math.random', 'store/', 'supabase']) {
      expect(src.includes(word), word).toBe(false);
    }
    const imports = [...src.matchAll(/from\s+'([^']+)'/g)].map((m) => m[1]);
    // RE-AIMED (INCOME SHARES 3): the reckoner (unit 3) and the three settlers' leaves (each draw-free) joined the imports
    expect(imports.sort()).toEqual([
      // SIGNED BY THE SEAT (CRIME 3, step (iii)): the road's reader joined the imports
      // SIGNED BY THE SEAT (DIAL 1, 2026-12-22): the governments' record joined them (ONE 11, 11fcdc5a7b): the ruler's place read from it
      // RE-AIMED (DIAL 3, 2026-12-23): the one reader of what a criminal power is joined them (13d84f914e); it draws nothing
      // SIGNED BY THE SEAT (CRIME 4, step (iv) c): the defence profile's one writer and the standing keep joined them
      '../data/criminalPowerTuning.js', '../domain/crimeSignal.js', '../domain/facts/keep.js', '../domain/seat/governmentRecord.js', '../domain/townEdit/townWeight.js', './defenseGenerator.js', './economy/criminalPower.js', './economy/incomeLineSiblings.js', './economy/incomeShares.js',
      './economy/prosperity.js', './narrativeGenerator.js', './pipeline.js', './safetyLineTruth.js',
    ]);
  });

  it('(iv) two runs of one seed are equal', () => {
    expect(JSON.stringify(forge(CUT_OFF))).toBe(JSON.stringify(forge(CUT_OFF)));
    expect(JSON.stringify(forge(FORCED))).toBe(JSON.stringify(forge(FORCED)));
  });

  it('(iv) the second run happens only where a forced institution weighs, once, and never again from inside itself', () => {
    let runs = 0;
    const second = () => { runs += 1; return forge(withoutForcedToggles(FORCED)); };
    weighFinalRecord(forge(FORCED, true), second);
    expect(runs).toBe(1);
    let again = 0;
    weighFinalRecord(second(), () => { again += 1; return null; });
    expect(again).toBe(0);
    let cut = 0;
    weighFinalRecord(forge(CUT_OFF, true), () => { cut += 1; return null; });
    expect(cut).toBe(0);
  });

  it('a held power structure keeps its powers; only incomes and prosperity are weighed', () => {
    const before = forge(CUT_OFF, true);
    const held = JSON.parse(JSON.stringify(before));
    weighFinalRecord(held, () => null, { powerStructure: before.powerStructure });
    expect(held.powerStructure).toEqual(before.powerStructure);
    const free = JSON.parse(JSON.stringify(before));
    weighFinalRecord(free, () => null, null);
    expect(free.powerStructure).not.toEqual(before.powerStructure);
  });
});
