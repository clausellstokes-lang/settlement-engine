/**
 * WHERE MAGIC DOES NOT EXIST NO POWER OF THE MAGES IS RAISED (SAMPLE CURES S9, 2026-12-23): not at the forge and not in the working of a change;
 * what its houses would have given it goes to the powers they also support, and nobody belongs to it. A maker may still raise it by hand.
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { birthConfig, loadGenerationLawPayloads } from '../../../src/domain/density/densityCreateBoundary.js';
import { lackingPowers } from '../../../src/domain/seat/majorPowers.js';
import { applyTownChange } from '../../../src/domain/townEdit/door.js';
import { offeredPointsOf } from '../../../src/domain/townEdit/pushedPowers.js';
import { generateSettlementPipeline } from '../../../src/generators/generateSettlementPipeline.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

const forge = (/** @type {string} */ settType, /** @type {string} */ seed, /** @type {Record<string, unknown>} */ more) => JSON.parse(JSON.stringify(generateSettlementPipeline({
  ...birthConfig({ settType, selectedStresses: [], selectedStressesRandom: false }), _seatLawVersion: 3, ...more,
}, null, { seed, customContent: {} })));
const OFF = { magicExists: false, priorityMagic: 0 };
const powers = (/** @type {any} */ s) => s.powerStructure.factions;
const mages = (/** @type {any} */ s) => powers(s).filter((/** @type {any} */ f) => f.category === 'magic').map((/** @type {any} */ f) => f.faction);
const of = (/** @type {any} */ s) => s.npcs.filter((/** @type {any} */ n) => (n.memberships || []).some((/** @type {any} */ m) => m.power === 'Arcane'));
const work = (/** @type {any} */ s, /** @type {any} */ change) => { const done = applyTownChange({ settlement: s }, change); expect([change.kind, done.ok]).toEqual([change.kind, true]); return done.town.settlement; };
const SEEDS = ['no-mages-a', 'no-mages-b', 'no-mages-c'];
beforeAll(loadGenerationLawPayloads);

describe('a settlement without magic', () => {
  it.each(['town', 'city', 'metropolis'])('a %s has no power of the mages, a hundred in all, and nobody belongs to one', (size) => {
    expectNoSeedFailures(collectSeedFailures(SEEDS, (seed) => {
      const s = forge(size, seed, OFF);
      expect([seed, mages(s), of(s).length]).toEqual([seed, [], 0]);
      expect(powers(s).reduce((/** @type {number} */ a, /** @type {any} */ f) => a + f.power, 0)).toBe(100);
    }), 'no power of the mages without magic');
  });

  it('the houses give what it would have had to the powers they also support', () => {
    const house = { institutions: [{ name: 'Bardic college' }, { name: 'Craft guilds (100-150+)' }], tier: 'metropolis', powerStructure: { factions: [{ faction: 'Religion', power: 100, category: 'religious' }] } };
    const names = (/** @type {any} */ config) => lackingPowers({ ...house, config }).map((row) => row.faction);
    expect(names({})).toContain('Arcane');
    expect(names({ magicExists: false })).toEqual(names({}).filter((name) => name !== 'Arcane'));
    const sum = (/** @type {any} */ config) => lackingPowers({ ...house, config }).reduce((a, row) => a + row.power, 0);
    expect(Math.abs(sum({ magicExists: false }) - sum({}))).toBeLessThanOrEqual(1);
  });

  it('no working of a change raises it, and one raised by hand stands through the next', () => {
    let s = forge('metropolis', 'no-mages-a', OFF);
    for (const change of [{ kind: 'add-institution', name: 'Bardic college' }, { kind: 'add-crisis', type: 'monster_pressure' }, { kind: 'remove-crisis', type: 'monster_pressure' }]) {
      if (change.kind === 'add-institution' && s.institutions.some((/** @type {any} */ i) => i.name === change.name)) continue;
      s = work(s, change);
      expect([change.kind, mages(s), of(s).length]).toEqual([change.kind, [], 0]);
    }
    const house = s.institutions.map((/** @type {any} */ i) => i.name).find((/** @type {string} */ name) => offeredPointsOf(s, name)?.listed.includes('Arcane') && /guild/i.test(name));
    const offered = /** @type {{ listed: string[] }} */ (offeredPointsOf(s, house));
    s = work(s, { kind: 'set-backs', house, split: offered.listed.map((name) => [name, name === 'Arcane' ? 100 : 0]) });
    expect(mages(s)).toEqual(['Arcane']);
    s = work(s, { kind: 'add-crisis', type: 'monster_pressure' });
    expect(mages(s)).toEqual(['Arcane']);
  });
});

describe('a settlement with magic', () => {
  it('has it as before, where its houses support it', () => {
    expect(SEEDS.some((seed) => mages(forge('metropolis', seed, {})).includes('Arcane'))).toBe(true);
  });
});
