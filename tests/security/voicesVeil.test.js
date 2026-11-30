/** @vitest-environment node */
/**
 * tests/security/voicesVeil.test.js — A VEILED HOUSE HAS NO PUBLIC MOUTH (S-G1; the chair's ruling V-5 of 2026-11-28: "criminal
 * and hideable houses silent" goes in tests/security first, a veil rule; the reader's mutants `criminal-house-speaks` and
 * `hideable-speaks` on 732fd8451).
 *
 *   • a house of the CRIMINAL family (`domain/voices/houseFamily.js`: by its category before any name) is silent
 *     `family-criminal` on every page, and prints no quote;
 *   • a HIDEABLE house (`domain/people/cardVeil.js :: isHideableHouse`: criminal by the classifier, clandestine by a declared
 *     facet, an illegal brokerage) is silent `hideable` and prints no quote, whatever its family: a planted clandestine house
 *     (a declared facet, `facets.institutionFunction: 'clandestine'`, on an ordinary house) shows it, since none of C's first 150
 *     towns holds one outside the criminal family.
 * Each case reds on the reader's own mutant of it (checked by the builder, each alone).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { OWNER_AUDIENCE, voicePlanOf } from '../../src/domain/voices/voicePlan.js';
import { houseFamilyOf } from '../../src/domain/voices/houseFamily.js';
import { isHideableHouse } from '../../src/domain/people/cardVeil.js';
import { collectSeedFailures, expectNoSeedFailures } from '../helpers/seedFailures.js';

/** C's towns that hold criminal-family houses (the builder's probe of C's first 150), and a village to plant in. */
const TOWNS = /** @type {const} */ ([['dp-city-5', 'city'], ['dp-metropolis-6', 'metropolis'], ['dp-city-11', 'city'], ['dp-thorp-109', 'thorp'], ['dp-village-5', 'village']]);
/** @type {Map<string, Record<string, any>>} */ const born = new Map();
beforeAll(async () => {
  const pipe = await import('../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType] of TOWNS) born.set(seed, pipe.generateSettlementPipeline(dens.birthConfig({ settType }), null, { seed, customContent: {} }));
}, 120_000);

/** @param {Record<string, any>} s */
const houseCards = (s) => {
  const plan = voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE });
  const byName = new Map((s.institutions || []).map((/** @type {any} */ i) => [String(i.name), i]));
  return { plan, cards: plan.cards.filter((c) => c.kind === 'institution').map((c) => ({ c, inst: byName.get(String(c.house)) })) };
};

describe('a criminal house has no public mouth', () => {
  it('every criminal-family house is silent `family-criminal`, and prints no quote', () => {
    let seen = 0;
    const failures = collectSeedFailures([...born.keys()], (seed) => {
      const { plan, cards } = houseCards(/** @type {Record<string, any>} */ (born.get(seed)));
      for (const { c, inst } of cards) {
        if (!inst || houseFamilyOf(inst) !== 'criminal') continue;
        seen += 1;
        expect(c.silent, `${seed}: ${c.id}`).toBe('family-criminal');
        expect(plan.quotes.has(`institution:${c.id}`), `${seed}: ${c.id} quoted`).toBe(false);
      }
    });
    expectNoSeedFailures(failures, 'every criminal house of every town is silent and unquoted');
    expect(seen, 'the towns hold criminal houses (the case has teeth)').toBeGreaterThan(3);
  });
});

describe('a hideable house has no public mouth, whatever its family', () => {
  it('a planted clandestine house (an ordinary house, declared clandestine) is silent `hideable`, and prints no quote', () => {
    const s = structuredClone(/** @type {Record<string, any>} */ (born.get('dp-village-5')));
    const { plan: before, cards } = houseCards(s);
    // the plant: every speaking house of the village, declared clandestine by its facet (cohesionWeave.js :: facetOf)
    const speaking = cards.filter(({ c, inst }) => inst && !c.silent);
    expect(speaking.length, 'the village has houses that speak').toBeGreaterThan(0);
    expect(speaking.some(({ c }) => before.quotes.has(`institution:${c.id}`)), 'one of them quotes before the plant').toBe(true);
    const names = new Set(speaking.map(({ c }) => String(c.house)));
    for (const i of s.institutions) if (names.has(String(i.name))) i.facets = { ...(i.facets || {}), institutionFunction: 'clandestine' };
    const { plan, cards: after } = houseCards(s);
    for (const { c, inst } of after) {
      if (!inst || !names.has(String(c.house))) continue;
      expect(isHideableHouse(inst), `${c.id} is hideable once planted`).toBe(true);
      expect(houseFamilyOf(inst), `${c.id} keeps its own family`).not.toBe('criminal');
      expect(c.silent, `${c.id}`).toBe('hideable');
      expect(plan.quotes.has(`institution:${c.id}`), `${c.id} quoted`).toBe(false);
    }
  });
});

describe('a veiled face signs no quote (V-5 case 13, `lawful-no-veil-4`: the chair\'s ruling of 20:20 UTC 2026-11-28)', () => {
  it('every person who signs a quote, their house record re-stamped veiled, signs nothing on the page', () => {
    let veiled = 0;
    const failures = collectSeedFailures([...born.keys()], (seed) => {
      const s = structuredClone(/** @type {Record<string, any>} */ (born.get(seed)));
      const before = voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE });
      const signers = new Set([...before.quotes.values()].map((q) => q.speaker.id));
      expect(signers.size, `${seed}: quotes are signed before the plant`).toBeGreaterThan(0);
      // the plant: each signer's house record as the public projection reads it (`cardPowers.js :: cardInstitutionVeilOf`),
      // stamped veiled; the person stays in the town, named and in place
      for (const n of s.npcs) {
        if (!signers.has(String(n.id))) continue;
        expect(n.institution && typeof n.institution === 'object', `${seed}: ${n.name} holds a house record`).toBe(true);
        n.institution = { ...n.institution, veiled: true };
        veiled += 1;
      }
      const after = voicePlanOf(s, { audience: OWNER_AUDIENCE });
      const signed = [...after.quotes.values()].filter((q) => signers.has(q.speaker.id)).map((q) => `${q.kind}:${q.id} by ${q.speaker.name}`);
      expect(signed, `${seed}: a veiled face signed`).toEqual([]);
    });
    expectNoSeedFailures(failures, 'no veiled face signs, on every town');
    expect(veiled, 'faces were veiled (the case has teeth)').toBeGreaterThan(5);
  });
});
