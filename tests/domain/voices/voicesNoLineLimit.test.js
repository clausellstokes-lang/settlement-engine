/** @vitest-environment node */
/**
 * tests/domain/voices/voicesNoLineLimit.test.js — NO CARD IS DRAWN SILENT (S-G1; first written for the chair's ruling of 03:04
 * UTC 2026-11-29 as "the one limit of V-6's draw"; RE-POINTED by the chair's ruling V-9 (12), 04:56 UTC: the planner changed).
 * `couldSay` asks the door WITH the lines taken earlier on the page ("can say" means "can say a line still free"), and `speak`
 * draws the line before the tab counts the card and the mouth is spent. So:
 *
 *   THE PLANT: every pool cut to its first line (the test's own mock of the data), so two cards of one pool drawn on one page
 *   meet. The later card PASSES to the next of its order who can say a free line, or, where no one can, stands silent
 *   `no-speaker`: it is signed by no one, spends no one and takes no place of the tab's three. No card stands `no-line`; every
 *   speaker drawn signs a whole quote.
 *
 * THE FROZEN TABLE IS GONE (the chair left it to this seat, V-9 (12) (c)): it held each pool's fewest lines for one mouth and
 * temper as the PRECONDITION of a drawn card printing nothing; with (a) and (b) no drawn card prints nothing, whatever a
 * pool's count, so the table guarded no harm. (It also read no card word: the reader's item 8, now moot.)
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** C's towns where the plant meets the limit (the builder's probe at 90c8662d7). */
// PEOPLE VOICES 1: a person's card now passes to another of its grounds where its trade's line is taken, so fewer cards
// are passed over; C's dp-city-32 is added so the case keeps its teeth (the floor of four unchanged)
const TOWNS = /** @type {const} */ ([['dp-city-59', 'city'], ['dp-town-40', 'town'], ['dp-village-5', 'village'], ['dp-city-11', 'city'], ['dp-city-32', 'city']]);
/** @type {Map<string, Record<string, any>>} */ const born = new Map();
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType] of TOWNS) born.set(seed, pipe.generateSettlementPipeline(dens.birthConfig({ settType }), null, { seed, customContent: {} }));
}, 300_000);
afterEach(() => { vi.doUnmock('../../../src/data/voices/saidLines.js'); vi.resetModules(); });

describe('THE PLANT: a one-line pool, two of its cards drawn on one page', () => {
  it('the later card passes to the next who can say a free line, or stands silent `no-speaker`, signed by no one and uncounted; no card stands `no-line`', async () => {
    vi.resetModules();
    vi.doMock('../../../src/data/voices/saidLines.js', async () => {
      const real = /** @type {{ SAID_LINES: Record<string, any[]> }} */ (await vi.importActual('../../../src/data/voices/saidLines.js'));
      return { SAID_LINES: Object.fromEntries(Object.entries(real.SAID_LINES).map(([k, rows]) => [k, rows.slice(0, 1)])) };
    });
    const vp = await import('../../../src/domain/voices/voicePlan.js');
    let passedOver = 0;
    const failures = collectSeedFailures([...born.keys()], (seed) => {
      const plan = vp.voicePlanOf(structuredClone(/** @type {any} */ (born.get(seed))), { audience: vp.OWNER_AUDIENCE });
      expect([...plan.outcome].filter(([, o]) => o === 'no-line').map(([k]) => k), `${seed}: no card drawn silent`).toEqual([]);
      for (const c of plan.cards) {
        const k = `${c.kind}:${c.id}`;
        if (plan.outcome.get(k) !== 'no-speaker') continue;
        // a silent card is signed by no one and holds no quote
        expect(plan.speakers.has(k), `${seed} ${k}: signed by no one`).toBe(false);
        expect(vp.quoteFor(plan, c.kind, c.id), `${seed} ${k}: no slot prints for it`).toBeNull();
        // where an earlier card of one of its pools spoke, it was passed over for want of a free line (the plant's case)
        const sharer = [...plan.quotes.values()].some((q) => plan.cards.some((x) => `${x.kind}:${x.id}` === `${q.kind}:${q.id}` && x.pools.some((p) => c.pools.includes(p))));
        if (sharer) passedOver += 1;
      }
      // every speaker drawn signs its card's whole quote: no one is spent on a card that printed nothing
      for (const [k] of plan.speakers) expect(plan.quotes.has(k), `${seed} ${k}: a speaker drawn signs a quote`).toBe(true);
      for (const q of plan.quotes.values()) {
        expect(q.text.length, `${seed} ${q.kind}:${q.id}: a whole quote`).toBeGreaterThan(0);
        expect(q.speaker.name.length, `${seed} ${q.kind}:${q.id}: signed`).toBeGreaterThan(0);
      }
      // the tab's three are counted on quotes alone
      for (const tab of new Set(plan.cards.map((c) => c.tab))) {
        const spoke = plan.cards.filter((c) => c.tab === tab && plan.quotes.has(`${c.kind}:${c.id}`) && plan.outcome.get(`${c.kind}:${c.id}`) === 'quote').length;
        expect(spoke, `${seed} ${tab}: at most the tab's cap`).toBeLessThanOrEqual(3);
      }
    });
    expectNoSeedFailures(failures, 'every planted town');
    expect(passedOver, 'cards passed over for want of a free line (the case has teeth)').toBeGreaterThanOrEqual(4);
  }, 120_000);
});
