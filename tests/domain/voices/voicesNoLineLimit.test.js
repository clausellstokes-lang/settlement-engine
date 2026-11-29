/** @vitest-environment node */
/**
 * tests/domain/voices/voicesNoLineLimit.test.js — THE ONE LIMIT OF V-6's DRAW (S-G1; the chair's ruling of 03:04 UTC
 * 2026-11-29, the reader's question (d)). `couldSay` asks the door WITHOUT the lines taken earlier on the page (asking with
 * them would make a speaker depend on the lines other cards drew, which V-6-b's stability keeps out), so a speaker whose
 * every sayable line another card already took is drawn and prints nothing: the card stands `no-line`. NO CHANGE TO THE
 * PLANNER: this file holds today's behaviour and the limit's precondition in numbers.
 *
 *   1. THE PLANT: every pool cut to its first line (the test's own mock of the data), so two cards of one pool drawn on one
 *      page meet it. The later card stands SILENT (`no-line`): no quote in the plan, none for its kind and id, so no slot
 *      prints for it, its speaker is SPENT for the page (drawn for it alone, signing nothing else: today's behaviour, the
 *      chair's ruling (i) of 03:09 UTC), and every other card's quote is whole (a text, a signature).
 *   2. THE PRECONDITION, from the data: for every pool, the fewest lines one mouth and one temper can say there (a line
 *      taking that mouth or `anyone`, its version in that temper eligible), against the most cards of that pool one page
 *      can draw (the tab cap on each tab the pool prints on: an institution pool on the Institutions and the NPCs tab).
 *      Where the first is below the second the limit is reachable. A pool whose fewest falls below its frozen row reds.
 */
import { afterEach, beforeAll, describe, expect, it, vi } from 'vitest';
import { SAID_LINES } from '../../../src/data/voices/saidLines.js';
import { VOICES_TUNING } from '../../../src/domain/voices/voicesTuning.js';
import { TEMPERS } from '../../../src/domain/voices/voicePlan.js';
import { collectSeedFailures, expectNoSeedFailures } from '../../helpers/seedFailures.js';

/** Each pool's fewest lines for one mouth and temper, frozen at 90c8662d7 (a pool that shrinks below its row reds); crisis.rising
 *  re-printed 1 -> 2 by V-9 (3) (the chair's crisis.rising.6, a second `anyone` line), institution.inn-ordinary 8 -> 9 by V-9 (4)
 *  (inn-ordinary.9). */
const FEWEST = Object.freeze({
  'crisis.debt': 5,
  'crisis.faith': 5,
  'crisis.hunger': 5,
  'crisis.infiltrated': 5,
  'crisis.newcomers': 5,
  'crisis.raids': 5,
  'crisis.rising': 2,
  'crisis.seat': 5,
  'crisis.sickness': 5,
  'crisis.siege': 5,
  'crisis.trust': 5,
  'crisis.war': 5,
  'institution.any-crisismarked': 5,
  'institution.any-crisisunmarked': 8,
  'institution.any-short': 8,
  'institution.care-ordinary': 5,
  'institution.field-ordinary': 5,
  'institution.grain-ordinary': 1,
  'institution.hall-ordinary': 8,
  'institution.inn-ordinary': 9,
  'institution.learning-ordinary': 5,
  'institution.market-ordinary': 8,
  'institution.pit-ordinary': 5,
  'institution.show-ordinary': 5,
  'institution.temple-ordinary': 1,
  'institution.watch-ordinary': 7,
  'institution.water-ordinary': 5,
  'institution.workshop-ordinary': 8,
  'person.powerface': 5,
  'power.lesser-contender': 3,
  'power.lesser-standing': 3,
  'power.seat-captured': 5,
  'power.seat-contested': 2,
  'power.seat-doubted': 5,
  'power.seat-secure': 1,
  'tension.arcane': 5,
  'tension.calamity': 5,
  'tension.crime': 2,
  'tension.faith': 5,
  'tension.graft': 5,
  'tension.mistrust': 5,
  'tension.money': 5,
  'tension.neighbours': 5,
  'tension.rule': 2,
  'tension.threat': 5,
  'tension.trade': 5,
  'tension.want': 5,
  'tradition.any-crisis': 5,
  'tradition.contest': 5,
  'tradition.fair': 8,
  'tradition.feast': 8,
  'tradition.offering': 5,
  'tradition.procession': 8,
  'tradition.vigil': 5,
});

/** @param {ReadonlyArray<Record<string, any>>} lines @returns {number} the fewest lines one mouth and temper can say (0: none) */
function fewestOf(lines) {
  let fewest = Infinity;
  for (const mouth of new Set(lines.flatMap((l) => l.speaker || []))) {
    for (const t of TEMPERS) {
      const n = lines.filter((l) => !l.ineligible && ((l.speaker || []).includes(mouth) || (l.speaker || []).includes('anyone'))
        && l.versions[t] && !l.versions[t].ineligible).length;
      if (n >= 1 && n < fewest) fewest = n;
    }
  }
  return Number.isFinite(fewest) ? fewest : 0;
}
/** @param {string} pool @returns {number} the most cards of the pool one page can draw */
const mostCardsOf = (pool) => VOICES_TUNING.tabCap * (pool.startsWith('institution.') ? 2 : 1);

