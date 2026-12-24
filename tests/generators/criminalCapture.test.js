/**
 * CRIME 1, step (i): THE CAPTURE AS ONE PURE SUM (`src/generators/economy/criminalCapture.js :: criminalCaptureOf`; the
 * owner's words of 2026-12-21, 06:20 UTC, and the design of AB-5 point 4 (b)). Over the WORKING houses' income a criminal
 * house counts whole and a lawful house counts by the share of its backing that goes to the criminal power. Read by
 * nothing yet. Each case is named by what it guarantees.
 */
import { describe, expect, it, vi } from 'vitest';

const sw = vi.hoisted(() => ({ backs: /** @type {null | ((real: Map<string, any[]>) => Map<string, any[]>)} */ (null) }));
vi.mock('../../src/domain/dossier/powerSupport.js', async (importOriginal) => {
  const real = /** @type {any} */ (await importOriginal());
  return { ...real, houseBacksOf: (/** @type {any} */ t) => (sw.backs ? sw.backs(real.houseBacksOf(t)) : real.houseBacksOf(t)) };
});

const { generateSettlementPipeline } = await import('../../src/generators/generateSettlementPipeline.js');
const { criminalCaptureOf } = await import('../../src/generators/economy/criminalCapture.js');
const { isCriminalInstitution } = await import('../../src/domain/corruption.js');

const besieged = () => generateSettlementPipeline({ settType: 'city', stressTypes: ['under_siege'] }, null, { seed: 'c24-city-0', customContent: {} });
const occupied = () => generateSettlementPipeline({ settType: 'town', selectedStressesRandom: false, selectedStresses: ['occupied'] }, null, { seed: 'pl-occupied-town-0', customContent: {} });

describe('the capture, one pure sum', () => {
  it('a town with no criminal house and no criminal power captures nothing', () => {
    const town = occupied();
    expect(town.institutions.filter(isCriminalInstitution).map((/** @type {any} */ i) => i.name), 'premise: no criminal house stands').toEqual([]);
    expect(town.powerStructure.factions.filter((/** @type {any} */ f) => f.category === 'criminal').map((/** @type {any} */ f) => f.faction), 'premise: no criminal power stands').toEqual([]);
    const c = criminalCaptureOf(town);
    expect(c.capture).toBe(0);
    expect(c.power).toBeNull();
  });

  it('a working criminal house counts whole: the criminal line is in the sum at its full share', () => {
    const town = besieged();
    const line = town.economicState.incomeSources.find((/** @type {any} */ r) => r.isCriminal);
    const c = criminalCaptureOf(town);
    expect(c.own).toBeGreaterThanOrEqual(line.percentage);
    expect(c.capture).toBeCloseTo(c.own + c.backed, 9);
    expect(c.capture).toBeLessThanOrEqual(100);
  });

  it('the take handed in is the criminal line counted, in place of the stored share', () => {
    const town = besieged();
    const stored = criminalCaptureOf(town);
    const less = criminalCaptureOf(town, { take: 10 });
    expect(less.own).toBeLessThan(stored.own);
    expect(less.houses.filter((h) => h.line === null).reduce((a, h) => a + h.counted, 0)).toBeCloseTo(10, 9);
  });

  it('only working houses count: with no criminal house standing, the criminal line on the record counts nothing', () => {
    const town = besieged();
    const bare = { ...town, institutions: town.institutions.filter((/** @type {any} */ i) => !isCriminalInstitution(i)) };
    expect(criminalCaptureOf(bare).own).toBe(0);
  });

  it('a lawful working house counts by the share of its backing that goes to the criminal power, and by no more', () => {
    const town = besieged();
    const before = criminalCaptureOf(town);
    const lawful = before.houses.find((h) => !h.criminal && h.income > 0 && h.share === 0);
    expect(lawful).toBeTruthy();
    const name = /** @type {any} */ (lawful).name;
    sw.backs = (real) => new Map([...real].map(([k, v]) => (k === name
      ? [k, [{ faction: before.power, share: 0.4, weight: 1 }, { faction: 'Another Power', share: 0.6, weight: 1 }]] : [k, v])));
    try {
      const after = criminalCaptureOf(town);
      expect(after.backed - before.backed).toBeCloseTo(0.4 * /** @type {any} */ (lawful).income, 9);
      expect(after.own).toBeCloseTo(before.own, 9);
    } finally { sw.backs = null; }
  });

  it('is pure: the town is not changed, and asked twice it answers the same', () => {
    const town = besieged();
    const was = JSON.stringify(town);
    const a = criminalCaptureOf(town);
    const b = criminalCaptureOf(town);
    expect(JSON.stringify(town)).toBe(was);
    expect(b).toEqual(a);
  });
});
