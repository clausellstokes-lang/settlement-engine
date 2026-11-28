/** @vitest-environment node */
/**
 * tests/domain/voices/voicesRuinFilter.test.js — A RUINED HOUSE HAS NO MOUTH (S-G1; the chair's ruling V-7 (10) of 2026-11-28:
 * `cardsOf.js` read the raw `.institutions`, so a razed house of a campaign town could be planned a quote; READER VOICES marked
 * every quoted house ruined and 1,005 of 1,045 stayed quoted). A TRUTH fault, held by behaviour before the walker:
 *
 *   • a house the ruin filter takes out (`domain/institutions/institutionRoster.js :: isLiveInstitution`: stamped
 *     `_worldPulseInactive`, or a non-standing status: ruined, removed, destroyed, remnant) has no card and prints no quote;
 *   • it lends no speaker BY ITS HOUSE: its people's own person cards are silent, no liar speaks for it, and no tradition takes
 *     its face as a keeper of the rite;
 *   • its people still live in the town: they may speak elsewhere as anyone may.
 * The plant: in each town, every house that speaks (a quoted house card, a quoted person card's house, the liar's house) is
 * ruined, two ways (the world pulse's stamp; a closed status alone).
 */
import { beforeAll, describe, expect, it } from 'vitest';
import { OWNER_AUDIENCE, voicePlanOf } from '../../../src/domain/voices/voicePlan.js';
import { cardsOf } from '../../../src/domain/voices/cardsOf.js';
import { cardHouseOf } from '../../../src/domain/people/cardPowers.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** C's towns: houses that speak, a liar (dp-town-79, dp-city-70), traditions kept by houses. */
const TOWNS = /** @type {const} */ ([['dp-village-5', 'village'], ['dp-town-79', 'town'], ['dp-city-70', 'city'], ['dp-metropolis-6', 'metropolis']]);
/** @type {Map<string, Record<string, any>>} */ const born = new Map();
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType] of TOWNS) born.set(seed, pipe.generateSettlementPipeline(dens.birthConfig({ settType }), null, { seed, customContent: {} }));
}, 300_000);

const plan = (/** @type {Record<string, any>} */ s) => voicePlanOf(structuredClone(s), { audience: OWNER_AUDIENCE });
const houseOfId = (/** @type {Record<string, any>} */ s, /** @type {string} */ id) => cardHouseOf((s.npcs || []).find((/** @type {any} */ n) => String(n.id) === id)) || '';

/** The houses that speak on the town's page before the plant. @param {Record<string, any>} s */
function speakingHouses(s) {
  const p = plan(s);
  const houses = new Set();
  for (const c of p.cards) {
    const q = p.quotes.get(`${c.kind}:${c.id}`);
    if (!q) continue;
    if (c.kind === 'institution' && c.house) houses.add(String(c.house));
    if (c.kind === 'person' && c.house) houses.add(String(c.house));
    if (q.liar) houses.add(houseOfId(s, q.speaker.id));
  }
  houses.delete('');
  return { p, houses };
}

const RUINS = /** @type {const} */ ([
  ['the world pulse stamp', (/** @type {any} */ i) => ({ ...i, _worldPulseInactive: true, status: 'ruined' })],
  ['a closed status alone', (/** @type {any} */ i) => ({ ...i, status: 'removed' })],
]);

describe('a ruined or inactive house is never quoted and never lends a speaker by its house', () => {
  for (const [how, ruin] of RUINS) {
    it(`ruined by ${how}`, () => {
      let planted = 0; let liars = 0; let kept = 0;
      const failures = collectSeedFailures([...born.keys()], (seed) => {
        const s0 = /** @type {Record<string, any>} */ (born.get(seed));
        const { p: before, houses } = speakingHouses(s0);
        expect(houses.size, `${seed}: houses speak before the plant`).toBeGreaterThan(0);
        if ([...before.quotes.values()].some((q) => q.liar)) liars += 1;
        const s = structuredClone(s0);
        s.institutions = s.institutions.map((/** @type {any} */ i) => (houses.has(String(i.name)) ? ruin(i) : i));
        planted += houses.size;
        const after = plan(s);
        for (const c of after.cards) {
          if (c.kind === 'institution') expect(houses.has(String(c.house)), `${seed}: ${c.id} is a card of a ruined house`).toBe(false);
          const q = after.quotes.get(`${c.kind}:${c.id}`);
          if (!q) continue;
          kept += 1;
          // its people's own person cards are silent
          if (c.kind === 'person') expect(houses.has(String(c.house || '')), `${seed}: ${c.id} speaks by a ruined house`).toBe(false);
          // no liar speaks for it
          if (q.liar) expect(houses.has(houseOfId(s, q.speaker.id)), `${seed}: the liar of a ruined house`).toBe(false);
        }
        // no tradition takes a ruined house's face as a keeper of the rite (its first tier is the named houses' faces and
        // the named powers' members: a person of a ruined house stands there only as a power's member)
        const ofAnyPower = (/** @type {any} */ n) => Array.isArray(n.memberships) && n.memberships.length > 0;
        for (const c of cardsOf(structuredClone(s)).filter((x) => x.kind === 'tradition')) {
          for (const n of c.tiers[0] || []) {
            if (!houses.has(cardHouseOf(n) || '')) continue;
            expect(ofAnyPower(n), `${seed}: ${c.id} keeps ${n.name} by a ruined house`).toBe(true);
          }
        }
      });
      expectNoSeedFailures(failures, `every town, ruined by ${how}`);
      expect(planted, 'houses were ruined (the case has teeth)').toBeGreaterThan(8);
      expect(liars, 'a liar spoke before the plant in at least one town').toBeGreaterThan(0);
      expect(kept, 'the pages still speak by their standing houses and their people').toBeGreaterThan(0);
    });
  }
});