describe('the limit\'s precondition, from the data', () => {
  it('every pool\'s fewest lines for one mouth and temper hold their frozen rows, and no pool is missing or new', () => {
    const live = Object.fromEntries(Object.entries(SAID_LINES).map(([p, lines]) => [p, fewestOf(/** @type {any} */ (lines))]));
    expect(Object.keys(live).sort(), 'the frozen table names every pool').toEqual(Object.keys(FEWEST).sort());
    const failures = collectSeedFailures(Object.keys(FEWEST), (p) => {
      expect(live[p], `${p}: its fewest lines for one mouth and temper fell below the frozen row`).toBeGreaterThanOrEqual(/** @type {any} */ (FEWEST)[p]);
    });
    expectNoSeedFailures(failures, 'no pool shrinks below its row');
  });

  it('the numbers the leaf\'s head states: the fewest is 1 (three pools), the most cards 6 (a house pool) and 3; 14 of 54 pools below', () => {
    const rows = Object.keys(FEWEST).map((p) => ({ p, fewest: /** @type {any} */ (FEWEST)[p], most: mostCardsOf(p) }));
    expect(Math.min(...rows.map((r) => r.fewest))).toBe(1);
    expect(rows.filter((r) => r.fewest === 1).map((r) => r.p).sort()).toEqual(['institution.grain-ordinary', 'institution.temple-ordinary', 'power.seat-secure']);
    expect([mostCardsOf('institution.grain-ordinary'), mostCardsOf('power.seat-secure')]).toEqual([6, 3]);
    expect(rows.filter((r) => r.fewest < r.most).length).toBe(14);
    expect(rows.length).toBe(54);
  });
});

/** C's towns where the plant meets the limit (the builder's probe at 90c8662d7). */
const TOWNS = /** @type {const} */ ([['dp-city-59', 'city'], ['dp-town-40', 'town'], ['dp-village-5', 'village'], ['dp-city-11', 'city']]);
/** @type {Map<string, Record<string, any>>} */ const born = new Map();
beforeAll(async () => {
  const pipe = await import('../../../src/generators/generateSettlementPipeline.js');
  const dens = await import('../../../src/domain/density/densityCreateBoundary.js');
  await dens.loadGenerationLawPayloads();
  for (const [seed, settType] of TOWNS) born.set(seed, pipe.generateSettlementPipeline(dens.birthConfig({ settType }), null, { seed, customContent: {} }));
}, 300_000);
afterEach(() => { vi.doUnmock('../../../src/data/voices/saidLines.js'); vi.resetModules(); });

describe('THE PLANT: a one-line pool, two of its cards drawn on one page', () => {
  it('the later card stands silent `no-line`, with no quote, its speaker spent, and every quote on the page is whole', async () => {
    vi.resetModules();
    vi.doMock('../../../src/data/voices/saidLines.js', async () => {
      const real = /** @type {{ SAID_LINES: Record<string, any[]> }} */ (await vi.importActual('../../../src/data/voices/saidLines.js'));
      return { SAID_LINES: Object.fromEntries(Object.entries(real.SAID_LINES).map(([k, rows]) => [k, rows.slice(0, 1)])) };
    });
    const vp = await import('../../../src/domain/voices/voicePlan.js');
    let silent = 0;
    const failures = collectSeedFailures([...born.keys()], (seed) => {
      const plan = vp.voicePlanOf(structuredClone(/** @type {any} */ (born.get(seed))), { audience: vp.OWNER_AUDIENCE });
      const noLine = [...plan.outcome].filter(([, o]) => o === 'no-line').map(([k]) => k);
      expect(noLine.length, `${seed}: the plant meets the limit`).toBeGreaterThan(0);
      for (const k of noLine) {
        silent += 1;
        const c = /** @type {any} */ (plan.cards.find((x) => `${x.kind}:${x.id}` === k));
        expect(plan.quotes.has(k), `${seed} ${k}: a silent card holds no quote`).toBe(false);
        expect(vp.quoteFor(plan, c.kind, c.id), `${seed} ${k}: no slot prints for it`).toBeNull();
        // the line it could have said was taken by an earlier card of the same pool on the page
        const takers = [...plan.quotes.values()].filter((q) => plan.cards.some((x) => `${x.kind}:${x.id}` === `${q.kind}:${q.id}` && x.pools.some((p) => c.pools.includes(p))));
        expect(takers.length, `${seed} ${k}: an earlier card of its pool spoke`).toBeGreaterThan(0);
        // TODAY's BEHAVIOUR (the chair's ruling (i), 03:09 UTC): the speaker IS spent for the page: drawn for this card
        // alone, and signing nothing else
        const id = plan.speakers.get(k);
        expect(id, `${seed} ${k}: the silent card drew a speaker`).toBeTruthy();
        expect([...plan.speakers].filter(([, sp]) => sp === id).map(([x]) => x), `${seed} ${k}: the speaker drawn once`).toEqual([k]);
        expect([...plan.quotes.values()].filter((q) => q.speaker.id === id).map((q) => `${q.kind}:${q.id}`), `${seed} ${k}: the spent speaker signs nothing`).toEqual([]);
      }
      for (const q of plan.quotes.values()) {
        expect(q.text.length, `${seed} ${q.kind}:${q.id}: a whole quote`).toBeGreaterThan(0);
        expect(q.speaker.name.length, `${seed} ${q.kind}:${q.id}: signed`).toBeGreaterThan(0);
      }
    });
    expectNoSeedFailures(failures, 'every planted town');
    expect(silent, 'silent cards met (the case has teeth)').toBeGreaterThanOrEqual(4);
  }, 120_000);
});
