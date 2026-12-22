/**
 * forgedLinesSayWho.test.js: three lines of the forge say who they speak of (the chair's units of 13:50 UTC on 2026-12-22). Two bodies of
 * the watch "catch", one "catches", and the reader's frame knows both; the established merchants are named; a famine's line that names a
 * person says whose friend is among the hoarders.
 */
import { describe, expect, it } from 'vitest';
import { COURT_AND_PRISON, COURT_NO_PRISON } from '../../src/generators/safetyProfile.js';
import { GUARD_LAW_FRAMES } from '../../src/domain/display/guardLineUnderTheLaw.js';
import { PRESSURE_SENTENCES } from '../../src/generators/narrativeText.js';
import { generateSettlementPipeline } from '../../src/generators/generateSettlementPipeline.js';
import { computeFactionRelationships } from '../../src/generators/factionDynamics.js';
import { deriveSupplyRiskAnalysis } from '../../src/generators/economy/foodBalance.js';
import { sizedLastingEffects } from '../../src/generators/history/sizedLastingEffects.js';
import { factsOf } from '../../src/domain/facts/factsOf.js';
import { expectPresentThenAbsent } from '../helpers/anchoredNegatives.js';

describe('the forge says who', () => {
  it('two bodies catch, one catches, and each line is found by its frame', () => {
    [COURT_AND_PRISON, COURT_NO_PRISON].forEach((lines, i) => {
      const [two, one] = ['garrison and city watch', 'town watch'].map((force) => lines(force)[2]);
      expect(two).toContain(' Offenders the garrison and city watch catch ');
      expect(one).toContain(' Offenders the town watch catches ');
      for (const line of [two, one]) expect(GUARD_LAW_FRAMES[i].frame.test(line), line).toBe(true);
    });
  });

  it('a famine line that names a person says whose friend is among the hoarders; one that names nobody stands as it was', () => {
    const lineOf = (/** @type {any} */ who) => String(PRESSURE_SENTENCES.famine({ name: 'Ashford', govFaction: 'the Elders', foodRecord: null, ...who })
      .map((/** @type {any} */ row) => (typeof row === 'string' ? row : row.text)).find((/** @type {string} */ row) => / is among the hoarders\.$/.test(row)));
    expect(lineOf({ topNPCName: 'Berta Holm', topNPCRole: 'miller' })).toMatch(/^Berta Holm, the miller, knows .*; someone close to the miller is among the hoarders\.$/);
    expect(lineOf({ topNPCName: null, topNPCRole: null })).toMatch(/^Someone knows .*; someone close to them is among the hoarders\.$/);
  });

  it('the merchants of a town are named, and in one form', () => {
    const lines = Array.from({ length: 12 }, (_, i) => generateSettlementPipeline({ settType: 'town' }, null, { seed: `who-${i}`, customContent: {} }))
      .flatMap((s) => s.powerStructure.factions.map((/** @type {any} */ f) => String(f.desc)));
    expect(lines.some((line) => line.startsWith('The established merchants fund civic works'))).toBe(true);
    expect(lines.filter((line) => line.includes('Established merchant community'))).toEqual([]);
  }, 60000);
});

/** The faulty lines of the chair's order of 2026-12-22, each cured where it is written. */
describe('the forge says what is so', () => {
  const PUBLIC = /** @type {any} */ ({});
  const power = (/** @type {string} */ faction, /** @type {number} */ strength, /** @type {string} */ category, isGoverning = false) => ({ faction, power: strength, category, isGoverning });
  const tie = (/** @type {any[]} */ powers, /** @type {string[]} */ stresses, /** @type {string} */ other) => computeFactionRelationships(powers, 'town', {}, PUBLIC, stresses)
    .find((/** @type {any} */ row) => row.pair.includes(other));

  it('the merchants pay when they want something', () => {
    const row = tie([power('Town Council', 60, 'government', true), power('Merchant Guilds', 20, 'economy')], [], 'Merchant Guilds');
    expect(row.narrative).toMatch(/pay for a hearing in the hall when they want something\.$/);
  });

  it('the rebels under an occupation carry out nobody\'s orders and hunt no thieves', () => {
    const powers = [power('The Occupiers', 60, 'military', true), power('Resistance Network', 8, 'military'), power('Criminal Network', 20, 'criminal')];
    const rows = computeFactionRelationships(powers, 'town', { safetyRatio: 3 }, PUBLIC, ['occupied'])
      .filter((/** @type {any} */ row) => row.pair.includes('Resistance Network'));
    expect(rows.map((/** @type {any} */ row) => row.narrative)).toEqual([
      'The Resistance Network takes no orders from the Occupiers. It works in secret against the occupation.',
      "The Resistance Network and the Criminal Network both keep out of the occupiers' sight, and neither hunts the other.",
    ]);
  });

  it('bandits on the food road are told where the road is, and not under a siege', () => {
    const hooks = (/** @type {any} */ config) => deriveSupplyRiskAnalysis(900, {}, [], { tier: 'town', ...config }, { deficit: 50, dailyProduction: 50, dailyNeed: 100 }, null)
      .plotHooks.map((/** @type {any} */ h) => h.category);
    expect(hooks({ tradeRouteAccess: 'road' })).toContain('Bandit Raids');
    expectPresentThenAbsent(hooks({ tradeRouteAccess: 'road' }), hooks({ tradeRouteAccess: 'river' }), 'Bandit Raids');
    expectPresentThenAbsent(hooks({ tradeRouteAccess: 'road' }), hooks({ tradeRouteAccess: 'isolated' }), 'Bandit Raids');
  });

  it('a small place takes its own words for borrowing', () => {
    const [town, village] = ['town', 'village'].map((tier) => sizedLastingEffects(['Municipal borrowing now capped by a charter clause'], () => factsOf(/** @type {any} */ ({ tier, institutions: [] }))));
    expect(town).toEqual(['Municipal borrowing now capped by a charter clause']);
    expect(village).toEqual(["Nothing is borrowed in the settlement's name now unless the heads of the families agree"]);
  });
});
