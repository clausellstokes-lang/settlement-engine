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
    expect(powersOf(after)).toEqual(Object.fromEntries(expected.powers.map((p) => [p.faction, p.power])));
    expect(powersOf(after)).not.toEqual(powersOf(before));
    expect(after.economicState.incomeSources).not.toEqual(before.economicState.incomeSources);
    expect(after.economicState.incomeSources.map((/** @type {any} */ l) => [l.source, l.percentage]))
      .toEqual(expected.incomes.map((l) => [l.source, l.percentage]));
    expect(after.economicState.prosperity).toBe(expected.prosperity.after);
  });

  it('(ii) a town on an open road is forged letter for letter as before the step', () => {
    expect(JSON.stringify(forge(OPEN))).toBe(JSON.stringify(forge(OPEN, true)));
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
    expect(imports.sort()).toEqual(['../domain/townEdit/townWeight.js', './pipeline.js']);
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
